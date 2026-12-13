import { and, desc, eq, gte } from 'drizzle-orm';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import {
  attributionEvents,
  campaignCreators,
  campaigns,
  campaignStageEnum,
  creatorProfiles,
  memberships,
  type CampaignStage,
} from '@/server/db/schema';
import { recordAuditLog } from '@/server/audit/audit.service';

export const ALLOWED_CAMPAIGN_TRANSITIONS: Record<CampaignStage, readonly CampaignStage[]> = {
  Create: ['Publish'],
  Publish: ['Apply'],
  Apply: ['Select'],
  Select: ['Agree'],
  Agree: ['Submit'],
  Submit: ['Review'],
  Review: ['Revise', 'Complete'],
  Revise: ['Submit', 'Review'],
  Complete: ['Pay'],
  Pay: [],
};

const createCampaignSchema = z.object({
  organisationId: z.string().uuid(),
  title: z.string().trim().min(3).max(160),
  goal: z.string().trim().min(5).max(500),
  budgetPaise: z.coerce.number().int().positive(),
  outcomeMetric: z.enum(['BOOKINGS', 'REVENUE', 'CLICKS']).default('BOOKINGS'),
});

export async function createCampaign(actorUserId: string, rawInput: unknown) {
  const parsed = createCampaignSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid campaign details.',
      400
    );
  }

  const d = parsed.data;
  const db = getDb();
  const [campaign] = await db
    .insert(campaigns)
    .values({
      organisationId: d.organisationId,
      title: d.title,
      goal: d.goal,
      budgetPaise: d.budgetPaise,
      outcomeMetric: d.outcomeMetric,
      stage: 'Create',
      status: 'ACTIVE',
    })
    .returning();

  await recordAuditLog({
    actorUserId,
    action: 'CAMPAIGN_CREATED',
    targetType: 'CAMPAIGN',
    targetId: campaign!.id,
    metadata: { organisationId: d.organisationId, budgetPaise: d.budgetPaise },
  });

  return campaign!;
}

export async function advanceCampaignStage(params: {
  campaignId: string;
  toStage: CampaignStage;
  actorUserId: string;
}) {
  if (!campaignStageEnum.includes(params.toStage)) {
    throw new AppError('INVALID_STATE_TRANSITION', 'Invalid campaign stage.', 400);
  }

  const db = getDb();
  const [current] = await db
    .select()
    .from(campaigns)
    .where(eq(campaigns.id, params.campaignId))
    .limit(1);

  if (!current) {
    throw new AppError('NOT_FOUND', 'Campaign not found.', 404);
  }

  const fromStage = current.stage as CampaignStage;
  const allowed = ALLOWED_CAMPAIGN_TRANSITIONS[fromStage] ?? [];
  if (!allowed.includes(params.toStage)) {
    throw new AppError(
      'INVALID_STATE_TRANSITION',
      `Cannot advance campaign from "${fromStage}" to "${params.toStage}".`,
      409
    );
  }

  const [updated] = await db
    .update(campaigns)
    .set({ stage: params.toStage, updatedAt: new Date().toISOString() })
    .where(eq(campaigns.id, params.campaignId))
    .returning();

  await recordAuditLog({
    actorUserId: params.actorUserId,
    action: 'CAMPAIGN_STAGE_ADVANCED',
    targetType: 'CAMPAIGN',
    targetId: params.campaignId,
    metadata: { fromStage, toStage: params.toStage },
  });

  return updated!;
}

export async function applyToCampaign(params: {
  campaignId: string;
  creatorId: string;
  actorUserId: string;
  pitch: string;
  deliverables: string;
}) {
  const db = getDb();
  const [app] = await db
    .insert(campaignCreators)
    .values({
      campaignId: params.campaignId,
      creatorId: params.creatorId,
      pitch: params.pitch,
      deliverables: params.deliverables,
      status: 'APPLIED',
    })
    .returning();

  await recordAuditLog({
    actorUserId: params.actorUserId,
    action: 'CAMPAIGN_CREATOR_APPLIED',
    targetType: 'CAMPAIGN_CREATOR',
    targetId: app!.id,
    metadata: { campaignId: params.campaignId, creatorId: params.creatorId },
  });

  return app!;
}

