# FreetownPOS · Individual Project Charter
Limkokwing University of Creative Technology, Sierra Leone<br>
Faculty of ICT · COMP318 IT Project Management<br>
Examiner: James Kanga

Student name: [Insert verified name]<br>
Student ID: [Insert]<br>
Programme and class: [Insert]<br>
Submission date: [Insert]

Document status: Proposed baseline · Version 1.0<br>
Project period: Course Weeks 4–11

Replace this provisional title page with the official university cover sheet. It is not an approval form. Fieldwork and sponsor approval remain pending.

<!-- page -->
## 1. Case for the project and success measures
A single-counter provisions shop in Freetown is the assumed setting. A cash sale produces at least three pieces of evidence: the amount paid, the units removed from the shelf and the resulting receipt. If each is written in a separate book or worksheet the owner must match them manually, and a stock difference can be hard to explain. Likewise, an empty shelf may prompt a duplicate purchase when supply is already on order. The proposal is to record a sale once and derive linked stock and expected cash from the same records.

The 2022 business census gives national trade-sector context, but not a count of Freetown shops fitting this scenario. The World Bank digital diagnostic and national digital development policy support considering connectivity in the design; they cannot verify any chosen shop's needs. Treat the scenario and proposed metrics as hypotheses until a shop has been recruited and consented.

| Objective | Proposed acceptance measure | Source of evidence |
|---|---|---|
| Link sales and stock | For three shop-approved examples, correct receipt and exact unit decrement. | Receipt and movement record. |
| Limit errors | Invalid tender or excessive quantity is rejected; no partial sale. | Negative test and stock comparison. |
| Close the till | Expected cash, counted cash and discrepancy agree with an independent calculation. | Signed UAT case when available. |
| Run locally | Complete a sale and reopening check with network disabled on the target laptop. | Observed Windows rehearsal and sandbox results kept separately. |

<!-- page -->
## 2. Scope, deliverables and constraints
**In scope:** one counter and one local stock ledger; checkout and receipts; stock receipts, adjustments and stocktakes; supplier orders; customers and credit; till and non-till expenses; daily cash-up; owner reporting and settings; role-controlled access; installation, practice data and a live demonstration.

**Out of scope:** multi-branch sync, live mobile money integration, integrated card terminal, statutory tax reporting, statutory financial statements, hardware procurement, data migration from a live shop, or production operation before acceptance. There is no direct interaction with suppliers or banks from the app.

| Deliverable | Exit condition |
|---|---|
| Charter / requirements | Signed field notes where consented; requirements version and assumptions declared. |
| System analysis and design | Use cases, balanced Level 0/1 DFDs, ERD, dictionary and concept mockups agree with the selected scope. |
| Working prototype | Core transaction tests pass on a clean local practice installation. |
| Handover | Versioned source, setup and backup instructions, separate report, editable slides and rehearsal evidence. |

Assumptions: one owner can approve decisions; staff can practise before use; a writable laptop with Bun is available; the shop can operate a paper fallback. Constraints: Weeks 4–11, limited time with staff, integer whole-unit pricing, no approved budget, Internet required once to install dependencies. One optional remote preview is a separate data store and not a deadline dependency.

<!-- page -->
## 3. Stakeholders, authority and communication
The proposed owner is sponsor and acceptance authority. The student is project lead, developer and evidence custodian. The examiner assesses submissions, not shop acceptance. Cashiers and stock staff inform workflows and check that the prototype fits daily practice. Stock handler is a stakeholder, not a separate permission profile in v1.

| Stakeholder | Role and influence | Communication and decision |
|---|---|---|
| Owner / sponsor | High influence; sets scope, priorities and pilot controls | Scope and results review at Week 4, 6 and 10 gates; proposed sign-off at Week 11. |
| Cashier | Frequent user; checkout, credit and cash-up | Short interview; walk through an example and report blockers before rehearsal. |
| Stock handler | Receives stock and counts inventory | Map receipt/count workflow; verify variance rules with owner. |
| Student lead | Responsible for delivery, testing, logs and escalation | Weekly change and risk log; send exceptions to sponsor. |
| Examiner | Evaluates the academic work | Major report, individual charter, presentation and Q&A in Week 11. |

Decision rights: student can refine wording, error messages and documentation; sponsor approval is required for scope changes, new personal data, paid services and live operation. For a scope change, record the request, benefit, cost/risk/schedule impact, sponsor decision and updated requirement IDs. Keep the agreed baseline and decision record, rather than silently moving the deadline.

<!-- page -->
## 4. Requirements and field-evidence plan
Preliminary must-haves: one traceable checkout (F01); safe stock ledger and order handling (F02–F03); credit and cash-up with explicit tender logic (F04–F05); owner-only administration and private backups (F06/N02–N03); independent local operation after setup (N01). Report SRS IDs connect these candidates to tests. The prototype and desk sources help prepare interviews, but do not replace interviews.

| Evidence ID | Planned participant and prompt | What it can validate | Status |
|---|---|---|---|
| I01 | Owner: how do you reconcile cash and decide what to replenish? | F03, F05, F07; sponsor priorities | Not conducted |
| I02 | Cashier: show a common sale, repayment and correction; what fails offline? | F01, F04, N01, N04 | Not conducted |
| I03 | Stock handler: show how delivery shortages and count differences are recorded. | F02, F03, F06 | Not conducted |

Ask for consent before observing or noting; use role IDs and redact real customers. Capture date, role, method, consent and redacted working notes for each session. Ask the participant to check the interpretation. Log disagreements as open questions and take proposed priorities to the owner for decision. Attach genuine evidence separately when available; never treat fictional data as stakeholder testimony.

