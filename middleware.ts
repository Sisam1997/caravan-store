import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '@/lib/admin-auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectedPath = pathname.startsWith('/api/admin') || pathname.startsWith('/api/uploads');
  if (!protectedPath) return NextResponse.next();

  if (pathname.startsWith('/api/admin/auth/login') || pathname.startsWith('/api/admin/auth/session') || pathname.startsWith('/api/admin/auth/logout')) {
    return NextResponse.next();
  }

  const session = getAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ ok: false, message: 'Admin login required.' }, { status: 401 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/api/admin/:path*', '/api/uploads/:path*'],
};
