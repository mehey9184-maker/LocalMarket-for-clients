# LocalMarket customer marketplace — review build 5

Open **LocalMarket.html** directly in a modern browser. It contains the catalogue, scripts, font and photos. It runs offline without a server, network permissions, accounts or package installation. If your file viewer shows source or disables JavaScript, extract the ZIP and open the HTML from your files in Chrome or Edge. This repository is a standalone, mock-only review. Download the source ZIP or clone the repository and open LocalMarket.html; no server or installation required.

## Start here

1. Stay in the fictional Aloe Park area for ordering. Try another area to experience nationwide browse-only mode.
2. Choose **Start a Bargain** and **Use R 5,000 example**. Choose **All-in** and **LocalRide**. Select **Review request**, continue as the demo shopper and review again. Post it. Two simulated shops propose different totals. Message a shop, accept its stated total or choose **Simulate exact match**. The first winning action starts a 60-minute reservation. Open checkout and simulate payment.
3. For ordinary shopping, add the leather sofa and sneakers. Select LocalRide for the sofa, choose a sample ground-floor address and collect the shoes. Review both shops together. Prices and stock are checked again. One receipt links to two separate orders. Open one order and use **Preview fulfilment** to step through the merchant and carrier events.
4. Use **Preview** in the header to trigger stock or price changes, unknown delivery, loading, errors, failed chat, declined or uncertain payments, and time jumps. After a chat failure, switch back to Normal before retrying. An unknown result needs a status check. A decline can be retried. The last-shop issue option preserves the payment and marks that order for review.
   - Choose **Slow response** under **Next payment** to test a five-second delay. Switch the preview connection to **Offline** while payment is pending, then reconnect and check the original payment.
   - Choose **Confirmation lost after order saved** to simulate an interrupted confirmation. Reload in the same tab and select **Check payment status**. The saved receipt links to one order per shop. No second payment is needed.
   - Run `node tests/checkout-recovery.cjs` with Playwright and Chromium available to exercise these scenarios. Recovery uses the preview’s tab session. Independent tabs and devices do not share an order ledger.
5. Use **Preview → Loading · animated logo → Apply simulation** to review the full-page loader. Select Restore catalogue to return. Real startup never waits for the full animation; reduced motion uses a still logo.
6. Use **Preview → Reset all demo data** to start over. The default client uses session storage for fictional activity only. A browser blocking it gets an in-memory preview that resets on reload. Never type real personal, banking or contact details.

## Files and rebuild

- `src/template.html` supplies the page document. `src/style.css` contains layout tokens and responsive styles.
- `src/domain.js` creates deterministic catalogue, merchants and session state. `src/shell.js` and `src/app.js` supply common UI, focus, routing and the scenario controls.
- `src/discovery.js`, `src/bargain.js`, `src/commerce.js` and `src/private.js` implement the journeys. The mock rules run synchronously in one browser context. They are inspectable and editable.
- `assets/` contains AI-generated illustrative product photography, the banner and subset DM Sans fonts with their OFL notice. Every demo product has two distinct illustrative views; none represents verified stock.
- `docs/` has the two unchanged design inputs, the updated ledger and all-page verification report, the adapter, the test report and design handoff. The current build brief supersedes earlier statements about awaiting prototype permission.
- `evidence/index.html` is the offline screenshot viewer. The evidence directory also contains historical logs and current build-5 logs. `tests/` holds reproducible test scripts.

Run `python build.py` from this directory with Python 3.10+ after changing sources. Only the Python standard library is needed. Test instructions are in the test report. Independent review findings and reproducible checks are in docs/Independent-Review.md. Run CHROMIUM=/path/to/chromium node tests/independent.cjs to reproduce the additional browser checks.

## Operational limits

One shopper and a single tab represent the entire simulation. Reloading in the same tab normally preserves the state. No real identity control, merchant verification, transaction processing, dispatch, communication, location lookup, media upload, data deletion, hosting or background jobs occur. The provider and policy decisions in the blueprint still need separate validation. No existing project files are required.

## Hosting and release

The founder approved the official sparkle-eyed logo. The assets are in [assets/brand](assets/brand/README.md); the header and offline favicon derive from the same SVG. The separate [Cloudflare review preview](https://review.localmarket-client-preview.pages.dev) is mock-only. No production or real services. Never connect payment, messaging or real customer data to this prototype.

Animated loading design: [design and verification](docs/Loading-Experience.md), [actual browser-captured motion](evidence/LocalMarket-Loading-Motion.gif), and tests/loader.cjs.

## Build 5 customer upgrade
See [all-page verification](docs/Customer-Sprint-Verification.md) and [current test logs](evidence/build5-logs). All 23 original screens passed at four widths; new galleries, maps, saved addresses, checkout totals and the Bargain-to-order relation were tested at all four widths. The screenshot viewer remains historical; new complete screenshot evidence is distributed separately.
