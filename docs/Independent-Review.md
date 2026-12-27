# LocalMarket customer prototype — independent review

27 December 2026 | review build 2 | isolated simulation

## Verdict

Good foundation for a reviewable retail marketplace. The original ZIP (SHA-256 34010b2e60b19234edf0106b931775b33953fa536da6ef9157f6579d004d5102) extracted safely, matched its supplied checksum manifest, and rebuilt byte-for-byte. All supplied 29 rule tests passed. The additional independent browser suite uncovered two reproducible interface problems at every requested width; both are now corrected. The original ZIP is retained. No live payments, messages, customer data, integration or deployment.

## Findings and fixes

| Severity | Before | After and evidence |
|---|---|---|
| High (payment status clarity; mock only) | When an all-in Bargain payment's outcome was unknown and its 60-minute timer elapsed, the request still offered a pay-by countdown at zero and a Cancel reservation button. The backend mock did block cancellation, but the UI was misleading. | Both Bargain hub and detail now show Payment under review; no misleading deadline or cancellation, and a link to reconcile the original payment. Confirmed one R5,000 receipt and one order after reconciliation. |
| Medium (product recovery) | A sold-out size at an otherwise eligible local shop displayed Choose area. Changing area did not solve stock. | A local sold-out size explains the stock issue, suggests choosing a different size and links to similar products; out-of-area products retain the area action. |

The independent suite checked the seven scenarios at 320, 390, 768 and 1440 CSS px. Before: 20 passed, 8 failed (two defects at four widths). After: 28 passed, 0 failed. In addition, a second 390px run captured evidence. Each browser context used synthetic data, intercepted unexpected HTTP(S) requests and asserted no page errors/HTTP requests.

Other passed checks: browsing-only area cannot add; exact R4,650 merchandise + R350 LocalRide stays reserved and unpaid until payment; original unknown payment reconciles once after expiry; two-shop R4,498 checkout offers only collection and LocalRide with no shopper surcharge; separate merchant child orders.

## Final regression

| Suite | Passed |
|---|---:|
| Shipped state/rule tests | 29/29 |
| Shell/browser, four viewport runs | 4/4 |
| Edge/browser, four viewport runs | 4/4 |
| Full journeys/browser, four viewport runs, 23 representative views each | 4/4 |
| New independent scenario checks, seven per viewport | 28/28 |

Total 69 assertions/suite runs as counted above; the 92 representative view checkpoints are not 92 independent transaction tests. Chromium 158.0.8127.0, Node v24.24.0. The original producing report's axe scans were not independently repeated; do not attribute them to this review.

Reproduce: python build.py; set CHROMIUM to a compatible executable, then run node tests/rules.cjs, node tests/shell.cjs, node tests/edge.cjs, node tests/run.cjs 6 and node tests/independent.cjs. See original report for dependency instructions. LM_WIDTH=390 selects the screenshot run. Logs are under evidence/independent-review/. Original report and gallery belong to the supplied build, and screenshots can be regenerated via the test runner.

## UX opinion and remaining work

The green/gold identity, photography, compact navigation and prominent Bargain banner feel coherent and distinct. Keep this design direction. However, improve the product purchase panel visibility on small phones and make used-item condition and actual item photographs explicit. The fictional catalogue has illustrative imagery; it is not verification of real goods. The proposed next step is focused real-shopper usability testing, then merchant-side operational workflows and LocalRide quote/custody design. Do not build live checkout before provider/contract and settlement validation (including BR-19 actual merchant-borne processing fees), Supabase server authorization/concurrency, stock reservation and reconciliation. There is no production readiness, real device, cross-tab/real database, payment processor or dispatch proof. Cloudflare only for future hosting with separate authorization; GitHub source only now.

## Skill refinement

LocalMarket-Skill-Adapter.md now requires the negative sold-out recovery and unknown-payment expiry UX checks across the full set of screen sizes, explicit no-surcharge checkout and child-order tests, and before/after evidence. The original LocalEats skills are unchanged.
