import { expect, test } from '@playwright/test';
import { resetTestRateLimits } from './helpers/reset-rate-limits';

test.beforeEach(async () => {
  await resetTestRateLimits();
});

test.describe('VLS-308: Campaign Lifecycle & Sprint 3 Role Flows E2E', () => {
  test('Creator Onboarding (5k rule) -> Studio (proof_type) -> 10-Stage Campaign -> Earnings -> Passport -> Admin Four-Eyes', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    // 1. Login as Creator via 1-click demo login
    await page.goto('/login');
    await page.getByTestId('demo-creator-ananya').first().click();
    await page.waitForURL((u) => u.pathname === '/influencer/dashboard', { waitUntil: 'domcontentloaded' });

    // Navigate to Creator Studio Overview (/creator/dashboard)
    await page.goto('/creator/dashboard');
    await expect(
      page.getByRole('heading', { name: /Creator Studio Overview/i })
    ).toBeVisible();

    // Enforce 5,000+ minimum followers rule on onboarding tracker
    await page.getByLabel(/Follower Count/i).fill('4200');
    await page.getByRole('button', { name: /Submit Follower Verification/i }).click();
    await expect(page.getByText(/at least 5,000 followers/i).first()).toBeVisible();

    await page.getByLabel(/Follower Count/i).fill('8500');
    await page.getByRole('button', { name: /Submit Follower Verification/i }).click();
    await expect(
      page.getByText(/5,000\+ follower verification submitted/i).first()
    ).toBeVisible();

    // 2. Content Studio: enforce mandatory proof_type before publishing
    await page.goto('/creator/studio');
    await page.getByLabel(/Recommendation Headline/i).fill('Authentic Herbal Recovery Visit');
    await page
      .getByLabel(/First-Hand Proof & Review Notes/i)
      .fill('Attended the 4 PM slot in Indiranagar with transparent pricing.');
    await page.getByRole('button', { name: /Publish with Disclosure Badge/i }).click();
    await expect(page.getByText(/Mandatory proof_type required/i).first()).toBeVisible();

    await page.getByRole('button', { name: /^Visited$/i }).click();
    await page.getByRole('button', { name: /Publish with Disclosure Badge/i }).click();
    await expect(
      page.getByText('Authentic Herbal Recovery Visit').first()
    ).toBeVisible();

    // 3. 10-Stage Campaign Workspace: attribution priority, dispute hold & stage progression
    await page.goto('/creator/campaigns');
    await expect(page.getByText(/Promo Code > Referral Click/i)).toBeVisible();
    await expect(page.getByText(/Payout temporarily held/i)).toBeVisible();
    await page.getByRole('button', { name: /Submit Next Milestone/i }).first().click();
    await expect(page.getByText(/Campaign stage updated/i).first()).toBeVisible();

    // 4. Earnings & Withdrawals (> Rs 10,000 notices four-eyes admin rule)
    await page.goto('/creator/earnings');
    await page.getByLabel(/Amount \(INR\)/i).fill('12000');
    await page.getByRole('button', { name: /Submit Withdrawal Request/i }).click();
    await expect(page.getByText(/four-eyes admin approval/i).first()).toBeVisible();

    await page.getByRole('button', { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === '/', { waitUntil: 'domcontentloaded' });

    // 5. Customer Need-to-Offer & Smart Value Passport atomic IST redemption
    await page.goto('/login');
    await page.getByTestId('demo-customer').first().click();
    await page.waitForURL((u) => u.pathname === '/customer/dashboard', { waitUntil: 'domcontentloaded' });

    await page.goto('/customer/requests');
    await expect(
      page.getByRole('heading', { name: /Need-to-Offer Requests/i })
    ).toBeVisible();
    await page.getByRole('button', { name: /Save to Passport/i }).first().click();
    await expect(page.getByRole('button', { name: /^Saved$/i }).first()).toBeVisible();

    await page.goto('/customer/passport');
    await expect(
      page.getByRole('heading', { name: /Smart Value Passport Wallet/i })
    ).toBeVisible();
    await page.getByRole('button', { name: /Redeem Now \(Single-Use IST\)/i }).first().click();
    await page.getByRole('tab', { name: /Redeemed/i }).click();
    await expect(page.getByText(/VLS-IST-/i).first()).toBeVisible();

    await page.getByRole('button', { name: /Sign out/i }).click();
    await page.waitForURL((u) => u.pathname === '/', { waitUntil: 'domcontentloaded' });

    // 6. Admin Masked Verification Queue, Moderation Guard & Four-Eyes Payouts
    await page.goto('/login');
    await page.getByTestId('demo-admin').first().click();
    await page.waitForURL((u) => u.pathname === '/admin', { waitUntil: 'domcontentloaded' });

    await page.goto('/admin/verifications');
    await expect(page.getByText(/GSTIN: 29\*\*\*\*\*1Z5/)).toBeVisible();
    await page.getByRole('button', { name: /Reveal \(Audit Logged\)/i }).first().click();
    await expect(page.getByText(/GSTIN: 29ABCDE1234F1Z5/)).toBeVisible();

    await page.goto('/admin/moderation');
    await expect(page.getByText(/Missing proof_type/i)).toBeVisible();
    // Attempt approving missing proof_type item (2nd item) -> blocked
    await page.getByRole('button', { name: /Approve Content/i }).nth(1).click();
    await expect(
      page.getByText(/Cannot approve content without a valid proof_type/i).first()
    ).toBeVisible();

    await page.goto('/admin/payouts');
    await expect(page.getByText(/Four-Eyes Required/i).first()).toBeVisible();
    await page.getByRole('button', { name: /Approve & Settle/i }).first().click();
    await expect(page.getByText(/Settled UTR:/i).first()).toBeVisible();
  });
});
