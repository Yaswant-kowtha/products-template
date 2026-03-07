#!/usr/bin/env node
/**
 * scripts/post-deploy.mjs — Fetches AWS CloudFormation outputs and injects them into .env.local
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
    console.log('🔄 Running post-deploy step to sync outputs...');
    const envPath = path.join(process.cwd(), '.env.local');

    // We assume the deploy was for 'dev' environment locally to sync back env vars
    // Getting the outputs from cdk
    try {
        console.log('Fetching outputs from infra...');
        // Execute the cdk deploy script which should have just finished and dump outputs?
        // Wait, normally we can use `aws cloudformation describe-stacks`
        // But the easiest is if `cdk deploy` uses `--outputs-file`

        console.log('⚠️ Post-deploy is a placeholder - for real use configure CDK --outputs-file');
        // Let's implement reading from output.json if it existed
        const outPath = path.join(process.cwd(), 'infra/output.json');
        if (fs.existsSync(outPath)) {
            const outputs = JSON.parse(fs.readFileSync(outPath, 'utf8'));
            const apiStack = Object.keys(outputs).find(k => k.includes('ApiStack'));
            const authStack = Object.keys(outputs).find(k => k.includes('AuthStack'));

            let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

            const updateKey = (key, value) => {
                if (!value) return;
                const regex = new RegExp(`^${key}=.*`, 'm');
                if (envContent.match(regex)) {
                    envContent = envContent.replace(regex, `${key}=${value}`);
                } else {
                    envContent += `\n${key}=${value}`;
                }
            };

            if (apiStack) updateKey('API_BASE_URL', outputs[apiStack].ApiEndpoint);
            if (authStack) {
                updateKey('COGNITO_USER_POOL_ID', outputs[authStack].UserPoolId);
                updateKey('COGNITO_CLIENT_ID', outputs[authStack].UserPoolClientId);
            }

            fs.writeFileSync(envPath, envContent);
            console.log('✅ Injected CDK Outputs into .env.local');
        } else {
            console.log('outputs.json not found, assuming post-deploy skipped.');
        }

    } catch (e) {
        console.error('❌ Failed in post-deploy syncing: ', e.message);
    }
}

main().catch(console.error);
