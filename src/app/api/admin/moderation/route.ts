import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireAdmin } from '@/server/permissions/rbac';
import { createModerationCase, listModerationCases } from '@/server/services/admin.service';

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const cases = await listModerationCases();
    return NextResponse.json({ cases });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    await requireAdmin(request);
    const body = (await request.json()) as {
      category?: string;
      priority?: 'P1' | 'P2' | 'P3' | 'P4';
      subjectType?: string;
      subjectId?: string;
      reason?: string;
    };
    if (!body.category || !body.subjectType || !body.subjectId || !body.reason) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'category, subjectType, subjectId, and reason are required' } },
        { status: 400 }
      );
    }
    const item = await createModerationCase({
      category: body.category,
      priority: body.priority,
      subjectType: body.subjectType,
      subjectId: body.subjectId,
      reason: body.reason,
    });
    return NextResponse.json({ case: item }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
