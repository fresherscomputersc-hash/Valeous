import { and, eq, inArray, notInArray, sql } from 'drizzle-orm';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import {
  creatorProfiles,
  fourEyesPayouts,
  moderationCases,
  needResponses,
  needs,
  offerClaims,
  organisations,
  redemptions,
} from '@/server/db/schema';
import { recordAuditLog } from '@/server/audit/audit.service';

export function formatIstTimestamp(date = new Date()): string {
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false,
  });
}

export async function respondToCustomerNeed(params: {
  needId: string;
  responderType: 'BUSINESS' | 'CREATOR';
  responderId: string;
  actorUserId: string;
  productId?: string | null;
  message: string;
  offeredPricePaise?: number | null;
}) {
  const db = getDb();
  const [need] = await db
    .select()
    .from(needs)
    .where(eq(needs.id, params.needId))
    .limit(1);

  if (!need) {
    throw new AppError('NOT_FOUND', 'Customer need not found.', 404);
  }
  if (need.expiresAt && new Date(need.expiresAt).getTime() <= Date.now()) {
    throw new AppError('HOLD_EXPIRED', 'This customer need has expired.', 409);
  }

  return db.transaction(async (tx) => {
    const [response] = await tx
      .insert(needResponses)
      .values({
        needId: params.needId,
        responderType: params.responderType,
        responderId: params.responderId,
        productId: params.productId ?? null,
        message: params.message,
        offeredPricePaise: params.offeredPricePaise ?? null,
        status: 'SENT',
      })
      .returning();

    await tx
      .update(needs)
      .set({ status: 'MATCHED', updatedAt: new Date().toISOString() })
      .where(eq(needs.id, params.needId));

    await recordAuditLog(
      {
        actorUserId: params.actorUserId,
        action: 'NEED_RESPONSE_SENT',
        targetType: 'NEED_RESPONSE',
        targetId: response!.id,
        metadata: { needId: params.needId, responderType: params.responderType },
      },
      tx
    );

    return response!;
  });
}

export async function claimOfferToPassport(params: {
  customerId: string;
  productId: string;
  actorUserId: string;
  expiresAtIso?: string | null;
}) {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const defaultExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const [claim] = await db
    .insert(offerClaims)
    .values({
      customerId: params.customerId,
      productId: params.productId,
      state: 'CLAIMED',
      claimedAt: nowIso,
      expiresAt: params.expiresAtIso ?? defaultExpiry,
      updatedAt: nowIso,
    })
    .onConflictDoUpdate({
      target: [offerClaims.customerId, offerClaims.productId],
      set: {
        state: 'CLAIMED',
        expiresAt: params.expiresAtIso ?? defaultExpiry,
        updatedAt: nowIso,
      },
    })
    .returning();

  await recordAuditLog({
    actorUserId: params.actorUserId,
    action: 'PASSPORT_OFFER_CLAIMED',
    targetType: 'OFFER_CLAIM',
    targetId: claim!.id,
    metadata: { customerId: params.customerId, productId: params.productId },
  });

  return claim!;
}

/**
 * Atomic single-use Smart Value Passport redemption.
 * Concurrent calls lock the offer_claims row via SELECT ... FOR UPDATE;
 * exactly 1 redemption succeeds and subsequent attempts receive 409 CONFLICT.
 */
export async function redeemOfferClaimAtomic(params: {
  claimId: string;
  customerId: string;
  actorUserId: string;
  bookingRef?: string | null;
}) {
  const db = getDb();
  const now = new Date();
  const nowIso = now.toISOString();

  return db.transaction(async (tx) => {
    const locked = await tx.execute(
      sql`SELECT id, customer_id, state, expires_at FROM offer_claims WHERE id = ${params.claimId} FOR UPDATE`
    );
    const claim = locked[0] as
      | { id: string; customer_id: string; state: string; expires_at: string | null }
      | undefined;

    if (!claim || claim.customer_id !== params.customerId) {
      throw new AppError('NOT_FOUND', 'Offer claim not found.', 404);
    }
    if (claim.state === 'REDEEMED') {
      throw new AppError('CONFLICT', 'This passport offer has already been redeemed.', 409);
    }
    if (claim.expires_at && new Date(claim.expires_at).getTime() <= now.getTime()) {
      await tx
        .update(offerClaims)
        .set({ state: 'EXPIRED', updatedAt: nowIso })
        .where(eq(offerClaims.id, claim.id));
      throw new AppError('HOLD_EXPIRED', 'This passport offer has expired (IST).', 409);
    }

    const [redemption] = await tx
      .insert(redemptions)
      .values({
        claimId: claim.id,
        bookingRef: params.bookingRef ?? null,
        status: 'REDEEMED',
        redeemedAt: nowIso,
      })
      .returning();

    await tx
      .update(offerClaims)
      .set({ state: 'REDEEMED', updatedAt: nowIso })
      .where(and(eq(offerClaims.id, claim.id), eq(offerClaims.customerId, params.customerId)));

    await recordAuditLog(
      {
        actorUserId: params.actorUserId,
        action: 'PASSPORT_OFFER_REDEEMED',
        targetType: 'OFFER_CLAIM',
        targetId: claim.id,
        metadata: {
          bookingRef: params.bookingRef ?? null,
          redeemedAtIst: formatIstTimestamp(now),
        },
      },
      tx
    );

    return {
      redemption: redemption!,
      redeemedAtIst: formatIstTimestamp(now),
    };
  });
}

