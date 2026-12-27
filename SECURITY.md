# Security

The original credentials and private orders are excluded. Revoke historical credentials, review deployed copies and repository history, and rotate the old admin password.

Order tracking links are bearer credentials. They expose status and item summaries without contact information. Protect the tracking signing secret and keep links confidential.

Admin APIs verify the Supabase user and active owner profile. Mutations require the configured Origin. Checkout uses database prices and locked inventory. Requests have size limits and login and checkout use database-backed rate counters. Payment signatures and raw webhook signatures are verified using constant-time comparison. Payment capture and cancellation use database locks.

Before launch, test RLS with real anonymous and authenticated accounts, configure trusted proxy IP handling, and add monitoring and rate-counter retention. Uploads check signatures and size, decode with a pixel limit and re-encode images. Recovery looks up interrupted claims by receipt and verifies provider amount and currency. An unknown or still-payable provider order remains reserved for owner review. Never automatically cancel a provider order that might have captured funds.

Tracking links can be revoked individually from the owner dashboard. Previously issued links then stop working. Recovery requires a secret-protected endpoint. Restrict access to its secret and monitor failures. Live payments require both live flags and matching live credentials.
