# FreetownPOS: Point of Sale and Stock Control
Limkokwing University of Creative Technology, Sierra Leone · Faculty of ICT<br>
COMP318 IT Project Management · Major Project · Examiner: James Kanga

Student/group: [Insert verified details]<br>
ID(s): [Insert verified IDs]<br>
Programme and class: [Insert]<br>
Submission date: [Insert]

Replace this provisional title page with the official university cover sheet before printing. This is a prototype report, not business approval.

<!-- page -->
## Executive summary
FreetownPOS links checkout, stock and cash-up for a single provisions shop. A successful sale records a receipt and stock movements together. A stock owner can review open purchase orders before reordering and compare the till count with recorded cash activity. The Linux offline rehearsal confirmed a sale, an inventory decrement and persistence after restart. This proves prototype behaviour, not adoption or impact in a real shop.

### Contents
1. Problem, objectives and analysis · 2. Provisional system requirements · 3. Use cases · 4. Data flow · 5. Data model and dictionary · 6. Design and implementation · 7. Verification · 8. User manual and deployment · 9. Reflection, maintenance and field-validation packet · References.

## 1. Problem, objectives and analysis
The project models a single counter at a small provisions shop in Freetown. A shop relying on separate sales notes, shelf counts and cash lists could struggle to explain a stock difference or retrieve an old sale. The design hypothesis is that entering a sale once, and sharing that record with the stock ledger and cash-up, removes duplicate entry. This workflow is a scenario, not an observation of a named shop.

Statistics Sierra Leone reports 34,103 trade establishments nationally in its 2022 business census [1]. That category combines retail, wholesale and vehicle-related trade; it is not an estimate of eligible Freetown shops. The World Bank diagnostic and the national digital development policy support planning for uneven access to digital infrastructure [2–3]. The ILO enterprise-environment study supplies broader business context [4]. None of these sources establishes how a particular shop operates, how often its network fails, or how much time this product saves.

| Option | Strength | Design trade-off |
|---|---|---|
| Notebook and calculator | Familiar, inexpensive and offline | Sales, stock and cash summaries need to be reconciled by hand. |
| Loyverse POS | Existing product; documents some offline workflows [5] | Check offline feature limits and business fit before selecting. |
| Odoo POS | Broader POS and business integration [6] | More integration than this single-counter prototype requires. |
| FreetownPOS | Local, self-contained practice and linked transaction records | The shop is responsible for backups; no automatic sync or payment-provider integration. |

Objectives: make a traceable sale, show the matching stock change, prevent invalid transactions, account for stock received, show the expected cash calculation, and demonstrate that authorised staff can operate the installed local app without external network access. Compare these outcomes to the test evidence in Section 7. Do not report reduced shrinkage or faster serving until measured with staff.

## 2. Provisional system requirements (SRS)
Basis: assignment brief, desk research, implementation inspection and test scenarios. Owner, cashier and stock-handler validation is pending. The stock handler is a stakeholder, not a third application role. “Must” and “Should” are proposed priorities only.

| ID | Priority and requirement | Acceptance evidence |
|---|---|---|
| F01 | Must: cashier searches by name/SKU or enters a barcode; system records cart, payment and receipt. | A valid Rice 1 kg sale produces a receipt; T03. |
| F02 | Must: debit stock by units sold; refuse insufficient stock and invalid tender. | Verify movement and remaining balance; invalid-sale case in the earlier prototype baseline; T03, T09. |
| F03 | Must: record stock received and authorised adjustments; expose reorder candidates and incoming amounts. | Matches is Covered with 12 incoming; verify order reception on a copy before handover; T04. |
| F04 | Must: distinguish cash, mobile money and customer credit; support recording repayments. Mobile money records the tender only. | Reconcile a mixed-tender shift during acceptance. |
| F05 | Must: compare expected and counted cash for a shop day; show difference and prevent a second close. | Confirm signed difference and duplicate refusal; T06. |
| F06 | Should: owner maintains suppliers, purchase orders, expense categories, stocktakes, staff, shop identity and stock photos. | Edit settings, seed isolated practice data, inspect roles and product images; T02, T05. |
| F07 | Should: owner sees sales summaries, audit history and profit/loss; exports suitable CSV views. | Prior isolated CSV/P&L check with known figures; T09. |
| N01 | Must: operate without Internet after dependencies are installed and local server starts. | Browser blocked non-local requests in rehearsal; T01–T05. |
| N02 | Must: hash passwords, require sessions and reject unauthorised writes. | Guest and cashier denial checks; T02, T05, T08. |
| N03 | Must: persist transactions/settings locally and document recovery. | Stop/start retained the sale-related stock and store code; T07. Backup restore sign-off is pending. |
| N04 | Should: support keyboard-first checkout and public landing at 390 px without horizontal scroll. | Search + Enter and mobile landing tested; no accessibility certification; T01, T03. |

