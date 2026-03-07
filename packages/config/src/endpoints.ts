// ============================================================
// endpoints.ts — API and service URLs per environment
// ============================================================

export type AppEnv = 'local' | 'dev' | 'staging' | 'prod';

export interface EndpointsConfig {
    apiBaseUrl: string;
    authBaseUrl: string;
    adminBaseUrl: string;
}

const endpointsByEnv: Record<AppEnv, EndpointsConfig> = {
    local: {
        apiBaseUrl: 'http://localhost:3001',
        authBaseUrl: 'http://localhost:3001/auth',
        adminBaseUrl: 'http://localhost:3002',
    },
    dev: {
        // TODO: Replace with your dev API Gateway URL after CDK deploy
        apiBaseUrl: 'https://TODO.execute-api.us-east-1.amazonaws.com/dev',
        authBaseUrl: 'https://TODO.execute-api.us-east-1.amazonaws.com/dev/auth',
        adminBaseUrl: 'https://TODO-admin.example.com',
    },
    staging: {
        // TODO: Replace with your staging API Gateway URL
        apiBaseUrl: 'https://TODO.execute-api.us-east-1.amazonaws.com/staging',
        authBaseUrl: 'https://TODO.execute-api.us-east-1.amazonaws.com/staging/auth',
        adminBaseUrl: 'https://TODO-admin-staging.example.com',
    },
    prod: {
        // TODO: Replace with your production API Gateway URL
        apiBaseUrl: 'https://api.myapp.com',
        authBaseUrl: 'https://api.myapp.com/auth',
        adminBaseUrl: 'https://admin.myapp.com',
    },
};

export const getEndpoints = (env: AppEnv = 'local'): EndpointsConfig => {
    return endpointsByEnv[env];
};
