import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { requireProductionSecret } from '@/lib/env';
import { applyAsCreator } from '@/server/services/creator.service';
import { POST as authLoginPost } from '@/app/api/auth/login/route';
import { POST as authMfaEnrollPost } from '@/app/api/auth/mfa/enroll/route';
import { POST as authMfaVerifyPost } from '@/app/api/auth/mfa/verify/route';
import { POST as cronHousekeepingPost } from '@/app/api/cron/housekeeping/route';
import { POST as attributionPost } from '@/app/api/v1/attribution/route';
import {
  GET as campaignsGet,
  POST as campaignsPost,
} from '@/app/api/v1/campaigns/route';
import { registerAccount } from '@/server/services/auth.service';
import { createOrganisation } from '@/server/services/organisation.service';
import { truncateAllTables } from '../setup';

function buildReq(
  urlPath: string,
  method: 'GET' | 'POST',
  options?: {
    body?: unknown;
    token?: string;
    origin?: string;
    ip?: string;
    headers?: Record<string, string>;
  }
): NextRequest {
  const headers = new Headers({
    host: 'localhost:3000',
    ...(options?.origin !== undefined ? { origin: options.origin } : { origin: 'http://localhost:3000' }),
    ...(options?.ip ? { 'x-forwarded-for': options.ip } : {}),
    ...(options?.token ? { authorization: `Bearer ${options.token}` } : {}),
    ...(options?.headers ?? {}),
  });

  if (options?.body !== undefined) {
    headers.set('content-type', 'application/json');
  }

  return new NextRequest(`http://localhost:3000${urlPath}`, {
    method,
    headers,
    body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

describe('Secure Vibe Coding Controls: Secrets, Dual-Key Rate Limits, Attribution & Campaign Auth', () => {
  beforeEach(async () => {
    await truncateAllTables();
  });

  it('blocks placeholder secrets at production runtime and checks cron secret in constant time', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevPhase = process.env.NEXT_PHASE;
    try {
      (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
      delete (process.env as Record<string, string | undefined>).NEXT_PHASE;

      expect(() =>
        requireProductionSecret('WEBHOOK_HMAC_SECRET', 'dev-webhook-hmac-secret-32-chars-min')
      ).toThrow(/Security misconfiguration/);
      expect(() =>
        requireProductionSecret('CLAIM_CODE_SECRET', 'build-time-placeholder-claim-secret-000000000000')
      ).toThrow(/Security misconfiguration/);

      expect(
        requireProductionSecret(
          'WEBHOOK_HMAC_SECRET',
          'prod-real-cryptographic-secret-value-at-least-32-bytes'
        )
      ).toBe('prod-real-cryptographic-secret-value-at-least-32-bytes');
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = prevNodeEnv;
      if (prevPhase !== undefined) {
        (process.env as Record<string, string | undefined>).NEXT_PHASE = prevPhase;
      }
    }

    const badCronRes = await cronHousekeepingPost(
      buildReq('/api/cron/housekeeping', 'POST', {
        headers: { 'x-cron-secret': 'wrong-secret-00000000000000000000' },
      })
    );
    expect(badCronRes.status).toBe(403);

    const okCronRes = await cronHousekeepingPost(
      buildReq('/api/cron/housekeeping', 'POST', {
        headers: { 'x-cron-secret': process.env.CRON_SECRET || '' },
      })
    );
    expect(okCronRes.status).toBe(200);
  });

  it('enforces per-account login rate limits across distributed IPs and rate-limits TOTP MFA verification', async () => {
    const targetEmail = 'distributed.target@demo.local';

    for (let i = 1; i <= 15; i += 1) {
      const res = await authLoginPost(
        buildReq('/api/auth/login', 'POST', {
          ip: `10.10.0.${i}`,
          body: { email: targetEmail, password: 'WrongPassword123!' },
        })
      );
      expect(res.status).toBe(401);
    }

    // 16th attempt from a brand-new IP is blocked by account-identifier rate limit
    const blockedLogin = await authLoginPost(
      buildReq('/api/auth/login', 'POST', {
        ip: '10.10.0.99',
        body: { email: targetEmail, password: 'WrongPassword123!' },
      })
    );
    expect(blockedLogin.status).toBe(429);

    const creator = await registerAccount({
      role: 'INFLUENCER',
      displayName: 'MFA Rate User',
      email: 'mfa.rate@demo.local',
      password: 'DemoPassword123!',
    });

    const enrollRes = await authMfaEnrollPost(
      buildReq('/api/auth/mfa/enroll', 'POST', {
        token: creator.session.cookieValue,
        ip: '10.20.0.1',
      })
    );
    expect(enrollRes.status).toBe(201);

    for (let i = 1; i <= 10; i += 1) {
      const verifyRes = await authMfaVerifyPost(
        buildReq('/api/auth/mfa/verify', 'POST', {
          token: creator.session.cookieValue,
          ip: '10.20.0.1',
          body: { code: '000000' },
        })
      );
      expect(verifyRes.status).toBe(401);
    }

    const blockedMfa = await authMfaVerifyPost(
      buildReq('/api/auth/mfa/verify', 'POST', {
        token: creator.session.cookieValue,
        ip: '10.20.0.1',
        body: { code: '000000' },
      })
    );
    expect(blockedMfa.status).toBe(429);
  });

  it('enforces CSRF, Zod validation, and auth on POST /api/v1/attribution and tenant scoping on GET /api/v1/campaigns', async () => {
    const creator = await registerAccount({
      role: 'INFLUENCER',
      displayName: 'Attrib Creator',
      email: 'attrib.creator@demo.local',
      password: 'DemoPassword123!',
    });
    const appliedCreator = await applyAsCreator(creator.user.id, {
      handle: 'attrib-sec-creator',
      displayName: 'Attrib Creator',
      bio: 'Verified security test creator',
      followerCount: 10000,
      evidenceRef: 'ig-10k.png',
    });

    // Cross-origin CSRF rejected
    const csrfRes = await attributionPost(
      buildReq('/api/v1/attribution', 'POST', {
        origin: 'https://evil.example',
        body: { creatorId: appliedCreator.profile.id, eventType: 'view' },
      })
    );
    expect(csrfRes.status).toBe(403);

    // Malformed UUID or eventType rejected with 400
    const badSchemaRes = await attributionPost(
      buildReq('/api/v1/attribution', 'POST', {
        body: { creatorId: 'not-a-uuid', eventType: 'hacked' },
      })
    );
    expect(badSchemaRes.status).toBe(400);

    // Unauthenticated code_used rejected with 401
    const unauthCodeUsed = await attributionPost(
      buildReq('/api/v1/attribution', 'POST', {
        body: {
          creatorId: appliedCreator.profile.id,
          eventType: 'code_used',
          code: 'FAKE-CODE',
        },
      })
    );
    expect(unauthCodeUsed.status).toBe(401);

    // Valid view ping succeeds
    const validView = await attributionPost(
      buildReq('/api/v1/attribution', 'POST', {
        body: {
          creatorId: appliedCreator.profile.id,
          eventType: 'view',
        },
      })
    );
    expect(validView.status).toBe(201);

    // Tenant scoping & auth on GET /api/v1/campaigns
    const unauthCampaigns = await campaignsGet(buildReq('/api/v1/campaigns', 'GET'));
    expect(unauthCampaigns.status).toBe(401);

    const customer = await registerAccount({
      role: 'CUSTOMER',
      displayName: 'Cust Viewer',
      email: 'cust.campaigns@demo.local',
      password: 'DemoPassword123!',
    });
    const custCampaigns = await campaignsGet(
      buildReq('/api/v1/campaigns', 'GET', { token: customer.session.cookieValue })
    );
    expect(custCampaigns.status).toBe(403);

    const bizA = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Biz Alpha',
      email: 'biz.alpha@demo.local',
      password: 'DemoPassword123!',
    });
    const bizB = await registerAccount({
      role: 'BUSINESS',
      displayName: 'Biz Beta',
      email: 'biz.beta@demo.local',
      password: 'DemoPassword123!',
    });
    const orgA = await createOrganisation(bizA.user.id, {
      legalName: 'Alpha Wellness Pvt Ltd',
      tradeName: 'Alpha Wellness',
    });
    const orgB = await createOrganisation(bizB.user.id, {
      legalName: 'Beta Coffee Pvt Ltd',
      tradeName: 'Beta Coffee',
    });

    const postA = await campaignsPost(
      buildReq('/api/v1/campaigns', 'POST', {
        token: bizA.session.cookieValue,
        body: {
          organisationId: orgA.id,
          title: 'Alpha Campaign',
          goal: 'Drive 50 facial bookings cleanly',
          budgetPaise: 500_000,
        },
      })
    );
    expect(postA.status).toBe(201);

    const postB = await campaignsPost(
      buildReq('/api/v1/campaigns', 'POST', {
        token: bizB.session.cookieValue,
        body: {
          organisationId: orgB.id,
          title: 'Beta Secret Campaign',
          goal: 'Drive 40 espresso tastings',
          budgetPaise: 400_000,
        },
      })
    );
    expect(postB.status).toBe(201);

    const bizACampaignsRes = await campaignsGet(
      buildReq('/api/v1/campaigns', 'GET', { token: bizA.session.cookieValue })
    );
    expect(bizACampaignsRes.status).toBe(200);
    const bizAData = (await bizACampaignsRes.json()) as {
      campaigns: Array<{ organisationId: string; title: string }>;
    };
    expect(bizAData.campaigns.length).toBe(1);
    expect(bizAData.campaigns[0]?.organisationId).toBe(orgA.id);
    expect(bizAData.campaigns[0]?.title).toBe('Alpha Campaign');
  });
});
