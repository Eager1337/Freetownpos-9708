# FreetownPOS · Speaker and live-demo guide

**Target:** 10 minutes plus questions. Use the offline installation and fictional records. Slide notes are also embedded in the PowerPoint.

| Slide | Time | Speaker cue |
|---|---:|---|
| 1 · FreetownPOS | 0:20 | “This prototype connects a shop’s till to its stock ledger. I’ll trace one sale through both.” |
| 2 · Problem | 0:25 | Explain how separately kept receipts, counts and cash totals create reconciliation work. National sources provide context, not interviews with a specific shop. |
| 3 · Research | 0:30 | Contrast handwritten records, Loyverse and Odoo. The current scope is one counter; requirements await field validation. |
| 4 · Charter | 0:25 | Explain proposed sponsor authority, power and backup risks, and what is excluded. No business has signed off. |
| 5 · Plan | 0:30 | Point to A→B→C→D→E→H→I; it takes eight planned weeks. F and G each have one week of float. |
| 6 · Roles | 0:25 | Show where cashier and owner share checkout and cash-up, and where owner-only controls begin. |
| 7 · Data flow | 0:30 | Trace checkout input through sale and credit records into inventory movement. The report contains the expanded DFDs. |
| 8 · Data model | 0:25 | One sale has many items; a movement explains each stock change. Item and price snapshots preserve the receipt. |
| 9 · Architecture | 0:25 | React → Hono/oRPC → Drizzle → SQLite. Hosted Turso is a separate database, not a sync mechanism. |
| 10 · Setup | 0:30 | Briefly show the public landing page, owner setup screenshot, and live shop settings. |
| 11 · Sale | 1:30 | Switch to the browser. Search `RICE-1KG`, take exact cash and show the receipt and stock decrement. |
| 12 · Restock | 1:30 | Show Matches as covered: 0 on hand, 12 incoming in the fresh fixture. Draft an order for a different eligible product without placing it. |
| 13 · Tests | 0:45 | Show the cash-up example or test slide. Explain what was measured: ledger, role gates, persistence and close-out variance. |
| 14 · Handover | 0:30 | Show the source bundle, Windows guide and backup approach. XAMPP is optional; Windows hardware and Vercel still need validation. |
| 15 · Close | 0:30 | Summarise the demonstrated workflow and the next step: three genuine interviews and shop acceptance on target hardware. |

## Preparation and live clicks

1. **Before the session:** follow `WINDOWS-SETUP.md`; install dependencies when online. Launch and open `http://127.0.0.1:4200/`. In a clean local installation create your owner, use **Settings → Practice shop → Load practice shop** once, and customise the shop name, store code and receipt text. Do not use the standard catalog loader first if you intend to load the practice shop. Switch off Wi-Fi and restart once. Keep an untouched stopped-app backup of `local-data` so the demonstration can start from a known baseline.
2. **On screen:** open the landing page, select **Open POS**, then show the personalised **Settings**. Do not reveal the owner password or display credentials. Use the landing and setup captures on slide 10 instead of replaying registration in front of the audience.
3. **Sale:** check the current Rice 1 kg stock under **Stock**, then return to **Sales**. Enter `RICE-1KG` and press Enter, choose **Cash → Exact → Complete sale**. With untouched practice data, one unit costs SLE 19 and stock moves from 36 to 35. Show the receipt header and store code, then the remaining stock or stock movement. If you rehearsed on the same database, report the actual starting and ending counts, not 36 and 35.
4. **Restock:** open **Restock Center** and show Matches (box) as **Covered** because 12 units are already incoming. Tick another eligible item and select **Draft order**. Explain that a draft does not add stock and an order affects on-hand only when received. Do not place an order just to repeat the demo.
5. **Close:** if time permits, review **Expenses**, **Profit & loss**, or **Cash-up**. Show expected cash and enter a counted amount without submitting unless this is a disposable copy. Only one cash-up per day is allowed. The isolated rehearsal recorded SLE 19 expected, SLE 18 counted and a −SLE 1 difference; the second close returned 409.

## If the live demo fails

Use slides 10–12 to walk through the captured onboarding, checkout, receipt and restock screens; use slide 13 for the recorded test results. Say which step failed live. If the network fails but the process is running, open the local URL instead of a hosted preview. If the local URL fails, check that the launcher remains open and port 4200 is free. Do not reinstall packages or reset the database on stage.

## Likely questions

- **How does offline work?** Browser and server run locally and SQLite stores records on disk. Internet is needed once for dependencies, not for the rehearsed checkout. Local and hosted records do not sync.
- **Does mobile money actually transfer funds?** No. That tender records the payment in the POS; the shop must confirm funds separately.
- **What stops duplicate reordering?** Suggestions subtract incoming units. The owner still confirms quantities with the supplier; stock changes only on receipt.
- **What if the computer is lost?** Restore a private backup to a spare installation and reconcile pending sales. The backup procedure is documented; a restore drill on the target device is pending.
- **Who approved the requirements?** Nobody has signed yet. The prototype is based on desk research and a provisional workflow. The report includes a consent-aware guide and a blank register for the three real interviews.
