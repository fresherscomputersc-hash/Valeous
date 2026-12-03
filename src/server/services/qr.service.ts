import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { asc, eq, sql } from 'drizzle-orm';
import { AppError } from '@/lib/errors';
import { getEnv, requireProductionSecret } from '@/lib/env';
import { getDb } from '@/server/db';
import { bookings, checkinScans, qrTokens, tickets } from '@/server/db/schema';
import { transitionBookingState } from './booking.service';
import { recordAuditLog } from '@/server/audit/audit.service';
import { isOrgMemberWithRole } from '@/server/permissions/rbac';

function getQrSigningSecret(): string {
  const env = getEnv();
  return requireProductionSecret(
    'CLAIM_CODE_SECRET',
    env.CLAIM_CODE_SECRET || env.JWT_SECRET
  );
}

function signTokenPayload(payload: string): string {
  return createHmac('sha256', getQrSigningSecret()).update(payload).digest('base64url');
}

export async function issueBookingQrPass(bookingId: string, actorUserId: string) {
  const db = getDb();
  const [booking] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking) {
    throw new AppError('NOT_FOUND', 'Booking not found.', 404);
  }
  if (booking.userId !== actorUserId) {
    await recordAuditLog({
      actorUserId,
      action: 'IDOR_ATTEMPT_BLOCKED',
      targetType: 'BOOKING',
      targetId: bookingId,
      metadata: { attempt: 'READ_QR_PASS', targetOrgId: booking.organisationId },
    });
    throw new AppError('FORBIDDEN', 'You do not own this booking.', 403);
  }
  if (booking.state !== 'Confirmed' && booking.state !== 'Checked In') {
    throw new AppError(
      'INVALID_STATE_TRANSITION',
      `QR pass is only available for Confirmed bookings (current: ${booking.state}).`,
      409
    );
  }

  let [ticket] = await db
    .select()
    .from(tickets)
    .where(eq(tickets.bookingId, bookingId))
    .limit(1);

  if (!ticket) {
    const [created] = await db
      .insert(tickets)
      .values({
        bookingId,
        attendeeName: 'Primary Attendee',
        status: 'issued',
      })
      .returning();
    ticket = created!;
  }

  const nonce = randomBytes(16).toString('hex');
  const expiresAtMs = Date.now() + 24 * 60 * 60 * 1000;
  const expiresAtIso = new Date(expiresAtMs).toISOString();

  await db.insert(qrTokens).values({
    ticketId: ticket.id,
    nonce,
    keyId: 'v1',
    expiresAt: expiresAtIso,
  });

  const payload = `${ticket.id}.${nonce}.${expiresAtMs}`;
  const sig = signTokenPayload(payload);
  const token = `${payload}.${sig}`;

  return {
    bookingId,
    ticketId: ticket.id,
    token,
    expiresAt: expiresAtIso,
    status: ticket.status,
  };
}

