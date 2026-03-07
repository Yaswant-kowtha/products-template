import type { InfraConfig } from './base';
export const stagingConfig: InfraConfig = {
    prefix: 'mta-staging',
    env: 'staging',
    tablePrefix: 'mta-staging',
    lambdaMemoryMb: 512,
    lambdaTimeoutSec: 30,
    dynamoDbPitr: true,
    logRetentionDays: 30,
    cognitoSelfSignupEnabled: true,
    cognitoMfa: 'OPTIONAL',
};
