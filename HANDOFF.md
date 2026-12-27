# Handoff

The application is prepared for local preview and development configuration. See AUDIT.md for the source review and DATABASE_SETUP.md for setup.

Before launch, supply fresh credentials, confirm owner identity, set actual stock and shipping, resolve policy wording, and test against a real development Supabase project and Razorpay test account. Review failed or abandoned payment setup claims manually. No production services have been modified.

Admin lists use 50-row server-side pages. Orders support number search and status filtering, and products support name and category search. Tracking links are shown at confirmation and can be replaced by the owner.

Payment recovery checks provider orders by receipt after interrupted setup and reconciles captured payments. Unclaimed online orders older than 30 minutes can release stock. Claimed orders with uncertain or still-payable provider state remain reserved for review. Schedule the recovery endpoint as described in DEPLOYMENT.md and monitor unresolved orders.

## Launch checklist

- Apply migrations to a development project and verify owner, anonymous and non-owner access.
- Confirm storage bucket restrictions, stock, prices, shipping and policy wording.
- Test COD, tracking revocation, duplicate webhooks, delayed capture and interrupted setup with Razorpay test credentials.
- Configure recovery scheduling, monitoring, backups and retention. Review unresolved payment holds and refund procedures.
- Confirm trusted proxy headers and rate-limit behavior on the hosting platform.
- Obtain owner approval before production migrations, deployment or live payment activation.
