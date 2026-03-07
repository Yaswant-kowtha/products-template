import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, tableName } from '@repo/services-shared';
import type { Subscription } from '@repo/types';
import { BillingProvider, PlanId, SubscriptionStatus } from '@repo/types';

const TABLE = tableName('Subscriptions');

export const getSubscription = async (userId: string): Promise<Subscription | null> => {
    const res = await dynamodb.send(
        new QueryCommand({
            TableName: TABLE,
            KeyConditionExpression: 'PK = :pk',
            ExpressionAttributeValues: { ':pk': `USER#${userId}` },
            ScanIndexForward: false,
            Limit: 1,
        }),
    );
    const items = res.Items;
    return items && items.length > 0 ? (items[0] as Subscription) : null;
};

export const upsertSubscription = async (sub: Subscription): Promise<Subscription> => {
    const now = new Date().toISOString();
    const item = { ...sub, updatedAt: now };
    await dynamodb.send(
        new PutCommand({
            TableName: TABLE,
            Item: {
                PK: `USER#${sub.userId}`,
                SK: `SUB#${sub.provider}`,
                GSI1PK: `STATUS#${sub.status}`,
                GSI1SK: `PLAN#${sub.planId}`,
                ...item,
            },
        }),
    );
    return item;
};

export const createFreeSubscription = async (userId: string): Promise<Subscription> => {
    return upsertSubscription({
        userId,
        planId: PlanId.Free,
        status: SubscriptionStatus.Active,
        provider: BillingProvider.Stripe,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    });
};