Provisional priority rules: protect integrity and role limits first, then the ordinary sale and cash-up, then reports and presentation extras. Any request for multiple branches or external payments requires replanning, not a hidden change to v1.

<!-- page -->
## 5. WBS and milestone baseline
| WBS | Work package and outcome | Predecessor | Weeks |
|---|---|---|---|
| 1.1 / A | Identify problem, sponsor, boundaries and options | — | 1 |
| 1.2 / B | Field research and priority SRS baseline | A | 1 |
| 2.1 / C | Use cases, DFD, ERD, mockups and test design | B | 1 |
| 3.1 / D | Build checkout, ledger, auth and reconciliation | C | 2 |
| 3.2 / E | Integrate admin workflows and verification fixtures | D | 1 |
| 4.1 / F | Draft manual, technical handoff and backup steps | D | 1 |
| 4.2 / G | Pack local setup and plan optional hosted preview | D | 1 |
| 4.3 / H | Run tests and rehearsal; triage blockers | E | 1 |
| 5.1 / I | Deliver code, final report, demo and closure | H, F, G | 1 |

Milestones: W4 charter issued; W5 field evidence and SRS baseline; W6 design review; W8 core release candidate; W9 integrated candidate and parallel packaging; W10 test/rehearsal gate; W11 academic handover. These are planned gates, not dates of observed approval. Parallel manual and packaging work assumes draft material already exists and can be edited alongside integration. Single-student availability must be checked before baselining the workload.

<!-- page -->
## 6. Gantt and critical path
Each column is one course week. ■ work scheduled at earliest start; · no planned work in that week. F and G can move to Week 10 without delaying I. Time calculations use elapsed weeks from the beginning of Week 4.

| WBS | W4 | W5 | W6 | W7 | W8 | W9 | W10 | W11 |
|---|---|---|---|---|---|---|---|---|
| A | ■ | · | · | · | · | · | · | · |
| B | · | ■ | · | · | · | · | · | · |
| C | · | · | ■ | · | · | · | · | · |
| D | · | · | · | ■ | ■ | · | · | · |
| E | · | · | · | · | · | ■ | · | · |
| F | · | · | · | · | · | ■ | · | · |
| G | · | · | · | · | · | ■ | · | · |
| H | · | · | · | · | · | · | ■ | · |
| I | · | · | · | · | · | · | · | ■ |

| Job | ES | EF | LS | LF | Total float |
|---|---|---|---|---|---|
| A / B / C | 0 / 1 / 2 | 1 / 2 / 3 | 0 / 1 / 2 | 1 / 2 / 3 | 0 each |
| D | 3 | 5 | 3 | 5 | 0 |
| E | 5 | 6 | 5 | 6 | 0 |
| F / G | 5 | 6 | 6 | 7 | 1 each |
| H | 6 | 7 | 6 | 7 | 0 |
| I | 7 | 8 | 7 | 8 | 0 |

Critical path: A → B → C → D → E → H → I = 8 weeks. A delay on this path delays delivery unless time is recovered. F and G cannot independently slip into Week 11; the handover depends on both. Recompute after a duration or dependency change.

<!-- page -->
## 7. Risks, resources and quality
| Risk | Probability / impact | Owner and mitigation |
|---|---|---|
| R1: no participant access | Medium / high | Student: book short slots early; record gap, do not invent evidence. |
| R2: power or Internet failure | High / high | Owner: local install, rehearsed paper fallback and backup power if available. |
| R3: device loss / database damage | Medium / high | Owner: stopped-app backups and isolated restore drills. |
| R4: Windows scanner or printer mismatch | Medium / medium | Student: test target hardware; use typed search and saved PDF as fallback. |
| R5: data disclosure or public setup | Medium / high | Developer: local-only rehearsal, no live data in Git; private hosted owner setup and least privilege. |
| R6: scope creep | Medium / high | Sponsor: defer sync, payment integration and live data migration. |

Resource baseline: one student developer/operator, one existing rehearsal laptop, one consenting contact for each validation role, normal printer only if already available, Bun, SQLite and Git. Proposed allowance is zero new procurement, with no verified monetary budget. Record laptop, paper, data and backup-media needs; obtain approval before any purchase or optional paid hosting. Eight course weeks are planned elapsed time, not eight full-time person-weeks.

Quality gates: document test inputs and outcomes, retain a versioned build, independent calculation for cash-up, permission and offline checks on the target machine, owner verification of backup procedure, and a final no-secrets review. Log severity and corrective owner for failed cases. Production stays out of scope until critical defects and sign-off are cleared.

<!-- page -->
## 8. Review, sign-off and handover
Acceptance pack: approved SRS if obtained, walk-through notes, actual test output, report, demo capture, source commit and setup/backup scripts. At handover the student explains local versus hosted data and tests sign-in, completed sale, stock trace and closing calculation. Optional XAMPP/hosted deployment should not be represented as accepted unless configured and tested in the target environment.

| Gate | Approver | Record | Current status |
|---|---|---|---|
| Charter / scope | Proposed shop owner | Signed scope and named sponsor | Pending |
| Requirements | Owner with cashier/stock input | Redacted notes and requirements decisions | Pending |
| Pilot acceptance | Proposed shop owner | Test run, discrepancies and approval | Pending |
| Academic submission | Student / examiner | Final submission and official cover | Pending submission |

Proposed sponsor signature: ______________________   Date: __________<br>
Student/project lead signature: _________________   Date: __________

References: COMP318 Major Project brief and individual assignment rubric; Statistics Sierra Leone, 2022 Census of Business Establishments; World Bank, Sierra Leone Digital Economy Diagnostic; Government of Sierra Leone, National Digital Development Policy. Full links and the commercial comparator references appear in the accompanying Major Project report. Use the interview evidence register and prompts in that report when arranging real sessions.
