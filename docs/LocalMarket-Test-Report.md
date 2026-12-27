# LocalMarket customer prototype | Local test report
27 December 2026 · Review build 1 · All commercial events simulated

## Result

The browser completed both the ordinary purchase and Bargain paths at 320, 390, 768 and 1440 CSS pixels. The test runner checked the document width on each of 23 representative interface states at each size. No horizontal document overflow or unexpected HTTP(S) request was observed in these journeys. The [screenshot gallery](../evidence/index.html) in the extracted source archive contains the 92 viewport images. The ledger describes the specific interaction evidence and the remaining gaps for each ID.

| Final run | Actual result | Scope |
|---|---|---|
| node tests/shell.cjs | 4 of 4 passed | Home catalogue, manual area, keyboard skip, Escape, width |
| node tests/run.cjs 6 | 4 of 4 journeys passed | 92 page/width checkpoints, discovery through checkout, tracking, help, settings and reset |
| node tests/edge.cjs | 4 of 4 journeys passed | Keyboard into Bargain, all-in exact to receipt, inventory loss, unavailable area, failed chat and retry, block, loading recovery and 0/1/20/100 long-name products |
| node tests/rules.cjs | 29 of 29 passed | Node in-memory checks against the actual mock transitions |
| axe-core 4.10.3 within the browser journey | 46 scans, zero reported violations for the selected rule tags | 23 views at 390 and 1440. Automated checks only. Manual review items and other states remain open. |

No skipped cases inside these final scripts. Four full journeys are four tests with multiple checkpoints, not 92 independent transaction tests. Logs are included under evidence. Screenshots show the viewport at a point in the journey. Simulated clock jumps move dates forward intentionally.

## Evidence that changes the risk assessment

- Initial focus skipped the keyboard shortcut. Removed the first-load focus override, retained focus on navigation and rechecked Tab, Enter and Escape.
- An earlier tablet regression waited on a word present on two screens. The test now waits for the category route. After adding a phone purchase bar, a price locator found the hidden mobile copy at tablet width. The final test requires visible text.
- A R 3,499 sofa plus repriced R 659 sneakers plus R 350 LocalRide produced one R 4,508 receipt and two orders. The test acknowledged the price change, preserved the cart after decline, then reloaded an unknown outcome and checked the original payment. Repeated confirmation left two orders.
- The three-item R 5,000 all-in simulation produced R 4,650 goods and R 350 delivery. A R 450 delivery alternative at the same goods price failed exact-match qualification. Unknown quote, an incomplete bundle and a second winning event also failed. The counteroffer path tested a separate explicit acceptance and a late exact event. Clock tests distinguish offer, ordinary hold, winning hold and request expiries. An unknown payment retained the hold for reconciliation.
- Settlement arithmetic was exercised using supplied fictional processor amounts. Ordinary demo receipts leave actual processor and payout data unset. A paid last-shop issue preserves its receipt, with independent review status. Shipping, refunds and legal entitlements require operating evidence.

## Environment and repeatability

Local Linux, Node 24.24.0, Playwright 1.62.1, Chromium 149.0.7827.0 from @sparticuz/chromium 149.0.0, file URLs, synthetic session state. The system browser executable was missing. An isolated test dependency supplied Chromium. No browser binary is required to rebuild the HTML. The test dependencies are separate from the application.

| Viewport | Single local DOMContentLoaded reading |
|---|---|
| 320 × 844 | 101 ms |
| 390 × 844 | 49 ms |
| 768 × 960 | 46 ms |
| 1440 × 960 | 79 ms |

The standalone file measured 509,482 bytes including all assets. Local readings do not measure mobile network speed, device memory, real Android performance or web vitals. The single-file copy embeds every image even when decoding is deferred. Future hosting should serve responsive assets separately.

From the extracted directory, run the following with Python 3, Node and the indicated test dependencies available. The dependency setup below requires network access only for the test tooling. Use a compatible local Chromium path via CHROMIUM if Playwright's browser is unavailable.

```sh
python build.py
npm install --no-save playwright@1.62.1 axe-core@4.10.3
npx playwright install chromium
node tests/shell.cjs
node tests/rules.cjs
node tests/edge.cjs
ACCESS=1 node tests/run.cjs 6
```

On Windows PowerShell set `$env:ACCESS = "1"` before the last command and run `node tests/run.cjs 6`. The browser script writes new evidence images. Preserve a copy of the originals if comparing builds.

## Remaining checks

Only one tab, fictional shopper and local clock were exercised. Concurrent database transactions, multi-device races, malicious actors, cash movement, identity, storage permissions, chargebacks, actual refund allocation, real delivery, service coverage and reliable push remain unverified. The local failure switch illustrates offline states. There is no service worker or network synchronisation. Physical Android, screen readers, Safari, Firefox, severe throttling and feedback from actual shoppers were outside this run. The automated checks do not establish accessibility compliance, marketplace demand or launch readiness.

## Review build 2 follow-up

See [Independent-Review.md](Independent-Review.md) for the independently reproduced tests, two corrections, and final results. This section above is the original producing report and its environment; it is not a claim that the independent review reran axe-core.
