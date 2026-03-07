import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, tableName } from '@repo/services-shared';
import type { Profile } from '@repo/types';

const TABLE = tableName('Profiles');

export const getProfile = async (userId: string): Promise<Profile | null> => {
    const res = await dynamodb.send(
        new GetCommand({ TableName: TABLE, Key: { PK: `USER#${userId}`, SK: 'PROFILE' } }),
    );
    return res.Item ? (res.Item as Profile) : null;
};

export const upsertProfile = async (
    userId: string,
    updates: Partial<Omit<Profile, 'userId' | 'createdAt'>>,
): Promise<Profile> => {
    const existing = await getProfile(userId);
    const now = new Date().toISOString();
    const profile: Profile = {
        userId,
        displayName: updates.displayName ?? existing?.displayName ?? '',
        avatarUrl: updates.avatarUrl ?? existing?.avatarUrl,
        bio: updates.bio ?? existing?.bio,
        timezone: updates.timezone ?? existing?.timezone,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
    };
    await dynamodb.send(
        new PutCommand({ TableName: TABLE, Item: { PK: `USER#${userId}`, SK: 'PROFILE', ...profile } }),
    );
    return profile;
};
