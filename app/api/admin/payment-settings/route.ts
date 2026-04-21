import { NextRequest, NextResponse } from 'next/server';
import { getPaymentSettings, savePaymentSettings } from '@/lib/store';

export async function GET() {
  return NextResponse.json(await getPaymentSettings());
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  return NextResponse.json(await savePaymentSettings(body));
}
