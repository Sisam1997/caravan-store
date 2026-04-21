# Caravan production deployment guide

This project keeps your current website interface while moving product storage, orders, image uploads, and payment flows to backend routes.

## What is implemented

- PostgreSQL via Prisma for products, orders, and payment settings
- Cloudinary image uploads
- Admin login protection with signed HTTP-only cookie
- Khalti web checkout initiation and lookup verification
- eSewa ePay v2 form initiation and status verification
- Direct bank transfer and cash on delivery
- Order email notifications via Resend
- Order SMS notifications via Twilio
- Basic SEO improvements: metadata, robots.txt, sitemap.xml
- Basic customer speed improvements: eager first media, lazy-load remaining media

## What still depends on your merchant/business accounts

- Your real live Khalti secret/public keys
- Your real live eSewa merchant code, product code, and secret key
- Fonepay merchant onboarding pack from your bank/Fonepay
- IME Pay merchant pack and callback fields
- Your own Resend and Twilio credentials if you want notifications enabled

## Local setup

1. Copy `.env.example` to `.env.local`
2. Fill database, Cloudinary, admin credentials, and the payment credentials you already have
3. Run:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## Recommended launch order

1. Launch with COD + Bank Transfer first
2. Add Cloudinary and confirm unlimited product uploads
3. Confirm admin login works
4. Test Khalti sandbox
5. Test eSewa sandbox
6. Switch to live keys only after sandbox verification succeeds

## Admin login

Set these in env:

```env
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="change-this-password"
ADMIN_SESSION_SECRET="use-a-long-random-secret"
```

The storefront stays public. Admin APIs and image upload are protected. The admin page in the current interface will ask for login before access.

## Notifications

### Resend email

```env
ORDER_EMAIL_NOTIFICATIONS_ENABLED="true"
RESEND_API_KEY=""
NOTIFICATION_EMAIL_FROM="orders@yourdomain.com"
NOTIFICATION_EMAIL_TO="you@yourdomain.com"
```

### Twilio SMS

```env
ORDER_SMS_NOTIFICATIONS_ENABLED="true"
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_FROM_NUMBER="+1..."
NOTIFICATION_SMS_TO="+977..."
```

## Vercel deployment

1. Push to GitHub
2. Import repository into Vercel
3. Add every variable from `.env.local` to Vercel Project Settings → Environment Variables
4. Redeploy after any env change
5. Set `NEXT_PUBLIC_APP_URL` to your real domain

## Important payment note

The code now performs real initiation + verification flows for Khalti and eSewa, but going live still requires your merchant-issued live credentials. Do not switch to live mode until your sandbox tests pass and the merchant accounts are approved.
