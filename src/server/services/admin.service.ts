import { desc, eq } from 'drizzle-orm';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import {
  fourEyesPayouts,
  moderationCases,
  users,
} from '@/server/db/schema';
import { recordAuditLog } from '@/server/audit/audit.service';
import { createUserNotification } from '@/server/services/notification.service';
import { assertPayeeEligibleForPayout } from '@/server/services/passport.service';

export const FOUR_EYES_THRESHOLD_PAISE = 100_000; // ₹1,000

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const head = local.slice(0, 2);
  return `${head}***@${domain}`;
}

export function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  if (phone.length <= 4) return '****';
  return `${phone.slice(0, 3)}******${phone.slice(-4)}`;
}

export async function listMaskedAdminUsers() {
  const db = getDb();
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      phone: users.phone,
      displayName: users.displayName,
      role: users.role,
      status: users.status,
      mfaEnabled: users.mfaEnabled,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(100);

  return rows.map((u) => ({
    ...u,
    email: maskEmail(u.email),
    phone: maskPhone(u.phone),
  }));
}

export async function revealAdminUserPii(
  adminUserId: string,
  targetUserId: string,
  reason: string
) {
  if (!reason || reason.trim().length < 5) {
    throw new AppError('VALIDATION_ERROR', 'A valid reason (min 5 chars) is required to reveal PII.', 400);
  }
  const db = getDb();
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      phone: users.phone,
      displayName: users.displayName,
    })
    .from(users)
    .where(eq(users.id, targetUserId))
    .limit(1);

  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found.', 404);
  }

  await recordAuditLog({
    actorUserId: adminUserId,
    action: 'ADMIN_PII_REVEALED',
    targetType: 'USER',
    targetId: targetUserId,
    reason,
  });

  return user;
}

export async function approveFourEyesPayout(params: {
  payoutId: string;
  adminUserId: string;
  providerRef?: string | null;
}) {
  const db = getDb();
  const nowIso = new Date().toISOString();

  return db.transaction(async (tx) => {
    const [payout] = await tx
      .select()
      .from(fourEyesPayouts)
      .where(eq(fourEyesPayouts.id, params.payoutId))
      .limit(1);

    if (!payout) {
      throw new AppError('NOT_FOUND', 'Payout request not found.', 404);
    }

    if (payout.requestedByUserId === params.adminUserId) {
      throw new AppError('FORBIDDEN', 'Requester cannot approve their own payout.', 403);
    }

    await assertPayeeEligibleForPayout({
      payeeType: payout.payeeType as 'CREATOR' | 'ORGANISATION',
      payeeId: payout.payeeId,
      actorUserId: params.adminUserId,
    });

    const requiresFourEyes = payout.amountPaise >= FOUR_EYES_THRESHOLD_PAISE;

    if (payout.status === 'PENDING_FIRST_APPROVAL') {
      const nextStatus = requiresFourEyes ? 'PENDING_SECOND_APPROVAL' : 'APPROVED';
      const [updated] = await tx
        .update(fourEyesPayouts)
        .set({
          firstApprovedByUserId: params.adminUserId,
          status: nextStatus,
          updatedAt: nowIso,
        })
        .where(eq(fourEyesPayouts.id, payout.id))
        .returning();

      await recordAuditLog(
        {
          actorUserId: params.adminUserId,
          action: 'PAYOUT_FIRST_APPROVAL',
          targetType: 'FOUR_EYES_PAYOUT',
          targetId: payout.id,
          metadata: { amountPaise: payout.amountPaise, nextStatus },
        },
        tx
      );

      return updated!;
    }

    if (payout.status === 'PENDING_SECOND_APPROVAL') {
      if (payout.firstApprovedByUserId === params.adminUserId) {
        throw new AppError(
          'FORBIDDEN',
          'Four-eyes rule: a different authorised admin must perform the second approval.',
          403
        );
      }

      const [updated] = await tx
        .update(fourEyesPayouts)
        .set({
          secondApprovedByUserId: params.adminUserId,
          status: 'PAID',
          providerRef: params.providerRef ?? `utr_${payout.id.slice(0, 8)}`,
          updatedAt: nowIso,
        })
        .where(eq(fourEyesPayouts.id, payout.id))
        .returning();

      await recordAuditLog(
        {
          actorUserId: params.adminUserId,
          action: 'PAYOUT_SECOND_APPROVAL_PAID',
          targetType: 'FOUR_EYES_PAYOUT',
          targetId: payout.id,
          metadata: {
            amountPaise: payout.amountPaise,
            firstApprover: payout.firstApprovedByUserId,
            secondApprover: params.adminUserId,
          },
        },
        tx
      );

      await createUserNotification(
        {
          userId: payout.requestedByUserId,
          type: 'PAYOUT_PAID',
          title: 'Payout Approved & Released',
          body: `Your payout of ₹${(payout.amountPaise / 100).toFixed(2)} has been released.`,
          href: '/creator/earnings',
        },
        tx
      );

      return updated!;
    }

    throw new AppError(
      'ALREADY_PROCESSED',
      `Payout is already in status ${payout.status}.`,
      409
    );
  });
}

export async function createModerationCase(params: {
  category: string;
  priority?: 'P1' | 'P2' | 'P3' | 'P4';
  subjectType: string;
  subjectId: string;
  reason: string;
}) {
  const db = getDb();
  const [item] = await db
    .insert(moderationCases)
    .values({
      category: params.category,
      priority: params.priority ?? 'P3',
      subjectType: params.subjectType,
      subjectId: params.subjectId,
      reason: params.reason,
      status: 'NEW',
    })
    .returning();

  return item!;
}

export async function listModerationCases() {
  const db = getDb();
  return db
    .select()
    .from(moderationCases)
    .orderBy(desc(moderationCases.createdAt))
    .limit(100);
}

export async function decideModerationCase(params: {
  caseId: string;
  adminUserId: string;
  decision: string;
}) {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const [updated] = await db
    .update(moderationCases)
    .set({
      status: 'DECIDED',
      decision: params.decision,
      decidedByUserId: params.adminUserId,
      decidedAt: nowIso,
      updatedAt: nowIso,
    })
    .where(eq(moderationCases.id, params.caseId))
    .returning();

  if (!updated) {
    throw new AppError('NOT_FOUND', 'Moderation case not found.', 404);
  }

  await recordAuditLog({
    actorUserId: params.adminUserId,
    action: 'MODERATION_CASE_DECIDED',
    targetType: 'MODERATION_CASE',
    targetId: params.caseId,
    reason: params.decision,
  });

  return updated;
}
