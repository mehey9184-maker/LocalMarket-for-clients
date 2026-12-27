# LocalMarket Customer App — all-page verification
**Review build 5 · 27 December 2026 · mock-only**

Tested standalone HTML SHA-256: `eef4cc2e0e4cdadd76bc164ffdeaf591bea3174ff207e186661b900c390129b0`. Chromium 158.0.8127.0. Four viewport widths: 320, 390, 768 and 1440 CSS pixels. Browser automation, not physical device testing.

## Results
- 23 original interface checkpoints × 4 widths = **92 passing checkpoints** in the full customer journey.
- All four customer-upgrade test runs passed, each covering all 16 two-image galleries, gallery keyboard/touch interaction where applicable, aliases/typos, maps, sharing, merchant search, cart/checkout, policy, address preferences, and immutable Bargain receipt linkage.
- 29 mock domain-rule tests, 4 shell, 6 loading, 4 brand, 4 edge journeys and 28 independent scenario cases also passed.
- All local journey checks assert no horizontal document overflow and no unintended HTTP requests or JavaScript errors. These are tests of specified local scenarios, not exhaustive behavior or security certification.
- Initial regression: hidden duplicate payment button caused selector ambiguity; replaced with one responsive action. Gallery test initially targeted an arrow behind the modal; scoped it correctly and reran. Final stable source passed all suites.

## Every original page
| ID | Interface | Verified local scenario | 320 | 390 | 768 | 1440 |
|---|---|---|---|---|---|---|
| LM-01 | Shell and navigation | Keyboard skip link, area selection, loader, offline and reset | PASS | PASS | PASS | PASS |
| LM-02 | Home | Catalogue, clear eligibility, browse-only call to action | PASS | PASS | PASS | PASS |
| LM-03 | Categories | Category to matching search | PASS | PASS | PASS | PASS |
| LM-04 | Search/results | Filters, empty states, synonyms, typo recovery, shop search | PASS | PASS | PASS | PASS |
| LM-05 | Product detail | 16 galleries × two different illustrative views; swipe, arrows, enlargement, variant recovery and price | PASS | PASS | PASS | PASS |
| LM-06 | Merchant storefront | Products, sample shop address and schematic map | PASS | PASS | PASS | PASS |
| LM-07 | Saved items | Save, reload and reopen | PASS | PASS | PASS | PASS |
| LM-08 | Bargain hub | Guest draft entry and area-eligibility guard | PASS | PASS | PASS | PASS |
| LM-09 | Create Bargain | Budget type, editable request, review and sign-in | PASS | PASS | PASS | PASS |
| LM-10 | Bargain detail | Offer/budget clarity, exact match, expiry and reservation | PASS | PASS | PASS | PASS |
| LM-11 | Offer review | Terms, explicit counteroffer acceptance, later match blocked | PASS | PASS | PASS | PASS |
| LM-12 | Inbox | Reopen relevant conversation | PASS | PASS | PASS | PASS |
| LM-13 | Conversation | Send sample message, failure, retry, block | PASS | PASS | PASS | PASS |
| LM-14 | Cart | Two shops, availability and repricing, visible mobile subtotal | PASS | PASS | PASS | PASS |
| LM-15 | Fulfilment and address | Collection or LocalRide, sample map, unknown quote guard | PASS | PASS | PASS | PASS |
| LM-16 | Checkout | Final total, decline, unknown, reload, reconcile; no duplicate payment | PASS | PASS | PASS | PASS |
| LM-17 | Receipt | One receipt and two merchant orders; original Bargain context | PASS | PASS | PASS | PASS |
| LM-18 | Orders | Active and past orders and return to originals | PASS | PASS | PASS | PASS |
| LM-19 | Order detail | Sample addresses/maps, dispatch simulation, delay/recovery, Bargain link | PASS | PASS | PASS | PASS |
| LM-20 | Support and returns | Simulated case and review state; policy disclosure | PASS | PASS | PASS | PASS |
| LM-21 | Account and sign-in | Mock authentication, sign-out, protected route and saved-address preferences | PASS | PASS | PASS | PASS |
| LM-22 | Notifications | Order-specific sample updates, read status and context | PASS | PASS | PASS | PASS |
| LM-23 | Settings and privacy | Consent, push preference, deletion simulation | PASS | PASS | PASS | PASS |

## Added interfaces and states (all four widths)
- Gallery enlargement and thumbnail navigation; sample map dialog, merchant shop map and route preview; buyer policies; private saved-address/preferences page.
- Mobile cart subtotal and single checkout payment button. Search correction and result recovery; more transparent offer amounts. Accepted Bargain order and receipt link to the request, preserving the accepted offer after reload. No real merchant-side inbox or cross-device service.
- Every catalogue product now has two distinct AI-generated illustrative images. They are not actual stock/condition verification. Any production seller must supply accurate photos and defects. Generated images are embedded for offline testing; optimize and migrate to R2 later.
- Maps use fictional sample streets and areas, and explicitly say not for navigation. No GPS, actual routing, live ETA, map-service API, location tracking or private real customer data.
- Formal buyer policies, return rights and guarantees remain subject to review; no invented legal protection.

## Reproduction
With Python 3.10+ and Chromium plus Playwright available: run `python build.py`, then `node tests/rules.cjs`, `node tests/shell.cjs`, `node tests/loader.cjs`, `node tests/brand.cjs`, `node tests/edge.cjs`, `node tests/independent.cjs`, `node tests/run.cjs 6`, `node tests/customer-sprint.cjs`. Set CHROMIUM to the Chromium executable; install Playwright in an isolated dev workspace if needed. All final runs used unchanged HTML. Evidence archive contains logs and 92 per-page screenshots plus 48 new-feature screenshots; existing repository screenshot viewer is historical and is not proof of this build.

## Remains before real launch
Supabase schema/RLS and cross-device identity; real merchant/customer Bargain synchronization and concurrency, inventory/price feeds, provider-approved settlement/retries/refunds, real LocalRide routing and proof, Firebase notification permission/delivery, R2 photo uploads, actual seller verification, policies, security/accessibility and real phone/network testing. No external service or real orders/payments/messages were integrated. Keep mock-only. User decision on independent merchant-side inbox is still open.
