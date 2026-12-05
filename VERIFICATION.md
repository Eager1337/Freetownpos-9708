# FreetownPOS verification record

Submission rehearsal, December 2026. Tests used a separate Linux/Bun server and SQLite database containing fictional data. Browser rehearsal blocked non-local requests. Do not infer a Windows, hosted or shop pilot result from these checks.

| Check | Observed result |
|---|---|
| Full project build, web build, typecheck and lint | Passed. Builds emit Vite deprecation and >500 kB chunk warnings. |
| Public landing and managed preview health | Landing rendered at desktop and 390 px without horizontal overflow; debug notice absent; `/api/health` returned 200. |
| Guest access | All 55 protected RPC procedures rejected sessionless POSTs with HTTP 401 in the isolated hosted-entrypoint run. |
| Practice seed and roles | 48 products; 10 suppliers, 20 expenses, 25 customers, 7 posted stocktakes, 18 inactive fictional cashiers plus owner, and 1 open PO. Repeat kept the same counts; guest access, cashier-admin access and login as inactive staff were denied. |
| Catalog and photos | All 48 image URLs returned successfully; three reference photos serve four demo SKUs. Earlier Linux browser baseline also covered custom photo upload. |
| Receipt and transaction | Personalised receipt and store code appeared after reload. An exact-cash Rice 1 kg sale at SLE 19 reduced stock from 36 to 35. |
| Restock | Matches had zero on hand, 12 units on order and a Covered recommendation. |
| Persistence | Stop/start retained personalised store code and sale-adjusted stock. No backup restore done in this submission rehearsal. |
| Cash-up | SLE 19 expected, SLE 18 counted and a −SLE 1 discrepancy; duplicate close returned 409. |
| Earlier isolated Linux browser baseline | Staff restrictions and historical attribution, supplier and customer edits, orders, exports, expense views and daily/monthly P&L were exercised. |
| Standalone Bun entrypoint on Linux | `/`, `/login`, `/api/health` and a reference asset returned 200; missing asset returned 404. Hosted-mode `setupStatus` returned `needsSetup: false`; browser-based owner creation returned 403. |

Not verified: physical barcode/receipt hardware, target Windows laptop, XAMPP on Windows, remote Turso, public Vercel runtime, representative load, sponsor approval or shop pilot. See `WINDOWS-SETUP.md` and `DEPLOYMENT.md` for user-side setup and verification. Catalog photos are representative; see `CATALOG-PHOTOS.md` for credits.
