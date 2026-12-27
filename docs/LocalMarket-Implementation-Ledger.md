# LocalMarket customer app | Implementation ledger

**Version 0.16** | 27 December 2026 | Isolated review build 5

The founder's build brief authorises this local prototype. All 23 interface IDs have implementation and scoped local interaction evidence. VERIFIED LOCAL applies only to the checks named below. Founder design review and the outstanding acceptance work remain open. The prototype has no production authority, integration or deployment. The founder authorised publication of the tested source in mehey9184-maker/LocalMarket-for-clients. Hosting is Cloudflare-only if separately authorised; no deployment is part of this review.

## Current evidence by page

The following historic baseline table supersedes the v0.9 status snapshot retained below. Each row has four viewport checkpoints and the listed checks across the final suites. Paths refer to the extracted source archive. The common shell applies to every hash route. See the [report](LocalMarket-Test-Report.md), [gallery](../evidence/index.html) and [handoff](Design-and-Engineering.md).

| ID and interface | Route and implemented scope | VERIFIED LOCAL evidence | Open gap | Screens at CSS widths |
|---|---|---|---|---|
| LM-01 Shell/navigation | `#home` · Navigation, area dialog, skip link and cart count | Tab and Enter, Escape, manual area change | Physical keyboards and device safe areas | [320](../evidence/LM-01-320.png) · [390](../evidence/LM-01-390.png) · [768](../evidence/LM-01-768.png) · [1440](../evidence/LM-01-1440.png) |
| LM-02 Home | `#home` · Guest home, photo cards and Bargain CTA | Eight cards, keyboard CTA and catalogue retry | No data from real shops | [320](../evidence/LM-02-320.png) · [390](../evidence/LM-02-390.png) · [768](../evidence/LM-02-768.png) · [1440](../evidence/LM-02-1440.png) |
| LM-03 Categories | `#categories` · Category directory, subgroup and counts | Open Fashion and reach search from category | Taxonomy is illustrative | [320](../evidence/LM-03-320.png) · [390](../evidence/LM-03-390.png) · [768](../evidence/LM-03-768.png) · [1440](../evidence/LM-03-1440.png) |
| LM-04 Search/results | `#search` · Products or shops, filters, price sort, empty state | Sneakers, price cap, reset and 100 long titles | No ranking service or relevance research | [320](../evidence/LM-04-320.png) · [390](../evidence/LM-04-390.png) · [768](../evidence/LM-04-768.png) · [1440](../evidence/LM-04-1440.png) |
| LM-05 Product detail | `#product/:id` · Photo, details, sizes, ask, add and save | Sold-out size, repriced size, missing product and add; corrected local sold-out recovery in independent test | Historic one-photo limit superseded by two-image galleries; no live reviews | [320](../evidence/LM-05-320.png) · [390](../evidence/LM-05-390.png) · [768](../evidence/LM-05-768.png) · [1440](../evidence/LM-05-1440.png) |
| LM-06 Shop storefront | `#shop/:id` · Seller scope, policies, centre hours and listings | Follow product seller to shop products | Merchant verification is a fixture | [320](../evidence/LM-06-320.png) · [390](../evidence/LM-06-390.png) · [768](../evidence/LM-06-768.png) · [1440](../evidence/LM-06-1440.png) |
| LM-07 Saved items | `#saved` · Guest favourites and changed price or stock cues | Save, navigate, reload and reopen product | Tab scope only | [320](../evidence/LM-07-320.png) · [390](../evidence/LM-07-390.png) · [768](../evidence/LM-07-768.png) · [1440](../evidence/LM-07-1440.png) |
| LM-08 Bargain hub | `#bargain` · Request hub, resume and sample bundle | Enter sample through hub as guest | No public outcomes or cross-device drafts | [320](../evidence/LM-08-320.png) · [390](../evidence/LM-08-390.png) · [768](../evidence/LM-08-768.png) · [1440](../evidence/LM-08-1440.png) |
| LM-09 Create Bargain | `#new` · Editable line items, two budget modes and review | Guest sample draft survives sign-in and posts | No reference uploads or real matching | [320](../evidence/LM-09-320.png) · [390](../evidence/LM-09-390.png) · [768](../evidence/LM-09-768.png) · [1440](../evidence/LM-09-1440.png) |
| LM-10 Bargain detail/offers | `#request/:id` · Response list, simulated exact, statuses, expiry | Reserve, expire, reopen, second hold then close; unknown payment after expiry shows review state without cancellation | Mock capacity and clock | [320](../evidence/LM-10-320.png) · [390](../evidence/LM-10-390.png) · [768](../evidence/LM-10-768.png) · [1440](../evidence/LM-10-1440.png) |
| LM-11 Offer review | `#offer/:request/:offer` · Terms comparison and acceptance | Review, open chat, accept and reject later exact event | No distributed transactions | [320](../evidence/LM-11-320.png) · [390](../evidence/LM-11-390.png) · [768](../evidence/LM-11-768.png) · [1440](../evidence/LM-11-1440.png) |
| LM-12 Inbox | `#messages` · Inbox grouped by context and merchant | Reopen the sample thread | No actual messaging provider | [320](../evidence/LM-12-320.png) · [390](../evidence/LM-12-390.png) · [768](../evidence/LM-12-768.png) · [1440](../evidence/LM-12-1440.png) |
| LM-13 Conversation | `#thread/:id` · Text, structured offer, simulated status and report | Send, failure, retry, block and return to offer | No attachments, real moderation or identity security | [320](../evidence/LM-13-320.png) · [390](../evidence/LM-13-390.png) · [768](../evidence/LM-13-768.png) · [1440](../evidence/LM-13-1440.png) |
| LM-14 Cart | `#cart` · Groups, totals, quantities, price acknowledgement | Two sellers, price increase and unavailable stock | All retained lines included | [320](../evidence/LM-14-320.png) · [390](../evidence/LM-14-390.png) · [768](../evidence/LM-14-768.png) · [1440](../evidence/LM-14-1440.png) |
| LM-15 Fulfilment/address | `#fulfilment` · Per-shop choice, sample address and access | Choose LocalRide and collection, block unknown quote and stairs | No typed real addresses or carrier quotes | [320](../evidence/LM-15-320.png) · [390](../evidence/LM-15-390.png) · [768](../evidence/LM-15-768.png) · [1440](../evidence/LM-15-1440.png) |
| LM-16 Checkout | `#checkout` · Unified review, hold, payment and status check | Decline, timeout, reload, reconcile and duplicate guard | No real payment, split settlement or webhook | [320](../evidence/LM-16-320.png) · [390](../evidence/LM-16-390.png) · [768](../evidence/LM-16-768.png) · [1440](../evidence/LM-16-1440.png) |
| LM-17 Confirmation | `#confirmation/:id` · Receipt and child order references | Check receipt total, two child orders and reload | No actual receipt delivery | [320](../evidence/LM-17-320.png) · [390](../evidence/LM-17-390.png) · [768](../evidence/LM-17-768.png) · [1440](../evidence/LM-17-1440.png) |
| LM-18 Orders | `#orders` · Active and past lists, resume checkout | Navigate from confirmation into merchant order | One sample customer | [320](../evidence/LM-18-320.png) · [390](../evidence/LM-18-390.png) · [768](../evidence/LM-18-768.png) · [1440](../evidence/LM-18-1440.png) |
| LM-19 Order detail | `#order/:id` · Item snapshot, timeline, collection and LocalRide | Advance paid dispatch, simulate delay and recovery, reject replay | No live proof, ETA or driver location | [320](../evidence/LM-19-320.png) · [390](../evidence/LM-19-390.png) · [768](../evidence/LM-19-768.png) · [1440](../evidence/LM-19-1440.png) |
| LM-20 Support/returns | `#support` · Order help, report, sample evidence and cases | Submit a case and see awaiting review | No real uploads, adjudication or refund | [320](../evidence/LM-20-320.png) · [390](../evidence/LM-20-390.png) · [768](../evidence/LM-20-768.png) · [1440](../evidence/LM-20-1440.png) |
| LM-21 Account/auth | `#account / auth` · Fictional sign-in, sample profile and sign-out | Authenticate from Bargain then sign out and deny order access | No identity, OTP or recovery | [320](../evidence/LM-21-320.png) · [390](../evidence/LM-21-390.png) · [768](../evidence/LM-21-768.png) · [1440](../evidence/LM-21-1440.png) |
| LM-22 Notifications | `#notifications` · Updates, filters, read and context links | See generated events and mark all read | No real push or background delivery | [320](../evidence/LM-22-320.png) · [390](../evidence/LM-22-390.png) · [768](../evidence/LM-22-768.png) · [1440](../evidence/LM-22-1440.png) |
| LM-23 Privacy/settings | `#settings` · Consent switches and privacy requests | Marketing initially off, toggle push and simulate deletion | No real permission, data export or deletion | [320](../evidence/LM-23-320.png) · [390](../evidence/LM-23-390.png) · [768](../evidence/LM-23-768.png) · [1440](../evidence/LM-23-1440.png) |

