import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as eventbridge from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type { Construct } from 'constructs';
import type { InfraConfig } from '../config/base';
import path from 'path';

interface BillingStackProps extends cdk.StackProps {
    config: InfraConfig;
    subscriptionsTable: dynamodb.Table;
}

export class BillingStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props: BillingStackProps) {
        super(scope, id, props);
        const { config, subscriptionsTable } = props;

        // ─── SQS DLQ for failed webhook events ───────────────────
        const webhookDlq = new sqs.Queue(this, 'WebhookDlq', {
            queueName: `${config.prefix}-webhook-dlq`,
            retentionPeriod: cdk.Duration.days(14),
            encryption: sqs.QueueEncryption.SQS_MANAGED,
        });

        // CloudWatch alarm when DLQ has messages
        const dlqAlarm = new cloudwatch.Alarm(this, 'WebhookDlqAlarm', {
            alarmName: `${config.prefix}-webhook-dlq-nonempty`,
            metric: webhookDlq.metricNumberOfMessagesReceived(),
            threshold: 1,
            evaluationPeriods: 1,
            alarmDescription: 'Webhook DLQ has failed messages — requires manual investigation',
            treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
        });
        // TODO: Add SNS action to dlqAlarm for email alerts

        // ─── Reconciliation Lambda (daily) ────────────────────────
        const reconcileFn = new nodejs.NodejsFunction(this, 'ReconcileFn', {
            functionName: `${config.prefix}-reconciliation`,
            entry: path.join(__dirname, '../../services/payments/src/reconciliation.ts'),
            handler: 'reconcileHandler',
            runtime: lambda.Runtime.NODEJS_20_X,
            memorySize: 512,
            timeout: cdk.Duration.minutes(5),
            environment: {
                DYNAMODB_TABLE_PREFIX: config.tablePrefix,
                APP_ENV: config.env,
                STRIPE_SECRET_KEY: '', // TODO: Read from SSM Parameter Store
            },
            deadLetterQueue: webhookDlq,
        });
        subscriptionsTable.grantReadWriteData(reconcileFn);

        // ─── EventBridge rule: run reconciliation daily ───────────
        new eventbridge.Rule(this, 'DailyReconciliation', {
            ruleName: `${config.prefix}-daily-reconciliation`,
            schedule: eventbridge.Schedule.cron({ minute: '0', hour: '2' }), // 2 AM UTC
            targets: [new targets.LambdaFunction(reconcileFn)],
            description: 'Daily Stripe ↔ DynamoDB subscription reconciliation',
        });

        new cdk.CfnOutput(this, 'WebhookDlqUrl', { value: webhookDlq.queueUrl });
    }
}
