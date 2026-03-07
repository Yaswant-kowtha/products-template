import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { withAuth, ok, internalError } from '@repo/services-shared';
import { resolveEntitlements } from '../subscriptions/src/entitlements';

export const handler = async (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> =>
    withAuth(async (_event, userId) => {
        try {
            const entitlements = await resolveEntitlements(userId);
            return ok(entitlements.features);
        } catch (err) {
            return internalError(err);
        }
    })(event);
