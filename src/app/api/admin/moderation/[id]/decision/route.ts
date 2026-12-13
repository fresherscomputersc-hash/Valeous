import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireAdmin } from '@/server/permissions/rbac';
import { decideModerationCase } from '@/server/services/admin.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const admin = await requireAdmin(request);
    const { id } = await context.params;
    const body = (await request.json()) as { decision?: string };
    if (!body.decision) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'decision is required' } },
        { status: 400 }
      );
    }
    const updated = await decideModerationCase({
      caseId: id,
      adminUserId: admin.user.id,
      decision: body.decision,
    });
    return NextResponse.json({ case: updated });
  } catch (err) {
    return toErrorResponse(err);
  }
}