## 3. Use cases
![Figure 1. Use-case diagram: cashier and owner share checkout and cash-up; owner handles administration.](report-assets/use-cases.png)

| Use case | Preconditions and normal flow | Alternate flow and result |
|---|---|---|
| UC01 Checkout | Signed-in cashier or owner. Search or scan, select items, enter quantities, choose tender, complete sale. Server validates and records the sale and movements. | Reject invalid tender/quantity or unavailable stock without posting. Credit requires an eligible customer. |
| UC02 Reprint receipt | Signed in; completed sale is available. Locate receipt, review it, open browser print. | Cancelling the print does not reverse the sale. Historical item values are stored with each sale. |
| UC03 Reorder and receive | Owner signed in. Review on-hand and incoming, select products, pick supplier, place order and confirm quantities on receipt. | Incoming does not count as stock until receipt. Cancel only if appropriate; compare to the supplier note. |
| UC04 Stocktake | Owner opens a sheet, enters physical quantities and reviews differences. Post the count. | Investigate unintended variances first; an open sheet is not stock movement until posted. |
| UC05 Cash-up | Signed-in clerk or owner counts actual till cash, checks expected value and records variance with note. | If already closed, use the saved record; do not overwrite it with a second close. |
| UC06 Maintain shop | Owner personalises the receipt, manages staff and reviews activity. | Cashiers cannot change settings or seed practice data. Historical staff attribution remains after disabling. |

## 4. Data flow diagrams
![Figure 2. Level 0 context: cashier and owner are the external system actors.](report-assets/dfd0.png)

At the system boundary both roles provide login, sales, repayment and cash-up details. The owner additionally enters catalog, orders, stock counts, expenses, staff and settings; the system returns the corresponding reports and confirmations. Customers, suppliers, payment networks and printers are not actors submitting system records in this model.

![Figure 3. Level 1: checkout, inventory, close-out and administration.](report-assets/dfd1.png)

The Level 1 processes account for the same external flows. Checkout reads the catalog and writes sales and a signed stock movement. Credit charges and repayments go to the customer ledger. Inventory posts delivery and count adjustments and reads open orders. Close-out reads sales, repayments and expenses and stores the cash count. Owner reporting also reads inventory, and core audited actions write activity to the audit log through application logic. The stores are logical groupings, not individual database tables.

## 5. Entity model and data dictionary
![Figure 4. ERD: solid links are declared foreign keys; dashed links are logical associations.](report-assets/erd.png)

One sale owns many sale lines. A product can appear in many sale lines, movements and purchasing lines. Purchase orders group lines under a supplier; counts group lines under a stocktake. Uploaded photo overrides have a maximum of one row per product. UUID-style text IDs and tokens distinguish records; whole monetary units are integers, quantities are integers, and timestamps are Unix milliseconds. Shop days are Freetown dates (UTC+0). The field-level appendix is generated from the build's SQLite schema.

