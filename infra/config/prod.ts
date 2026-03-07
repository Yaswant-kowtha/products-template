import type { InfraConfig } from './base';
export const prodConfig: InfraConfig = {
    prefix: 'mta-prod',
    env: 'prod',
    tablePrefix: 'mta-prod',
    lambdaMemoryMb: 1024,
    lambdaTimeoutSec: 30,
    dynamoDbPitr: true,
    logRetentionDays: 90,
    cognitoSelfSignupEnabled: true,
    cognitoMfa: 'OPTIONAL',
};
