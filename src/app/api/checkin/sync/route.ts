import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { syncOfflineCheckins, type OfflineScanInput } from '@/server/services/qr.service';

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireActor(request);
    const body = (await request.json()) as { scans?: OfflineScanInput[] };
    if (!body.scans || !Array.isArray(body.scans)) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'scans array is required' } },
        { status: 400 }
      );
    }
    const result = await syncOfflineCheckins(body.scans, actor.user.id);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
