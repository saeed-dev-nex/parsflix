import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Route guard for authenticated areas. This is a UX/bundle guard only:
// without an 'authToken' cookie the user is sent to /login before the
// protected bundles render. The API still validates the session on every
// request, so this does not replace server-side authorization.
export function middleware(request: NextRequest) {
  const authToken = request.cookies.get('authToken');

  if (!authToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/profile/:path*'],
};
