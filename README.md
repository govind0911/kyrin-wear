# Kyrin Wear

Next.js storefront and private administration for Kyrin Wear. The original assets and SQL are retained. See AUDIT.md for source findings.

## Local preview

Install Node.js 22 or newer, then run

~~~powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
~~~

Open http://localhost:3000. Without database credentials, the site displays the original catalogue in preview mode. Checkout and admin require Supabase.

## Full local setup

1. Create a development Supabase project. Follow DATABASE_SETUP.md to apply migrations, import the catalogue and create the owner.
2. Open .env.local and fill in the project URL, public anon key and server-only service role key. Set APP_ORIGIN to http://localhost:3000.
3. Generate separate values for RATE_LIMIT_SECRET, ORDER_TRACKING_SECRET and CRON_SECRET using the command below. Paste each value into its own variable.
4. Leave both Razorpay enable flags false for COD-only testing. For test payments, add your test key ID, key secret and webhook secret, then set RAZORPAY_TEST_ENABLED=true. A public HTTPS development URL is required for webhook delivery.
5. Run npm run dev. Open /admin to sign in, set actual stock and shipping, and publish products. Use /track with the private link shown at confirmation.

~~~powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
~~~

Run the command three times for three separate secrets. See DEPLOYMENT.md for recovery scheduling and launch checks.

## Connect a development database

Follow DATABASE_SETUP.md, then fill in .env.local using your own new credentials. Never commit that file. Restart the server after changing it.

~~~powershell
npm test
npm run test:db
npm run typecheck
npm run build
npm run test:http
~~~

## Project guide

ARCHITECTURE.md explains the application. SECURITY.md describes controls and limitations. DEPLOYMENT.md covers Vercel. ENVIRONMENT_VARIABLES.md lists configuration. MIGRATION_REPORT.md and CONTENT_REVIEW.md describe imported material. TESTING.md covers verification. HANDOFF.md lists remaining work.

## Kyrin Wear editorial setup

Apply migrations through 0011_admin_customers.sql to the development Supabase database before starting the updated app. The migrations add store_content, marketing_consents, optional size and colour fields on product variants, and a private paginated customer summary function. Existing products and orders are unchanged.

Sign in at /admin, then open Editorial & campaigns. Create published collection, journal, look or banner entries. A future launch time delays visibility. Select product UUIDs in the desired display order. Upload campaign photography as JPEG or PNG under 3 MB. The first published banner supplies the homepage hero, and the first published collection supplies the featured grid. Publish looks containing a product to show them on its detail page.

Configure size and colour on inventory variants. Wishlist and recently viewed data are stored in the browser. Restock consent is recorded in the database; an email delivery provider and notification worker still need to be configured before promising notifications. Subscriber records are visible to owners in Editorial & campaigns.

Launch requires real licensed streetwear campaign photography and actual clothing products. The bundled fallback uses the existing campaign image. No sales popularity ranking is shown without reliable sales data. Live Supabase, Razorpay and mobile visual acceptance testing remain necessary.

## Pre-launch operation

Apply migrations through 0012_prelaunch.sql in your development database. Existing products and images remain in the database. The new launch selection defaults to off for every product, including older catalogue entries.

In /admin, edit each intended clothing product and enable Include in launch collection. Publish it and add active variants with stock and images. Use Editorial & campaigns to publish a banner, a collection preview and a brand entry. Upload campaign photography there. The original garment illustration is the fallback until a campaign image is supplied.

In Store settings, configure the Instagram link and optional launch date. The date is informational and never opens the store automatically. Confirm shipping and payment setup, then enable Open store for purchases when ready. The storefront also requires at least one published launch product with active stock. Keep the switch off during pre-launch.

Launch signup records newsletter consent in marketing_consents. Configure a mailing provider and delivery process before sending launch announcements. Review and complete shipping, returns, privacy and contact details before opening purchases.