export async function scanQrToken(
  rawToken: string,
  deviceId: string,
  staffUserId: string
) {
  const parts = rawToken.trim().split('.');
  if (parts.length !== 4) {
    throw new AppError('QR_INVALID', 'Malformed QR token.', 400);
  }
  const [ticketId, nonce, expStr, providedSig] = parts as [string, string, string, string];
  const payload = `${ticketId}.${nonce}.${expStr}`;
  const expectedSig = signTokenPayload(payload);

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new AppError('QR_INVALID', 'Invalid QR token signature.', 401);
  }

  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || expMs <= Date.now()) {
    throw new AppError('QR_INVALID', 'QR token has expired.', 400);
  }

  const db = getDb();
  const nowIso = new Date().toISOString();

  return db.transaction(async (tx) => {
    const locked = await tx.execute(
      sql`SELECT id, ticket_id, consumed_at, consumed_device_id FROM qr_tokens WHERE nonce = ${nonce} FOR UPDATE`
    );
    const qrRow = locked[0] as
      | {
        id: string;
        ticket_id: string;
        consumed_at: string | null;
        consumed_device_id: string | null;
      }
      | undefined;

    if (!qrRow || qrRow.ticket_id !== ticketId) {
      throw new AppError('QR_INVALID', 'QR token not recognized.', 404);
    }

    const [bookingRow] = await tx
      .select({
        id: bookings.id,
        organisationId: bookings.organisationId,
        branchId: bookings.branchId,
      })
      .from(tickets)
      .innerJoin(bookings, eq(tickets.bookingId, bookings.id))
      .where(eq(tickets.id, ticketId))
      .limit(1);

    if (bookingRow) {
      const canScan = await isOrgMemberWithRole(
        staffUserId,
        bookingRow.organisationId,
        ['ORG_OWNER', 'BRANCH_MANAGER', 'STAFF'],
        bookingRow.branchId
      );
      if (!canScan) {
        await recordAuditLog({
          actorUserId: staffUserId,
          action: 'IDOR_ATTEMPT_BLOCKED',
          targetType: 'TICKET',
          targetId: ticketId,
          metadata: {
            attempt: 'SCAN_QR_UNAUTHORIZED_ORG',
            targetOrgId: bookingRow.organisationId,
          },
        });
        throw new AppError('FORBIDDEN', 'You do not have permission to scan tickets for this business.', 403);
      }
    }

    if (qrRow.consumed_at) {
      const firstUsedIso = new Date(qrRow.consumed_at).toISOString();
      throw new AppError(
        'QR_ALREADY_CONSUMED',
        `QR ticket already used at ${firstUsedIso} (device: ${qrRow.consumed_device_id ?? 'unknown'}).`,
        409
      );
    }

    await tx
      .update(qrTokens)
      .set({ consumedAt: nowIso, consumedDeviceId: deviceId })
      .where(eq(qrTokens.id, qrRow.id));

    const [ticket] = await tx
      .update(tickets)
      .set({ status: 'used', usedAt: nowIso, usedByUserId: staffUserId })
      .where(eq(tickets.id, ticketId))
      .returning();

    await tx.insert(checkinScans).values({
      ticketId,
      deviceId,
      scannedByUserId: staffUserId,
      scannedAt: nowIso,
      offline: false,
      syncStatus: 'SYNCED',
    });

    await transitionBookingState(
      {
        bookingId: ticket!.bookingId,
        toState: 'Checked In',
        actorUserId: staffUserId,
        reason: `QR scanned on device ${deviceId}`,
      },
      tx
    );

    await recordAuditLog(
      {
        actorUserId: staffUserId,
        action: 'QR_TICKET_SCANNED',
        targetType: 'TICKET',
        targetId: ticketId,
        metadata: { bookingId: ticket!.bookingId, deviceId, scannedAt: nowIso },
      },
      tx
    );

    return {
      redeemed: true,
      ticketId,
      bookingId: ticket!.bookingId,
      consumedAt: nowIso,
    };
  });
}

export interface OfflineScanInput {
  token: string;
  deviceId: string;
  scannedAt: string;
}

export interface OfflineSyncReport {
  winningScanId: string;
  ticketId: string;
  bookingId: string;
  winningDeviceId: string;
  winningScannedAt: string;
  syncedCount: number;
  conflictCount: number;
  conflicts: Array<{ scanId: string; deviceId: string; scannedAt: string; conflictRef: string }>;
}

/**
 * Reconciles offline QR check-in scans against PG17 state:
 * earliest valid scan timestamp wins; conflicting scans are flagged with conflictRef;
 * booking transitions to 'Checked In' at most once (no duplicate credit).
 */
