import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { resetTestRateLimits } from './helpers/reset-rate-limits';

test.beforeEach(async () => {
  await resetTestRateLimits();
});

interface AxeRouteReport {
  route: string;
  role: string;
  violations: Array<{ id: string; impact: string | null | undefined; nodes: number; help: string }>;
}

const COLLECTED_REPORTS: AxeRouteReport[] = [];

async function auditPageWcagAndLayout(
  page: Page,
  route: string,
  role: string,
  checkMobileOverflow = false
) {
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main#main-content h1, main#main-content h2', { timeout: 15_000 });

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();

  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );

  COLLECTED_REPORTS.push({
    route,
    role,
    violations: results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.length,
      help: v.help,
    })),
  });

  expect(
    blocking,
    `Blocking WCAG 2.2 AA violations on ${route} (${role}): ${JSON.stringify(blocking, null, 2)}`
  ).toEqual([]);

  if (checkMobileOverflow) {
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow, `Horizontal overflow detected on ${route} (${role})`).toBe(false);
  }
}

test.describe('VLS-309: WCAG 2.2 AA Axe Audit & Responsive QA across Core 15 Journeys', () => {
  test.afterAll(({}, testInfo) => {
    const reportDir = path.resolve(process.cwd(), 'docs/qa');
    fs.mkdirSync(reportDir, { recursive: true });
    const payload = JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        browser: testInfo.project.name,
        standard: 'WCAG 2.2 AA',
        totalRoutesAudited: COLLECTED_REPORTS.length,
        blockingViolations: COLLECTED_REPORTS.reduce(
          (sum, r) =>
            sum + r.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious').length,
          0
        ),
        routes: COLLECTED_REPORTS,
      },
      null,
      2
    );
    fs.writeFileSync(path.join(reportDir, `axe-wcag-report-${testInfo.project.name}.json`), payload);
    fs.writeFileSync(path.join(reportDir, 'axe-wcag-report.json'), payload);
  });

  test('Public & Customer Discovery/Checkout/Passport journeys pass WCAG 2.2 AA & 320px-1440px responsive checks', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const viewports = [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await auditPageWcagAndLayout(page, '/', `guest@${vp.width}px`, true);
      await auditPageWcagAndLayout(page, '/login', `guest@${vp.width}px`, true);
      await auditPageWcagAndLayout(page, '/register', `guest@${vp.width}px`, true);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await auditPageWcagAndLayout(page, '/how-it-works', 'guest', true);
    await auditPageWcagAndLayout(page, '/pricing', 'guest', true);
    await auditPageWcagAndLayout(page, '/customer/explore', 'guest', true);
    await auditPageWcagAndLayout(page, '/services/svc-wellness-01', 'guest', true);

    // Sign in as Demo Customer and audit authenticated Customer journeys
    await page.goto('/login');
    await page.getByTestId('demo-customer').click();
    await page.waitForURL((u) => u.pathname === '/customer/dashboard', { waitUntil: 'domcontentloaded' });

    await auditPageWcagAndLayout(page, '/customer/dashboard', 'customer', true);
    await auditPageWcagAndLayout(page, '/customer/checkout', 'customer', true);
    await auditPageWcagAndLayout(page, '/customer/bookings', 'customer', true);
    await auditPageWcagAndLayout(page, '/customer/requests', 'customer', true);
    await auditPageWcagAndLayout(page, '/customer/passport', 'customer', true);
  });

  test('Business, Creator & Admin Core Journeys pass WCAG 2.2 AA & 320px mobile overflow checks', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 320, height: 640 });

    // Business
    await page.goto('/login');
    await page.getByTestId('demo-biz-glow').click();
    await page.waitForURL((u) => u.pathname === '/business/dashboard', { waitUntil: 'domcontentloaded' });
    await auditPageWcagAndLayout(page, '/business/dashboard', 'business@320px', true);
    await auditPageWcagAndLayout(page, '/business/kyc', 'business@320px', true);
    await auditPageWcagAndLayout(page, '/business/services', 'business@320px', true);
    await auditPageWcagAndLayout(page, '/business/availability', 'business@320px', true);

    await page.getByRole('button', { name: /Toggle navigation menu/i }).click();
    await page.getByRole('button', { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === '/', { waitUntil: 'domcontentloaded' });

    // Creator
    await page.goto('/login');
    await page.getByTestId('demo-creator-ananya').click();
    await page.waitForURL((u) => u.pathname === '/influencer/dashboard', { waitUntil: 'domcontentloaded' });
    await auditPageWcagAndLayout(page, '/creator/dashboard', 'creator@320px', true);
    await auditPageWcagAndLayout(page, '/creator/studio', 'creator@320px', true);
    await auditPageWcagAndLayout(page, '/creator/campaigns', 'creator@320px', true);
    await auditPageWcagAndLayout(page, '/creator/earnings', 'creator@320px', true);

    await page.getByRole('button', { name: /Toggle navigation menu/i }).click();
    await page.getByRole('button', { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === '/', { waitUntil: 'domcontentloaded' });

    // Admin
    await page.goto('/login');
    await page.getByTestId('demo-admin').click();
    await page.waitForURL((u) => u.pathname === '/admin', { waitUntil: 'domcontentloaded' });
    await auditPageWcagAndLayout(page, '/admin', 'admin@320px', true);
    await auditPageWcagAndLayout(page, '/admin/verifications', 'admin@320px', true);
    await auditPageWcagAndLayout(page, '/admin/moderation', 'admin@320px', true);
    await auditPageWcagAndLayout(page, '/admin/payouts', 'admin@320px', true);
  });
});
