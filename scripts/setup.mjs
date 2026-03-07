#!/usr/bin/env node
/**
 * scripts/setup.mjs — Interactive setup for a new product
 * Automates replacing the app name, prefix, and main color.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function main() {
    console.log('\n🚀 Welcome to the products-template setup wizard!\n');

    const appName = await question('What is the name of your new product? (e.g. AcmeCorp): ');
    const prefix = await question('What is a short prefix for your cloud resources? (e.g. acme): ');
    let primaryColor = await question('What is your primary brand color HEX? (e.g. #3b82f6): ');

    if (!primaryColor.startsWith('#')) primaryColor = '#' + primaryColor;

    rl.close();

    console.log('\n📝 Applying configuration...');

    // 1. Update branding.ts
    const brandingPath = path.join(process.cwd(), 'packages/config/src/branding.ts');
    if (fs.existsSync(brandingPath)) {
        let brandingContent = fs.readFileSync(brandingPath, 'utf8');
        // Replace appName: '...',
        brandingContent = brandingContent.replace(/appName:\s*['"][^'"]+['"]/, `appName: '${appName}'`);
        // Replace primary: '#...',
        brandingContent = brandingContent.replace(/primary:\s*['"]#[A-Fa-f0-9]+['"]/, `primary: '${primaryColor}'`);
        fs.writeFileSync(brandingPath, brandingContent);
        console.log('✅ Updated packages/config/src/branding.ts');
    }

    // 2. Update CDK Prefixes (dev, staging, prod)
    const envs = ['dev', 'staging', 'prod'];
    envs.forEach((env) => {
        const configPath = path.join(process.cwd(), `infra/config/${env}.ts`);
        if (fs.existsSync(configPath)) {
            let configContent = fs.readFileSync(configPath, 'utf8');
            // prefix: 'xx-env',
            configContent = configContent.replace(/prefix:\s*['"][^'"]+['"]/, `prefix: '${prefix}-${env}'`);
            // tablePrefix: 'xx-env',
            configContent = configContent.replace(/tablePrefix:\s*['"][^'"]+['"]/, `tablePrefix: '${prefix}-${env}'`);
            fs.writeFileSync(configPath, configContent);
            console.log(`✅ Updated infra/config/${env}.ts`);
        }
    });

    console.log('\n🎉 Setup complete! Next steps:');
    console.log('1. cp .env.example .env.local');
    console.log('2. Fill in AWS and Stripe keys in .env.local');
    console.log('3. npm run deploy:dev\n');
}

main().catch(console.error);