## Final regression and handoff

M6 covers LM-01 through LM-23. Commands and environment are in the test report. Final scripts passed all four viewport journeys in each of the shell, customer and edge suites, plus 29 mock rules. The selected accessibility rules reported no violations in 46 scans. A tablet locator first targeted hidden mobile price text. It was corrected to assert visible text and the complete suite was rerun. Desktop and mobile captures use actual viewport sizes. No production, security certification, human research or physical device claim.

Local logs are in evidence/journeys.log, evidence/shell.log, evidence/edge.log and evidence/rules.log. Screenshots and logs document the local file tested. The pinned external skill manifest is in LocalMarket-Skill-Adapter.md. The blueprint and customer spec remain unchanged design inputs. This log records build status.

## Independent review build 2 (27 December 2026)

Independent test: two repeatable interface defects were present at 320, 390, 768 and 1440 CSS px. A local sold-out variant prompted an irrelevant area change; an unknown Bargain payment after its timer elapsed showed a misleading pay-by timer and cancellation action. Refined LM-05, LM-08, LM-10 and the status copy; checkout/payment rules remain unchanged. The independent seven-scenario suite now passes at all four widths. See [independent review](Independent-Review.md) for before/after evidence and remaining limitations. No production or live provider integrations.

## Prior design record · v0.9

