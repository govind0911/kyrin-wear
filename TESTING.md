# Testing

~~~powershell
npm test
npm run test:db
npm run typecheck
npm run build
npm run test:http
~~~

The unit tests check INR formatting, catalogue assets and signatures. The database test runs migrations and SQL assertions in an isolated in-memory PostgreSQL WebAssembly instance. It covers pricing, stock, retries, cancellation, payment capture, webhook replay and RLS. It does not reproduce Supabase Auth, Storage, network concurrency or the hosted environment.

The HTTP smoke test requires a successful build. With PostgreSQL command-line tools on PATH, you can also run the disposable native database tests.

~~~powershell
.\scripts\test-db.ps1
~~~

The local stub creates roles and must never be run on Supabase. The original smoke script includes deliberate errors.

On a development Supabase project verify anonymous access is limited to published catalogue rows, non-admin users cannot access orders, the owner can manage products, and concurrent checkout cannot oversell. Test COD remains unpaid, cancellation restores stock once, repeated payment events do not duplicate capture, and invalid signatures fail. Verify responsive layouts and real test-mode payment capture separately.
