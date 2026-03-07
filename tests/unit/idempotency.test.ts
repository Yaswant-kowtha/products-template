import { describe, it, expect, vi, beforeEach } from 'vitest';
import { acquireIdempotencyLock, markEventProcessed } from '../../services/shared/src/idempotency';
import { dynamodb } from '@repo/services-shared';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';

vi.mock('../../services/shared/src/dynamodb', () => ({
    dynamodb: { send: vi.fn() },
    tableName: (n: string) => `local-${n}`,
}));

vi.mock('../../services/shared/src/logger', () => ({
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

describe('acquireIdempotencyLock', () => {
    beforeEach(() => { vi.clearAllMocks(); });

    it('returns true when lock acquired successfully', async () => {
        vi.mocked(dynamodb.send).mockResolvedValueOnce({} as never);
        const result = await acquireIdempotencyLock('evt-123');
        expect(result).toBe(true);
    });

    it('returns false when event already processed (ConditionalCheckFailedException)', async () => {
        const error = new Error('already exists');
        error.name = 'ConditionalCheckFailedException';
        Object.setPrototypeOf(error, ConditionalCheckFailedException.prototype);
        vi.mocked(dynamodb.send).mockRejectedValueOnce(error);
        const result = await acquireIdempotencyLock('evt-duplicate');
        expect(result).toBe(false);
    });

    it('throws for other DynamoDB errors', async () => {
        vi.mocked(dynamodb.send).mockRejectedValueOnce(new Error('DynamoDB unavailable'));
        await expect(acquireIdempotencyLock('evt-error')).rejects.toThrow('DynamoDB unavailable');
    });
});