export async function syncOfflineCheckins(
  rawScans: OfflineScanInput[],
  staffUserId: string
): Promise<{ reports: OfflineSyncReport[] }> {
  if (!Array.isArray(rawScans) || rawScans.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'At least one offline scan is required.', 400);
  }

  const parsedScans = rawScans
    .map((s) => {
      const parts = s.token.trim().split('.');
      if (parts.length !== 4) {
        throw new AppError('QR_INVALID', 'Malformed QR token.', 400);
      }
      const [ticketId, nonce, expStr, providedSig] = parts as [string, string, string, string];
      const payload = `${ticketId}.${nonce}.${expStr}`;
      const expectedSig = signTokenPayload(payload);
      const a = Buffer.from(providedSig, 'utf8');
      const b = Buffer.from(expectedSig, 'utf8');
      if (a.length !== b.length || !timingSafeEqual(a, b)) {
        throw new AppError('QR_INVALID', 'Invalid QR token signature.', 401);
      }
      const scannedMs = Date.parse(s.scannedAt);
      const expMs = Number(expStr);
      if (!Number.isFinite(scannedMs) || !Number.isFinite(expMs) || expMs <= scannedMs) {
        throw new AppError('QR_INVALID', 'Offline scan timestamp is invalid or expired.', 400);
      }
      return {
        ticketId,
        nonce,
        deviceId: s.deviceId.trim() || 'offline-device',
        scannedAt: new Date(scannedMs).toISOString(),
        scannedMs,
      };
    })
    .sort((a, b) => a.scannedMs - b.scannedMs);

  const db = getDb();
  const reportsByTicket = new Map<string, OfflineSyncReport>();

  await db.transaction(async (tx) => {
    for (const scan of parsedScans) {
      const lockedQr = await tx.execute(
        sql`SELECT id, ticket_id, consumed_at, consumed_device_id FROM qr_tokens WHERE nonce = ${scan.nonce} FOR UPDATE`
      );
      const qrRow = lockedQr[0] as
        | {
          id: string;
          ticket_id: string;
          consumed_at: string | null;
          consumed_device_id: string | null;
        }
        | undefined;

      if (!qrRow || qrRow.ticket_id !== scan.ticketId) {
        throw new AppError('QR_INVALID', 'QR token not recognized.', 404);
      }

      const [ticketBooking] = await tx
        .select({
          ticketId: tickets.id,
          bookingId: tickets.bookingId,
          ticketStatus: tickets.status,
          organisationId: bookings.organisationId,
          branchId: bookings.branchId,
          bookingState: bookings.state,
        })
        .from(tickets)
        .innerJoin(bookings, eq(tickets.bookingId, bookings.id))
        .where(eq(tickets.id, scan.ticketId))
        .limit(1);

      if (!ticketBooking) {
        throw new AppError('NOT_FOUND', 'Ticket not found.', 404);
      }

      const canScan = await isOrgMemberWithRole(
        staffUserId,
        ticketBooking.organisationId,
        ['ORG_OWNER', 'BRANCH_MANAGER', 'STAFF'],
        ticketBooking.branchId
      );
      if (!canScan) {
        throw new AppError('FORBIDDEN', 'You do not have permission to sync scans for this business.', 403);
      }

      const existingScans = await tx
        .select()
        .from(checkinScans)
        .where(eq(checkinScans.ticketId, scan.ticketId))
        .orderBy(asc(checkinScans.scannedAt));

      const currentWinner = existingScans[0];

      if (!currentWinner) {
        const [inserted] = await tx
          .insert(checkinScans)
          .values({
            ticketId: scan.ticketId,
            deviceId: scan.deviceId,
            scannedByUserId: staffUserId,
            scannedAt: scan.scannedAt,
            offline: true,
            syncStatus: 'SYNCED',
          })
          .returning();

        await tx
          .update(qrTokens)
          .set({ consumedAt: scan.scannedAt, consumedDeviceId: scan.deviceId })
          .where(eq(qrTokens.id, qrRow.id));

        await tx
          .update(tickets)
          .set({ status: 'used', usedAt: scan.scannedAt, usedByUserId: staffUserId })
          .where(eq(tickets.id, scan.ticketId));

        if (ticketBooking.bookingState === 'Confirmed') {
          await transitionBookingState(
            {
              bookingId: ticketBooking.bookingId,
              toState: 'Checked In',
              actorUserId: staffUserId,
              reason: `Offline QR synced (earliest scan from ${scan.deviceId})`,
            },
            tx
          );
        }

        await recordAuditLog(
          {
            actorUserId: staffUserId,
            action: 'OFFLINE_QR_SYNCED',
            targetType: 'TICKET',
            targetId: scan.ticketId,
            metadata: {
              bookingId: ticketBooking.bookingId,
              deviceId: scan.deviceId,
              scannedAt: scan.scannedAt,
            },
          },
          tx
        );

        reportsByTicket.set(scan.ticketId, {
          winningScanId: inserted!.id,
          ticketId: scan.ticketId,
          bookingId: ticketBooking.bookingId,
          winningDeviceId: scan.deviceId,
          winningScannedAt: scan.scannedAt,
          syncedCount: 1,
          conflictCount: 0,
          conflicts: [],
        });
      } else if (scan.scannedMs < Date.parse(currentWinner.scannedAt) && currentWinner.offline) {
        const [newWinner] = await tx
          .insert(checkinScans)
          .values({
            ticketId: scan.ticketId,
            deviceId: scan.deviceId,
            scannedByUserId: staffUserId,
            scannedAt: scan.scannedAt,
            offline: true,
            syncStatus: 'SYNCED',
          })
          .returning();

        await tx
          .update(checkinScans)
          .set({ syncStatus: 'CONFLICT', conflictRef: newWinner!.id })
          .where(eq(checkinScans.id, currentWinner.id));

        await tx
          .update(qrTokens)
          .set({ consumedAt: scan.scannedAt, consumedDeviceId: scan.deviceId })
          .where(eq(qrTokens.id, qrRow.id));

        const report = reportsByTicket.get(scan.ticketId) ?? {
          winningScanId: newWinner!.id,
          ticketId: scan.ticketId,
          bookingId: ticketBooking.bookingId,
          winningDeviceId: scan.deviceId,
          winningScannedAt: scan.scannedAt,
          syncedCount: 1,
          conflictCount: 0,
          conflicts: [],
        };
        report.winningScanId = newWinner!.id;
        report.winningDeviceId = scan.deviceId;
        report.winningScannedAt = scan.scannedAt;
        report.conflictCount += 1;
        report.conflicts.push({
          scanId: currentWinner.id,
          deviceId: currentWinner.deviceId,
          scannedAt: currentWinner.scannedAt,
          conflictRef: newWinner!.id,
        });
        reportsByTicket.set(scan.ticketId, report);
      } else {
        const [conflictRow] = await tx
          .insert(checkinScans)
          .values({
            ticketId: scan.ticketId,
            deviceId: scan.deviceId,
            scannedByUserId: staffUserId,
            scannedAt: scan.scannedAt,
            offline: true,
            syncStatus: 'CONFLICT',
            conflictRef: currentWinner.id,
          })
          .returning();

        await recordAuditLog(
          {
            actorUserId: staffUserId,
            action: 'OFFLINE_SCAN_CONFLICT',
            targetType: 'TICKET',
            targetId: scan.ticketId,
            metadata: {
              conflictScanId: conflictRow!.id,
              winningScanId: currentWinner.id,
              deviceId: scan.deviceId,
            },
          },
          tx
        );

        const report = reportsByTicket.get(scan.ticketId) ?? {
          winningScanId: currentWinner.id,
          ticketId: scan.ticketId,
          bookingId: ticketBooking.bookingId,
          winningDeviceId: currentWinner.deviceId,
          winningScannedAt: currentWinner.scannedAt,
          syncedCount: 1,
          conflictCount: 0,
          conflicts: [],
        };
        report.conflictCount += 1;
        report.conflicts.push({
          scanId: conflictRow!.id,
          deviceId: scan.deviceId,
          scannedAt: scan.scannedAt,
          conflictRef: currentWinner.id,
        });
        reportsByTicket.set(scan.ticketId, report);
      }
    }
  });

  return { reports: Array.from(reportsByTicket.values()) };
}
