import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { AppError, toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { getDb } from '@/server/db';
import { creatorProfiles } from '@/server/db/schema';
import { requireActor } from '@/server/permissions/rbac';
import { listCreatorContent, publishCreatorContent } from '@/server/services/creator.service';

export async function GET(request: NextRequest) {
  try {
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
    const items = await listCreatorContent(creator.id);
    return NextResponse.json({ content: items });
  } catch (err) {
    return toErrorResponse(err);
  }
}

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
    const body = await request.json();
    const content = await publishCreatorContent(creator.id, actor.user.id, body);
    return NextResponse.json({ content }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
