import type { APIGatewayProxyResultV2 } from 'aws-lambda';
import type { ApiError, ApiResponse } from '@repo/types';

const json = <T>(statusCode: number, body: ApiResponse<T>): APIGatewayProxyResultV2 => ({
    statusCode,
    headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    },
    body: JSON.stringify({
        ...body,
        meta: { timestamp: new Date().toISOString(), ...body.meta },
    }),
});

export const ok = <T>(data: T, meta?: ApiResponse<T>['meta']): APIGatewayProxyResultV2 => {
    const res: any = { success: true, data };
    if (meta) res.meta = meta;
    return json(200, res);
};

export const created = <T>(data: T): APIGatewayProxyResultV2 =>
    json(201, { success: true, data });

export const noContent = (): APIGatewayProxyResultV2 => ({ statusCode: 204, body: '' });

export const badRequest = (error: Partial<ApiError>): APIGatewayProxyResultV2 =>
    json(400, {
        success: false,
        error: { code: error.code ?? 'BAD_REQUEST', message: error.message ?? 'Bad request' },
    });

export const unauthorized = (message = 'Unauthorized'): APIGatewayProxyResultV2 =>
    json(401, { success: false, error: { code: 'UNAUTHORIZED', message } });

export const forbidden = (message = 'Forbidden'): APIGatewayProxyResultV2 =>
    json(403, { success: false, error: { code: 'FORBIDDEN', message } });

export const notFound = (resource = 'Resource'): APIGatewayProxyResultV2 =>
    json(404, {
        success: false,
        error: { code: 'NOT_FOUND', message: `${resource} not found` },
    });

export const conflict = (message: string): APIGatewayProxyResultV2 =>
    json(409, { success: false, error: { code: 'CONFLICT', message } });

export const internalError = (err?: unknown): APIGatewayProxyResultV2 => {
    logger.error('Internal error', { err });
    return json(500, { success: false, error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
};

// Inline logger reference to avoid circular import
import { logger } from './logger';
