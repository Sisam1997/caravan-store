import { NextResponse } from 'next/server';
import { getAdminSessionFromCookies } from '@/lib/admin-auth';

export async function GET() {
  const session = await getAdminSessionFromCookies();
  return NextResponse.json({ authenticated: !!session, username: session?.username || null });
}
