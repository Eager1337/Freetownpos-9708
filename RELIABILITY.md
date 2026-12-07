# Reliability, recovery and production readiness

FreetownPOS records sales, customer credit and inventory. Treat its database as business-critical data. A green build or a successful demo is not evidence that a live shop is ready.

## Reproduce sale and stock checks

From the repository root, run:

```sh
bun install --frozen-lockfile
bun run test:reliability
```

The runner creates a fresh temporary SQLite database, applies the current Drizzle schema and removes the database when finished. It never uses `.env`, `local-data/`, a Turso URL or a live shop database. The integration suite exercises the production `sales.create` procedure and checks:

- two different checkouts competing for the last unit: only one sale succeeds and stock does not go negative;
- the same checkout submitted concurrently/retried: the original receipt is returned and stock is decremented once;
- a reused retry key with changed sale contents: the request is rejected without another sale;
- a forced failure after sale rows are written: the sale, lines and stock movement all roll back together.

Sale prices, quantities available and customer credit balances are read inside the write transaction. The API serializes same-process checkout writes for local SQLite and persists a unique idempotency key so the UI can safely retry the same unchanged payload. A changed payload gets a new key. This reduces duplicate charging from a lost response; it does not replace cashier confirmation of external mobile-money payments.

These tests are a focused baseline, not exhaustive verification of all cash-up, refunds, purchasing, device or network behavior. Run `bun run typecheck`, `bun run lint` and `bun run build:web` as well. Before releasing database changes, rehearse the schema change against a disposable copy and review the provider's backup first.

## Local SQLite backup and restore rehearsal

Use a practice installation first. Never rehearse by overwriting a live shop database.

1. Stop FreetownPOS cleanly so SQLite has no open writer. Copy `local-data/freetownpos.db` to a dated backup directory **outside the repository**, for example `FreetownPOS-Backups/20261207-230000/freetownpos.db`. Keep backups out of Git and encrypt any removable/off-site copy.
2. Record a checksum of the backup. On Windows PowerShell:

   ```powershell
   Get-FileHash .\FreetownPOS-Backups\20261207-230000\freetownpos.db -Algorithm SHA256
   ```

   On Linux/macOS: `sha256sum /path/to/freetownpos.db`.
3. Create a separate restore-drill copy of the project (not the live folder), install from the lockfile, and place a copy of the backup at that copy's `local-data/freetownpos.db` path. Start the copied app against loopback only.
4. Sign in and verify the expected products, stock counts, recent receipts, customer balances and a read-only report. Record the backup date, checksum, restore time and any discrepancies. Do not create a test sale in a copy that contains real business data.
5. Stop the drill app and securely remove the temporary restored data when finished. If this process fails, the backup is not proven recoverable; fix the procedure and repeat with practice data.

A raw copy made while the app is writing is not an accepted backup. Choose and document a backup cadence, retention period, off-device storage, encryption and a named owner. Test restore after application/schema upgrades.

## Hosted database recovery

Hosted Turso/Vercel provisioning and recovery have not been verified by this repository. Before launch, document the actual provider-supported snapshot/export and restore procedure for the selected plan. Restore into a separate staging database, validate the same business records and app flows, measure recovery time, and only then approve the runbook. Never point a restore drill at production or commit database credentials, exports or customer data.

## Go-live gates — all must be evidenced

- [ ] Pin the release commit and deploy to staging using separate staging database credentials.
- [ ] Pass `bun run test:reliability`, `bun run typecheck`, `bun run lint` and `bun run build:web`; save logs against the release commit.
- [ ] Complete staging acceptance for cash, mobile money, customer credit, discounts, cash-up, expenses, stock receipts/adjustments, purchase receiving, printer/receipt layout and the actual counter hardware/browser.
- [ ] Configure and verify login-attempt throttling/lockout, secure secret storage, least-privilege access, HTTPS for hosted traffic, and a process for staff offboarding/session revocation. Do not assume login rate limiting exists without testing it.
- [ ] Approve privacy and retention rules for customer/staff information, who can access reports, device/account protections and incident contacts.
- [ ] Name the backup owner; make encrypted backups outside the app host; perform and record a successful isolated restore; set and test recovery-point and recovery-time targets.
- [ ] Confirm database migration/rollback plan and rehearse it with a staging copy before the production schema is changed.
- [ ] Obtain shop-owner acceptance of totals, opening stock, receipt wording and cash-up calculations; retain no invented interview or approval evidence.

Do not describe live hosted operation as verified until these gates have dated evidence and an owner has accepted the residual risks.