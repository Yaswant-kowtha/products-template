import * as cdk from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as logs from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import type { InfraConfig } from '../config/base';
import path from 'path';

interface AuthStackProps extends cdk.StackProps {
    config: InfraConfig;
}

export class AuthStack extends cdk.Stack {
    public readonly userPool: cognito.UserPool;
    public readonly userPoolClientId: string;

    constructor(scope: Construct, id: string, props: AuthStackProps) {
        super(scope, id, props);
        const { config } = props;

        // Post-confirmation trigger: write user to DynamoDB
        const postConfirmFn = new nodejs.NodejsFunction(this, 'PostConfirmTrigger', {
            entry: path.join(__dirname, '../../services/auth/src/triggers/postConfirm.ts'),
            runtime: lambda.Runtime.NODEJS_20_X,
            memorySize: 256,
            timeout: cdk.Duration.seconds(10),
            logRetention: logs.RetentionDays.ONE_WEEK,
            environment: {
                DYNAMODB_TABLE_PREFIX: config.tablePrefix,
                APP_ENV: config.env,
            },
        });

        this.userPool = new cognito.UserPool(this, 'UserPool', {
            userPoolName: `${config.prefix}-users`,
            selfSignUpEnabled: config.cognitoSelfSignupEnabled,
            signInAliases: { email: true },
            autoVerify: { email: true },
            standardAttributes: {
                email: { required: true, mutable: true },
                fullname: { required: false, mutable: true },
            },
            customAttributes: {
                role: new cognito.StringAttribute({ mutable: true }),
            },
            mfa: config.cognitoMfa === 'OFF'
                ? cognito.Mfa.OFF
                : config.cognitoMfa === 'REQUIRED'
                    ? cognito.Mfa.REQUIRED
                    : cognito.Mfa.OPTIONAL,
            passwordPolicy: {
                minLength: 8,
                requireLowercase: true,
                requireUppercase: true,
                requireDigits: true,
                requireSymbols: false,
            },
            lambdaTriggers: { postConfirmation: postConfirmFn },
            removalPolicy: config.env === 'prod' ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY,
        });

        // Add admin group
        new cognito.CfnUserPoolGroup(this, 'AdminGroup', {
            userPoolId: this.userPool.userPoolId,
            groupName: 'admin',
            description: 'Admin users with full access',
        });

        const client = this.userPool.addClient('WebClient', {
            userPoolClientName: `${config.prefix}-web-client`,
            authFlows: {
                userPassword: true,
                userSrp: true,
            },
            oAuth: {
                flows: { implicitCodeGrant: true },
                scopes: [cognito.OAuthScope.EMAIL, cognito.OAuthScope.OPENID, cognito.OAuthScope.PROFILE],
            },
            idTokenValidity: cdk.Duration.hours(1),
            accessTokenValidity: cdk.Duration.hours(1),
            refreshTokenValidity: cdk.Duration.days(30),
        });
        this.userPoolClientId = client.userPoolClientId;

        // Outputs
        new cdk.CfnOutput(this, 'UserPoolId', { value: this.userPool.userPoolId, exportName: `${config.prefix}-UserPoolId` });
        new cdk.CfnOutput(this, 'UserPoolClientId', { value: client.userPoolClientId, exportName: `${config.prefix}-UserPoolClientId` });
        new cdk.CfnOutput(this, 'JwksUrl', {
            value: `https://cognito-idp.${this.region}.amazonaws.com/${this.userPool.userPoolId}/.well-known/jwks.json`,
        });
    }
}
