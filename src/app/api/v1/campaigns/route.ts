import { NextRequest, NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { getDb } from '@/server/db';
import { campaigns } from '@/server/db/schema';
import { requireOrgRole } from '@/server/permissions/rbac';
import { createCampaign } from '@/server/services/campaign.service';

export async function GET() {
  try {
    const db = getDb();
    const items = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt)).limit(50);
    return NextResponse.json({ campaigns: items });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const body = (await request.json()) as { organisationId?: string };
    if (!body.organisationId) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'organisationId is required' } },
        { status: 400 }
      );
    }
    const actor = await requireOrgRole(['ORG_OWNER', 'BRANCH_MANAGER'], body.organisationId, null, request);
    const campaign = await createCampaign(actor.user.id, body);
    return NextResponse.json({ campaign }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
