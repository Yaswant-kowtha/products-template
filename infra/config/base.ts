// Base infra configuration interface
export interface InfraConfig {
    /** Stack name prefix, e.g. "pt-dev", "pt-staging" */
    prefix: string;
    env: 'dev' | 'staging' | 'prod';
    /** DynamoDB table name prefix */
    tablePrefix: string;
    /** Lambda default memory (MB) */
    lambdaMemoryMb: number;
    /** Lambda default timeout (seconds) */
    lambdaTimeoutSec: number;
    /** Enable DynamoDB point-in-time recovery */
    dynamoDbPitr: boolean;
    /** Log retention in days */
    logRetentionDays: number;
    /** Cognito self-signup allowed */
    cognitoSelfSignupEnabled: boolean;
    /** Cognito MFA setting */
    cognitoMfa: 'OFF' | 'OPTIONAL' | 'REQUIRED';
}
