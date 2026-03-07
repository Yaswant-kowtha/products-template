import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedPaths = ['/dashboard'];
const authPaths = ['/login', '/signup', '/forgot-password'];

export function middleware(request: NextRequest): NextResponse {
    const { pathname } = request.nextUrl;
    const token = request.cookies.get('access_token')?.value;

    const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
    const isAuthPage = authPaths.some((p) => pathname.startsWith(p));

    if (isProtected && !token) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (isAuthPage && token) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/login', '/signup', '/forgot-password', '/onboarding'],
};
