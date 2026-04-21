import { NextRequest, NextResponse } from 'next/server';
import { deleteAdminProduct, upsertAdminProduct } from '@/lib/store';

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = await request.json();
  const saved = await upsertAdminProduct({ ...body, id: params.id });
  return NextResponse.json(saved);
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  await deleteAdminProduct(params.id);
  return NextResponse.json({ ok: true });
}
