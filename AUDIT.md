# Phase 0 · Source audit

The handoff contains 0001_init.sql, a local auth stub, smoke SQL and HANDOFF.md. The original archive contains static HTML, inline CSS, JavaScript, two products, five product photos and a hero JPEG. The referenced hero MP4 and returns.html are absent. The source also references a missing shared stylesheet only where inline styles are insufficient. The original archive includes configuration with revoked credentials and private orders. Neither is copied into the application.

## Database review

The migration defines products, variants, images, settings, admin profiles, orders, items, payments, webhook events and audit logs. Foreign keys, stock checks, RLS and grants constrain access. create_order is restricted to service_role, locks variants in sorted order, decrements stock and computes prices from products. Its idempotency key returns an existing order without checking the request contents. Abandoned orders have no stock release. Payment finalization and service-side audit attribution need additional work. The supplied smoke script contains deliberate failures and requires a disposable database with error continuation.

## Proposed architecture

App Router pages and client components provide the storefront and cart. Route handlers validate input, authenticate administrators through Supabase Auth and check admin_profiles. PostgreSQL owns prices, stock and order transitions. Private server clients handle checkout and Razorpay. Supabase Storage holds validated product images. Vercel hosts the application.

## Design preservation

Use the original inline styles, Inter typography, monochrome palette, split hero, responsive product grid, product galleries, footer and original image assets. Carry over informational copy with clear review notes. Preserve old links through redirects.

## Security risks

Never copy config.json or orders.json. Rotate historical credentials and review repository history and deployed copies. Use private server secrets, RLS, bounded requests, same-origin mutation checks, server-side authorization, signature verification and durable idempotency. Payment capture and stock release require explicit state transitions.

## Implementation phases

1. Record architecture and database review.
2. Scaffold and reproduce storefront.
3. Integrate Supabase and authentication.
4. Add validated server APIs.
5. Build protected administration.
6. Add COD and gated Razorpay test checkout.
7. Prepare repeatable content import and storage.
8. Test locally and document unverified integrations.
9. Prepare Vercel deployment instructions without deploying.

## Decisions and missing inputs

No live Supabase or Razorpay credentials are supplied. Owner identity, shipping charges, actual inventory counts, current return policy and final legal wording need confirmation. The original terms mention USD while product prices use INR; the homepage advertises three-day returns while services says 30 days. No production operations are authorized.
