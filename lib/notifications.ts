export type NotificationOrder = {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  city?: string;
  address?: string;
  total: number;
  paymentMethod?: string;
  items: Array<{ name: string; quantity?: number; qty?: number }>;
};

function isEnabled(value?: string) {
  return ["1", "true", "yes", "on"].includes(String(value || "").toLowerCase());
}

function orderSummary(order: NotificationOrder) {
  return (order.items || [])
    .map((item) => `${item.name} × ${item.quantity ?? item.qty ?? 1}`)
    .join(", ");
}

export async function sendOrderNotifications(order: NotificationOrder) {
  const tasks: Promise<any>[] = [];
  if (isEnabled(process.env.ORDER_EMAIL_NOTIFICATIONS_ENABLED)) tasks.push(sendOrderEmail(order));
  if (isEnabled(process.env.ORDER_SMS_NOTIFICATIONS_ENABLED)) tasks.push(sendOrderSms(order));
  await Promise.allSettled(tasks);
}

async function sendOrderEmail(order: NotificationOrder) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFICATION_EMAIL_TO;
  const from = process.env.NOTIFICATION_EMAIL_FROM;
  if (!apiKey || !to || !from) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `New order ${order.id} - ${order.paymentMethod || "Order"}`,
      html: `<h1>New order received</h1><p><strong>Order:</strong> ${order.id}</p><p><strong>Customer:</strong> ${order.name || "N/A"}</p><p><strong>Phone:</strong> ${order.phone || "N/A"}</p><p><strong>Email:</strong> ${order.email || "N/A"}</p><p><strong>Address:</strong> ${(order.address || "") + (order.city ? ", " + order.city : "")}</p><p><strong>Total:</strong> $${Number(order.total || 0).toFixed(2)}</p><p><strong>Payment:</strong> ${order.paymentMethod || "N/A"}</p><p><strong>Items:</strong> ${orderSummary(order)}</p>`,
    }),
    cache: "no-store",
  });
}

async function sendOrderSms(order: NotificationOrder) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  const to = process.env.NOTIFICATION_SMS_TO;
  if (!sid || !token || !from || !to) return;
  const body = `New Caravan order ${order.id} from ${order.name || "customer"}. Total $${Number(order.total || 0).toFixed(2)}. Payment: ${order.paymentMethod || "N/A"}.`;
  const form = new URLSearchParams({ From: from, To: to, Body: body });
  await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
    cache: "no-store",
  });
}
