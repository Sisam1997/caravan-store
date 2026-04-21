import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getPaymentConfig, providerReady, type PaymentProvider } from '@/lib/payment-config';

const providerMap: Record<string, PaymentProvider> = {
  eSewa: 'esewa',
  Khalti: 'khalti',
  Fonepay: 'fonepay',
  'IME Pay': 'imepay',
  'Direct Bank Transfer': 'bank',
  'Cash on Delivery': 'cod',
};

function baseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

function abs(path: string) {
  return `${baseUrl()}${path}`;
}

function signHmacSha256(message: string, secret: string) {
  return crypto.createHmac('sha256', secret).update(message).digest('base64');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const method = String(body.paymentMethod || '');
    const provider = providerMap[method];

    if (!provider) {
      return NextResponse.json({ ok: false, message: 'Unsupported payment method.' }, { status: 400 });
    }

    const readiness = providerReady(provider);
    if (!readiness.ok) {
      return NextResponse.json(
        { ok: false, message: `${method} is not configured yet.` },
        { status: 400 }
      );
    }

    if (provider === 'bank') {
      return NextResponse.json({
        ok: true,
        action: 'offline',
        provider,
        bank: {
          bankName: process.env.BANK_NAME || '',
          bankAccountName: process.env.BANK_ACCOUNT_NAME || '',
          bankAccountNumber: process.env.BANK_ACCOUNT_NUMBER || '',
          bankBranch: process.env.BANK_BRANCH || '',
        },
      });
    }

    if (provider === 'cod') {
      return NextResponse.json({ ok: true, action: 'offline', provider });
    }

    const orderId = String(body.id || '');
    const amount = Number(body.total || 0);

    if (!orderId || !amount) {
      return NextResponse.json({ ok: false, message: 'Invalid order payload.' }, { status: 400 });
    }

    const cfg = getPaymentConfig().providers[provider];

    if (provider === 'khalti') {
      const url = process.env.KHALTI_INITIATE_URL || `${cfg.mode === 'live' ? 'https://khalti.com' : 'https://dev.khalti.com'}/api/v2/epayment/initiate/`;

      const payload = {
        return_url: process.env.KHALTI_RETURN_URL || abs('/payment-success'),
        website_url: process.env.KHALTI_WEBSITE_URL || baseUrl(),
        amount: Math.round(amount * 100),
        purchase_order_id: orderId,
        purchase_order_name: `Caravan Order ${orderId}`,
      };

      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Key ${cfg.secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      const data = await resp.json();
      if (!resp.ok) {
        return NextResponse.json({ ok: false, message: data?.detail || 'Khalti initiation failed.' }, { status: 400 });
      }

      return NextResponse.json({
        ok: true,
        action: 'redirect',
        provider,
        url: data.payment_url,
        pidx: data.pidx,
      });
    }

    if (provider === 'esewa') {
      const formUrl = process.env.ESEWA_FORM_URL || `${cfg.mode === 'live' ? 'https://epay.esewa.com.np' : 'https://rc-epay.esewa.com.np'}/api/epay/main/v2/form`;
      const productCode = process.env.ESEWA_PRODUCT_CODE || cfg.merchantCode;
      const successUrl = process.env.ESEWA_SUCCESS_URL || abs('/payment-success');
      const failureUrl = process.env.ESEWA_FAILURE_URL || abs('/payment-failure');

      if (!formUrl || !cfg.secretKey || !productCode) {
        return NextResponse.json({ ok: false, message: 'eSewa credentials/config missing.' }, { status: 400 });
      }

      const signedFieldNames = 'total_amount,transaction_uuid,product_code';
      const message = `total_amount=${amount},transaction_uuid=${orderId},product_code=${productCode}`;
      const signature = signHmacSha256(message, cfg.secretKey);

      return NextResponse.json({
        ok: true,
        action: 'esewa-form',
        provider,
        formUrl,
        fields: {
          amount: amount,
          tax_amount: 0,
          total_amount: amount,
          transaction_uuid: orderId,
          product_code: productCode,
          product_service_charge: 0,
          product_delivery_charge: 0,
          success_url: successUrl,
          failure_url: failureUrl,
          signed_field_names: signedFieldNames,
          signature,
        },
      });
    }

    if (provider === 'fonepay') {
      const url = process.env.FONEPAY_INITIATE_URL;
      if (!url) {
        return NextResponse.json({ ok: false, message: 'Fonepay initiate URL missing.' }, { status: 400 });
      }

      return NextResponse.json({
        ok: true,
        action: 'api-pending',
        provider,
        url,
        message: 'Use the exact request body and signature from your bank/Fonepay merchant onboarding pack.',
      });
    }

    if (provider === 'imepay') {
      const url = process.env.IMEPAY_INITIATE_URL;
      if (!url) {
        return NextResponse.json({ ok: false, message: 'IME Pay initiate URL missing.' }, { status: 400 });
      }

      return NextResponse.json({
        ok: true,
        action: 'api-pending',
        provider,
        url,
        message: 'Use the exact request body and signing format from your IME Pay merchant docs.',
      });
    }

    return NextResponse.json({ ok: false, message: 'Unsupported provider.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ ok: false, message: 'Payment initiation failed.' }, { status: 500 });
  }
}
