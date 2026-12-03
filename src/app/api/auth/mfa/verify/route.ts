import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { enforcePersistentRateLimit } from '@/lib/rate-limit';
import { getRequestMeta, verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { verifyTotpMfa } from '@/server/services/auth.service';

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const meta = await getRequestMeta(request);
    const actor = await requireActor(request);
    await enforcePersistentRateLimit({
      namespace: 'auth:mfa:verify',
      key: `${actor.user.id}:${meta.ipAddress}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    const body = await request.json();
    const result = await verifyTotpMfa(actor.user.id, body);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
