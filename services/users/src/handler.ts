import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { withAuth, ok, notFound, internalError } from '@repo/services-shared';
import { getUser, deleteUser } from './repository';

export const handler = async (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> => {
    return withAuth(async (_event, userId) => {
        const method = event.requestContext.http.method;
        try {
            if (method === 'GET') {
                const user = await getUser(userId);
                if (!user) return notFound('User');
                return ok(user);
            }
            if (method === 'DELETE') {
                await deleteUser(userId);
                return ok({ message: 'User deleted' });
            }
            return notFound('Route');
        } catch (err) {
            return internalError(err);
        }
    })(event);
};
