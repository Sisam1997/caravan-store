export type PaymentProvider = 'esewa' | 'khalti' | 'fonepay' | 'imepay' | 'bank' | 'cod';

export type PaymentConfig = {
  appBaseUrl: string;
  providers: Record<PaymentProvider, {
    enabled: boolean;
    mode: 'sandbox' | 'live';
    publicKey?: string;
    secretKey?: string;
    merchantCode?: string;
  }>;
};

function envBool(value: string | undefined, fallback = false) {
  if (value == null) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

export function getPaymentConfig(): PaymentConfig {
  return {
    appBaseUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    providers: {
      esewa: {
        enabled: envBool(process.env.ESEWA_ENABLED, true),
        mode: process.env.ESEWA_MODE === 'live' ? 'live' : 'sandbox',
        publicKey: process.env.ESEWA_PUBLIC_KEY,
        secretKey: process.env.ESEWA_SECRET_KEY,
        merchantCode: process.env.ESEWA_PRODUCT_CODE || process.env.ESEWA_MERCHANT_CODE,
      },
      khalti: {
        enabled: envBool(process.env.KHALTI_ENABLED, true),
        mode: process.env.KHALTI_MODE === 'live' ? 'live' : 'sandbox',
        publicKey: process.env.KHALTI_PUBLIC_KEY,
        secretKey: process.env.KHALTI_SECRET_KEY,
        merchantCode: process.env.KHALTI_MERCHANT_CODE,
      },
      fonepay: {
        enabled: envBool(process.env.FONEPAY_ENABLED, false),
        mode: process.env.FONEPAY_MODE === 'live' ? 'live' : 'sandbox',
        publicKey: process.env.FONEPAY_PUBLIC_KEY,
        secretKey: process.env.FONEPAY_SECRET_KEY,
        merchantCode: process.env.FONEPAY_MERCHANT_CODE,
      },
      imepay: {
        enabled: envBool(process.env.IMEPAY_ENABLED, false),
        mode: process.env.IMEPAY_MODE === 'live' ? 'live' : 'sandbox',
        publicKey: process.env.IMEPAY_PUBLIC_KEY,
        secretKey: process.env.IMEPAY_SECRET_KEY,
        merchantCode: process.env.IMEPAY_MERCHANT_CODE,
      },
      bank: {
        enabled: envBool(process.env.BANK_TRANSFER_ENABLED, true),
        mode: 'live',
        merchantCode: process.env.BANK_ACCOUNT_NUMBER,
      },
      cod: {
        enabled: envBool(process.env.COD_ENABLED, true),
        mode: 'live',
      },
    },
  };
}

export function providerReady(provider: PaymentProvider) {
  const cfg = getPaymentConfig().providers[provider];
  if (!cfg.enabled) return { ok: false, reason: 'disabled' } as const;
  if (provider === 'bank' || provider === 'cod') return { ok: true } as const;
  if (provider === 'khalti') return cfg.secretKey ? { ok: true } as const : { ok: false, reason: 'missing_credentials' } as const;
  if (provider === 'esewa') return cfg.secretKey && cfg.merchantCode ? { ok: true } as const : { ok: false, reason: 'missing_credentials' } as const;
  if (!cfg.publicKey || !cfg.secretKey || !cfg.merchantCode) {
    return { ok: false, reason: 'missing_credentials' } as const;
  }
  return { ok: true } as const;
}
