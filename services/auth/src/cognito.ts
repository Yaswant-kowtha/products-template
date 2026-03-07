import {
    CognitoIdentityProviderClient,
    InitiateAuthCommand,
    SignUpCommand,
    ConfirmSignUpCommand,
    ForgotPasswordCommand,
    ConfirmForgotPasswordCommand,
    AdminCreateUserCommand,
    AdminSetUserPasswordCommand,
    AdminGetUserCommand,
    AdminUpdateUserAttributesCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import type { AuthTokens } from '@repo/types';

const client = new CognitoIdentityProviderClient({
    region: process.env['AWS_REGION'] ?? 'us-east-1',
});

const CLIENT_ID = process.env['COGNITO_CLIENT_ID'] ?? '';
const USER_POOL_ID = process.env['COGNITO_USER_POOL_ID'] ?? '';

export const cognitoSignup = async (
    email: string,
    password: string,
    displayName: string,
): Promise<{ userSub: string }> => {
    const res = await client.send(
        new SignUpCommand({
            ClientId: CLIENT_ID,
            Username: email,
            Password: password,
            UserAttributes: [
                { Name: 'email', Value: email },
                { Name: 'name', Value: displayName },
                { Name: 'custom:role', Value: 'user' },
            ],
        }),
    );
    return { userSub: res.UserSub ?? '' };
};

export const cognitoVerify = async (email: string, code: string): Promise<void> => {
    await client.send(
        new ConfirmSignUpCommand({ ClientId: CLIENT_ID, Username: email, ConfirmationCode: code }),
    );
};

export const cognitoLogin = async (email: string, password: string): Promise<AuthTokens> => {
    const res = await client.send(
        new InitiateAuthCommand({
            AuthFlow: 'USER_PASSWORD_AUTH',
            ClientId: CLIENT_ID,
            AuthParameters: { USERNAME: email, PASSWORD: password },
        }),
    );
    const result = res.AuthenticationResult;
    if (!result?.AccessToken || !result.IdToken || !result.RefreshToken) {
        throw new Error('Invalid Cognito response');
    }
    return {
        accessToken: result.AccessToken,
        idToken: result.IdToken,
        refreshToken: result.RefreshToken,
        expiresIn: result.ExpiresIn ?? 3600,
    };
};

export const cognitoRefreshToken = async (refreshToken: string): Promise<AuthTokens> => {
    const res = await client.send(
        new InitiateAuthCommand({
            AuthFlow: 'REFRESH_TOKEN_AUTH',
            ClientId: CLIENT_ID,
            AuthParameters: { REFRESH_TOKEN: refreshToken },
        }),
    );
    const result = res.AuthenticationResult;
    if (!result?.AccessToken || !result.IdToken) throw new Error('Refresh failed');
    return {
        accessToken: result.AccessToken,
        idToken: result.IdToken,
        refreshToken,
        expiresIn: result.ExpiresIn ?? 3600,
    };
};

export const cognitoForgotPassword = async (email: string): Promise<void> => {
    await client.send(new ForgotPasswordCommand({ ClientId: CLIENT_ID, Username: email }));
};

export const cognitoResetPassword = async (
    email: string,
    code: string,
    newPassword: string,
): Promise<void> => {
    await client.send(
        new ConfirmForgotPasswordCommand({
            ClientId: CLIENT_ID,
            Username: email,
            ConfirmationCode: code,
            Password: newPassword,
        }),
    );
};

export const cognitoAdminCreateUser = async (
    email: string,
    password: string,
    role: 'user' | 'admin' = 'user',
): Promise<string> => {
    const res = await client.send(
        new AdminCreateUserCommand({
            UserPoolId: USER_POOL_ID,
            Username: email,
            TemporaryPassword: password,
            MessageAction: 'SUPPRESS',
            UserAttributes: [
                { Name: 'email', Value: email },
                { Name: 'email_verified', Value: 'true' },
                { Name: 'custom:role', Value: role },
            ],
        }),
    );
    const userId = res.User?.Attributes?.find((a) => a.Name === 'sub')?.Value ?? '';
    await client.send(
        new AdminSetUserPasswordCommand({
            UserPoolId: USER_POOL_ID,
            Username: email,
            Password: password,
            Permanent: true,
        }),
    );
    return userId;
};
