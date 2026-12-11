import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { verifyMutationOrigin } from '@/server/auth/session';
import { requireBusiness } from '@/server/permissions/rbac';
import { createService, listBusinessServices } from '@/server/services/catalogue.service';
import { ensureBusinessOrganisationId } from '@/server/services/organisation.service';

export async function GET(request: NextRequest) {
  try {
    const actor = await requireBusiness(request);
    const organisationId = await ensureBusinessOrganisationId(
      actor.user.id,
      actor.businessProfile.brandName
    );
    const services = await listBusinessServices(organisationId);
    return NextResponse.json({
      services,
      organisationId,
      businessId: actor.businessProfile.id,
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    verifyMutationOrigin(request);
    const actor = await requireBusiness(request);
    const organisationId = await ensureBusinessOrganisationId(
      actor.user.id,
      actor.businessProfile.brandName
    );
    const body = await request.json();
    const service = await createService(actor.user.id, organisationId, body);
    return NextResponse.json(
      {
        service,
        organisationId,
        businessId: actor.businessProfile.id,
      },
      { status: 201 }
    );
  } catch (err) {
    return toErrorResponse(err);
  }
}
