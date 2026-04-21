export default function PaymentSuccessPage() {
  return (
    <main style={{ padding: 24, fontFamily: 'Arial, sans-serif' }}>
      <h1>Payment processing...</h1>
      <p>You can close this page after the website confirms your payment.</p>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (async function () {
              try {
                const pending = sessionStorage.getItem('caravan_pending_order');
                const provider = sessionStorage.getItem('caravan_payment_provider');
                if (!pending || !provider) return;

                const order = JSON.parse(pending);
                const params = new URLSearchParams(window.location.search);
                const encodedData = params.get('data') || params.get('encodedData') || '';

                const verifyPayload = {
                  provider,
                  orderId: order.id,
                  total: order.total,
                  pidx: params.get('pidx') || params.get('token') || sessionStorage.getItem('caravan_khalti_pidx') || '',
                  reference: params.get('refId') || params.get('transaction_uuid') || '',
                  encodedData,
                };

                const verifyResp = await fetch('/api/payments/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(verifyPayload),
                });

                const verifyData = await verifyResp.json();
                if (!verifyResp.ok || !verifyData.ok || !verifyData.verified) {
                  document.body.innerHTML = '<main style="padding:24px;font-family:Arial,sans-serif"><h1>Payment not verified</h1><p>Please contact support or try again.</p></main>';
                  return;
                }

                order.paymentStatus = 'Paid';
                order.status = 'Confirmed';

                const saveResp = await fetch('/api/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(order),
                });

                const saved = await saveResp.json();
                if (!saveResp.ok) {
                  document.body.innerHTML = '<main style="padding:24px;font-family:Arial,sans-serif"><h1>Order save failed</h1><p>Your payment may be successful, but the order was not stored yet.</p></main>';
                  return;
                }

                sessionStorage.removeItem('caravan_pending_order');
                sessionStorage.removeItem('caravan_payment_provider');
                sessionStorage.removeItem('caravan_khalti_pidx');

                document.body.innerHTML = '<main style="padding:24px;font-family:Arial,sans-serif"><h1>Payment successful</h1><p>Your order has been confirmed.</p><p><a href="/">Return to store</a></p></main>';
              } catch (e) {
                document.body.innerHTML = '<main style="padding:24px;font-family:Arial,sans-serif"><h1>Payment error</h1><p>Please contact support.</p></main>';
              }
            })();
          `,
        }}
      />
    </main>
  );
}
