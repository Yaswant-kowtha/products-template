import { PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { dynamodb, tableName } from './dynamodb';
import { logger } from './logger';

/**
 * Idempotency helper using DynamoDB conditional writes.
 * Prevents duplicate processing of events (e.g. Stripe webhooks).
 */
export const acquireIdempotencyLock = async (
    eventId: string,
    ttlSeconds = 86400, // 24 hours
): Promise<boolean> => {
    const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds;

    // We use a DynamoDB conditional write (attribute_not_exists) to ensure
    // that the event ID is unique for this lock. If the PutCommand fails
    // with a ConditionalCheckFailedException, it means the event is already
    // being processed or has already been processed.
    try {
        await dynamodb.send(
            new PutCommand({
                TableName: tableName('WebhookEvents'),
                Item: {
                    PK: `EVENT#${eventId}`,
                    SK: 'LOCK',
                    eventId,
                    status: 'processing',
                    createdAt: new Date().toISOString(),
                    expiresAt,
                },
                ConditionExpression: 'attribute_not_exists(PK)',
            }),
        );
        return true; // Lock acquired — safe to process
    } catch (err) {
        if (err instanceof ConditionalCheckFailedException) {
            logger.info('Idempotency: duplicate event skipped', { eventId });
            return false; // Already processed
        }
        throw err;
    }
};

export const markEventProcessed = async (
    eventId: string,
    status: 'processed' | 'failed',
): Promise<void> => {
    await dynamodb.send(
        new GetCommand({
            TableName: tableName('WebhookEvents'),
            Key: { PK: `EVENT#${eventId}`, SK: 'LOCK' },
        }),
    );

    await dynamodb.send(
        new PutCommand({
            TableName: tableName('WebhookEvents'),
            Item: {
                PK: `EVENT#${eventId}`,
                SK: 'LOCK',
                eventId,
                status,
                processedAt: new Date().toISOString(),
            },
        }),
    );
};
