# Deployment Notes

## Interface protection
This delivery package keeps the current website interface and admin interface unchanged.
Changes in this package are focused on deployment readiness, backend wiring, login protection, notifications, and payment integration structure.

## Included
- Next.js application structure
- Prisma/Postgres database schema
- Cloudinary-ready image upload route
- Admin authentication middleware and session flow
- Order APIs and storage layer
- Payment initiation and verification routes for:
  - Khalti
  - eSewa
  - Bank Transfer
  - Cash on Delivery
- Notification helpers for email and SMS
- robots and sitemap generation

## Required before live launch
Add the following in `.env.local` and in Vercel Environment Variables:
- DATABASE_URL
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- ADMIN_USERNAME
- ADMIN_PASSWORD
- ADMIN_SESSION_SECRET
- BANK_NAME
- BANK_ACCOUNT_NAME
- BANK_ACCOUNT_NUMBER
- BANK_BRANCH

Optional / merchant issued:
- KHALTI_PUBLIC_KEY
- KHALTI_SECRET_KEY
- KHALTI_INITIATE_URL
- KHALTI_LOOKUP_URL
- ESEWA_MERCHANT_CODE
- ESEWA_SECRET_KEY
- ESEWA_PRODUCT_CODE
- ESEWA_FORM_URL
- ESEWA_STATUS_CHECK_URL
- RESEND_API_KEY
- TWILIO_ACCOUNT_SID
- TWILIO_AUTH_TOKEN
- TWILIO_PHONE_NUMBER

## Recommended launch order
1. Database connection
2. Cloudinary connection
3. Admin login test
4. Product upload test
5. COD and Bank Transfer test
6. Khalti sandbox test
7. eSewa sandbox test
8. GitHub push
9. Vercel deployment
10. Add live merchant keys only after sandbox verification succeeds

## Local run
```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

## Deployment
```bash
git init
git add .
git commit -m "client delivery build"
git branch -M main
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

Then import the repository into Vercel and add the environment variables there.
