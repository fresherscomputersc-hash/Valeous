import { NextRequest } from 'next/server';
import { redirect } from 'next/navigation';
import { and, eq, isNull, or } from 'drizzle-orm';
import { AppError } from '@/lib/errors';
import { getDb } from '@/server/db';
import { memberships, type OrgRole } from '@/server/db/schema';
import {
  getCurrentActor,
  resolveActorFromRequest,
  type AuthenticatedActor,
} from '@/server/auth/session';
import { recordAuditLog } from '@/server/audit/audit.service';

export async function requireActor(request?: NextRequest): Promise<AuthenticatedActor> {
  const actor = request
    ? await resolveActorFromRequest(request)
    : await getCurrentActor();

  if (!actor) {
    if (!request) {
      redirect('/login');
    }
    throw new AppError('UNAUTHENTICATED', 'Please sign in to continue.', 401);
  }

  if (actor.user.status !== 'ACTIVE') {
    if (!request) {
      redirect('/login');
    }
    throw new AppError('ACCOUNT_SUSPENDED', 'Your account is currently suspended.', 403);
  }

  return actor;
}

export async function requireBusiness(request?: NextRequest): Promise<
  AuthenticatedActor & {
    businessProfile: NonNullable<AuthenticatedActor['businessProfile']>;
  }
> {
  const actor = await requireActor(request);
  if (actor.user.role !== 'BUSINESS' || !actor.businessProfile) {
    if (!request) {
      redirect('/');
    }
    throw new AppError('FORBIDDEN', 'Business account access is required.', 403);
  }
  return actor as AuthenticatedActor & {
    businessProfile: NonNullable<AuthenticatedActor['businessProfile']>;
  };
}

export async function requireInfluencer(request?: NextRequest): Promise<
  AuthenticatedActor & {
    influencerProfile: NonNullable<AuthenticatedActor['influencerProfile']>;
  }
> {
  const actor = await requireActor(request);
  if (actor.user.role !== 'INFLUENCER' || !actor.influencerProfile) {
    if (!request) {
      redirect('/');
    }
    throw new AppError('FORBIDDEN', 'Influencer account access is required.', 403);
  }
  return actor as AuthenticatedActor & {
    influencerProfile: NonNullable<AuthenticatedActor['influencerProfile']>;
  };
}

export async function requireCustomer(request?: NextRequest): Promise<
  AuthenticatedActor & {
    customerProfile: NonNullable<AuthenticatedActor['customerProfile']>;
  }
> {
  const actor = await requireActor(request);
  if (actor.user.role !== 'CUSTOMER' || !actor.customerProfile) {
    if (!request) {
      redirect('/');
    }
    throw new AppError('FORBIDDEN', 'Customer account access is required.', 403);
  }
  return actor as AuthenticatedActor & {
    customerProfile: NonNullable<AuthenticatedActor['customerProfile']>;
  };
}

export async function requireAdmin(request?: NextRequest): Promise<AuthenticatedActor> {
  const actor = await requireActor(request);
  if (actor.user.role !== 'ADMIN') {
    if (!request) {
      redirect('/');
    }
    throw new AppError('FORBIDDEN', 'Administrator permissions are required.', 403);
  }
  return actor;
}

export async function requireOrgRole(
  allowedRoles: readonly OrgRole[],
  organisationId: string,
  branchId?: string | null,
  request?: NextRequest
): Promise<AuthenticatedActor> {
  const actor = await requireActor(request);
  if (actor.user.role === 'ADMIN') {
    return actor;
  }

  const db = getDb();
  const branchCondition = branchId
    ? or(eq(memberships.branchId, branchId), isNull(memberships.branchId))
    : isNull(memberships.branchId);

  const rows = await db
    .select()
    .from(memberships)
    .where(
      and(
        eq(memberships.userId, actor.user.id),
        eq(memberships.organisationId, organisationId),
        eq(memberships.status, 'ACTIVE'),
        branchCondition
      )
    );

  const authorized = rows.some((row) => allowedRoles.includes(row.orgRole as OrgRole));
  if (!authorized) {
    throw new AppError(
      'FORBIDDEN',
      'You do not have the required organisation or branch permissions.',
      403
    );
  }

  return actor;
}

export async function isOrgMemberWithRole(
  userId: string,
  organisationId: string,
  allowedRoles: readonly OrgRole[],
  branchId?: string | null
): Promise<boolean> {
  const db = getDb();
  const branchCondition = branchId
    ? or(eq(memberships.branchId, branchId), isNull(memberships.branchId))
    : undefined;

  const whereClause = branchCondition
    ? and(
        eq(memberships.userId, userId),
        eq(memberships.organisationId, organisationId),
        eq(memberships.status, 'ACTIVE'),
        branchCondition
      )
    : and(
        eq(memberships.userId, userId),
        eq(memberships.organisationId, organisationId),
        eq(memberships.status, 'ACTIVE')
      );

  const rows = await db.select().from(memberships).where(whereClause);
  return rows.some((row) => allowedRoles.includes(row.orgRole as OrgRole));
}

export async function assertBookingAccess(params: {
  actor: AuthenticatedActor;
  booking: { id: string; userId: string; organisationId: string; branchId: string | null };
  allowCustomerOwner: boolean;
  allowedOrgRoles: readonly OrgRole[];
  attemptLabel: string;
}): Promise<void> {
  if (params.actor.user.role === 'ADMIN') return;
  if (params.allowCustomerOwner && params.booking.userId === params.actor.user.id) return;

  const isOrgAuthorized = await isOrgMemberWithRole(
    params.actor.user.id,
    params.booking.organisationId,
    params.allowedOrgRoles,
    params.booking.branchId
  );

  if (isOrgAuthorized) return;

  await recordAuditLog({
    actorUserId: params.actor.user.id,
    action: 'IDOR_ATTEMPT_BLOCKED',
    targetType: 'BOOKING',
    targetId: params.booking.id,
    metadata: {
      attempt: params.attemptLabel,
      targetOrgId: params.booking.organisationId,
    },
  });

  throw new AppError('FORBIDDEN', 'You do not have access to this booking.', 403);
}
