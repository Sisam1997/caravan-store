import { NextResponse } from 'next/server';
import { getAdminProducts, getOrders, getPaymentSettings } from '@/lib/store';

export async function GET() {
  const [adminProducts, orders, paymentSettings] = await Promise.all([getAdminProducts(), getOrders(), getPaymentSettings()]);
  return NextResponse.json({
    adminProducts,
    orders,
    paymentSettings,
    stockOverrides: {},
    orderAlerts: { unread: 0, lastSeen: orders.length ? Math.max(...orders.map((order) => Number(order.createdAt || 0))) : 0 },
  });
}
