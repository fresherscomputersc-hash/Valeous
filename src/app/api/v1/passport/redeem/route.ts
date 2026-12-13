import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireCustomer } from '@/server/permissions/rbac';
import { redeemOfferClaimAtomic } from '@/server/services/passport.service';

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireCustomer(request);
    const body = (await request.json()) as { claimId?: string; bookingRef?: string };
    if (!body.claimId) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'claimId is required' } },
        { status: 400 }
      );
    }
    const result = await redeemOfferClaimAtomic({
      claimId: body.claimId,
      customerId: actor.customerProfile.id,
      actorUserId: actor.user.id,
      bookingRef: body.bookingRef,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
