import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { ok, created, badRequest, internalError } from '@repo/services-shared';
import { logger } from '@repo/services-shared';
import {
    SignupRequest,
    LoginRequest,
    VerifyEmailRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    RefreshTokenRequest,
} from '@repo/api-contracts';
import {
    cognitoSignup,
    cognitoVerify,
    cognitoLogin,
    cognitoRefreshToken,
    cognitoForgotPassword,
    cognitoResetPassword,
} from './cognito';

const parseBody = (event: { body?: string }) => {
    try {
        return JSON.parse(event.body ?? '{}') as Record<string, unknown>;
    } catch {
        return null;
    }
};

export const handler = async (
    event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyResultV2> => {
    const route = `${event.requestContext.http.method} ${event.requestContext.http.path}`;
    logger.info('Auth handler', { route });

    const body = parseBody(event);
    if (!body) return badRequest({ message: 'Invalid JSON body' });

    try {
        // POST /auth/signup
        if (route.endsWith('/auth/signup')) {
            const parsed = SignupRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed', details: parsed.error.flatten().fieldErrors as Record<string, string> });
            const { userSub } = await cognitoSignup(parsed.data.email, parsed.data.password, parsed.data.displayName);
            return created({ userId: userSub, message: 'Verification code sent to email' });
        }

        // POST /auth/verify
        if (route.endsWith('/auth/verify')) {
            const parsed = VerifyEmailRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed' });
            await cognitoVerify(parsed.data.email, parsed.data.code);
            return ok({ message: 'Email verified successfully' });
        }

        // POST /auth/login
        if (route.endsWith('/auth/login')) {
            const parsed = LoginRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed' });
            const tokens = await cognitoLogin(parsed.data.email, parsed.data.password);
            return ok(tokens);
        }

        // POST /auth/refresh
        if (route.endsWith('/auth/refresh')) {
            const parsed = RefreshTokenRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed' });
            const tokens = await cognitoRefreshToken(parsed.data.refreshToken);
            return ok(tokens);
        }

        // POST /auth/forgot-password
        if (route.endsWith('/auth/forgot-password')) {
            const parsed = ForgotPasswordRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed' });
            await cognitoForgotPassword(parsed.data.email);
            return ok({ message: 'Reset code sent if account exists' });
        }

        // POST /auth/reset-password
        if (route.endsWith('/auth/reset-password')) {
            const parsed = ResetPasswordRequest.safeParse(body);
            if (!parsed.success) return badRequest({ message: 'Validation failed' });
            await cognitoResetPassword(parsed.data.email, parsed.data.code, parsed.data.newPassword);
            return ok({ message: 'Password reset successfully' });
        }

        return badRequest({ message: 'Unknown auth route' });
    } catch (err) {
        return internalError(err);
    }
};
