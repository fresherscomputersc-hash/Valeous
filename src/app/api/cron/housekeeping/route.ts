import { timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getEnv, requireProductionSecret } from '@/lib/env';
import { AppError, toErrorResponse } from '@/lib/errors';
import { resolveActorFromRequest } from '@/server/auth/session';
import { runHousekeepingTasks } from '@/server/services/auth.service';

function constantTimeMatch(provided: string | null, expected: string): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  try {
    const env = getEnv();
    const cronHeader = request.headers.get('x-cron-secret');
    const actor = await resolveActorFromRequest(request);

    const cronSecret = cronHeader
      ? requireProductionSecret('CRON_SECRET', env.CRON_SECRET)
      : '';
    const authorizedByCron = constantTimeMatch(cronHeader, cronSecret);
    const authorizedByAdmin = actor?.user.role === 'ADMIN';

    if (!authorizedByCron && !authorizedByAdmin) {
      throw new AppError('FORBIDDEN', 'Valid cron secret or Admin role required.', 403);
    }

    const summary = await runHousekeepingTasks();
    return NextResponse.json({ status: 'ok', summary });
  } catch (err) {
    return toErrorResponse(err);
  }
}
