import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import type { JwtPayload } from '@repo/types';
import { unauthorized, forbidden } from './response';

export type AuthedHandler = (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
    userId: string,
    jwt: JwtPayload,
) => Promise<APIGatewayProxyResultV2>;

/**
 * Wraps a Lambda handler and extracts/validates the Cognito JWT.
 * API Gateway JWT Authorizer already validates the token; this just extracts claims.
 */
export const withAuth =
    (handler: AuthedHandler) =>
        async (event: APIGatewayProxyEventV2WithJWTAuthorizer): Promise<APIGatewayProxyResultV2> => {
            const claims = event.requestContext.authorizer?.jwt?.claims;
            const userId = claims?.['sub'] as string | undefined;

            if (!userId) return unauthorized();

            return handler(event, userId, claims as unknown as JwtPayload);
        };

/**
 * Wraps a Lambda handler and additionally checks for the admin role.
 */
export const withAdminAuth =
    (handler: AuthedHandler) =>
        async (event: APIGatewayProxyEventV2WithJWTAuthorizer): Promise<APIGatewayProxyResultV2> => {
            const claims = event.requestContext.authorizer?.jwt?.claims;
            const userId = claims?.['sub'] as string | undefined;
            const role = claims?.['custom:role'] as string | undefined;
            const groups = (claims?.['cognito:groups'] as string[] | undefined) ?? [];

            if (!userId) return unauthorized();
            if (role !== 'admin' && !groups.includes('admin')) return forbidden('Admin access required');

            return handler(event, userId, claims as unknown as JwtPayload);
        };

export const parseBody = <T>(event: { body?: string }): T | null => {
    if (!event.body) return null;
    try {
        return JSON.parse(event.body) as T;
    } catch {
        return null;
    }
};

export const getQueryParam = (
    event: { queryStringParameters?: Record<string, string | undefined> },
    key: string,
): string | undefined => event.queryStringParameters?.[key];
