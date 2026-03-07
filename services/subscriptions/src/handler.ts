import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { withAuth, ok, notFound, internalError } from '@repo/services-shared';
import { getSubscription } from './repository';
import { resolveEntitlements } from './entitlements';

export const handler = async (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> =>
    withAuth(async (_event, userId) => {
        const path = event.requestContext.http.path;
        try {
            if (path.endsWith('/subscriptions/me')) {
                const [sub, entitlements] = await Promise.all([
                    getSubscription(userId),
                    resolveEntitlements(userId),
                ]);
                return ok({ subscription: sub, entitlements });
            }
            return notFound('Route');
        } catch (err) {
            return internalError(err);
        }
    })(event);
