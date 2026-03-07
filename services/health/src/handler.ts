import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { ok } from '@repo/services-shared';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('../../package.json') as { version: string };

export const handler = async (_event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> =>
    ok({
        status: 'ok',
        version: pkg.version ?? '1.0.0',
        env: process.env['APP_ENV'] ?? 'local',
        timestamp: new Date().toISOString(),
    });
