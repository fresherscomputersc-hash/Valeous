import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { AppError, toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { getDb } from '@/server/db';
import { creatorProfiles } from '@/server/db/schema';
import { requireActor } from '@/server/permissions/rbac';
import { applyToCampaign } from '@/server/services/campaign.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const { id } = await context.params;
    const db = getDb();
    const [creator] = await db
      .select()
      .from(creatorProfiles)
      .where(eq(creatorProfiles.userId, actor.user.id))
      .limit(1);
    if (!creator) {
      throw new AppError('NOT_FOUND', 'Creator profile not found.', 404);
    }
    const body = (await request.json()) as { pitch?: string; deliverables?: string };
    const application = await applyToCampaign({
      campaignId: id,
      creatorId: creator.id,
      actorUserId: actor.user.id,
      pitch: body.pitch ?? '',
      deliverables: body.deliverables ?? '',
    });
    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
