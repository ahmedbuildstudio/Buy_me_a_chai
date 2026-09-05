import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Allow auth routes to pass through completely
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Allow Next.js internals and static files
  if (pathname.startsWith('/_next') || pathname === '/favicon.ico') {
    return NextResponse.next();
  }

  // Public paths that don't require authentication
  const publicPaths = ['/', '/authentication', '/signup'];
  const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));

  // Get the session token
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Redirect to dashboard if authenticated and trying to access public pages (except root)
  if (token && isPublicPath && pathname !== '/') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Redirect to authentication if NOT authenticated and trying to access protected pages
  if (!token && !isPublicPath && !pathname.startsWith('/_next')) {
    const url = new URL('/authentication', request.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  // Allow the request to proceed
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico
     * - api/auth/* (NextAuth routes - must not be intercepted)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth).*)',
  ],
};
