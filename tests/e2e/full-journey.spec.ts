import { test, expect, Page } from '@playwright/test';

const BASE_URL = process.env['E2E_BASE_URL'] ?? 'http://localhost:3000';
const TEST_EMAIL = `test-${Date.now()}@playwright.test`;
const TEST_PASSWORD = 'Test@12345';
const TEST_NAME = 'Playwright User';

// Simulate email verification code (use a real code in E2E with test Cognito)
const VERIFY_CODE = process.env['E2E_VERIFY_CODE'] ?? '000000';

async function getToken(page: Page): Promise<string> {
    return page.evaluate(() => {
        const match = document.cookie.match(/access_token=([^;]+)/);
        return match ? match[1] ?? '' : '';
    });
}

test.describe('Full User Journey', () => {
    test('signup → onboarding → login → profile update → premium feature gate', async ({ page }) => {
        // ── Step 1: Signup ──────────────────────────────────────
        await page.goto(`${BASE_URL}/signup`);
        await expect(page).toHaveTitle(/MyApp|signup/i);

        await page.fill('#name', TEST_NAME);
        await page.fill('#email', TEST_EMAIL);
        await page.fill('#password', TEST_PASSWORD);
        await page.click('#signup-submit');

        // Should advance to verification step
        await expect(page.locator('#code')).toBeVisible({ timeout: 5000 });

        // ── Step 2: Verify email ────────────────────────────────
        await page.fill('#code', VERIFY_CODE);
        await page.click('#verify-submit');

        // Should redirect to /onboarding (or /dashboard if no onboarding)
        await page.waitForURL(/\/(onboarding|dashboard)/, { timeout: 10000 });

        // ── Step 3: Login ───────────────────────────────────────
        await page.goto(`${BASE_URL}/login`);
        await page.fill('#email', TEST_EMAIL);
        await page.fill('#password', TEST_PASSWORD);
        await page.click('#login-submit');
        await page.waitForURL(/\/dashboard/, { timeout: 10000 });

        const token = await getToken(page);
        expect(token.length).toBeGreaterThan(0);

        // ── Step 4: Profile update ──────────────────────────────
        await page.goto(`${BASE_URL}/dashboard/profile`);
        await page.fill('#displayName', 'Updated Name');
        await page.fill('#bio', 'This is my updated bio from Playwright');
        await page.click('#profile-save');
        await expect(page.locator('.alert-success')).toBeVisible({ timeout: 5000 });

        // ── Step 5: Premium feature gate ───────────────────────
        await page.goto(`${BASE_URL}/dashboard/premium-feature`);
        // Free user should see paywall
        const paywallUpgradeBtn = page.locator('#paywall-upgrade-btn');
        await expect(paywallUpgradeBtn).toBeVisible({ timeout: 5000 });

        // Click upgrade → goes to pricing
        await paywallUpgradeBtn.click();
        await page.waitForURL(/\/pricing/, { timeout: 5000 });

        // ── Step 6: Pricing page ────────────────────────────────
        await expect(page.locator('#pricing-cta-pro')).toBeVisible();
    });

    test('redirect to /login if accessing /dashboard unauthenticated', async ({ page }) => {
        // Clear cookies
        await page.context().clearCookies();
        await page.goto(`${BASE_URL}/dashboard`);
        await page.waitForURL(/\/login/, { timeout: 5000 });
    });

    test('pricing page renders 3 plans from config', async ({ page }) => {
        await page.goto(`${BASE_URL}/pricing`);
        const planCards = page.locator('[id^="pricing-cta-"]');
        await expect(planCards).toHaveCount(3, { timeout: 5000 });
    });
});
