# Environment variables

Copy .env.example to .env.local. Use fresh development credentials.

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Project URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public Supabase key |
| SUPABASE_SERVICE_ROLE_KEY | Private server key |
| APP_ORIGIN | Exact application origin, including scheme |
| RATE_LIMIT_SECRET | Random server-only secret for IP hashing |
| ORDER_TRACKING_SECRET | Separate random server-only secret of at least 32 characters |
| RAZORPAY_TEST_ENABLED | Set true only for test integration |
| RAZORPAY_LIVE_ENABLED | Defaults to false; enable only after owner approval and live setup |
| RAZORPAY_LIVE_VERIFIED | Set true only after successful test-mode verification and owner approval |
| CRON_SECRET | Separate random secret of at least 32 characters for recovery jobs |
| RAZORPAY_KEY_ID | Razorpay test key ID |
| RAZORPAY_KEY_SECRET | Private test API secret |
| RAZORPAY_WEBHOOK_SECRET | Separate webhook signing secret |

Generate a random rate-limit secret locally with

~~~powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
~~~

Generate a separate random value for each secret. Never prefix private keys with NEXT_PUBLIC_. Test mode requires an rzp_test_ key ID. Live mode requires an rzp_live_ key ID and both live flags. Rotating the tracking secret invalidates existing tracking links.
