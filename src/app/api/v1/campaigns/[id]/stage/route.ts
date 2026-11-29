import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { campaignStageEnum, type CampaignStage } from '@/server/db/schema';
import { requireActor } from '@/server/permissions/rbac';
import { advanceCampaignStage } from '@/server/services/campaign.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const { id } = await context.params;
    const body = (await request.json()) as { toStage?: string };
    if (!body.toStage || !campaignStageEnum.includes(body.toStage as CampaignStage)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Valid toStage is required' } },
        { status: 400 }
      );
    }
    const campaign = await advanceCampaignStage({
      campaignId: id,
      toStage: body.toStage as CampaignStage,
      actorUserId: actor.user.id,
    });
    return NextResponse.json({ campaign });
  } catch (err) {
    return toErrorResponse(err);
  }
}