| Table | Keys and principal fields | Purpose and notable rule |
|---|---|---|
| users | id PK, username unique, role, password_hash, active | Admin/cashier accounts; disable departed staff. |
| sessions | token PK, user_id FK, created_at | Bearer session mapped to active user. |
| products | id PK, SKU and barcode unique, costs, price, reorder level | Catalog and pricing; barcode may be blank. |
| product_photos | product_id PK/FK, key unique, jpeg | Local image override; null key represents explicit removal. |
| stock_movements | id PK, product_id/user_id FK, sale_id logical, qty | Positive receipts; negative sales; signed adjustments. |
| sales | id PK, receipt_no unique, user_id FK, customer_id logical | Tender, discount, total and change per sale. |
| sale_items | id PK, sale_id/product_id FK, name and value snapshots | Historical product and price/cost data for receipt and P&L. |
| cash_ups | id PK, day unique, user_id FK, expected/counted/discrepancy | Store one variance per day. |
| customers | id PK, name, optional phone, credit limit | Customer profile; zero limit disallows credit. |
| customer_ledger | id PK, customer_id/user_id FK, sale_id logical, amount | Positive charges, negative payments. |
| suppliers | id PK, contact name, phone, address, active | Supplier profile and archive status. |
| purchase_orders | id PK, po_no unique, supplier_id/user_id FK, status | Ordered, received or cancelled. Receiver is a logical reference. |
| purchase_order_items | id PK, po_id/product_id FK, qty, received_qty | Ordered and received quantities. |
| expenses | id PK, user_id FK, day, category, amount, paid_from | Till expenses affect the cash-up. |
| stocktakes | id PK, ref unique, user_id FK, status, posted_at | Open, posted or cancelled count; poster is a logical reference. |
| stocktake_lines | id PK, stocktake_id/product_id FK, counted, system_qty, variance | Preserve the counted and expected values from posting. |
| settings | id PK, receipt and contact fields, currency, discount percentage | Singleton `shop` row. Currency label does not convert amounts. |
| audit_log | id PK, user_id logical, actor snapshot, area/action/summary | Trace changes; do not treat as a tamper-proof audit trail. |

## 6. System design and implementation
React and Vite provide the interface. The client sends typed oRPC calls to Hono; server middleware checks role and session. Drizzle reads and writes via libSQL. The local launcher uses SQLite on disk. The standalone hosted entrypoint uses the same API and needs remote Turso when deployed to Vercel; the two installations are independent.

A checkout transaction keeps the sale, line items and stock postings together. Stock on hand is the sum of signed movement quantities. Purchase orders inform later replenishment; they do not increase current stock until receipt. Expected cash equals cash sales plus cash repayments minus till-paid expenses. Difference is counted minus expected. P&L subtracts the saved cost basis and tracked expenses; it is an operational estimate, not a statutory account.

![Figure 5. Wireframe concepts, not claims about the running UI.](report-assets/wireframe.png)

![Figure 6. Public landing page, captured from the local implementation.](report-assets/landing.png)

![Figure 7. Actual checkout with a training cart.](report-assets/checkout.png)

![Figure 8. Actual checkout confirmation with the personalised receipt.](report-assets/receipt.png)

![Figure 9. Restock Center: zero on-hand Matches with 12 on order.](report-assets/restock.png)

## 7. Verification and results
Method: Chrome automation on Linux with non-local browser traffic blocked; queries used a separate SQLite practice file. Record counts were checked directly in SQLite before adding a temporary active test cashier. This is a controlled rehearsal, not stakeholder acceptance. See the verification notes in the source package.

| Test | Procedure and expected result | Observed result |
|---|---|---|
| T01 Public entry | Visit / at desktop and 390 px; open POS and land on login; no debug marker. | Passed. At 390 px no horizontal overflow. |
| T02 Seed controls | Require confirmation; load once; repeat; reject guest and inactive demo login. | Passed. 48 products; 19 accounts (owner plus 18 inactive); 10 suppliers, 25 customers, 20 expenses, seven counts (42 lines), one incoming order. All 48 thumbnails resolved; four SKUs use real reference photos. |
| T03 Sale and personalisation | Set receipt and business fields; reload; take exact cash for Rice 1 kg. | Passed. Store code FT-QA and receipt heading persisted; stock 36 → 35. |
| T04 Pending order | Open Restock Center and find Matches. | Passed. Zero on hand, 12 incoming, row marked Covered. |
| T05 Permissions | Sign in as an active cashier and try practice load and settings update. | Passed. Both writes forbidden. |
| T06 Daily cash-up | Compare expected to counted and retry a second submission. | Verified in the isolated rehearsal; see verification notes for amounts. |
| T07 Restart | Restart local app and sign in. | Passed. Personalisation and stock retained. |
| T08 Hosted entrypoint | Test bound local production server, deep links, valid/missing assets and owner setup. | Passed locally. Hosted setup returned 403; remote Vercel/Turso not tested. |
| T09 Earlier isolated prototype | Photo CRUD, staff history, supplier/customer editing, reorder CSV and expense/P&L arithmetic. | Passed in Linux rehearsal before this release. Not equivalent to a Windows or shop pilot. |
| T10 Build | Typecheck, lint, frontend production build. | Passed. Build notes a large frontend chunk. |

