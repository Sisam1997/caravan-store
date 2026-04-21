import { NextRequest, NextResponse } from 'next/server';
import { deleteOrder, updateOrderStatus } from '@/lib/store';

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const { status } = await request.json();
  const order = await updateOrderStatus(params.id, status);
  return NextResponse.json(order);
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  await deleteOrder(params.id);
  return NextResponse.json({ ok: true });
}
