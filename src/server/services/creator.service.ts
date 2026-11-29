import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import {
  creatorContent,
  creatorProfiles,
  proofTypeEnum,
  verificationRecords,
} from '@/server/db/schema';
import { recordAuditLog } from '@/server/audit/audit.service';

export const MIN_CREATOR_FOLLOWERS = 5000;

const applyCreatorSchema = z.object({
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{3,40}$/),
  displayName: z.string().trim().min(2).max(80),
  bio: z.string().trim().min(10).max(1000),
  followerCount: z.coerce.number().int().min(0),
  evidenceRef: z.string().trim().min(3).max(500),
  exceptionFlag: z.boolean().default(false),
});

const createContentSchema = z.object({
  serviceId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(3).max(160),
  caption: z.string().trim().min(5).max(2000),
  mediaUrl: z.string().trim().max(500).optional().nullable(),
  proofType: z.enum(proofTypeEnum),
  evidenceRef: z.string().trim().max(500).optional().nullable(),
});

export async function applyAsCreator(userId: string, rawInput: unknown) {
  const parsed = applyCreatorSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid creator application.',
      400
    );
  }

  const d = parsed.data;
  if (d.followerCount < MIN_CREATOR_FOLLOWERS && !d.exceptionFlag) {
    throw new AppError(
      'VALIDATION_ERROR',
      `Minimum ${MIN_CREATOR_FOLLOWERS} social followers required for creator onboarding.`,
      400
    );
  }

  const db = getDb();
  return db.transaction(async (tx) => {
    const [profile] = await tx
      .insert(creatorProfiles)
      .values({
        userId,
        handle: d.handle,
        displayName: d.displayName,
        bio: d.bio,
        followerCount: d.followerCount,
        verifiedFollowers: 0,
        status: 'PENDING',
        exceptionFlag: d.exceptionFlag,
      })
      .returning();

    const [verification] = await tx
      .insert(verificationRecords)
      .values({
        subjectType: 'CREATOR',
        subjectId: profile!.id,
        kind: 'follower',
        status: 'PENDING',
        evidenceRef: d.evidenceRef,
      })
      .returning();

    await recordAuditLog(
      {
        actorUserId: userId,
        action: 'CREATOR_APPLICATION_SUBMITTED',
        targetType: 'CREATOR_PROFILE',
        targetId: profile!.id,
        metadata: { followerCount: d.followerCount },
      },
      tx
    );

    return { profile: profile!, verification: verification! };
  });
}

export async function verifyCreatorApplication(params: {
  adminUserId: string;
  creatorId: string;
  verifiedFollowers: number;
  decision: 'APPROVED' | 'REJECTED';
  reason: string;
}) {
  const db = getDb();
  const nowIso = new Date().toISOString();

  return db.transaction(async (tx) => {
    const [creator] = await tx
      .select()
      .from(creatorProfiles)
      .where(eq(creatorProfiles.id, params.creatorId))
      .limit(1);

    if (!creator) {
      throw new AppError('NOT_FOUND', 'Creator profile not found.', 404);
    }

    if (
      params.decision === 'APPROVED' &&
      params.verifiedFollowers < MIN_CREATOR_FOLLOWERS &&
      !creator.exceptionFlag
    ) {
      throw new AppError(
        'VALIDATION_ERROR',
        `Cannot approve creator below ${MIN_CREATOR_FOLLOWERS} verified followers.`,
        400
      );
    }

    const [updated] = await tx
      .update(creatorProfiles)
      .set({
        verifiedFollowers: params.verifiedFollowers,
        verifiedAt: params.decision === 'APPROVED' ? nowIso : null,
        status: params.decision,
        updatedAt: nowIso,
      })
      .where(eq(creatorProfiles.id, params.creatorId))
      .returning();

    await recordAuditLog(
      {
        actorUserId: params.adminUserId,
        action: `CREATOR_${params.decision}`,
        targetType: 'CREATOR_PROFILE',
        targetId: params.creatorId,
        reason: params.reason,
        metadata: { verifiedFollowers: params.verifiedFollowers },
      },
      tx
    );

    return updated!;
  });
}

export async function publishCreatorContent(creatorId: string, actorUserId: string, rawInput: unknown) {
  const parsed = createContentSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ||
        'Recommendation must include a valid proof_type (Visited, Researched, Gifted, Paid).',
      400
    );
  }

  const d = parsed.data;
  const db = getDb();
  const [content] = await db
    .insert(creatorContent)
    .values({
      creatorId,
      serviceId: d.serviceId ?? null,
      title: d.title,
      caption: d.caption,
      mediaUrl: d.mediaUrl ?? null,
      proofType: d.proofType,
      evidenceRef: d.evidenceRef ?? null,
      moderationStatus: 'PENDING',
    })
    .returning();

  await recordAuditLog({
    actorUserId,
    action: 'CREATOR_CONTENT_PUBLISHED',
    targetType: 'CREATOR_CONTENT',
    targetId: content!.id,
    metadata: { creatorId, proofType: d.proofType },
  });

  return content!;
}

export async function listCreatorContent(creatorId: string) {
  const db = getDb();
  return db
    .select()
    .from(creatorContent)
    .where(eq(creatorContent.creatorId, creatorId))
    .orderBy(desc(creatorContent.createdAt));
}
