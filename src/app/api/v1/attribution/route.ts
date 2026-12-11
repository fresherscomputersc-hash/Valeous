import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { recordAttributionEvent } from '@/server/services/campaign.service';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      creatorId?: string;
      campaignId?: string;
      code?: string;
      eventType?: 'click' | 'view' | 'code_used';
      sessionRef?: string;
      deviceHash?: string;
    };
    if (!body.creatorId || !body.eventType) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'creatorId and eventType are required' } },
        { status: 400 }
      );
    }
    const event = await recordAttributionEvent({
      creatorId: body.creatorId,
      campaignId: body.campaignId,
      code: body.code,
      eventType: body.eventType,
      sessionRef: body.sessionRef,
      deviceHash: body.deviceHash,
    });
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
