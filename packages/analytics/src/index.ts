// ============================================================
// @repo/analytics — Pluggable analytics abstraction
// Swap adapters by changing APP_ENV without touching call sites.
// ============================================================

export interface AnalyticsAdapter {
    track(event: string, properties?: Record<string, unknown>): void;
    identify(userId: string, traits?: Record<string, unknown>): void;
    page(name: string, properties?: Record<string, unknown>): void;
    reset(): void;
}

// ─── Console Adapter (dev / local) ───────────────────────────
export const consoleAdapter: AnalyticsAdapter = {
    track(event, properties) {
        console.info('[Analytics:track]', event, properties);
    },
    identify(userId, traits) {
        console.info('[Analytics:identify]', userId, traits);
    },
    page(name, properties) {
        console.info('[Analytics:page]', name, properties);
    },
    reset() {
        console.info('[Analytics:reset]');
    },
};

// ─── Segment Adapter stub (prod) ─────────────────────────────
// TODO: Install @segment/analytics-next and replace stubs
export const segmentAdapter: AnalyticsAdapter = {
    track(event, properties) {
        // TODO: window.analytics?.track(event, properties)
        console.warn('[Analytics:segment] TODO: implement Segment track', event, properties);
    },
    identify(userId, traits) {
        // TODO: window.analytics?.identify(userId, traits)
        console.warn('[Analytics:segment] TODO: implement Segment identify', userId, traits);
    },
    page(name, properties) {
        // TODO: window.analytics?.page(name, properties)
        console.warn('[Analytics:segment] TODO: implement Segment page', name, properties);
    },
    reset() {
        // TODO: window.analytics?.reset()
        console.warn('[Analytics:segment] TODO: implement Segment reset');
    },
};

// ─── Analytics Singleton ─────────────────────────────────────
let _adapter: AnalyticsAdapter = consoleAdapter;

export const initAnalytics = (adapter: AnalyticsAdapter): void => {
    _adapter = adapter;
};

export const analytics = {
    track: (event: string, properties?: Record<string, unknown>): void =>
        _adapter.track(event, properties),
    identify: (userId: string, traits?: Record<string, unknown>): void =>
        _adapter.identify(userId, traits),
    page: (name: string, properties?: Record<string, unknown>): void =>
        _adapter.page(name, properties),
    reset: (): void => _adapter.reset(),
};

// ─── Event Name Constants ─────────────────────────────────────
export const AnalyticsEvents = {
    // Auth
    SIGNUP_STARTED: 'Signup Started',
    SIGNUP_COMPLETED: 'Signup Completed',
    LOGIN: 'Login',
    LOGOUT: 'Logout',
    PASSWORD_RESET_REQUESTED: 'Password Reset Requested',

    // Onboarding
    ONBOARDING_STARTED: 'Onboarding Started',
    ONBOARDING_STEP_COMPLETED: 'Onboarding Step Completed',
    ONBOARDING_COMPLETED: 'Onboarding Completed',

    // Profile
    PROFILE_UPDATED: 'Profile Updated',

    // Subscription
    PRICING_VIEWED: 'Pricing Viewed',
    UPGRADE_CLICKED: 'Upgrade Clicked',
    CHECKOUT_STARTED: 'Checkout Started',
    CHECKOUT_COMPLETED: 'Checkout Completed',
    SUBSCRIPTION_CANCELED: 'Subscription Canceled',

    // Features
    PREMIUM_FEATURE_VIEWED: 'Premium Feature Viewed',
    PAYWALL_SHOWN: 'Paywall Shown',
} as const;

export type AnalyticsEvent = (typeof AnalyticsEvents)[keyof typeof AnalyticsEvents];
