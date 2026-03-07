#!/usr/bin/env ts-node
/**
 * Seed script: creates 3 test users in Cognito
 * Run: ts-node infra/seed/seed-users.ts
 * Requires: COGNITO_USER_POOL_ID, AWS_REGION, AWS_ACCOUNT_ID in env
 */

import { cognitoAdminCreateUser } from '../../services/auth/src/cognito';
import { upsertUser } from '../../services/users/src/repository';
import { upsertProfile } from '../../services/profile/src/repository';
import { createFreeSubscription, upsertSubscription } from '../../services/subscriptions/src/repository';
import { BillingProvider, PlanId, SubscriptionStatus } from '@repo/types';

const SEED_USERS = [
    {
        email: 'free@test.com',
        password: 'Test@12345',
        displayName: 'Free User',
        role: 'user' as const,
        plan: PlanId.Free,
    },
    {
        email: 'pro@test.com',
        password: 'Test@12345',
        displayName: 'Pro User',
        role: 'user' as const,
        plan: PlanId.Pro,
    },
    {
        email: 'admin@test.com',
        password: 'Test@12345',
        displayName: 'Admin User',
        role: 'admin' as const,
        plan: PlanId.Enterprise,
    },
];

const seed = async (): Promise<void> => {
    console.info('🌱 Starting seed...');
    for (const u of SEED_USERS) {
        try {
            const userId = await cognitoAdminCreateUser(u.email, u.password, u.role);
            await upsertUser({ userId, email: u.email, role: u.role, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), isEmailVerified: true });
            await upsertProfile(userId, { displayName: u.displayName });
            if (u.plan === PlanId.Free) {
                await createFreeSubscription(userId);
            } else {
                await upsertSubscription({
                    userId,
                    planId: u.plan,
                    status: SubscriptionStatus.Active,
                    provider: BillingProvider.Stripe,
                    providerSubscriptionId: `seed_${u.email}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                });
            }
            console.info(`✅ Seeded: ${u.email} (${u.plan})`);
        } catch (err) {
            console.error(`❌ Failed to seed ${u.email}:`, err);
        }
    }
    console.info('🌱 Seed complete!');
};

void seed();
