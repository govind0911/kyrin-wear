# Deployment preparation

No deployment has been performed. Use a separate Vercel preview and development Supabase project first.

~~~powershell
npm ci
npm test
npm run typecheck
npm run build
~~~

Import the repository into Vercel, select Next.js, and set the variables from ENVIRONMENT_VARIABLES.md for the intended environment. Set APP_ORIGIN to the exact preview origin. Configure the Razorpay test webhook at /api/webhook with payment.captured and the matching secret. Verify COD, captured test payments, retries and admin access before considering production.

Live payments default to disabled. After owner approval and successful test-mode verification, configure live credentials and set RAZORPAY_LIVE_ENABLED=true and RAZORPAY_LIVE_VERIFIED=true with test mode disabled. Production deployment and database changes require owner approval.

## Recovery scheduling

Set CRON_SECRET to a random server-only value of at least 32 characters. Configure a trusted scheduler to send a GET request to /api/internal/recover with Authorization: Bearer followed by the secret. Run every few minutes as supported by your hosting plan. The endpoint processes up to two eligible orders per run. Increase scheduling frequency or add workers for higher volume. Monitor review results and provider errors. No scheduler is deployed by this project.

For interrupted setup, the owner can also use Check payment with Razorpay on the order. If the provider order remains payable or its state is uncertain, keep stock reserved and investigate in the Razorpay dashboard. Failed attempts alone do not prove that an order can never be paid. Refunds and disputes require separate operational handling.