## 8. User manual and technical handoff
### Set up a local training copy
Extract the source ZIP, install Bun, double-click SETUP-WINDOWS.cmd while online, then use START-WINDOWS.cmd. Leave the terminal running. Visit http://127.0.0.1:4200 and create the owner account on a fresh installation. Rehearse after disconnecting Wi-Fi. The tested OS was Linux; check the Windows laptop, scanner and printer before presentation day.

For practice data, go to Settings, read and tick the warning, then select Load practice shop. Do this only on a separate untransacted installation. The catalogue can also be loaded independently from Products. In Settings edit the shop name, store code, contact details and receipt messages; review the live preview, save and check a new receipt. Activate training staff only deliberately with a newly reset password. For exact packaging photos, edit the product and upload your own JPEG, PNG or WebP.

### Daily shop workflows
1. Use Sales. Search or scan, confirm quantity and price, select payment and complete the sale. For cash, enter tender or choose Exact. Print from the receipt view or re-open a saved receipt under Receipts.
2. Use Restock Center to compare on-hand and incoming. Add needed lines to an order, choose a supplier and review it. Record quantities actually received before treating them as available. For a count, enter physical units in Stocktake and review differences before posting.
3. Record expenses and select Till only if paid from the drawer. Record repayments with the actual tender. Compare expected and counted cash at Cash-up; include a note if they differ. Export reports for review; CSV files are not full backups.

### Run, back up and deploy
For source development: install with `bun install --frozen-lockfile`; typecheck, lint and build with `bun run typecheck`, `bun run lint` and `bun run build:web`. For the offline store use `bun run offline:setup` once, then `bun run offline`. Keep app and database file on a writable disk. Stop the app before copying the entire `local-data` directory. Restore a backup first in an isolated installation, then confirm sign-in, a receipt, an uploaded photo and stock. A full restore drill should be recorded by the owner before go-live.

Optional XAMPP Apache is a loopback reverse proxy on 8088, not a PHP or MySQL deployment. The Vercel guide requires a separate Turso database, private first-owner bootstrap and a preview smoke test. Protect DB tokens and use a staged instance. The included server configuration was checked locally only. See `DEPLOYMENT.md`, `WINDOWS-SETUP.md` and `CATALOG-PHOTOS.md` in the source package. Git repository and exact commit are recorded in the submission handoff.

## 9. Reflection and maintenance
A signed movement ledger gave a better explanation of stock than a mutable total. The hardest remaining work is operational: gathering real evidence, confirming flow with staff and testing on the actual counter hardware. Prototype limitations include no background sync, no mobile money provider settlement, no refunds workflow validated here, single-store operation and whole-unit currency. A local device failure can interrupt operations; keep a manual fallback and reconcile before re-entry. Audit records help explain activity but are not immutable.

| Interval | Action and owner |
|---|---|
| Daily | Owner exports close-out if needed and backs up local data after shutdown. |
| Weekly | Owner investigates variances and checks supplier/stock anomalies. |
| Monthly | Owner restores a backup into a spare folder and records the result; remove departed staff access. |
| Each release | Developer verifies permissions, sale atomicity, cash-up and restore procedure before upgrade. |
| Before live pilot | Owner and developer assess data minimisation, shared-device security, physical hardware and support responsibilities. |

