import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { listSavedItems, saveItem, unsaveItem } from '@/server/services/engagement.service';

export async function GET(request: NextRequest) {
  try {
    const actor = await requireActor(request);
    const items = await listSavedItems(actor.user.id);
    return NextResponse.json({ items });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const body = await request.json();
    const item = await saveItem(actor.user.id, body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const itemType = request.nextUrl.searchParams.get('itemType');
    const itemId = request.nextUrl.searchParams.get('itemId');
    const payload =
      itemType && itemId ? { itemType, itemId } : await request.json().catch(() => ({}));
    const result = await unsaveItem(actor.user.id, payload);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
