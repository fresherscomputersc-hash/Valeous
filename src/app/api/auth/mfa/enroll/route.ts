import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { enforcePersistentRateLimit } from '@/lib/rate-limit';
import { getRequestMeta, verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { enrollTotpMfa } from '@/server/services/auth.service';

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const meta = await getRequestMeta(request);
    const actor = await requireActor(request);
    await enforcePersistentRateLimit({
      namespace: 'auth:mfa:enroll',
      key: `${actor.user.id}:${meta.ipAddress}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    const result = await enrollTotpMfa(actor.user.id);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
