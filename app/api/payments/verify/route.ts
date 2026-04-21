import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { updateOrderPayment } from '@/lib/store';

function signHmacSha256(message: string, secret: string) {
  return crypto.createHmac('sha256', secret).update(message).digest('base64');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const provider = String(body.provider || '');
    const orderId = String(body.orderId || '');
    const reference = String(body.reference || '');

    if (!provider || !orderId) {
      return NextResponse.json({ ok: false, message: 'Missing provider or orderId.' }, { status: 400 });
    }

    if (provider === 'khalti') {
      const url = process.env.KHALTI_LOOKUP_URL || 'https://khalti.com/api/v2/payment/status/';
      const secret = process.env.KHALTI_SECRET_KEY;
      const pidx = body.pidx;
      const total = Number(body.total || 0);

      if (!secret || !pidx || !total) {
        return NextResponse.json({ ok: false, message: 'Khalti verification config missing.' }, { status: 400 });
      }

      const qs = new URLSearchParams({ token: String(pidx), amount: String(Math.round(total * 100)) });
      const resp = await fetch(`${url}?${qs.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Key ${secret}`,
        },
        cache: 'no-store',
      });

      const data = await resp.json();
      const paid = resp.ok && (data.state === 'Complete' || data.status === 'Completed' || data.status === 'Success');

      if (paid) {
        const updated = await updateOrderPayment(orderId, {
          paymentStatus: 'Paid',
          status: 'Confirmed',
        });
        return NextResponse.json({ ok: true, verified: true, provider, order: updated, raw: data });
      }

      return NextResponse.json({ ok: true, verified: false, provider, raw: data });
    }

    if (provider === 'esewa') {
      const secret = process.env.ESEWA_SECRET_KEY || '';
      const encodedData = String(body.encodedData || '');
      const total = String(body.total || '');
      let decoded: any = null;
      if (encodedData) {
        try {
          decoded = JSON.parse(Buffer.from(encodedData, 'base64').toString('utf8'));
        } catch {
          decoded = null;
        }
      }

      if (decoded?.signature && secret) {
        const signedFieldNames = String(decoded.signed_field_names || '');
        const message = signedFieldNames
          .split(',')
          .map((field: string) => `${field}=${decoded[field] ?? ''}`)
          .join(',');
        const localSignature = signHmacSha256(message, secret);
        if (localSignature !== decoded.signature) {
          return NextResponse.json({ ok: false, message: 'eSewa signature mismatch.' }, { status: 400 });
        }
      }

      const statusUrl = process.env.ESEWA_STATUS_CHECK_URL || 'https://epay.esewa.com.np/api/epay/transaction/status/';
      const productCode = process.env.ESEWA_PRODUCT_CODE || process.env.ESEWA_MERCHANT_CODE || '';
      const qs = new URLSearchParams({
        product_code: productCode,
        total_amount: total,
        transaction_uuid: orderId,
      });

      const resp = await fetch(`${statusUrl}?${qs.toString()}`, {
        method: 'GET',
        cache: 'no-store',
      });

      const data = await resp.json().catch(() => ({}));
      const paid = resp.ok && (data.status === 'COMPLETE' || decoded?.status === 'COMPLETE');

      if (paid) {
        const updated = await updateOrderPayment(orderId, {
          paymentStatus: 'Paid',
          status: 'Confirmed',
        });
        return NextResponse.json({ ok: true, verified: true, provider, order: updated, raw: { decoded, statusCheck: data } });
      }

      return NextResponse.json({ ok: true, verified: false, provider, raw: { decoded, statusCheck: data } });
    }

    if (provider === 'fonepay' || provider === 'imepay') {
      return NextResponse.json({
        ok: true,
        verified: false,
        provider,
        reference,
        message: 'Complete verification with the exact callback fields/signature from your issued merchant documents.',
      });
    }

    return NextResponse.json({ ok: false, message: 'Unsupported provider.' }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, message: 'Verification failed.' }, { status: 500 });
  }
}
