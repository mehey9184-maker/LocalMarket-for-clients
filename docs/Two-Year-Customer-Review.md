# LocalMarket: 100 fictional customers over two simulated years

**Review date:** 27 December 2026 | Baseline: 19f7ca5 | Separate repeat-shopping review branch.

## What was tested (and what was not)

100 distinct logical shopper records across 10 scenario cohorts, 24 simulated monthly visits per shopper (2,400 total). Actual LocalMarket domain functions executed inside Chromium with deterministic data, clock advancement, session snapshot restoration and assertions. Separate browser UI tests exercised the repeat-shopping feature at 320, 390, 768 and 1440 CSS pixels. This is not 100 real customers, 24 elapsed months, market research, a multi-user server load test, or a prediction of actual order volume. Complaints below are scenario-based interpretations, not quotes from people.

## Results

| Measured simulation event | Count |
|---|---:|
| Monthly visits | 2,400 |
| Successful simulated checkout groups | 1,480 |
| Child merchant orders | 1,720 |
| Simulated collected/delivered orders | 1,720 |
| Price/restock alerts | 960 |
| Repeat-shopping baskets | 230 |
| Purchase-linked simulated reviews | 120 |
| Order-linked return requests | 240 |
| Expected blocked actions (area, stairs, offline, expired holds) | 680 |
| Unknown-payment reconciliation recoveries | 80 |
| Bargain reservations | 240 |
| Application assertions | 40,180 |
| Unexpected assertion failures | 0 |

All 680 prevented actions are expected protective outcomes, not 680 bugs. The 1,720 completed orders are scripted outcome paths, not proof of actual LocalRide performance, merchant acceptance or revenue. The simulation intentionally makes repeated visits and restocks the fictional catalogue; it does not model market demand.

## What changed in the app

- Optional shopping preferences (sizes, categories, followed shops) with clear controls; no forced product selection or recommendations without opt-in.
- Watch a specific variant for local in-app price reductions and stock recovery. Duplicate alerts are suppressed; this does not run push jobs while the app is closed.
- Buy again validates catalogue ID, merchant, exact original variant, stock and current price before adding selected items. Negotiated bundles lacking a catalogue mapping cannot silently be reordered.
- Local purchase-linked ratings, review text and optional sample image attachment (size/type checks); reviews only from completed demo purchases, not real customer reviews. Photo storage is tab-private and limited.
- Explicit simulated delivery/collection estimates and delay withdrawal; no false live ETA. Order-linked help displays review progression, but no actual refund, return or cancellation is claimed.
- Duplicate/opener tabs which inherit a live tab session are isolated into a new demo guest copy when the browser lease is supported; the first tab remains intact. Fresh and duplicate tab tested; browser-level locking is not authenticated shared order state.
- Account shows completed shopping activity but no invented cash or rewards obligation.

## Cohort-level findings

| Customer type (10 per cohort) | Visits | Completed orders | Main remaining complaint |
|---|---:|---:|---|
| Budget watcher | 240 | 120 | I need alerts while the app is closed, not only when I reopen it. |
| Repeat essentials shopper | 240 | 240 | I want to repeat purchases across devices and compare actual household spending. |
| Fashion/size shopper | 240 | 120 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| Browse-only distant shopper | 240 | 0 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| Bulky LocalRide shopper | 240 | 120 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| Unreliable-network buyer | 240 | 240 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| Bargain hunter | 240 | 160 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| After-sales customer | 240 | 240 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| Privacy-conscious shopper | 240 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| Multi-shop basket shopper | 240 | 480 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |

## What I would fix next, in order

1. **Trust and account integrity (launch gate):** authenticated server-authoritative orders, holds, case status and receipt history shared across devices. Actual merchant verification, verified purchase review eligibility and moderated private photo handling. Test multi-user concurrency and real provider callbacks.
2. **Fulfilment reliability (launch gate):** verified local merchant stock and delivery capacity, confirmed windows, status events and proactive delay messaging. Special handling for bulky goods, inaccessible locations and partial merchant fulfilment.
3. **After-sales (launch gate):** a lawful, provider-backed refund/cancellation/return lifecycle with support ownership, deadlines, reconciliation and audit history. Never identify a submitted case as a completed refund.
4. **Repeat-shopping convenience:** notification subscriptions and Firebase push only after consent; SKU-linked Bargain reordering; spending history, filtered multi-order invoices and scoped merchant offers.
5. **Geographic rollout and accessibility:** clear eligible areas and waitlist/launch interest; actual low-end Android/physical-device keyboard checks and network interruption tests.
6. **Loyalty later:** model the five-percent commission net of operating costs and margin impacts before approving rewards.

No live Supabase, Firebase, payment, LocalRide, R2 uploads or production account changes were made. The separate optional local-catalogue integration branch is not merged into this review.

## Individual simulated customers

Counts below are recorded by the corresponding test scenario. Each customer represents a distinct fixture—not an interviewed person.

| ID | Scenario | Monthly visits | Completed orders | Alerts | Safe blocks | Complaint |
|---|---|---:|---:|---:|---:|---|
| C001 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C002 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C003 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C004 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C005 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C006 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C007 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C008 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C009 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C010 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C011 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C012 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C013 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C014 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C015 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C016 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C017 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C018 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C019 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C020 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C021 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C022 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C023 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C024 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C025 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C026 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C027 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C028 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C029 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C030 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C031 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C032 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C033 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C034 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C035 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C036 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C037 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C038 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C039 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C040 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C041 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C042 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C043 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C044 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C045 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C046 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C047 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C048 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C049 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C050 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C051 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C052 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C053 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C054 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C055 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C056 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C057 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C058 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C059 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C060 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C061 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C062 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C063 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C064 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C065 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C066 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C067 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C068 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C069 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C070 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C071 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C072 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C073 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C074 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C075 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C076 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C077 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C078 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C079 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C080 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C081 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C082 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C083 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C084 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C085 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C086 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C087 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C088 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C089 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C090 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
| C091 | Budget watcher | 24 | 12 | 48 | 0 | I need alerts while the app is closed, not only when I reopen it. |
| C092 | Repeat essentials shopper | 24 | 24 | 0 | 0 | I want to repeat purchases across devices and compare actual household spending. |
| C093 | Fashion/size shopper | 24 | 12 | 48 | 0 | Show real fit and photo reviews from other verified buyers, not only my own demo reviews. |
| C094 | Browse-only distant shopper | 24 | 0 | 0 | 24 | I can browse nationally but still cannot order in my region. Tell me when my area launches. |
| C095 | Bulky LocalRide shopper | 24 | 12 | 0 | 12 | I need a confirmed bulky delivery slot and charges for stairs or installation before I pay. |
| C096 | Unreliable-network buyer | 24 | 24 | 0 | 24 | Keep my confirmed receipt and status when my phone or connection changes; test real processor callbacks. |
| C097 | Bargain hunter | 24 | 16 | 0 | 8 | Let me reuse a completed negotiated bundle only when the exact replacement products and prices are confirmed. |
| C098 | After-sales customer | 24 | 24 | 0 | 0 | Tell me when a real cancellation, refund or return is approved, with a support response deadline. |
| C099 | Privacy-conscious shopper | 24 | 0 | 0 | 0 | Give me an actual authenticated account with export/deletion and consent; the prototype only has a tab. |
| C100 | Multi-shop basket shopper | 24 | 48 | 0 | 0 | Show reliable separate delivery slots, invoices, and partial refunds for each shop in the basket. |
