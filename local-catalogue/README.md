# Local catalogue rehearsal

Use LocalMarket-POS-Pawn-Manager branch feature/merchant-local-refunds.
From the merchant repository run node local-catalogue/server.cjs ../LocalMarket
with the path to this checkout. The merchant local-catalogue README describes
the dedicated PostgreSQL instance, prerequisites, shutdown and isolated browser tests.

Open http://127.0.0.1:4781/ for customers and http://127.0.0.1:4782/business/#choose for merchants.
Use synthetic data only. The paired launcher adds a same-origin catalogue and simulated checkout to the
checked-in HTML in memory. The standalone HTML continues to run without a server.

Published SKUs replace the sample product list. Variants share a shop and normalized
product name. Each SKU has its own customer ID, cent price and available quantity.
The page checks for changes every two seconds while online, defers during dialogs,
and rechecks on focus or reconnect. The current tab keeps the last loaded catalogue
during interruptions. A full offline page reload still needs the local HTTP server.

The five shop types use mapped sample seller profiles, local artwork, areas and inferred
categories. Inventory has no condition field so shared items use the new-item default.
The basket checks changed prices and availability.
Review checkout creates a 15-minute PostgreSQL hold for a standard cart.
Use simulated payment, then open Online orders in the matching merchant shop and
accept the order. Status follows the merchant instead of customer demo controls.
Stock stays reserved until collection or LocalRide handover.

Keep the same customer tab for recovery. If confirmation is interrupted, reload
and use Check payment status. Hold retries reuse a random token saved in sessionStorage.
Closing or resetting the tab can discard this reference. Separate new checkouts receive
different tokens. Unpaid holds expire on the next database access after the deadline.
Bargain handoffs, real payment processing and courier operations are outside this integration.

## Request cancellation

For a paid standard order open Get order help, choose Request cancellation,
enter fictional details and submit. The request is scoped to this merchant order.
It pauses fulfilment and keeps stock reserved until the shop reviews it.
Approval or rejection of the order releases stock. Declining the cancellation
resumes fulfilment. Closed orders appear under Past. Payment and refund status
remain separate. No refund is processed.

Cancellation requests close at collection or LocalRide handover. If the order
changes while submitting, review its current status before retrying.
The same tab can recover confirmed requests and decisions after a lost reply.
Only the initial cancellation request goes to the local merchant. Follow-ups, other help
cases and the sample evidence placeholder do not transfer any files.

## Returns, disputes and simulated refund approval

From a connected standard order, including Past orders, open Get order help.
Choose Request a return, Dispute or Request a refund. Use fictional details.
Messages, follow-ups and a sample evidence flag for these new cases are shared
with Returns & warranty in the paired merchant dashboard. No file is uploaded.
Other issue types and old browser-only cases are outside this integration.

Check case history after reconnecting. A draft is not a submission. Reloading
the same tab can recover a saved case after a lost reply. Review without refund
and simulated approval are separate outcomes. The order shows the approved
merchandise total while the original receipt, payment and delivery charge stay
unchanged. No real refund, pickup or stock return takes place.
