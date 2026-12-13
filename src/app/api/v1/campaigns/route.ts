import { NextRequest, NextResponse } from 'next/server';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { AppError, toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { getDb } from '@/server/db';
import { campaigns, memberships } from '@/server/db/schema';
import { requireActor, requireOrgRole } from '@/server/permissions/rbac';
import { createCampaign } from '@/server/services/campaign.service';

const createCampaignRouteSchema = z.object({
  organisationId: z.string().uuid('organisationId must be a valid UUID'),
});

export async function GET(request: NextRequest) {
  try {
    const actor = await requireActor(request);
    const db = getDb();

    if (actor.user.role === 'ADMIN') {
      const items = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt)).limit(50);
      return NextResponse.json({ campaigns: items });
    }

    if (actor.user.role === 'BUSINESS') {
      const orgRows = await db
        .select({ organisationId: memberships.organisationId })
        .from(memberships)
        .where(
          and(eq(memberships.userId, actor.user.id), eq(memberships.status, 'ACTIVE'))
        );
      const orgIds = Array.from(new Set(orgRows.map((r) => r.organisationId)));
      const items =
        orgIds.length === 0
          ? []
          : await db
              .select()
              .from(campaigns)
              .where(inArray(campaigns.organisationId, orgIds))
              .orderBy(desc(campaigns.createdAt))
              .limit(50);
      return NextResponse.json({ campaigns: items });
    }

    if (actor.user.role === 'INFLUENCER') {
      const items = await db
        .select()
        .from(campaigns)
        .where(eq(campaigns.status, 'ACTIVE'))
        .orderBy(desc(campaigns.createdAt))
        .limit(50);
      return NextResponse.json({ campaigns: items });
    }

    throw new AppError('FORBIDDEN', 'Campaign workspace access is restricted.', 403);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const rawBody = (await request.json()) as Record<string, unknown>;
    const { organisationId } = createCampaignRouteSchema.parse(rawBody);
    const actor = await requireOrgRole(['ORG_OWNER', 'BRANCH_MANAGER'], organisationId, null, request);
    const campaign = await createCampaign(actor.user.id, rawBody);
    return NextResponse.json({ campaign }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
