import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { requireActor } from '@/server/permissions/rbac';
import { getReservationSummary } from '@/server/services/reservation.service';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const actor = await requireActor(request);
    const summary = await getReservationSummary(id, actor.user.id);
    return NextResponse.json(summary);
  } catch (err) {
    return toErrorResponse(err);
  }
}
