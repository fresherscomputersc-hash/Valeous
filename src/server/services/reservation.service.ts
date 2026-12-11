import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import { availability, bookings, events, reservations, services } from '@/server/db/schema';
import { serializeService } from '@/server/services/catalogue.service';
import { recordAuditLog } from '@/server/audit/audit.service';
import { createRedisConnection, createValueousQueue } from '@/workers/queues';

export const HOLD_TTL_SECONDS = 300;

const createReservationSchema = z.object({
  slotId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export function computeReservationPricing(
  unitPayablePaise: number,
  unitMrpPaise: number | null | undefined,
  quantity: number
) {
  const safeQty = Math.max(1, quantity);
  const effectiveUnitMrp =
    unitMrpPaise && unitMrpPaise > unitPayablePaise ? unitMrpPaise : unitPayablePaise;
  const payablePaise = unitPayablePaise * safeQty;
  const originalPricePaise = effectiveUnitMrp * safeQty;
  const savingsPaise = Math.max(0, originalPricePaise - payablePaise);
  const discountPercent =
    originalPricePaise > 0 && savingsPaise > 0
      ? Math.round((savingsPaise / originalPricePaise) * 100)
      : 0;

  return {
    originalPricePaise,
    payablePaise,
    savingsPaise,
    discountPercent,
    currency: 'INR' as const,
  };
}

export async function getReservationSummary(reservationId: string, actorUserId: string) {
  const db = getDb();
  const [row] = await db
    .select({
      reservation: reservations,
      slot: availability,
    })
    .from(reservations)
    .innerJoin(availability, eq(reservations.availabilityId, availability.id))
    .where(eq(reservations.id, reservationId))
    .limit(1);

  if (!row) {
    throw new AppError('NOT_FOUND', 'Reservation not found.', 404);
  }
  if (row.reservation.userId !== actorUserId) {
    throw new AppError('FORBIDDEN', 'You do not have access to this reservation.', 403);
  }

  const secondsRemaining = Math.max(
    0,
    Math.floor((new Date(row.reservation.expiresAt).getTime() - Date.now()) / 1000)
  );

  const sevenDaysAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const [recentBookings] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(bookings)
    .innerJoin(availability, eq(bookings.availabilityId, availability.id))
    .where(
      and(
        eq(availability.itemType, row.slot.itemType),
        eq(availability.itemId, row.slot.itemId),
        gte(bookings.createdAt, sevenDaysAgoIso),
        sql`lower(${bookings.state}) != 'cancelled'`
      )
    );

  if (row.slot.itemType === 'service') {
    const [svc] = await db
      .select()
      .from(services)
      .where(eq(services.id, row.slot.itemId))
      .limit(1);

    if (!svc) {
      throw new AppError('NOT_FOUND', 'Linked service not found.', 404);
    }
    const serialized = serializeService(svc);
    return {
      reservation_id: row.reservation.id,
      status: row.reservation.status,
      expires_at: row.reservation.expiresAt,
      seconds_remaining: secondsRemaining,
      quantity: row.reservation.quantity,
      slot: {
        id: row.slot.id,
        startsAt: row.slot.startsAt,
        endsAt: row.slot.endsAt,
      },
      item: {
        type: 'service' as const,
        id: serialized.id,
        title: serialized.title,
        description: serialized.description,
        inclusions: serialized.inclusions,
        exclusions: serialized.exclusions,
        cancellationPolicy: serialized.cancellationPolicy,
      },
      pricing: computeReservationPricing(
        serialized.basePricePaise,
        serialized.mrpPaise,
        row.reservation.quantity
      ),
      socialProof: {
        bookedLast7Days: Number(recentBookings?.count ?? 0),
      },
    };
  }

  const [evt] = await db
    .select()
    .from(events)
    .where(eq(events.id, row.slot.itemId))
    .limit(1);

  if (!evt) {
    throw new AppError('NOT_FOUND', 'Linked event not found.', 404);
  }

  return {
    reservation_id: row.reservation.id,
    status: row.reservation.status,
    expires_at: row.reservation.expiresAt,
    seconds_remaining: secondsRemaining,
    quantity: row.reservation.quantity,
    slot: {
      id: row.slot.id,
      startsAt: row.slot.startsAt,
      endsAt: row.slot.endsAt,
    },
    item: {
      type: 'event' as const,
      id: evt.id,
      title: evt.title,
      description: evt.description,
      inclusions: [] as string[],
      exclusions: [] as string[],
      cancellationPolicy: 'Free cancellation up to 24 hours before event.',
    },
    pricing: computeReservationPricing(evt.basePricePaise, null, row.reservation.quantity),
    socialProof: {
      bookedLast7Days: Number(recentBookings?.count ?? 0),
    },
  };
}

export async function createReservationHold(
  userId: string,
  idempotencyKey: string,
  rawInput: unknown
) {
  if (!idempotencyKey || idempotencyKey.trim().length < 8) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Idempotency-Key header is required (min 8 chars).',
      400
    );
  }

  const parsed = createReservationSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid reservation request.',
      400
    );
  }

  const { slotId, quantity } = parsed.data;
  const db = getDb();

  // 1. Idempotent replay check
  const [existing] = await db
    .select()
    .from(reservations)
    .where(eq(reservations.idempotencyKey, idempotencyKey))
    .limit(1);

  if (existing) {
    const secondsRemaining = Math.max(
      0,
      Math.floor((new Date(existing.expiresAt).getTime() - Date.now()) / 1000)
    );
    return {
      reservation_id: existing.id,
      status: existing.status,
      expires_at: existing.expiresAt,
      seconds_remaining: secondsRemaining,
      replayed: true,
    };
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiresAtIso = new Date(nowMs + HOLD_TTL_SECONDS * 1000).toISOString();

  // 2. Atomic row-level lock + lazy expired-hold cleanup + capacity check
  const created = await db.transaction(async (tx) => {
    const lockedRows = await tx.execute(
      sql`SELECT id, capacity, reserved, confirmed FROM availability WHERE id = ${slotId} FOR UPDATE`
    );
    const slotRow = lockedRows[0] as
      | { id: string; capacity: number; reserved: number; confirmed: number }
      | undefined;

    if (!slotRow) {
      throw new AppError('NOT_FOUND', 'Availability slot not found.', 404);
    }

    // Lazy release any expired holds on this slot
    const expiredHolds = await tx
      .select()
      .from(reservations)
      .where(
        and(
          eq(reservations.availabilityId, slotId),
          eq(reservations.status, 'held'),
          lte(reservations.expiresAt, nowIso)
        )
      );

    let releasedQty = 0;
    for (const exp of expiredHolds) {
      await tx
        .update(reservations)
        .set({ status: 'expired' })
        .where(eq(reservations.id, exp.id));
      releasedQty += exp.quantity;
    }

    const effectiveReserved = Math.max(0, Number(slotRow.reserved) - releasedQty);
    const available = Number(slotRow.capacity) - (effectiveReserved + Number(slotRow.confirmed));

    if (available < quantity) {
      throw new AppError(
        'SLOT_UNAVAILABLE',
        'This slot was just taken. Please choose another time.',
        409
      );
    }

    await tx
      .update(availability)
      .set({
        reserved: effectiveReserved + quantity,
        version: sql`${availability.version} + 1`,
        updatedAt: nowIso,
      })
      .where(eq(availability.id, slotId));

    const [resRow] = await tx
      .insert(reservations)
      .values({
        availabilityId: slotId,
        userId,
        quantity,
        expiresAt: expiresAtIso,
        status: 'held',
        idempotencyKey,
      })
      .returning();

    await recordAuditLog(
      {
        actorUserId: userId,
        action: 'RESERVATION_HELD',
        targetType: 'RESERVATION',
        targetId: resRow!.id,
        metadata: { slotId, quantity, expiresAt: expiresAtIso },
      },
      tx
    );

    return resRow!;
  });

  // 3. Best-effort BullMQ delayed expiry enqueue (DB lazy expiry remains authoritative)
  enqueueReservationExpiry(created.id, HOLD_TTL_SECONDS * 1000).catch(() => {});

  return {
    reservation_id: created.id,
    status: created.status,
    expires_at: created.expiresAt,
    seconds_remaining: HOLD_TTL_SECONDS,
    replayed: false,
  };
}

