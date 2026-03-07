import type { InfraConfig } from './base';
export const devConfig: InfraConfig = {
    prefix: 'mta-dev',            // Changed: pt-dev → dp-dev (demo-product)
    env: 'dev',
    tablePrefix: 'mta-dev',       // Changed: dev → dp-dev (avoids table collisions)
    lambdaMemoryMb: 256,
    lambdaTimeoutSec: 30,
    dynamoDbPitr: false,
    logRetentionDays: 7,
    cognitoSelfSignupEnabled: true,
    cognitoMfa: 'OFF',
};
