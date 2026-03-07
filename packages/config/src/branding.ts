// ============================================================
// branding.ts — WHITE-LABEL ENTRY POINT
// Change this file to rebrand for a new product.
// ============================================================

export interface BrandingConfig {
    appName: string;
    tagline: string;
    companyName: string;
    logoUrl: string;
    faviconUrl: string;
    supportEmail: string;
    marketingUrl: string;
    privacyPolicyUrl: string;
    termsOfServiceUrl: string;
    colors: {
        primary: string;
        primaryDark: string;
        secondary: string;
        accent: string;
        background: string;
        surface: string;
        text: string;
        textMuted: string;
        error: string;
        success: string;
        warning: string;
    };
    socialLinks: {
        twitter?: string;
        linkedin?: string;
        github?: string;
        instagram?: string;
    };
}

// ── DEMO-PRODUCT BRANDING ─────────────────────────────────
export const branding: BrandingConfig = {
    appName: 'MyTestApp',
    tagline: 'The fastest way to build and ship SaaS products',
    companyName: 'Demo Product, Inc.',
    logoUrl: 'https://cdn.demoproduct.io/logo.png',
    faviconUrl: 'https://cdn.demoproduct.io/favicon.ico',
    supportEmail: 'support@demoproduct.io',
    marketingUrl: 'https://demoproduct.io',
    privacyPolicyUrl: 'https://demoproduct.io/privacy',
    termsOfServiceUrl: 'https://demoproduct.io/terms',
    colors: {
        primary: '#FF0000',       // Sky blue — DemoProduct brand
        primaryDark: '#0284C7',
        secondary: '#6366F1',
        accent: '#F59E0B',
        background: '#0A0F1E',
        surface: '#111827',
        text: '#F9FAFB',
        textMuted: '#9CA3AF',
        error: '#EF4444',
        success: '#10B981',
        warning: '#F59E0B',
    },
    socialLinks: {
        twitter: 'https://twitter.com/demoproduct',
        linkedin: 'https://linkedin.com/company/demoproduct',
        github: 'https://github.com/demoproduct',
    },
};
