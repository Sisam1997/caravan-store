import { NextRequest, NextResponse } from 'next/server';
import { getAdminProducts, upsertAdminProduct } from '@/lib/store';

export async function GET() {
  return NextResponse.json(await getAdminProducts());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const saved = await upsertAdminProduct(body);
  return NextResponse.json(saved);
}
