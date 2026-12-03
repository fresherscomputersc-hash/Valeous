import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { toErrorResponse } from '@/lib/errors';
import { enforcePersistentRateLimit } from '@/lib/rate-limit';
import { getRequestMeta, verifyMutationOrigin } from '@/server/auth/session';
import { requireActor } from '@/server/permissions/rbac';
import { recordAttributionEvent } from '@/server/services/campaign.service';

const attributionSchema = z.object({
  creatorId: z.string().uuid('creatorId must be a valid UUID'),
  campaignId: z.string().uuid('campaignId must be a valid UUID').optional(),
  code: z.string().trim().min(2).max(32).optional(),
  eventType: z.enum(['click', 'view', 'code_used']),
  sessionRef: z.string().trim().max(128).optional(),
  deviceHash: z.string().trim().max(128).optional(),
});

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const meta = await getRequestMeta(request);
    await enforcePersistentRateLimit({
      namespace: 'v1:attribution',
      key: meta.ipAddress,
      limit: 60,
      windowMs: 60 * 1000,
    });

    const parsed = attributionSchema.parse(await request.json());
    if (parsed.eventType === 'code_used') {
      await requireActor(request);
    }

    const event = await recordAttributionEvent(parsed);
    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
