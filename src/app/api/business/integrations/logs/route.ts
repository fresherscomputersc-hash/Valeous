import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { requireBusiness } from '@/server/permissions/rbac';
import { listStoreWebhookLogs } from '@/server/services/sales-wallet.service';

export async function GET(request: NextRequest) {
  try {
    const actor = await requireBusiness(request);
    const limitParam = Number(request.nextUrl.searchParams.get('limit') ?? 50);
    const logs = await listStoreWebhookLogs(
      actor.businessProfile.id,
      Number.isFinite(limitParam) ? limitParam : 50
    );
    return NextResponse.json({ logs });
  } catch (err) {
    return toErrorResponse(err);
  }
}