### Field-validation packet (not completed evidence)
Invite an owner, a cashier and a person who counts/receives stock. Explain that participation is voluntary and request permission before taking notes. Use role IDs, not phone numbers or raw customer records. Offer a 15–25 minute session and ask the participant to review any recorded decision. Keep the consent and sensitive notes separate from GitHub.

| Role | Prompts | What to attach after the real interview |
|---|---|---|
| I01 Owner | How do you know what to reorder? What counts as a cash discrepancy? Which reports drive decisions? | Date, consent, redacted notes, agreed acceptance priorities. |
| I02 Cashier | Walk me through a busy sale. How do you handle mixed tenders, wrong items and change? What happens offline? | Task steps, exception examples, timing only if measured. |
| I03 Stock handler | Show how deliveries, short shipments and count variances are recorded. Who can change quantities? | Redacted workflow sketch and inventory control requirements. |

Evidence register: I01 — not conducted / consent not collected; I02 — not conducted / consent not collected; I03 — not conducted / consent not collected. After each session, link a note and requirement ID, record disagreements and seek written owner confirmation. Business approval and acceptance signatures are blank and pending. Do not replace them with sample names or invented quotes.

## References
[1] Statistics Sierra Leone. 2022 Census of Business Establishments. https://www.statistics.sl/images/StatisticsSL/Documents/2022-Census_of_Business_Establishment_Report_for_publication.pdf

[2] World Bank. Sierra Leone Digital Economy Diagnostic. https://openknowledge.worldbank.org/entities/publication/1ef37484-3de5-553a-b58e-9867d6f146ed

[3] Government of Sierra Leone. National Digital Development Policy. https://mocti.gov.sl/wp-content/uploads/2024/10/S_L_Digital-Development-Policy.pdf

[4] International Labour Organization. Enabling Environment for Sustainable Enterprises in Sierra Leone. https://www.ilo.org/publications/enabling-environment-sustainable-enterprises-sierra-leone

[5] Loyverse Help Center. Offline work of POS. https://help.loyverse.com/help/offline-work-of-pos

[6] Odoo. Point of Sale Features. https://www.odoo.com/app/point-of-sale-features

[7] Vercel. Using the Bun runtime with Vercel Functions. https://vercel.com/docs/functions/runtimes/bun

[8] FreetownPOS code, SQLite schema and isolated test outputs, COMP318 project submission edition. References [1–7] consulted for the November–December 2026 submission work.

<!-- page -->

<!-- page -->

<!-- page -->

<!-- page -->
## Appendix A. Field-level data dictionary
Schema metadata from the isolated build; no row values are reproduced. PK = primary key; FK = declared foreign key. Nullability reflects SQLite constraints; primary-key fields are shown as required. Multi-column unique constraints are listed after the table. Refer to Section 5 for business rules and logical links.

### audit_log
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| user_id | TEXT | No | — |
| user_name | TEXT | No | — |
| area | TEXT | No | — |
| action | TEXT | No | — |
| summary | TEXT | No | — |
| created_at | INTEGER | No | — |

### cash_ups
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| day | TEXT | No | Unique |
| expected_cash | INTEGER | No | — |
| counted_cash | INTEGER | No | — |
| discrepancy | INTEGER | No | — |
| note | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |

### customer_ledger
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| customer_id | TEXT | No | FK → customers.id |
| type | TEXT | No | — |
| amount | INTEGER | No | — |
| method | TEXT | Yes | — |
| sale_id | TEXT | Yes | — |
| note | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |

### customers
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| name | TEXT | No | — |
| phone | TEXT | Yes | — |
| note | TEXT | Yes | — |
| credit_limit | INTEGER | No | Default: 0 |
| active | INTEGER | No | Default: true |
| created_at | INTEGER | No | — |

### expenses
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| day | TEXT | No | — |
| category | TEXT | No | — |
| amount | INTEGER | No | — |
| paid_from | TEXT | No | — |
| note | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |

### product_photos
| Field | Type | Null? | Key / default |
|---|---|---|---|
| product_id | TEXT | No | PK; FK → products.id |
| key | TEXT | Yes | Unique |
| jpeg | TEXT | Yes | — |

