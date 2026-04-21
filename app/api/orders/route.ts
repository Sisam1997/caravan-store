import { NextRequest, NextResponse } from 'next/server';
import { createOrder, getOrders, updateOrderPayment } from '@/lib/store';
import { sendOrderNotifications } from '@/lib/notifications';

export async function GET() {
  return NextResponse.json(await getOrders());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  try {
    const order = await createOrder(body);
    sendOrderNotifications(order).catch(() => null);
    return NextResponse.json(order);
  } catch (error: any) {
    if (String(error?.code || '').toLowerCase() === 'p2002') {
      const updated = await updateOrderPayment(String(body.id || ''), {
        paymentStatus: body.paymentStatus,
        status: body.status,
        paymentMethod: body.paymentMethod,
      });
      return NextResponse.json(updated);
    }
    return NextResponse.json({ ok: false, message: 'Could not save order.' }, { status: 500 });
  }
}
