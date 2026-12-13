import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireAdmin } from '@/server/permissions/rbac';
import { approveFourEyesPayout } from '@/server/services/admin.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const admin = await requireAdmin(request);
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { providerRef?: string };
    const payout = await approveFourEyesPayout({
      payoutId: id,
      adminUserId: admin.user.id,
      providerRef: body.providerRef,
    });
    return NextResponse.json({ payout });
  } catch (err) {
    return toErrorResponse(err);
  }
}
