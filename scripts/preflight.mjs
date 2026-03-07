#!/usr/bin/env node
/**
 * scripts/preflight.mjs — Validates environment prerequisites before CDK commands.
 */

import * as fs from 'fs';
import * as path from 'path';

function checkEnv() {
    const envPath = path.join(process.cwd(), '.env.local');
    if (!fs.existsSync(envPath)) {
        console.error('❌ Missing .env.local file! Run: cp .env.example .env.local');
        process.exit(1);
    }

    const content = fs.readFileSync(envPath, 'utf8');
    const requiredKeys = ['AWS_ACCOUNT_ID', 'AWS_REGION', 'STRIPE_SECRET_KEY'];
    const missing = [];

    requiredKeys.forEach((key) => {
        const regex = new RegExp(`^${key}=(.+)`, 'm');
        const match = content.match(regex);
        if (!match || !match[1] || match[1].includes('TODO')) {
            missing.push(key);
        }
    });

    if (missing.length > 0) {
        console.error('❌ Missing or invalid required environment variables in .env.local:');
        missing.forEach((k) => console.error(`   - ${k}`));
        process.exit(1);
    }

    console.log('✅ Preflight check passed.');
}

checkEnv();