export async function recordAttributionEvent(params: {
  creatorId: string;
  campaignId?: string | null;
  code?: string | null;
  eventType: 'click' | 'view' | 'code_used';
  sessionRef?: string | null;
  deviceHash?: string | null;
}) {
  const db = getDb();
  const [evt] = await db
    .insert(attributionEvents)
    .values({
      creatorId: params.creatorId,
      campaignId: params.campaignId ?? null,
      code: params.code ?? null,
      eventType: params.eventType,
      sessionRef: params.sessionRef ?? null,
      deviceHash: params.deviceHash ?? null,
    })
    .returning();

  return evt!;
}

/**
 * Resolves creator attribution for a booking with strict priority:
 * 1. Explicit referral code (`code_used`)
 * 2. Most recent qualifying click/view within window (default 30 days)
 * Blocks self-referrals (same user, org member, or same device hash).
 */
export async function resolveBookingAttribution(params: {
  bookingId: string;
  bookingUserId: string;
  bookingOrgId: string;
  explicitCode?: string | null;
  sessionRef?: string | null;
  deviceHash?: string | null;
  windowDays?: number;
}) {
  const db = getDb();
  const windowStart = new Date(
    Date.now() - (params.windowDays ?? 30) * 24 * 60 * 60 * 1000
  ).toISOString();

  let winningEvent = null;

  // Priority 1: Explicit code
  if (params.explicitCode) {
    const [codeEvent] = await db
      .select()
      .from(attributionEvents)
      .where(
        and(
          eq(attributionEvents.code, params.explicitCode),
          gte(attributionEvents.occurredAt, windowStart)
        )
      )
      .orderBy(desc(attributionEvents.occurredAt))
      .limit(1);
    if (codeEvent) winningEvent = codeEvent;
  }

  // Priority 2: Most recent qualifying click/view for this session
  if (!winningEvent && params.sessionRef) {
    const [clickEvent] = await db
      .select()
      .from(attributionEvents)
      .where(
        and(
          eq(attributionEvents.sessionRef, params.sessionRef),
          gte(attributionEvents.occurredAt, windowStart)
        )
      )
      .orderBy(desc(attributionEvents.occurredAt))
      .limit(1);
    if (clickEvent) winningEvent = clickEvent;
  }

  if (!winningEvent) {
    return null;
  }

  const [creator] = await db
    .select()
    .from(creatorProfiles)
    .where(eq(creatorProfiles.id, winningEvent.creatorId))
    .limit(1);

  if (!creator) {
    return null;
  }

  // Self-referral fraud checks (Ch. 10 & 14)
  if (creator.userId === params.bookingUserId) {
    throw new AppError(
      'SELF_REFERRAL_BLOCKED',
      'Creators cannot earn commission on their own bookings.',
      403
    );
  }

  if (params.deviceHash && winningEvent.deviceHash && params.deviceHash === winningEvent.deviceHash) {
    throw new AppError(
      'SELF_REFERRAL_BLOCKED',
      'Self-referral blocked: matching device signature.',
      403
    );
  }

  const [orgMember] = await db
    .select({ id: memberships.id })
    .from(memberships)
    .where(
      and(
        eq(memberships.userId, creator.userId),
        eq(memberships.organisationId, params.bookingOrgId),
        eq(memberships.status, 'ACTIVE')
      )
    )
    .limit(1);

  if (orgMember) {
    throw new AppError(
      'SELF_REFERRAL_BLOCKED',
      'Self-referral blocked: creator belongs to the booking business entity.',
      403
    );
  }

  const [bound] = await db
    .update(attributionEvents)
    .set({ bookingId: params.bookingId })
    .where(eq(attributionEvents.id, winningEvent.id))
    .returning();

  await recordAuditLog({
    actorUserId: params.bookingUserId,
    action: 'ATTRIBUTION_RESOLVED',
    targetType: 'BOOKING',
    targetId: params.bookingId,
    metadata: {
      winningEventId: winningEvent.id,
      winningCreatorId: winningEvent.creatorId,
      winningEventType: winningEvent.eventType,
      priorityRule:
        params.explicitCode && winningEvent.code === params.explicitCode
          ? 'EXPLICIT_CODE_PRIORITY'
          : 'MOST_RECENT_CLICK_IN_WINDOW',
    },
  });

  return bound!;
}
