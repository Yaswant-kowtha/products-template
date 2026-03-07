#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { AuthStack } from '../stacks/AuthStack';
import { DatabaseStack } from '../stacks/DatabaseStack';
import { ApiStack } from '../stacks/ApiStack';
import { BillingStack } from '../stacks/BillingStack';
import { FrontendConfigStack } from '../stacks/FrontendConfigStack';
import { devConfig } from '../config/dev';
import { stagingConfig } from '../config/staging';
import { prodConfig } from '../config/prod';
import type { InfraConfig } from '../config/base';

const app = new cdk.App();
const env = app.node.tryGetContext('env') as string ?? 'dev';

const configs: Record<string, InfraConfig> = { dev: devConfig, staging: stagingConfig, prod: prodConfig };
const config = configs[env];
if (!config) throw new Error(`Unknown environment: ${env}. Valid: dev, staging, prod`);

const awsEnv = {
    account: process.env['AWS_ACCOUNT_ID'] ?? process.env['CDK_DEFAULT_ACCOUNT'],
    region: process.env['AWS_REGION'] ?? 'us-east-1',
};

const tags = { Environment: env, Project: 'products-template', ManagedBy: 'CDK' };

// Stack instantiation order (respects dependencies)
const authStack = new AuthStack(app, `${config.prefix}-Auth`, { env: awsEnv, config });
const dbStack = new DatabaseStack(app, `${config.prefix}-Database`, { env: awsEnv, config });
const apiStack = new ApiStack(app, `${config.prefix}-Api`, {
    env: awsEnv, config, userPool: authStack.userPool, tables: dbStack.tables,
});
const billingStack = new BillingStack(app, `${config.prefix}-Billing`, {
    env: awsEnv, config, subscriptionsTable: dbStack.tables.subscriptions,
});
new FrontendConfigStack(app, `${config.prefix}-FrontendConfig`, {
    env: awsEnv, config,
    apiUrl: apiStack.apiUrl,
    userPoolId: authStack.userPool.userPoolId,
    userPoolClientId: authStack.userPoolClientId,
});

// Apply tags to all stacks
[authStack, dbStack, apiStack, billingStack].forEach((stack) =>
    Object.entries(tags).forEach(([k, v]) => cdk.Tags.of(stack).add(k, v)),
);

app.synth();
