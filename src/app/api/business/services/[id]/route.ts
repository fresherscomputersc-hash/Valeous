import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireBusiness } from '@/server/permissions/rbac';
import { updateService } from '@/server/services/catalogue.service';
import { ensureBusinessOrganisationId } from '@/server/services/organisation.service';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const { id } = await context.params;
    const actor = await requireBusiness(request);
    const organisationId = await ensureBusinessOrganisationId(
      actor.user.id,
      actor.businessProfile.brandName
    );
    const body = await request.json();
    const service = await updateService(actor.user.id, id, body, organisationId);
    return NextResponse.json({ service });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    verifyMutationOrigin(request);
    const { id } = await context.params;
    const actor = await requireBusiness(request);
    const organisationId = await ensureBusinessOrganisationId(
      actor.user.id,
      actor.businessProfile.brandName
    );
    const service = await updateService(
      actor.user.id,
      id,
      { status: 'ARCHIVED' },
      organisationId
    );
    return NextResponse.json({ service });
  } catch (err) {
    return toErrorResponse(err);
  }
}
