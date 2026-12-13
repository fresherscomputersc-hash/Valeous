import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { respondToCustomerNeed } from '@/server/services/passport.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const { id } = await context.params;
    const body = (await request.json()) as {
      responderType?: 'BUSINESS' | 'CREATOR';
      responderId?: string;
      productId?: string;
      message?: string;
      offeredPricePaise?: number;
    };
    if (!body.responderType || !body.responderId || !body.message) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'responderType, responderId, and message are required' } },
        { status: 400 }
      );
    }
    const response = await respondToCustomerNeed({
      needId: id,
      responderType: body.responderType,
      responderId: body.responderId,
      actorUserId: actor.user.id,
      productId: body.productId,
      message: body.message,
      offeredPricePaise: body.offeredPricePaise,
    });
    return NextResponse.json({ response }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
