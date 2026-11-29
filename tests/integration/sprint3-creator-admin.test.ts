import { beforeEach, describe, expect, it } from 'vitest';
import { getDb } from '@/server/db';
import { categories, customerProfiles, products } from '@/server/db/schema';
import { registerAccount } from '@/server/services/auth.service';
import { createOrganisation } from '@/server/services/organisation.service';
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
import {
  claimOfferToPassport,
  redeemOfferClaimAtomic,
  requestCreatorWithdrawal,
} from '@/server/services/passport.service';
import {
  approveFourEyesPayout,
  createModerationCase,
  decideModerationCase,
  listMaskedAdminUsers,
} from '@/server/services/admin.service';
import { createReservationHold } from '@/server/services/reservation.service';
import { createBookingFromReservation } from '@/server/services/booking.service';
import { createService } from '@/server/services/catalogue.service';
import { createAvailabilitySlot } from '@/server/services/availability.service';
import { createBusinessProduct } from '@/server/services/marketplace.service';
import { eq } from 'drizzle-orm';
import { truncateAllTables } from '../setup';

describe('Sprint 3: VLS-301..VLS-304', () => {
  beforeEach(async () => {
    await truncateAllTables();
  });

  it('VLS-301 & VLS-302: Creator 5k verification, proof_type, 10-stage campaign & self-referral block', async () => {
    const admin = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Admin One',
      handleOrSlug: 'admin-s3-1',
      email: 'admin1.s3@example.com',
      password: 'Password123!',
    });
    const biz = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Biz S3',
      handleOrSlug: 'biz-s3',
      email: 'biz.s3@example.com',
      password: 'Password123!',
    });
    const creatorUser = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Creator S3',
      email: 'creator.s3@example.com',
      password: 'Password123!',
    });
    const buyer = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Buyer S3',
      email: 'buyer.s3@example.com',
      password: 'Password123!',
    });

    await expect(
      applyAsCreator(creatorUser.user.id, {
        handle: 'small-creator',
        displayName: 'Small Creator',
        bio: 'Under 5000 followers test bio.',
        followerCount: 1200,
        evidenceRef: 'ig-1200.png',
      })
    ).rejects.toThrow(/5000/);

    const applied = await applyAsCreator(creatorUser.user.id, {
      handle: 'pro-creator-s3',
      displayName: 'Pro Creator',
      bio: 'Verified lifestyle & wellness creator in Odisha.',
      followerCount: 12000,
      evidenceRef: 'ig-12k.png',
    });

    const approved = await verifyCreatorApplication({
      adminUserId: admin.user.id,
      creatorId: applied.profile.id,
      verifiedFollowers: 12000,
      decision: 'APPROVED',
      reason: 'Verified social stats',
    });
    expect(approved.status).toBe('APPROVED');

    await expect(
      publishCreatorContent(applied.profile.id, creatorUser.user.id, {
        title: 'Spa Review',
        caption: 'Amazing herbal facial',
        proofType: 'InvalidProof',
      })
    ).rejects.toThrow();

    const content = await publishCreatorContent(applied.profile.id, creatorUser.user.id, {
      title: 'Spa Review',
      caption: 'Visited and paid for the herbal facial.',
      proofType: 'Visited',
    });
    expect(content.proofType).toBe('Visited');

    const org = await createOrganisation(biz.user.id, {
      legalName: 'S3 Wellness Pvt Ltd',
      tradeName: 'S3 Wellness',
    });
    const camp = await createCampaign(biz.user.id, {
      organisationId: org.id,
      title: 'Winter Glow Campaign',
      goal: 'Drive 50 bookings',
      budgetPaise: 500_000,
    });
    const published = await advanceCampaignStage({
      campaignId: camp.id,
      toStage: 'Publish',
      actorUserId: biz.user.id,
    });
    expect(published.stage).toBe('Publish');

    await applyToCampaign({
      campaignId: camp.id,
      creatorId: applied.profile.id,
      actorUserId: creatorUser.user.id,
      pitch: '3 reels + 2 stories',
      deliverables: '3 reels',
    });

    // Attribution priority + self-referral block
    await recordAttributionEvent({
      creatorId: applied.profile.id,
      campaignId: camp.id,
      code: 'GLOW10',
      eventType: 'code_used',
      sessionRef: 'sess-1',
      deviceHash: 'dev-buyer',
    });

    const svc = await createService(biz.user.id, org.id, {
      title: 'Winter Facial',
      description: 'Hydrating winter facial treatment.',
      basePricePaise: 150_000,
    });
    const slot = await createAvailabilitySlot(biz.user.id, {
      itemType: 'service',
      itemId: svc.id,
      startsAt: '2026-12-20T10:00:00.000Z',
      endsAt: '2026-12-20T11:00:00.000Z',
      capacity: 5,
    });
    const hold = await createReservationHold(buyer.user.id, 'idem-s3-attr-1', {
      slotId: slot.id,
      quantity: 1,
    });
    const booking = await createBookingFromReservation(buyer.user.id, {
      reservationId: hold.reservation_id,
      organisationId: org.id,
      totalPaise: 150_000,
    });

    // Self-referral blocked when bookingUserId == creatorUserId
    await expect(
      resolveBookingAttribution({
        bookingId: booking.id,
        bookingUserId: creatorUser.user.id,
        bookingOrgId: org.id,
        explicitCode: 'GLOW10',
      })
    ).rejects.toThrow(/own bookings/i);

    // Valid buyer attribution succeeds
    const attributed = await resolveBookingAttribution({
      bookingId: booking.id,
      bookingUserId: buyer.user.id,
      bookingOrgId: org.id,
      explicitCode: 'GLOW10',
      deviceHash: 'dev-other',
    });
    expect(attributed?.creatorId).toBe(applied.profile.id);
  });

  it('VLS-303 & VLS-304: Concurrent passport redemption, masked admin, four-eyes payout & moderation', async () => {
    const db = getDb();
    const admin1 = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Admin One',
      handleOrSlug: 'a1-s3',
      email: 'a1.s3@example.com',
      password: 'Password123!',
    });
    const admin2 = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Admin Two',
      handleOrSlug: 'a2-s3',
      email: 'a2.s3@example.com',
      password: 'Password123!',
    });
    const custReg = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Passport Customer',
      email: 'pass.s3@example.com',
      password: 'Password123!',
    });
    const creatorReg = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Creator Payout',
      email: 'cpay.s3@example.com',
      password: 'Password123!',
    });

    const [cat] = await db.insert(categories).values({ name: 'Care', slug: 'care-s3' }).returning();
    const bizReg = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Care Biz',
      handleOrSlug: 'care-biz-s3',
      email: 'carebiz.s3@example.com',
      password: 'Password123!',
    });
    const [bizRow] = await db
      .select()
      .from((await import('@/server/db/schema')).businessProfiles)
      .where(eq((await import('@/server/db/schema')).businessProfiles.userId, bizReg.user.id));

    const prod = await createBusinessProduct(bizRow!.id, bizReg.user.id, {
      title: 'Herbal Serum',
      categoryId: cat!.id,
      description: 'Pure botanical serum for daily care.',
      retailPriceRupees: 1000,
      commissionType: 'FIXED_PER_SALE',
      commissionFixedRupees: 100,
      buyerDiscountPercent: 10,
      promoCodePrefix: 'CARE',
    });
    const [custProf] = await db
      .select()
      .from(customerProfiles)
      .where(eq(customerProfiles.userId, custReg.user.id));

    const claim = await claimOfferToPassport({
      customerId: custProf!.id,
      productId: prod.id,
      actorUserId: custReg.user.id,
    });

    // Concurrent single-use redemption allows exactly 1
    const [red1, red2] = await Promise.allSettled([
      redeemOfferClaimAtomic({
        claimId: claim.id,
        customerId: custProf!.id,
        actorUserId: custReg.user.id,
      }),
      redeemOfferClaimAtomic({
        claimId: claim.id,
        customerId: custProf!.id,
        actorUserId: custReg.user.id,
      }),
    ]);
    expect([red1, red2].filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect([red1, red2].filter((r) => r.status === 'rejected')).toHaveLength(1);

    // Creator withdrawal + Four-eyes approval
    const applied = await applyAsCreator(creatorReg.user.id, {
      handle: 'cpay-creator',
      displayName: 'Creator Payout',
      bio: 'Creator withdrawal test bio.',
      followerCount: 8000,
      evidenceRef: 'ig-8k.png',
    });
    await verifyCreatorApplication({
      adminUserId: admin1.user.id,
      creatorId: applied.profile.id,
      verifiedFollowers: 8000,
      decision: 'APPROVED',
      reason: 'Approved',
    });

    const payout = await requestCreatorWithdrawal({
      creatorId: applied.profile.id,
      actorUserId: creatorReg.user.id,
      amountPaise: 150_000, // above 100_000 threshold -> requires 2nd admin
    });
    const step1 = await approveFourEyesPayout({
      payoutId: payout.id,
      adminUserId: admin1.user.id,
    });
    expect(step1.status).toBe('PENDING_SECOND_APPROVAL');

    await expect(
      approveFourEyesPayout({ payoutId: payout.id, adminUserId: admin1.user.id })
    ).rejects.toThrow(/Four-eyes rule/);

    const step2 = await approveFourEyesPayout({
      payoutId: payout.id,
      adminUserId: admin2.user.id,
    });
    expect(step2.status).toBe('PAID');

    // Masked Admin PII + Moderation queue
    const maskedUsers = await listMaskedAdminUsers();
    expect(maskedUsers[0]!.email).toContain('***@');

    const modCase = await createModerationCase({
      category: 'CONTENT',
      priority: 'P2',
      subjectType: 'CREATOR_CONTENT',
      subjectId: prod.id,
      reason: 'Verify disclosure badge',
    });
    const decided = await decideModerationCase({
      caseId: modCase.id,
      adminUserId: admin1.user.id,
      decision: 'APPROVED',
    });
    expect(decided.status).toBe('DECIDED');
  });
});