Before the current build brief, all interfaces were design proposals. The following framework, page table and decision history are retained for continuity.

## How to use

Business authority: LocalMarket-Business-Blueprint.md. Page requirements: LocalMarket-Customer-App-Spec.md. Use this ledger as a living engineering handoff after explicit founder approval to build. Keep older evidence/change history rather than silently rewriting results.

Status vocabulary:
- NOT STARTED — no design or implementation approved/started for this page.
- DESIGN PROPOSED — page has documented proposal, not approved.
- DESIGN APPROVED — founder approved page scope and relevant rules, no implementation implied.
- IN PROGRESS — authorized work started, not verified.
- IMPLEMENTED (UNVERIFIED) — code exists, checks incomplete.
- VERIFIED LOCAL — accepted test evidence from local/mock environment; no production claim.
- BLOCKED — record exact rule/permission/technical blocker.
- VERIFIED STAGING / PRODUCTION — only after explicit environment-specific approval and actual evidence; separate status from local.

Historical v0.9 page status **DESIGN PROPOSED** for each of the following; implementation **NOT STARTED**. Do not substitute a previous unrelated POS or test demo for this ledger.

| ID | Interface | Design | Implementation | Evidence / next action |
|---|---|---|---|---|
| LM-01 | Shell/navigation | Proposed | NOT STARTED | Founder review |
| LM-02 | Home | Proposed | NOT STARTED | Review after BR-01–04 |
| LM-03 | Categories | Proposed | NOT STARTED | Category rules |
| LM-04 | Search/results | Proposed | NOT STARTED | Category/location rules |
| LM-05 | Product detail | Proposed | NOT STARTED | Stock/condition/fulfilment rules |
| LM-06 | Shop storefront | Proposed | NOT STARTED | Verification rules |
| LM-07 | Saved items | Proposed | NOT STARTED | Guest/account rules |
| LM-08 | Bargain hub | Proposed | NOT STARTED | Bargain rules |
| LM-09 | Create Bargain | Proposed | NOT STARTED | Budget and request rules |
| LM-10 | Bargain detail/offers | Proposed | NOT STARTED | Match, expiry, privacy |
| LM-11 | Offer review | Proposed | NOT STARTED | Acceptance and hold rules |
| LM-12 | Inbox | Proposed | NOT STARTED | Access, privacy rules |
| LM-13 | Conversation | Proposed | NOT STARTED | Offer and chat rules |
| LM-14 | Cart | Proposed | NOT STARTED | Merchant, reserve rules |
| LM-15 | Fulfilment/address | Proposed | NOT STARTED | Area, delivery rules |
| LM-16 | Checkout | Proposed | NOT STARTED | Payment, commission, review |
| LM-17 | Confirmation | Proposed | NOT STARTED | Order/payment outcome |
| LM-18 | Orders | Proposed | NOT STARTED | Order lifecycle |
| LM-19 | Order detail | Proposed | NOT STARTED | Handover and cancellations |
| LM-20 | Support/returns | Proposed | NOT STARTED | Disputes and returns policy |
| LM-21 | Account/auth | Proposed | NOT STARTED | Identity rules |
| LM-22 | Notifications | Proposed | NOT STARTED | Consent/event rules |
| LM-23 | Privacy/settings | Proposed | NOT STARTED | Privacy/retention rules |

