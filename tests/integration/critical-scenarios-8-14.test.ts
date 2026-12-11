import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb } from '@/server/db';
import {
  attributionEvents,
  auditLogs,
  bookingEvents,
  bookings,
  checkinScans,
  fourEyesPayouts,
  moderationCases,
  organisations,
  qrTokens,
  tickets,
} from '@/server/db/schema';
import { SESSION_COOKIE_NAME } from '@/server/auth/session';
import { registerAccount } from '@/server/services/auth.service';
import {
  addStaffMembership,
  createOrganisation,
  submitKycVerification,
} from '@/server/services/organisation.service';
import { createService } from '@/server/services/catalogue.service';
import { createAvailabilitySlot } from '@/server/services/availability.service';
import { createReservationHold } from '@/server/services/reservation.service';
import {
  createBookingFromReservation,
  transitionBookingState,
} from '@/server/services/booking.service';
import {
  applyAsCreator,
  publishCreatorContent,
  verifyCreatorApplication,
} from '@/server/services/creator.service';
import {
  advanceCampaignStage,
  applyToCampaign,
  createCampaign,
  recordAttributionEvent,
  resolveBookingAttribution,
} from '@/server/services/campaign.service';
import { createEvent } from '@/server/services/catalogue.service';
import { createModerationCase } from '@/server/services/admin.service';
import {
  claimOfferToPassport,
  redeemOfferClaimAtomic,
  requestOrganisationPayout,
  respondToCustomerNeed,
} from '@/server/services/passport.service';
import { createBusinessProduct } from '@/server/services/marketplace.service';
import { issueBookingQrPass, scanQrToken } from '@/server/services/qr.service';
import { POST as bookingsPost } from '@/app/api/v1/bookings/route';
import { GET as bookingGet } from '@/app/api/v1/bookings/[id]/route';
import { POST as bookingTransitionPost } from '@/app/api/v1/bookings/[id]/transition/route';
import { GET as bookingPassGet } from '@/app/api/bookings/[id]/pass/route';
import { POST as checkinScanPost } from '@/app/api/checkin/scan/route';
import { POST as checkinSyncPost } from '@/app/api/checkin/sync/route';
import { POST as refundsPost } from '@/app/api/v1/refunds/route';
import { PATCH as servicePatch } from '@/app/api/v1/services/[id]/route';
import { POST as withdrawalsPost } from '@/app/api/v1/creators/withdrawals/route';
import { POST as moderationDecisionPost } from '@/app/api/admin/moderation/[id]/decision/route';
import { POST as verificationDecisionPost } from '@/app/api/admin/verifications/[id]/decision/route';
import { POST as payoutApprovePost } from '@/app/api/admin/payouts/[id]/approve/route';
import { GET as adminMaskedUsersGet } from '@/app/api/admin/users/masked/route';
import { users } from '@/server/db/schema';
import { truncateAllTables } from '../setup';

