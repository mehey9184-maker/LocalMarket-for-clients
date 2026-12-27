# Local catalogue rehearsal

Use LocalMarket-POS-Pawn-Manager branch feature/merchant-local-checkout.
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
