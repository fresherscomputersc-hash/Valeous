import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { listItemReviews, upsertReview } from '@/server/services/engagement.service';

export async function GET(request: NextRequest) {
  try {
    const itemType = request.nextUrl.searchParams.get('itemType') ?? '';
    const itemId = request.nextUrl.searchParams.get('itemId') ?? '';
    const data = await listItemReviews(itemType, itemId);
    return NextResponse.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const body = await request.json();
    const review = await upsertReview(actor.user.id, body);
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
