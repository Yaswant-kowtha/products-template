import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type { Construct } from 'constructs';
import type { InfraConfig } from '../config/base';

interface DatabaseStackProps extends cdk.StackProps {
    config: InfraConfig;
}

export interface Tables {
    users: dynamodb.Table;
    profiles: dynamodb.Table;
    subscriptions: dynamodb.Table;
    featureFlagOverrides: dynamodb.Table;
    webhookEvents: dynamodb.Table;
}

export class DatabaseStack extends cdk.Stack {
    public readonly tables: Tables;

    constructor(scope: Construct, id: string, props: DatabaseStackProps) {
        super(scope, id, props);
        const { config } = props;
        const p = config.tablePrefix;
        const removalPolicy = config.env === 'prod' ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY;

        // ─── Users ───────────────────────────────────────────────
        const users = new dynamodb.Table(this, 'Users', {
            tableName: `${p}-Users`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            pointInTimeRecovery: config.dynamoDbPitr,
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy,
        });
        // GSI1: email lookup — GSI1PK = EMAIL#<email>
        users.addGlobalSecondaryIndex({
            indexName: 'GSI1-EmailIndex',
            partitionKey: { name: 'GSI1PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
        });

        // ─── Profiles ─────────────────────────────────────────────
        const profiles = new dynamodb.Table(this, 'Profiles', {
            tableName: `${p}-Profiles`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            pointInTimeRecovery: config.dynamoDbPitr,
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy,
        });

        // ─── Subscriptions ────────────────────────────────────────
        const subscriptions = new dynamodb.Table(this, 'Subscriptions', {
            tableName: `${p}-Subscriptions`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            pointInTimeRecovery: config.dynamoDbPitr,
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy,
        });
        // GSI1: query by status + plan
        subscriptions.addGlobalSecondaryIndex({
            indexName: 'GSI1-StatusPlanIndex',
            partitionKey: { name: 'GSI1PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'GSI1SK', type: dynamodb.AttributeType.STRING },
        });

        // ─── Feature Flag Overrides ───────────────────────────────
        const featureFlagOverrides = new dynamodb.Table(this, 'FeatureFlagOverrides', {
            tableName: `${p}-FeatureFlagOverrides`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            timeToLiveAttribute: 'expiresAt',
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy,
        });

        // ─── Webhook Events (idempotency) ─────────────────────────
        const webhookEvents = new dynamodb.Table(this, 'WebhookEvents', {
            tableName: `${p}-WebhookEvents`,
            partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
            sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
            timeToLiveAttribute: 'expiresAt',
            encryption: dynamodb.TableEncryption.AWS_MANAGED,
            removalPolicy,
        });

        this.tables = { users, profiles, subscriptions, featureFlagOverrides, webhookEvents };

        // Outputs
        Object.entries(this.tables).forEach(([name, table]) => {
            new cdk.CfnOutput(this, `${name}TableName`, {
                value: table.tableName,
                exportName: `${config.prefix}-${name}Table`,
            });
        });
    }
}