function authedRequest(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  cookieValue: string,
  body?: unknown
) {
  return new NextRequest(`http://localhost:3000${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      host: 'localhost:3000',
      origin: 'http://localhost:3000',
      cookie: `${SESSION_COOKIE_NAME}=${cookieValue}`,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

async function promoteUserToAdmin(userId: string) {
  const db = getDb();
  await db.update(users).set({ role: 'ADMIN' }).where(eq(users.id, userId));
}

describe('Integration (VLS-308): Blueprint Ch. 20 Critical Scenarios 8–14 on PG17', () => {
  beforeEach(async () => {
    await truncateAllTables();
  });

  async function seedConfirmedBooking(prefix: string, pricePaise = 250_000) {
    const owner = await registerAccount({
      role: 'BUSINESS',
      displayName: `${prefix} Owner`,
      handleOrSlug: `${prefix}-owner`,
      email: `${prefix}.owner@test.local`,
      password: 'Password123!',
    });
    const staff = await registerAccount({
      role: 'CUSTOMER',
      displayName: `${prefix} Staff`,
      email: `${prefix}.staff@test.local`,
      password: 'Password123!',
    });
    const customer = await registerAccount({
      role: 'CUSTOMER',
      displayName: `${prefix} Customer`,
      email: `${prefix}.cust@test.local`,
      password: 'Password123!',
    });

    const org = await createOrganisation(owner.user.id, {
      legalName: `${prefix} Wellness Pvt Ltd`,
      tradeName: `${prefix} Studio`,
    });
    await addStaffMembership(owner.user.id, org.id, {
      userId: staff.user.id,
      orgRole: 'STAFF',
    });

    const service = await createService(owner.user.id, org.id, {
      title: `${prefix} Wellness Ritual`,
      description: '60-minute verified wellness therapy session with explicit inclusions.',
      durationMin: 60,
      basePricePaise: pricePaise,
    });
    const slot = await createAvailabilitySlot(owner.user.id, {
      itemType: 'service',
      itemId: service.id,
      startsAt: '2026-12-29T10:00:00.000Z',
      endsAt: '2026-12-29T11:00:00.000Z',
      capacity: 4,
    });

    const hold = await createReservationHold(customer.user.id, `hold-${prefix}-001`, {
      slotId: slot.id,
      quantity: 1,
    });
    const booking = await createBookingFromReservation(customer.user.id, {
      reservationId: hold.reservation_id,
      organisationId: org.id,
      totalPaise: pricePaise,
      policySnapshot: { refundPercent: 100 },
    });
    await transitionBookingState({
      bookingId: booking.id,
      toState: 'Confirmed',
      actorUserId: customer.user.id,
      reason: 'Payment confirmed',
    });

    return { owner, staff, customer, org, service, slot, booking };
  }

  it('Scenario 8: Creator attribution conflict resolves explicit code > recent click, blocks self-referral, and logs dispute audit', async () => {
    const admin = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Attrib Admin',
      email: 'admin.scen8@test.local',
      password: 'Password123!',
    });
    await promoteUserToAdmin(admin.user.id);

    const { org, booking, customer } = await seedConfirmedBooking('scen8', 200_000);

    const creatorAUser = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Creator Click',
      email: 'creatora.scen8@test.local',
      password: 'Password123!',
    });
    const creatorBUser = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Creator Code',
      email: 'creatorb.scen8@test.local',
      password: 'Password123!',
    });

    const appA = await applyAsCreator(creatorAUser.user.id, {
      handle: 'click-creator-8',
      displayName: 'Creator Click',
      bio: 'Verified creator driving referral clicks.',
      followerCount: 8000,
      evidenceRef: 'click-8k.png',
    });
    const appB = await applyAsCreator(creatorBUser.user.id, {
      handle: 'code-creator-8',
      displayName: 'Creator Code',
      bio: 'Verified creator issuing promo codes.',
      followerCount: 15000,
      evidenceRef: 'code-15k.png',
    });
    await verifyCreatorApplication({
      adminUserId: admin.user.id,
      creatorId: appA.profile.id,
      verifiedFollowers: 8000,
      decision: 'APPROVED',
      reason: 'Followers verified',
    });
    await verifyCreatorApplication({
      adminUserId: admin.user.id,
      creatorId: appB.profile.id,
      verifiedFollowers: 15000,
      decision: 'APPROVED',
      reason: 'Followers verified',
    });

    // Competing click from Creator A and explicit code from Creator B
    await recordAttributionEvent({
      creatorId: appA.profile.id,
      eventType: 'click',
      sessionRef: 'sess-conflict-8',
      deviceHash: 'device-cust-8',
    });
    await recordAttributionEvent({
      creatorId: appB.profile.id,
      eventType: 'code_used',
      code: 'CODEB15',
      sessionRef: 'sess-conflict-8',
      deviceHash: 'device-creatorb',
    });

    const resolved = await resolveBookingAttribution({
      bookingId: booking.id,
      bookingUserId: customer.user.id,
      bookingOrgId: org.id,
      explicitCode: 'CODEB15',
      sessionRef: 'sess-conflict-8',
      deviceHash: 'device-cust-8',
    });

    expect(resolved).not.toBeNull();
    expect(resolved!.creatorId).toBe(appB.profile.id);
    expect(resolved!.bookingId).toBe(booking.id);

    // Self-referral via matching deviceHash is blocked (403 SELF_REFERRAL_BLOCKED)
    await expect(
      resolveBookingAttribution({
        bookingId: booking.id,
        bookingUserId: customer.user.id,
        bookingOrgId: org.id,
        explicitCode: 'CODEB15',
        deviceHash: 'device-creatorb',
      })
    ).rejects.toMatchObject({ status: 403, code: 'SELF_REFERRAL_BLOCKED' });

    // Competing creator raises attribution dispute & admin resolves it with audit trail
    const disputeCase = await createModerationCase({
      category: 'ATTRIBUTION_DISPUTE',
      priority: 'P2',
      subjectType: 'BOOKING',
      subjectId: booking.id,
      reason: 'Click creator requests priority audit on CODEB15 conflict',
    });

    const decideRes = await moderationDecisionPost(
      authedRequest(
        'POST',
        `/api/admin/moderation/${disputeCase.id}/decision`,
        admin.session.cookieValue,
        { decision: 'UPHOLD_EXPLICIT_CODE_PRIORITY' }
      ),
      { params: Promise.resolve({ id: disputeCase.id }) }
    );
    expect(decideRes.status).toBe(200);

    const db = getDb();
    const logs = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.targetId, booking.id));
    expect(logs.some((l) => l.action === 'ATTRIBUTION_RESOLVED')).toBe(true);

    const [boundEvt] = await db
      .select()
      .from(attributionEvents)
      .where(eq(attributionEvents.id, resolved!.id));
    expect(boundEvt!.bookingId).toBe(booking.id);
  });

  it('Scenario 9: QR ticket scanned twice rejects second scan with first-scan details and keeps single redemption', async () => {
    const { staff, customer, booking } = await seedConfirmedBooking('scen9', 180_000);

    const passRes = await bookingPassGet(
      authedRequest('GET', `/api/bookings/${booking.id}/pass`, customer.session.cookieValue),
      { params: Promise.resolve({ id: booking.id }) }
    );
    expect(passRes.status).toBe(200);
    const { pass } = (await passRes.json()) as {
      pass: { ticketId: string; token: string };
    };

    const scan1Res = await checkinScanPost(
      authedRequest('POST', '/api/checkin/scan', staff.session.cookieValue, {
        token: pass.token,
        deviceId: 'gate-device-1',
      })
    );
    expect(scan1Res.status).toBe(200);
    const scan1Json = (await scan1Res.json()) as {
      redeemed: boolean;
      consumedAt: string;
      ticketId: string;
    };
    expect(scan1Json.redeemed).toBe(true);

    // Duplicate QR scan rejected with 409 & first-scan timestamp
    const scan2Res = await checkinScanPost(
      authedRequest('POST', '/api/checkin/scan', staff.session.cookieValue, {
        token: pass.token,
        deviceId: 'gate-device-2',
      })
    );
    expect(scan2Res.status).toBe(409);
    const scan2Json = (await scan2Res.json()) as {
      error: { code: string; message: string };
    };
    expect(scan2Json.error.code).toBe('QR_ALREADY_CONSUMED');
    expect(scan2Json.error.message).toContain(scan1Json.consumedAt);

    const db = getDb();
    const scans = await db
      .select()
      .from(checkinScans)
      .where(eq(checkinScans.ticketId, pass.ticketId));
    expect(scans).toHaveLength(1);
    expect(scans[0]!.deviceId).toBe('gate-device-1');
  });

  it('Scenario 10: Offline check-in then sync picks earliest valid scan, flags conflicts, and prevents duplicate check-in', async () => {
    const { staff, customer, booking } = await seedConfirmedBooking('scen10', 220_000);
    const pass = await issueBookingQrPass(booking.id, customer.user.id);

    const tEarly = new Date(Date.now() + 2_000).toISOString();
    const tLate = new Date(Date.now() + 10_000).toISOString();

    // Sync batch with late scan appearing first in payload
    const syncRes = await checkinSyncPost(
      authedRequest('POST', '/api/checkin/sync', staff.session.cookieValue, {
        scans: [
          { token: pass.token, deviceId: 'offline-gate-east', scannedAt: tLate },
          { token: pass.token, deviceId: 'offline-gate-west', scannedAt: tEarly },
        ],
      })
    );
    expect(syncRes.status).toBe(200);
    const syncJson = (await syncRes.json()) as {
      reports: Array<{
        winningDeviceId: string;
        winningScannedAt: string;
        syncedCount: number;
        conflictCount: number;
        conflicts: Array<{ deviceId: string; conflictRef: string }>;
      }>;
    };

    expect(syncJson.reports).toHaveLength(1);
    const report = syncJson.reports[0]!;
    expect(report.winningDeviceId).toBe('offline-gate-west');
    expect(report.winningScannedAt).toBe(tEarly);
    expect(report.syncedCount).toBe(1);
    expect(report.conflictCount).toBe(1);
    expect(report.conflicts[0]!.deviceId).toBe('offline-gate-east');

    const db = getDb();
    const [ticketRow] = await db.select().from(tickets).where(eq(tickets.id, pass.ticketId));
    expect(ticketRow!.status).toBe('used');

    const [qrRow] = await db.select().from(qrTokens).where(eq(qrTokens.ticketId, pass.ticketId));
    expect(qrRow!.consumedDeviceId).toBe('offline-gate-west');

    const [bookingRow] = await db.select().from(bookings).where(eq(bookings.id, booking.id));
    expect(bookingRow!.state).toBe('Checked In');

    const checkedInEvents = await db
      .select()
      .from(bookingEvents)
      .where(eq(bookingEvents.bookingId, booking.id));
    expect(checkedInEvents.filter((e) => e.toState === 'Checked In')).toHaveLength(1);

    const allScans = await db
      .select()
      .from(checkinScans)
      .where(eq(checkinScans.ticketId, pass.ticketId));
    expect(allScans.filter((s) => s.syncStatus === 'SYNCED')).toHaveLength(1);
    expect(allScans.filter((s) => s.syncStatus === 'CONFLICT')).toHaveLength(1);
  });

  it('Scenario 11: Creator deliverable dispute holds payout until moderation case is decided with audit trail', async () => {
    const admin = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Moderation Admin',
      email: 'admin.scen11@test.local',
      password: 'Password123!',
    });
    const admin2 = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Finance Admin',
      email: 'admin2.scen11@test.local',
      password: 'Password123!',
    });
    await promoteUserToAdmin(admin.user.id);
    await promoteUserToAdmin(admin2.user.id);

    const { owner, org } = await seedConfirmedBooking('scen11', 300_000);
    const creatorUser = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Disputed Creator',
      email: 'creator.scen11@test.local',
      password: 'Password123!',
    });
    const app = await applyAsCreator(creatorUser.user.id, {
      handle: 'dispute-creator-11',
      displayName: 'Disputed Creator',
      bio: 'Verified creator submitting campaign deliverable.',
      followerCount: 9500,
      evidenceRef: 'creator-11.png',
    });
    await verifyCreatorApplication({
      adminUserId: admin.user.id,
      creatorId: app.profile.id,
      verifiedFollowers: 9500,
      decision: 'APPROVED',
      reason: 'Follower threshold verified',
    });

    await publishCreatorContent(app.profile.id, creatorUser.user.id, {
      title: 'Campaign Deliverable Reel',
      caption: 'Visited wellness center for review.',
      proofType: 'Visited',
    });

    const camp = await createCampaign(owner.user.id, {
      organisationId: org.id,
      title: 'Dec Wellness Campaign',
      goal: '20 verified bookings',
      budgetPaise: 500_000,
    });
    await advanceCampaignStage({ campaignId: camp.id, toStage: 'Publish', actorUserId: owner.user.id });
    await applyToCampaign({
      campaignId: camp.id,
      creatorId: app.profile.id,
      actorUserId: creatorUser.user.id,
      pitch: 'Local wellness reel',
      deliverables: '1 Reel + tracking link',
    });

    // Open Deliverable Dispute holds creator withdrawal
    const dispute = await createModerationCase({
      category: 'DELIVERABLE_DISPUTE',
      priority: 'P1',
      subjectType: 'CREATOR_PROFILE',
      subjectId: app.profile.id,
      reason: 'Deliverable video missing disclosure overlay',
    });

    const heldWdRes = await withdrawalsPost(
      authedRequest('POST', '/api/v1/creators/withdrawals', creatorUser.session.cookieValue, {
        amountPaise: 150_000,
      })
    );
    expect(heldWdRes.status).toBe(409);
    const heldJson = (await heldWdRes.json()) as { error: { code: string } };
    expect(heldJson.error.code).toBe('DISPUTE_HOLD');

    // Admin decides moderation case -> unlocks withdrawal & 4-eyes approval
    const modDecisionRes = await moderationDecisionPost(
      authedRequest(
        'POST',
        `/api/admin/moderation/${dispute.id}/decision`,
        admin.session.cookieValue,
        { decision: 'DISCLOSURE_VERIFIED_RELEASE_PAYMENT' }
      ),
      { params: Promise.resolve({ id: dispute.id }) }
    );
    expect(modDecisionRes.status).toBe(200);

    const db = getDb();
    const [caseAfter] = await db
      .select()
      .from(moderationCases)
      .where(eq(moderationCases.id, dispute.id));
    expect(caseAfter!.status).toBe('DECIDED');
    expect(caseAfter!.decidedByUserId).toBe(admin.user.id);

    const okWdRes = await withdrawalsPost(
      authedRequest('POST', '/api/v1/creators/withdrawals', creatorUser.session.cookieValue, {
        amountPaise: 150_000,
      })
    );
    expect(okWdRes.status).toBe(201);
    const { payout } = (await okWdRes.json()) as { payout: { id: string } };

    const firstApp = await payoutApprovePost(
      authedRequest('POST', `/api/admin/payouts/${payout.id}/approve`, admin.session.cookieValue),
      { params: Promise.resolve({ id: payout.id }) }
    );
    expect(firstApp.status).toBe(200);

    const secondApp = await payoutApprovePost(
      authedRequest('POST', `/api/admin/payouts/${payout.id}/approve`, admin2.session.cookieValue),
      { params: Promise.resolve({ id: payout.id }) }
    );
    expect(secondApp.status).toBe(200);
    const secondJson = (await secondApp.json()) as { payout: { status: string } };
    expect(secondJson.payout.status).toBe('PAID');
  });

  it('Scenario 12: Business payout is held while KYC verification is incomplete and released only after approval', async () => {
    const admin1 = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'KYC Admin',
      email: 'admin1.scen12@test.local',
      password: 'Password123!',
    });
    const admin2 = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Finance Release Admin',
      email: 'admin2.scen12@test.local',
      password: 'Password123!',
    });
    await promoteUserToAdmin(admin1.user.id);
    await promoteUserToAdmin(admin2.user.id);

    const bizOwner = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Unverified Studio Owner',
      handleOrSlug: 'unverified-12',
      email: 'biz.scen12@test.local',
      password: 'Password123!',
    });
    const org = await createOrganisation(bizOwner.user.id, {
      legalName: 'Unverified Wellness LLP',
      tradeName: 'Unverified Studio',
    });
    const kyc = await submitKycVerification(bizOwner.user.id, org.id, {
      evidenceRef: 'kyc-doc-12.pdf',
    });

    // Blocked while KYC PENDING
    await expect(
      requestOrganisationPayout({
        organisationId: org.id,
        actorUserId: bizOwner.user.id,
        amountPaise: 250_000,
      })
    ).rejects.toMatchObject({ status: 403, code: 'VERIFICATION_INCOMPLETE' });

    const db = getDb();
    const holdLogs = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.targetId, org.id));
    expect(holdLogs.some((l) => l.action === 'PAYOUT_HELD_UNVERIFIED')).toBe(true);

    // Admin approves business KYC
    const approveKycRes = await verificationDecisionPost(
      authedRequest(
        'POST',
        `/api/admin/verifications/${kyc.id}/decision`,
        admin1.session.cookieValue,
        { decision: 'APPROVED', reason: 'GST & bank verified' }
      ),
      { params: Promise.resolve({ id: kyc.id }) }
    );
    expect(approveKycRes.status).toBe(200);

    const [orgApproved] = await db
      .select()
      .from(organisations)
      .where(eq(organisations.id, org.id));
    expect(orgApproved!.verificationStatus).toBe('APPROVED');

    // Payout now permitted and released after four-eyes approval
    const payout = await requestOrganisationPayout({
      organisationId: org.id,
      actorUserId: bizOwner.user.id,
      amountPaise: 250_000,
    });
    expect(payout.status).toBe('PENDING_FIRST_APPROVAL');

    await payoutApprovePost(
      authedRequest('POST', `/api/admin/payouts/${payout.id}/approve`, admin1.session.cookieValue),
      { params: Promise.resolve({ id: payout.id }) }
    );
    const finalRelease = await payoutApprovePost(
      authedRequest('POST', `/api/admin/payouts/${payout.id}/approve`, admin2.session.cookieValue),
      { params: Promise.resolve({ id: payout.id }) }
    );
    expect(finalRelease.status).toBe(200);

    const [paidRow] = await db
      .select()
      .from(fourEyesPayouts)
      .where(eq(fourEyesPayouts.id, payout.id));
    expect(paidRow!.status).toBe('PAID');
  });

  it('Scenario 13: Client price tampering on POST /api/v1/bookings is rejected with 400 PRICE_TAMPERING and logged', async () => {
    const owner = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Price Owner',
      handleOrSlug: 'price-owner-13',
      email: 'owner.scen13@test.local',
      password: 'Password123!',
    });
    const customer = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Tamper Buyer',
      email: 'buyer.scen13@test.local',
      password: 'Password123!',
    });

    const org = await createOrganisation(owner.user.id, {
      legalName: 'Authoritative Pricing LLP',
      tradeName: 'Auth Pricing Studio',
    });
    const service = await createService(owner.user.id, org.id, {
      title: 'Premium Ayurveda Package',
      description: 'Fixed ₹2,500 server-priced service for tamper tests.',
      durationMin: 60,
      basePricePaise: 250_000,
    });
    const slot = await createAvailabilitySlot(owner.user.id, {
      itemType: 'service',
      itemId: service.id,
      startsAt: '2026-12-30T10:00:00.000Z',
      endsAt: '2026-12-30T11:00:00.000Z',
      capacity: 3,
    });

    const hold = await createReservationHold(customer.user.id, 'scen13-hold-key-01', {
      slotId: slot.id,
      quantity: 2,
    });

    // Tampered client price (₹1 instead of ₹5,000 for qty=2)
    const tamperedRes = await bookingsPost(
      authedRequest('POST', '/api/v1/bookings', customer.session.cookieValue, {
        reservationId: hold.reservation_id,
        organisationId: org.id,
        totalPaise: 100,
      })
    );
    expect(tamperedRes.status).toBe(400);
    const tamperedJson = (await tamperedRes.json()) as { error: { code: string; message: string } };
    expect(tamperedJson.error.code).toBe('PRICE_TAMPERING');
    expect(tamperedJson.error.message).toContain('500000');

    const db = getDb();
    const tamperLogs = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.targetId, hold.reservation_id));
    expect(tamperLogs.some((l) => l.action === 'PRICE_TAMPERING_REJECTED')).toBe(true);

    // Valid authoritative price (2 * 250,000 = 500,000) succeeds
    const validRes = await bookingsPost(
      authedRequest('POST', '/api/v1/bookings', customer.session.cookieValue, {
        reservationId: hold.reservation_id,
        organisationId: org.id,
        totalPaise: 500_000,
      })
    );
    expect(validRes.status).toBe(201);
  });

  it('Scenario 14: Cross-tenant IDOR attempts return 403/404 and log IDOR_ATTEMPT_BLOCKED', async () => {
    const { booking, service, customer } = await seedConfirmedBooking('scen14-victim', 200_000);
    const victimPass = await issueBookingQrPass(booking.id, customer.user.id);

    const attackerCust = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Attacker Customer',
      email: 'attacker.cust14@test.local',
      password: 'Password123!',
    });
    const attackerBiz = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Attacker Business',
      handleOrSlug: 'attacker-biz-14',
      email: 'attacker.biz14@test.local',
      password: 'Password123!',
    });

    const getBookingIdor = await bookingGet(
      authedRequest('GET', `/api/v1/bookings/${booking.id}`, attackerCust.session.cookieValue),
      { params: Promise.resolve({ id: booking.id }) }
    );
    expect(getBookingIdor.status).toBe(403);

    const passIdor = await bookingPassGet(
      authedRequest('GET', `/api/bookings/${booking.id}/pass`, attackerCust.session.cookieValue),
      { params: Promise.resolve({ id: booking.id }) }
    );
    expect(passIdor.status).toBe(403);

    const transitionIdor = await bookingTransitionPost(
      authedRequest(
        'POST',
        `/api/v1/bookings/${booking.id}/transition`,
        attackerCust.session.cookieValue,
        { toState: 'Cancelled', reason: 'Malicious cancel' }
      ),
      { params: Promise.resolve({ id: booking.id }) }
    );
    expect(transitionIdor.status).toBe(403);

    const refundIdor = await refundsPost(
      authedRequest('POST', '/api/v1/refunds', attackerCust.session.cookieValue, {
        bookingId: booking.id,
        reason: 'IDOR refund attempt',
      })
    );
    expect(refundIdor.status).toBe(403);

    const servicePatchIdor = await servicePatch(
      authedRequest('PATCH', `/api/v1/services/${service.id}`, attackerBiz.session.cookieValue, {
        basePricePaise: 100,
      }),
      { params: Promise.resolve({ id: service.id }) }
    );
    expect(servicePatchIdor.status).toBe(403);

    const qrScanIdor = await checkinScanPost(
      authedRequest('POST', '/api/checkin/scan', attackerBiz.session.cookieValue, {
        token: victimPass.token,
        deviceId: 'rogue-device',
      })
    );
    expect(qrScanIdor.status).toBe(403);

    const adminMaskedIdor = await adminMaskedUsersGet(
      authedRequest('GET', '/api/admin/users/masked', attackerCust.session.cookieValue)
    );
    expect(adminMaskedIdor.status).toBe(403);

    const db = getDb();
    const idorLogs = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.action, 'IDOR_ATTEMPT_BLOCKED'));
    expect(idorLogs.length).toBeGreaterThanOrEqual(4);

    // Victim booking state remains untouched
    const [victimBooking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, booking.id));
    expect(victimBooking!.state).toBe('Confirmed');

    // Attacker trying to create booking from victim's hold is blocked (403 IDOR)
    const { slot } = await seedConfirmedBooking('scen14-slot', 150_000);
    const victimHold = await createReservationHold(customer.user.id, 'scen14-victim-hold', {
      slotId: slot.id,
      quantity: 1,
    });
    const holdHijack = await bookingsPost(
      authedRequest('POST', '/api/v1/bookings', attackerCust.session.cookieValue, {
        reservationId: victimHold.reservation_id,
        organisationId: booking.organisationId,
        totalPaise: 150_000,
      })
    );
    expect(holdHijack.status).toBe(403);
  });

  it('Edge-case money, event-price tamper, delayed out-of-order offline QR sync & passport expiry coverage', async () => {
    const { owner, staff, customer, org, booking } = await seedConfirmedBooking('edge-vls', 200_000);

    // 1. Out-of-order offline QR sync across two requests (late device syncs first, earlier device syncs later)
    const pass = await issueBookingQrPass(booking.id, customer.user.id);
    const tLate = new Date(Date.now() + 12_000).toISOString();
    const tEarly = new Date(Date.now() + 3_000).toISOString();

    const firstSync = await checkinSyncPost(
      authedRequest('POST', '/api/checkin/sync', staff.session.cookieValue, {
        scans: [{ token: pass.token, deviceId: 'late-device', scannedAt: tLate }],
      })
    );
    expect(firstSync.status).toBe(200);

    const secondSync = await checkinSyncPost(
      authedRequest('POST', '/api/checkin/sync', staff.session.cookieValue, {
        scans: [{ token: pass.token, deviceId: 'early-device', scannedAt: tEarly }],
      })
    );
    expect(secondSync.status).toBe(200);
    const secondJson = (await secondSync.json()) as {
      reports: Array<{ winningDeviceId: string; conflictCount: number }>;
    };
    expect(secondJson.reports[0]!.winningDeviceId).toBe('early-device');
    expect(secondJson.reports[0]!.conflictCount).toBe(1);

    // Tampered & malformed QR tokens rejected
    await expect(scanQrToken('bad-format', 'dev-1', staff.user.id)).rejects.toMatchObject({
      status: 400,
      code: 'QR_INVALID',
    });
    await expect(
      scanQrToken(`${pass.token.slice(0, -4)}xxxx`, 'dev-1', staff.user.id)
    ).rejects.toMatchObject({
      status: 401,
      code: 'QR_INVALID',
    });

    // 2. Event booking authoritative price tamper guard
    const evt = await createEvent(owner.user.id, org.id, {
      title: 'Bhubaneswar Craft Workshop',
      description: 'Live 2-hour curated craft experience for price verification tests.',
      startsAt: '2026-12-30T14:00:00.000Z',
      endsAt: '2026-12-30T16:00:00.000Z',
      venue: 'Saheed Nagar Studio',
      capacity: 10,
      basePricePaise: 120_000,
    });
    const evtSlot = await createAvailabilitySlot(owner.user.id, {
      itemType: 'event',
      itemId: evt.id,
      startsAt: '2026-12-30T14:00:00.000Z',
      endsAt: '2026-12-30T16:00:00.000Z',
      capacity: 10,
    });
    const evtHold = await createReservationHold(customer.user.id, 'evt-hold-edge-01', {
      slotId: evtSlot.id,
      quantity: 1,
    });
    const evtTamper = await bookingsPost(
      authedRequest('POST', '/api/v1/bookings', customer.session.cookieValue, {
        reservationId: evtHold.reservation_id,
        organisationId: org.id,
        totalPaise: 500,
      })
    );
    expect(evtTamper.status).toBe(400);

    // Missing booking ID returns 404
    const missingBooking = await bookingGet(
      authedRequest('GET', `/api/v1/bookings/${org.id}`, customer.session.cookieValue),
      { params: Promise.resolve({ id: org.id }) }
    );
    expect(missingBooking.status).toBe(404);

    // 3. Campaign & Passport negative/expiry paths
    await expect(createCampaign(owner.user.id, { title: 'x' })).rejects.toMatchObject({ status: 400 });
    const camp = await createCampaign(owner.user.id, {
      organisationId: org.id,
      title: 'Edge Stage Validation',
      goal: 'Validate strict campaign FSM',
      budgetPaise: 100_000,
    });
    await expect(
      advanceCampaignStage({ campaignId: camp.id, toStage: 'Pay', actorUserId: owner.user.id })
    ).rejects.toMatchObject({ status: 409, code: 'INVALID_STATE_TRANSITION' });

    const { businessProfiles, categories, customerProfiles, needs } = await import('@/server/db/schema');
    const db = getDb();
    const [bizRow] = await db
      .select()
      .from(businessProfiles)
      .where(eq(businessProfiles.userId, owner.user.id));
    const [custRow] = await db
      .select()
      .from(customerProfiles)
      .where(eq(customerProfiles.userId, customer.user.id));
    const [cat] = await db
      .insert(categories)
      .values({ name: 'Edge Cat', slug: 'edge-cat' })
      .returning();
    const prod = await createBusinessProduct(bizRow!.id, owner.user.id, {
      title: 'Edge Passport Offer',
      categoryId: cat!.id,
      description: 'Valid offer for expiry check in passport tests.',
      retailPriceRupees: 999,
      commissionType: 'PERCENTAGE',
      commissionPercent: 10,
      buyerDiscountPercent: 10,
    });
    const expiredClaim = await claimOfferToPassport({
      customerId: custRow!.id,
      productId: prod.id,
      actorUserId: customer.user.id,
      expiresAtIso: new Date(Date.now() - 60_000).toISOString(),
    });
    await expect(
      redeemOfferClaimAtomic({
        claimId: expiredClaim.id,
        customerId: custRow!.id,
        actorUserId: customer.user.id,
      })
    ).rejects.toMatchObject({ status: 409, code: 'HOLD_EXPIRED' });

    await expect(
      redeemOfferClaimAtomic({
        claimId: org.id,
        customerId: custRow!.id,
        actorUserId: customer.user.id,
      })
    ).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });

    const [need] = await db
      .insert(needs)
      .values({
        customerId: custRow!.id,
        title: 'Looking for holistic massage in Bhubaneswar',
        budgetMaxPaise: 150_000,
        status: 'OPEN',
      })
      .returning();
    const okResp = await respondToCustomerNeed({
      needId: need!.id,
      responderType: 'BUSINESS',
      responderId: org.id,
      actorUserId: owner.user.id,
      message: 'We have a 4 PM slot available today.',
      offeredPricePaise: 140_000,
    });
    expect(okResp.status).toBe('SENT');

    await db
      .update(needs)
      .set({ expiresAt: new Date(Date.now() - 60_000).toISOString() })
      .where(eq(needs.id, need!.id));
    await expect(
      respondToCustomerNeed({
        needId: need!.id,
        responderType: 'BUSINESS',
        responderId: org.id,
        actorUserId: owner.user.id,
        message: 'Too late',
      })
    ).rejects.toMatchObject({ status: 409, code: 'HOLD_EXPIRED' });

    await expect(
      respondToCustomerNeed({
        needId: org.id,
        responderType: 'BUSINESS',
        responderId: org.id,
        actorUserId: owner.user.id,
        message: 'Missing need',
      })
    ).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });
});
