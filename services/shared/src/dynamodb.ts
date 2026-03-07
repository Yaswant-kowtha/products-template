import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const clientConfig = process.env['DYNAMODB_ENDPOINT']
    ? {
        region: process.env['AWS_REGION'] ?? 'us-east-1',
        endpoint: process.env['DYNAMODB_ENDPOINT'],
        credentials: { accessKeyId: 'local', secretAccessKey: 'local' },
    }
    : { region: process.env['AWS_REGION'] ?? 'us-east-1' };

const client = new DynamoDBClient(clientConfig);

export const dynamodb = DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
});

export const tablePrefix = process.env['DYNAMODB_TABLE_PREFIX'] ?? 'local';

export const tableName = (name: string): string => `${tablePrefix}-${name}`;
