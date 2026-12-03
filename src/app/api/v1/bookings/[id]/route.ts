import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { assertBookingAccess, requireActor } from '@/server/permissions/rbac';
import { getBookingWithEvents } from '@/server/services/booking.service';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireActor(request);
    const { id } = await context.params;
    const result = await getBookingWithEvents(id);
    await assertBookingAccess({
      actor,
      booking: result.booking,
      allowCustomerOwner: true,
      allowedOrgRoles: ['ORG_OWNER', 'BRANCH_MANAGER', 'STAFF', 'FINANCE', 'READ_ONLY_ANALYST'],
      attemptLabel: 'READ_BOOKING',
    });
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
