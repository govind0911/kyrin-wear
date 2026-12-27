# Architecture

App Router renders the home, product, information, cart, checkout and admin pages. Client components keep the cart in browser storage. Route handlers validate requests and check administrator identity with Supabase Auth and admin_profiles. The service-role client stays on the server.

PostgreSQL owns pricing, inventory locks and order creation. The additional migrations provide durable rate counters, cancellation, payment capture and payment setup claims. Razorpay is available only with test credentials and an explicit test flag. Webhooks verify the raw body before recording capture. Supabase Storage holds uploaded images in the product-images bucket.

The original SQL remains unchanged. app/api contains the API entry point, lib contains server integrations and shared types, components contains the UI, and scripts generates a reviewable catalogue import.

Checkout obtains a server quote and confirms its total inside the order transaction. Tracking links contain a signed, private token. The tracking endpoint returns status, item summaries and totals without customer contact details. Keep links confidential. Owner writes go through validated API routes.

Integration references include [Supabase getUser](https://supabase.com/docs/reference/javascript/auth-getuser) and [Razorpay webhook guidance](https://razorpay.com/docs/webhooks).
