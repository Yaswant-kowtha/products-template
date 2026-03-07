import * as cdk from 'aws-cdk-lib';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as authorizers from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import type { Construct } from 'constructs';
import type { InfraConfig } from '../config/base';
import type { Tables } from './DatabaseStack';
import path from 'path';

interface ApiStackProps extends cdk.StackProps {
    config: InfraConfig;
    userPool: cognito.UserPool;
    tables: Tables;
}

export class ApiStack extends cdk.Stack {
    public readonly apiUrl: string;

    constructor(scope: Construct, id: string, props: ApiStackProps) {
        super(scope, id, props);
        const { config, userPool, tables } = props;

        const commonEnv = {
            DYNAMODB_TABLE_PREFIX: config.tablePrefix,
            APP_ENV: config.env,
            NODE_ENV: 'production',
            COGNITO_USER_POOL_ID: userPool.userPoolId,
            COGNITO_CLIENT_ID: '',  // Filled post-deploy
        };

        const commonLambdaProps: Partial<nodejs.NodejsFunctionProps> = {
            runtime: lambda.Runtime.NODEJS_20_X,
            memorySize: config.lambdaMemoryMb,
            timeout: cdk.Duration.seconds(config.lambdaTimeoutSec),
            logRetention: logs.RetentionDays.ONE_WEEK,
            bundling: { minify: true, sourceMap: false, target: 'node20' },
            environment: commonEnv,
        };

        const tableGrant = (fn: nodejs.NodejsFunction, ...tbls: dynamodb.Table[]) => {
            tbls.forEach((t) => t.grantReadWriteData(fn));
        };

        // ─── Lambda Functions ─────────────────────────────────────
        const authFn = new nodejs.NodejsFunction(this, 'AuthFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-auth`,
            entry: path.join(__dirname, '../../services/auth/src/handler.ts'),
            environment: { ...commonEnv, COGNITO_CLIENT_ID: '' }, // TODO: pass client ID
        });

        const usersFn = new nodejs.NodejsFunction(this, 'UsersFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-users`,
            entry: path.join(__dirname, '../../services/users/src/handler.ts'),
        });
        tableGrant(usersFn, tables.users);

        const profileFn = new nodejs.NodejsFunction(this, 'ProfileFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-profile`,
            entry: path.join(__dirname, '../../services/profile/src/handler.ts'),
        });
        tableGrant(profileFn, tables.profiles);

        const subscriptionsFn = new nodejs.NodejsFunction(this, 'SubscriptionsFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-subscriptions`,
            entry: path.join(__dirname, '../../services/subscriptions/src/handler.ts'),
        });
        tableGrant(subscriptionsFn, tables.subscriptions, tables.featureFlagOverrides);

        const paymentsFn = new nodejs.NodejsFunction(this, 'PaymentsFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-payments`,
            entry: path.join(__dirname, '../../services/payments/src/handler.ts'),
            environment: { ...commonEnv, STRIPE_SECRET_KEY: '', STRIPE_WEBHOOK_SECRET: '' }, // TODO: from SSM
        });
        tableGrant(paymentsFn, tables.subscriptions, tables.webhookEvents);

        const flagsFn = new nodejs.NodejsFunction(this, 'FlagsFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-flags`,
            entry: path.join(__dirname, '../../services/feature-flags/src/handler.ts'),
        });
        tableGrant(flagsFn, tables.subscriptions, tables.featureFlagOverrides);

        const healthFn = new nodejs.NodejsFunction(this, 'HealthFn', {
            ...commonLambdaProps,
            functionName: `${config.prefix}-health`,
            entry: path.join(__dirname, '../../services/health/src/handler.ts'),
        });

        // ─── HTTP API Gateway ─────────────────────────────────────
        const api = new apigatewayv2.HttpApi(this, 'HttpApi', {
            apiName: `${config.prefix}-api`,
            corsPreflight: {
                allowOrigins: ['*'],
                allowMethods: [apigatewayv2.CorsHttpMethod.ANY],
                allowHeaders: ['Content-Type', 'Authorization'],
            },
        });

        const jwtAuthorizer = new authorizers.HttpJwtAuthorizer(
            'CognitoAuthorizer',
            `https://cognito-idp.${this.region}.amazonaws.com/${userPool.userPoolId}`,
            { jwtAudience: [cdk.Fn.importValue(`${config.prefix}-UserPoolClientId`)] },
        );

        const addRoute = (
            method: apigatewayv2.HttpMethod,
            routePath: string,
            fn: nodejs.NodejsFunction,
            authenticated = true,
        ) => {
            api.addRoutes({
                path: routePath,
                methods: [method],
                integration: new integrations.HttpLambdaIntegration(`${fn.functionName}-int`, fn),
                authorizer: authenticated ? jwtAuthorizer : undefined,
            });
        };

        // Public routes
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/signup', authFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/login', authFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/verify', authFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/forgot-password', authFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/reset-password', authFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/auth/refresh', authFn, false);
        addRoute(apigatewayv2.HttpMethod.GET, '/health', healthFn, false);
        addRoute(apigatewayv2.HttpMethod.POST, '/payments/webhook', paymentsFn, false);

        // Protected routes
        addRoute(apigatewayv2.HttpMethod.GET, '/users/me', usersFn);
        addRoute(apigatewayv2.HttpMethod.DELETE, '/users/me', usersFn);
        addRoute(apigatewayv2.HttpMethod.GET, '/profile', profileFn);
        addRoute(apigatewayv2.HttpMethod.PUT, '/profile', profileFn);
        addRoute(apigatewayv2.HttpMethod.GET, '/subscriptions/me', subscriptionsFn);
        addRoute(apigatewayv2.HttpMethod.POST, '/payments/checkout-session', paymentsFn);
        addRoute(apigatewayv2.HttpMethod.GET, '/flags', flagsFn);

        this.apiUrl = api.url ?? '';
        new cdk.CfnOutput(this, 'ApiUrl', { value: this.apiUrl, exportName: `${config.prefix}-ApiUrl` });
    }
}