export async function expireReservationHold(reservationId: string): Promise<{ expired: boolean }> {
  const db = getDb();
  const nowIso = new Date().toISOString();

  return db.transaction(async (tx) => {
    const rows = await tx.execute(
      sql`SELECT id, availability_id, quantity, status, expires_at FROM reservations WHERE id = ${reservationId} FOR UPDATE`
    );
    const row = rows[0] as
      | {
          id: string;
          availability_id: string;
          quantity: number;
          status: string;
          expires_at: string;
        }
      | undefined;

    if (!row || row.status !== 'held') {
      return { expired: false };
    }

    await tx
      .update(reservations)
      .set({ status: 'expired' })
      .where(eq(reservations.id, reservationId));

    await tx
      .update(availability)
      .set({
        reserved: sql`GREATEST(0, ${availability.reserved} - ${Number(row.quantity)})`,
        version: sql`${availability.version} + 1`,
        updatedAt: nowIso,
      })
      .where(eq(availability.id, row.availability_id));

    return { expired: true };
  });
}

async function enqueueReservationExpiry(reservationId: string, delayMs: number) {
  const connection = createRedisConnection();
  const queue = createValueousQueue(connection);
  try {
    await queue.add(
      'reservation-expiry',
      { kind: 'reservation-expiry', reservationId },
      { delay: delayMs, jobId: `exp_${reservationId}` }
    );
  } finally {
    await queue.close();
    await connection.quit();
  }
}
