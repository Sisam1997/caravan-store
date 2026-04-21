import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookieName, getAdminCredentials, issueAdminSession } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const username = String(body.username || '');
  const password = String(body.password || '');
  const creds = getAdminCredentials();
  if (username !== creds.username || password !== creds.password) {
    return NextResponse.json({ ok: false, message: 'Invalid admin credentials.' }, { status: 401 });
  }
  const token = issueAdminSession(username);
  const response = NextResponse.json({ ok: true, username });
  response.cookies.set(getAdminCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return response;
}
