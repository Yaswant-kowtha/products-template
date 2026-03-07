import { GetCommand, PutCommand, DeleteCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, tableName } from '@repo/services-shared';
import type { User } from '@repo/types';

const TABLE = tableName('Users');

export const getUser = async (userId: string): Promise<User | null> => {
    const res = await dynamodb.send(
        new GetCommand({ TableName: TABLE, Key: { PK: `USER#${userId}`, SK: 'METADATA' } }),
    );
    return res.Item ? (res.Item as User) : null;
};

export const upsertUser = async (user: Omit<User, 'updatedAt'>): Promise<User> => {
    const now = new Date().toISOString();
    const item: User = { ...user, updatedAt: now };
    await dynamodb.send(
        new PutCommand({
            TableName: TABLE,
            Item: { PK: `USER#${user.userId}`, SK: 'METADATA', GSI1PK: `EMAIL#${user.email}`, ...item },
        }),
    );
    return item;
};

export const deleteUser = async (userId: string): Promise<void> => {
    await dynamodb.send(
        new DeleteCommand({ TableName: TABLE, Key: { PK: `USER#${userId}`, SK: 'METADATA' } }),
    );
};
