import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { AppError, toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { getDb } from '@/server/db';
import { creatorProfiles } from '@/server/db/schema';
import { requireActor } from '@/server/permissions/rbac';
import { requestCreatorWithdrawal } from '@/server/services/passport.service';

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const db = getDb();
    const [creator] = await db
      .select()
      .from(creatorProfiles)
      .where(eq(creatorProfiles.userId, actor.user.id))
      .limit(1);
    if (!creator) {
      throw new AppError('NOT_FOUND', 'Creator profile not found.', 404);
    }
    const body = (await request.json()) as { amountPaise?: number };
    const payout = await requestCreatorWithdrawal({
      creatorId: creator.id,
      actorUserId: actor.user.id,
      amountPaise: Number(body.amountPaise ?? 0),
    });
    return NextResponse.json({ payout }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