### products
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| sku | TEXT | No | Unique |
| barcode | TEXT | Yes | Unique |
| name | TEXT | No | — |
| category | TEXT | No | — |
| cost_price | INTEGER | No | — |
| sell_price | INTEGER | No | — |
| reorder_level | INTEGER | No | Default: 5 |
| active | INTEGER | No | Default: true |
| created_at | INTEGER | No | — |

### purchase_order_items
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| po_id | TEXT | No | FK → purchase_orders.id |
| product_id | TEXT | No | FK → products.id |
| product_name | TEXT | No | — |
| qty | INTEGER | No | — |
| unit_cost | INTEGER | No | — |
| line_total | INTEGER | No | — |
| received_qty | INTEGER | No | Default: 0 |

### purchase_orders
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| po_no | TEXT | No | Unique |
| supplier_id | TEXT | No | FK → suppliers.id |
| status | TEXT | No | — |
| total | INTEGER | No | — |
| note | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |
| received_at | INTEGER | Yes | — |
| received_by | TEXT | Yes | — |

### sale_items
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| sale_id | TEXT | No | FK → sales.id |
| product_id | TEXT | No | FK → products.id |
| product_name | TEXT | No | — |
| qty | INTEGER | No | — |
| unit_price | INTEGER | No | — |
| cost_price | INTEGER | No | Default: 0 |
| discount | INTEGER | No | Default: 0 |
| line_total | INTEGER | No | — |

### sales
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| receipt_no | TEXT | No | Unique |
| user_id | TEXT | No | FK → users.id |
| payment_method | TEXT | No | — |
| customer_id | TEXT | Yes | — |
| subtotal | INTEGER | No | Default: 0 |
| discount | INTEGER | No | Default: 0 |
| total | INTEGER | No | — |
| amount_tendered | INTEGER | No | — |
| change | INTEGER | No | — |
| created_at | INTEGER | No | — |

### sessions
| Field | Type | Null? | Key / default |
|---|---|---|---|
| token | TEXT | No | PK |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |

### settings
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| shop_name | TEXT | No | — |
| address | TEXT | Yes | — |
| phone | TEXT | Yes | — |
| receipt_footer | TEXT | Yes | — |
| receipt_header | TEXT | Yes | — |
| business_email | TEXT | Yes | — |
| website | TEXT | Yes | — |
| store_code | TEXT | Yes | — |
| currency_label | TEXT | No | Default: 'Le' |
| cashier_max_discount_pct | INTEGER | No | Default: 10 |
| updated_at | INTEGER | No | — |

### stock_movements
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| product_id | TEXT | No | FK → products.id |
| type | TEXT | No | — |
| qty | INTEGER | No | — |
| reason | TEXT | Yes | — |
| sale_id | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |

### stocktake_lines
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| stocktake_id | TEXT | No | FK → stocktakes.id |
| product_id | TEXT | No | FK → products.id |
| product_name | TEXT | No | — |
| counted | INTEGER | Yes | — |
| system_qty | INTEGER | Yes | — |
| variance | INTEGER | Yes | — |

### stocktakes
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| ref | TEXT | No | Unique |
| status | TEXT | No | — |
| note | TEXT | Yes | — |
| user_id | TEXT | No | FK → users.id |
| created_at | INTEGER | No | — |
| posted_at | INTEGER | Yes | — |
| posted_by | TEXT | Yes | — |

### suppliers
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| name | TEXT | No | — |
| contact_name | TEXT | Yes | — |
| phone | TEXT | Yes | — |
| address | TEXT | Yes | — |
| note | TEXT | Yes | — |
| active | INTEGER | No | Default: true |
| created_at | INTEGER | No | — |

### users
| Field | Type | Null? | Key / default |
|---|---|---|---|
| id | TEXT | No | PK |
| username | TEXT | No | Unique |
| full_name | TEXT | No | — |
| role | TEXT | No | — |
| password_hash | TEXT | No | — |
| active | INTEGER | No | Default: true |
| created_at | INTEGER | No | — |
