import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    transpilePackages: ['@repo/types', '@repo/config', '@repo/api-contracts', '@repo/ui-tokens', '@repo/analytics'],
    experimental: { typedRoutes: true },
    env: {
        NEXT_PUBLIC_API_URL: process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001',
        NEXT_PUBLIC_COGNITO_USER_POOL_ID: process.env['NEXT_PUBLIC_COGNITO_USER_POOL_ID'] ?? '',
        NEXT_PUBLIC_COGNITO_CLIENT_ID: process.env['NEXT_PUBLIC_COGNITO_CLIENT_ID'] ?? '',
        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY'] ?? '',
    },
};

export default nextConfig;