## Evidence required for each completed interface

Copy the following for each authorized implementation iteration:
- Page ID / date / exact scope / approved BR IDs and decision version:
- Repository, branch and commit (only if created on owner's instruction):
- Changed files, routes and components:
- Screenshot links (320–390 mobile; 768 tablet; 1440 desktop if applicable):
- Test command, real passed/failed/skipped counts; interaction scenarios and environment:
- Accessibility checks and real measured performance (not inferred):
- Empty/loading/error/permission/offline/duplicate outcomes:
- Data used: fictional fixtures / local backend / staging / production:
- Known issues, untested claims, dependencies, next improvement:
- Design approval and review status:
- New ledger status:

Only mark the result verified where evidence supports it. If incomplete, state why and resume from the exact blocker. A screenshot is visual evidence, not proof of payment, secure authorization, real push, stock or actual integration. Preserve working features and run impacted regressions before changing status.

## Business decision log

| Date | Rule | Decision | Status | Affected pages |
|---|---|---|---|---|
| 2026-12-27 | Merchant/basic account/listings and customer registration | Free; 5% commission on platform orders, exact basis unresolved | Existing direction | LM-02, LM-05, LM-14–19 |
| 2026-12-27 | Infrastructure | Supabase backend, Firebase Cloud Messaging push, Cloudflare R2 storage; none integrated now | Founder selected | future adapter boundaries |
| 2026-12-27 | Development | Business-first; study reference patterns and document each page before build | Founder selected | all |
| 2026-12-27 | Market model (BR-01) | Marketplace first; merchants own stock at launch; option of clearly separated LocalMarket-owned retail only later, subject to approval | APPROVED | LM-02–06, LM-14–20 |
| 2026-12-27 | Merchandise (BR-02) | New + verified second-hand goods from eligible merchants, broad non-food market; not pawn-only; exact catalogue and verification still open | APPROVED direction | LM-02–06, LM-08–11, LM-14–20 |
| 2026-12-27 | Dispatch (BR-12) | Revised: collection and LocalRide only. Merchant-arranged delivery removed; LocalRide owns dispatch. Rollout, fees, responsibilities and proof unresolved. | REVISED APPROVAL | LM-05, LM-06, LM-11, LM-14–20, LM-22 |
| 2026-12-27 | Geography (BR-03) | Nationwide catalogue browsing; phased local ordering with verified area/merchant/fulfilment readiness | APPROVED | LM-01–06, LM-09–11, LM-14–19 |
| 2026-12-27 | Unified cart (BR-06) | One cart and checkout; separate per-merchant orders and settlement, actual combined payment deferred | APPROVED | LM-14–20 |
| 2026-12-27 | Bargain budget (BR-09) | Goods ceiling default; optional all-in including delivery, exact complete price required | APPROVED | LM-09–11, LM-14–17 |
| 2026-12-27 | BR-07/08 | 60-min Bargain hold from authoritative accept; first valid exact or explicitly accepted counteroffer wins atomically, no preemption | APPROVED | LM-08–11, LM-16–19 |
| 2026-12-27 | BR-04/05/07/10/11/13–17 | Founder delegated recommended design baseline: guest browse; net merchandise commission; 15-min ordinary checkout hold; 24h request life; in-app-only payment; private chat, opt-in alerts and order-linked support; provider/legal/verification gates remain | DELEGATED DESIGN BASELINE | LM-01–23 |
| 2026-12-27 | BR-15/18 merchant inclusion | Registered merchant, lawful verified independent trader including eligible informal/foreign-owned shops, assisted private onboarding for incomplete documents or bank account; no live selling until scoped checks pass | APPROVED direction; legal/provider criteria pending | LM-02–06, LM-08–11, LM-14–20 |
| 2026-12-27 | BR-19 processing fee | Merchant bears actual processing fee under agreed B2B terms; LocalMarket retains 5% gross goods commission. No customer card surcharge or renamed fee. Exact split, tax, contract and provider mechanics must be validated. | APPROVED design; surcharge BLOCKED | LM-05, LM-11, LM-14–20 |

## Integration status

| Integration | Direction | Status |
|---|---|---|
| Supabase database/backend | Selected future service | DEFERRED, NOT INTEGRATED |
| FCM push | Selected future push transport | DEFERRED, NOT INTEGRATED |
| Cloudflare R2 storage | Selected future media service | DEFERRED, NOT INTEGRATED |
| Email | Resend first for evaluation (not provisioned) | DEFERRED |
| SMS | BulkSMS ZA first for evaluation; Twilio alternative | DEFERRED |
| Payments and merchant settlement | In-app only; Paystack ZA multi-split candidate, fees/terms/eligibility unresolved | DEFERRED |
| LocalRide | Planned business relationship; API/terms not yet approved | DEFERRED |
| Existing LocalMarket POS/Pawn | Evaluate separation and integration later | NO CHANGES |
| Hosting / CI / repo | Confirm on owner authorization | NO CHANGES |

## Change log

- v0.1: recorded 23 proposed interface IDs, evidence requirements, initial business decisions and accurately marked all build work as not started.
- v0.2: BR-01 approved. No interface designs approved and all implementation remains NOT STARTED.
- v0.3: BR-02 approved; dispatch research added.
- v0.4: initial BR-12 three fulfilment methods approved; superseded.
- v0.5: BR-12 revised to collection and LocalRide only, BR-03/06/09 approved.
- v0.6: explicit BR-07/08 decisions and delegated business baseline recorded.
- v0.7: three merchant onboarding pathways approved and source findings in blueprint §16; fee feasibility still needs actual provider/economics validation. No app code, accounts, shipments, deployment or integration.

- v0.8: card surcharge blocked by PASA; founder objective and recommended actual fee allocation/advertised price approach documented in §17. No app code, account creation, deployment or integration.

- v0.9: BR-19 founder approved merchant-borne actual processor fee, separate 5% gross commission, no customer surcharge; multi-order/delivery allocation and legal/provider/contract validation deferred. No implementation.
## Prototype milestone log · 27 December 2026

Local customer build authorised in the new brief. Preceding entries describe the design baseline. Scope is offline, simulated only. Each checkpoint applies to the source in this ZIP. BR-01–19 use blueprint v0.10 and spec v0.9. Founder visual review pending throughout.

### M1 · LM-01–02 · BR-01–04
Implemented shell, navigation, manual area, preview controls, catalogue, category shortcuts and Bargain entry in src/{shell,app,domain}.js and style.css. Ran node tests/shell.cjs in isolated Chromium. Initial skip-link check failed when the page stole focus. After correction 4/4 viewport cases passed including Tab/Enter, Escape, browse-only switch, eight cards and overflow. Scope excludes downstream links until later milestones. Screenshots in final evidence set.
### M2 · LM-03–07 · BR-01–04, 12, 15, 18
src/discovery.js and shared cards. Ran node tests/run.cjs 2. Four viewport journeys passed on Chromium 149. Category entry, search, price filter to empty, UK 9 sold out, UK 8 price, saved/reload, storefront and missing item. Product imagery uses one enlargeable generated view per fixture. No review database or stock sync.
### M3 · LM-08–13 · BR-04, 07–09, 13–18
src/bargain.js, private.js, domain.js. Ran node tests/run.cjs 3, 4/4 widths including M2 regression. Guest draft, simulated sign-in, review and post, counteroffer, chat reply, inbox, accept, attempted competing winner, 61-minute release, exact match and expiry passed. One tab only. Scripted replies and synthetic merchant capacity, no actual matching service, real moderation, files or concurrent clients.
### M4 · LM-14–17 · BR-03–12, 15, 18, 19
src/commerce.js and domain.js. First node tests/run.cjs 4 run passed on phones then timed out in an earlier search step on tablet. The test could see "Sneakers" on the preceding screen. Added a route-specific wait. Rerun 4/4 widths passed including two cart groups, price acknowledgement, LocalRide plus collection, decline with retained cart, unknown status and reload, original-reference recovery, two child orders and one R 4,508.00 receipt. Real provider allocation and delivery rates remain unresolved.
### M5 · LM-18–23 · BR-04, 10–16, 19
src/private.js and shell.js. Ran node tests/run.cjs 6. First complete run passed 4/4 viewport journeys with 23 screen checkpoints each. Exercised paid order details, simulated carrier events, delay and recovery, order help, unread changes, preferences, deletion simulation, guest denial, offline and catalogue recovery and reset. No actual returns decision, account recovery or provider calls. First full-length mobile captures showed the fixed bar mid-document during stitching. Use viewport captures for final mobile evidence.

- v0.10 · Added milestone records, named local checks, known gaps, responsive screenshots and the final review handoff.

## Founder-approved brand update (27 December 2026)

Founder chose the sparkle-eyed Market Smile logo after examining the reference-driven four-point gold eyes. The primary SVG and horizontal, monochrome, reverse and transparent PNG exports are in assets/brand/. The application header and favicon share a single vector source during build. The visible LocalMarket wordmark, colours and functional marketplace flows stay unchanged. The 4 new device-width brand checks and screenshots are in tests/brand.cjs and evidence/brand-*.png. Prior screenshot gallery documents earlier reviewed build 2; it has not been relabelled as the new logo. No changes to commerce, identity, delivery or real providers.

## Branded loading experience (27 December 2026)

LM-01 shared shell and LM-02–06 discovery loading states: founder requested a full-page loading logo with blinking eyes and alternating glances. Build now embeds the same approved SVG as a fixed, opaque startup overlay. The 2.8-second eye-only CSS loop closes, looks left, closes, looks right and returns to centre. No forced display duration, no external asset request. Native inert blocks the underlying shell while loading and clears when ready. Reduced-motion displays a static mark; failed bootstrap exposes a retry after 8 seconds. Existing catalogue-loading fixture now demonstrates the overlay explicitly and provides Restore catalogue; ordinary routes, checkout and unknown-payment recovery are not delayed. See docs/Loading-Experience.md and browser-captured evidence.

## Customer improvements and complete page verification (build 5)
All 23 original interface checkpoints passed at 320/390/768/1440 (92 total). Additional tested mock interfaces: image gallery/zoom and two unique views for each of 16 products; location schematic and shop/fulfilment/order maps; private saved-address preferences; buyer policy screen; search recovery; sticky mobile totals; budget clarity and immutable Bargain-to-order/receipt links. Full suite passed as documented in [current verification](Customer-Sprint-Verification.md). The original indexed screenshot set above is historical; build 5 screenshots are distributed in the separate evidence archive. Supabase, FCM, R2, actual merchant inbox, provider payments and real GPS/dispatch remain unimplemented.

## Active shopping review upgrade (27 December 2026)
Baseline: customer-history commit a39c148, including seven cumulative feature branches. Implements a tab-private active shopping dock, quote-specific chat and live local unread badges, reservation countdown and checkout resume, read-only linkage to the accepted Bargain history, terminal activity removal, compact offer details and sticky phone composer, direct mobile Orders shortcut and product information above photos. This is a separate review branch; main and older previews remain unchanged. New test: tests/active-activity.cjs (320/390/768/1440). Existing page and regression tests remain applicable. True server-side cancellation, auth, message delivery, notification delivery, cross-device syncing and real device keyboard behaviour remain unverified. No real transactions.

## Repeat-shopping and two-year cohort review (27 December 2026)
Separate branch from 19f7ca5; does not merge the concurrent optional local catalogue branch. Implemented optional preferences/followed shops, exact variant watch alerts, validated reorder, completed-demo-purchase review and restricted local sample photo, simulated ETA and support progress, duplicate active tab isolation and shopping milestones with no reward liability. See tests/repeat-shopping.cjs, tests/tab-boundaries.cjs and tests/two-year-cohort.cjs. 100 independently seeded logical shoppers with 24 visits each produced 2,400 simulated visits, 1,480 checkout groups, 1,720 child orders, 960 watch alerts, 230 reorder baskets, 240 cases, 80 unknown-payment recoveries, 680 expected blocked actions and 40,180 assertions with zero unexpected assertion failures. See docs/Two-Year-Customer-Review.md for methodology, limitations and individual results. No live integration, real customer interviews, production deployment or evidence of actual business performance.
