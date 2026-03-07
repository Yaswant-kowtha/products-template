// ============================================================
// env.ts — Typed, validated environment variable loader
// Throws at startup if required variables are missing.
// ============================================================

import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    APP_ENV: z.enum(['local', 'dev', 'staging', 'prod']).default('local'),
    AWS_REGION: z.string().default('us-east-1'),
    COGNITO_USER_POOL_ID: z.string().min(1),
    COGNITO_CLIENT_ID: z.string().min(1),
    COGNITO_JWKS_URL: z.string().url(),
    API_BASE_URL: z.string().url(),
    STRIPE_SECRET_KEY: z.string().optional(),
    STRIPE_PUBLISHABLE_KEY: z.string().optional(),
    STRIPE_WEBHOOK_SECRET: z.string().optional(),
    DYNAMODB_ENDPOINT: z.string().optional(),
    DYNAMODB_TABLE_PREFIX: z.string().default('local'),
    ADMIN_EMAIL: z.string().email().optional(),
});

export type Env = z.infer<typeof envSchema>;

let _env: Env | undefined;

export const getEnv = (): Env => {
    if (_env) return _env;
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        const missing = result.error.issues.map((i) => i.path.join('.')).join(', ');
        throw new Error(`[config/env] Missing or invalid environment variables: ${missing}`);
    }
    _env = result.data;
    return _env;
};

// Reset for testing
export const _resetEnv = (): void => {
    _env = undefined;
};
