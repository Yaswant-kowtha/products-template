import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { withAuth, ok, notFound, badRequest, internalError } from '@repo/services-shared';
import { UpdateProfileRequest } from '@repo/api-contracts';
import { getProfile, upsertProfile } from './repository';

export const handler = async (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> =>
    withAuth(async (_event, userId) => {
        const method = event.requestContext.http.method;
        try {
            if (method === 'GET') {
                const profile = await getProfile(userId);
                if (!profile) return notFound('Profile');
                return ok(profile);
            }
            if (method === 'PUT') {
                const body = JSON.parse(event.body ?? '{}') as unknown;
                const parsed = UpdateProfileRequest.safeParse(body);
                if (!parsed.success) return badRequest({ message: 'Validation failed' });
                const profile = await upsertProfile(userId, parsed.data);
                return ok(profile);
            }
            return notFound('Route');
        } catch (err) {
            return internalError(err);
        }
    })(event);