export async function assertPayeeEligibleForPayout(params: {
  payeeType: 'CREATOR' | 'ORGANISATION';
  payeeId: string;
  actorUserId: string;
}) {
  const db = getDb();

  if (params.payeeType === 'ORGANISATION') {
    const [org] = await db
      .select()
      .from(organisations)
      .where(eq(organisations.id, params.payeeId))
      .limit(1);

    if (!org) {
      throw new AppError('NOT_FOUND', 'Organisation not found.', 404);
    }
    if (org.verificationStatus !== 'APPROVED') {
      await recordAuditLog({
        actorUserId: params.actorUserId,
        action: 'PAYOUT_HELD_UNVERIFIED',
        targetType: 'ORGANISATION',
        targetId: params.payeeId,
        reason: `Business KYC verification status is ${org.verificationStatus}`,
      });
      throw new AppError(
        'VERIFICATION_INCOMPLETE',
        `Payout held: business KYC verification is incomplete (${org.verificationStatus}).`,
        403
      );
    }
    return;
  }

  const [creator] = await db
    .select()
    .from(creatorProfiles)
    .where(eq(creatorProfiles.id, params.payeeId))
    .limit(1);

  if (!creator || creator.status !== 'APPROVED') {
    throw new AppError('FORBIDDEN', 'Only approved creators can request withdrawals.', 403);
  }

  const openDisputes = await db
    .select({ id: moderationCases.id, reason: moderationCases.reason })
    .from(moderationCases)
    .where(
      and(
        inArray(moderationCases.category, ['DELIVERABLE_DISPUTE', 'DISPUTE']),
        eq(moderationCases.subjectId, params.payeeId),
        notInArray(moderationCases.status, ['DECIDED', 'CLOSED'])
      )
    )
    .limit(1);

  if (openDisputes.length > 0) {
    await recordAuditLog({
      actorUserId: params.actorUserId,
      action: 'PAYOUT_HELD_DISPUTE',
      targetType: 'CREATOR_PROFILE',
      targetId: params.payeeId,
      reason: openDisputes[0]!.reason,
      metadata: { caseId: openDisputes[0]!.id },
    });
    throw new AppError(
      'DISPUTE_HOLD',
      `Payout held pending deliverable dispute review (case ${openDisputes[0]!.id}).`,
      409
    );
  }
}

export async function requestCreatorWithdrawal(params: {
  creatorId: string;
  actorUserId: string;
  amountPaise: number;
}) {
  if (!Number.isInteger(params.amountPaise) || params.amountPaise < 20_000) {
    throw new AppError(
      'PAYOUT_BELOW_MINIMUM',
      'Minimum withdrawal request is ₹200 (20000 paise).',
      400
    );
  }

  await assertPayeeEligibleForPayout({
    payeeType: 'CREATOR',
    payeeId: params.creatorId,
    actorUserId: params.actorUserId,
  });

  const db = getDb();
  const [payout] = await db
    .insert(fourEyesPayouts)
    .values({
      payeeType: 'CREATOR',
      payeeId: params.creatorId,
      amountPaise: params.amountPaise,
      status: 'PENDING_FIRST_APPROVAL',
      requestedByUserId: params.actorUserId,
    })
    .returning();

  await recordAuditLog({
    actorUserId: params.actorUserId,
    action: 'CREATOR_WITHDRAWAL_REQUESTED',
    targetType: 'FOUR_EYES_PAYOUT',
    targetId: payout!.id,
    metadata: { creatorId: params.creatorId, amountPaise: params.amountPaise },
  });

  return payout!;
}

export async function requestOrganisationPayout(params: {
  organisationId: string;
  actorUserId: string;
  amountPaise: number;
}) {
  if (!Number.isInteger(params.amountPaise) || params.amountPaise <= 0) {
    throw new AppError('VALIDATION_ERROR', 'Payout amountPaise must be a positive integer.', 400);
  }

  await assertPayeeEligibleForPayout({
    payeeType: 'ORGANISATION',
    payeeId: params.organisationId,
    actorUserId: params.actorUserId,
  });

  const db = getDb();
  const [payout] = await db
    .insert(fourEyesPayouts)
    .values({
      payeeType: 'ORGANISATION',
      payeeId: params.organisationId,
      amountPaise: params.amountPaise,
      status: 'PENDING_FIRST_APPROVAL',
      requestedByUserId: params.actorUserId,
    })
    .returning();

  await recordAuditLog({
    actorUserId: params.actorUserId,
    action: 'ORG_PAYOUT_REQUESTED',
    targetType: 'FOUR_EYES_PAYOUT',
    targetId: payout!.id,
    metadata: { organisationId: params.organisationId, amountPaise: params.amountPaise },
  });

  return payout!;
}
