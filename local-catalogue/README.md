# Local catalogue rehearsal

Use LocalMarket-POS-Pawn-Manager branch feature/merchant-local-catalogue.
From the merchant repository run node local-catalogue/server.cjs ../LocalMarket
with the path to this checkout. The merchant local-catalogue README describes
the dedicated PostgreSQL instance, prerequisites, shutdown and isolated browser tests.

Open http://127.0.0.1:4781/ for customers and http://127.0.0.1:4782/business/#choose for merchants.
Use synthetic data only. The paired launcher adds a same-origin read-only catalogue to the
checked-in HTML in memory. The standalone HTML continues to run without a server.

Published SKUs replace the sample product list. Variants share a shop and normalized
product name. Each SKU has its own customer ID, cent price and available quantity.
The page checks for changes every two seconds while online, defers during dialogs,
and rechecks on focus or reconnect. The current tab keeps the last loaded catalogue
during interruptions. A full offline page reload still needs the local HTTP server.

The five shop types use mapped sample seller profiles, local artwork, areas and inferred
categories. Inventory has no condition field so shared items use the new-item default.
The basket checks changed prices and availability. Checkout is simulated and cannot
reserve or deduct PostgreSQL stock. There is no connected order or payment API here.
