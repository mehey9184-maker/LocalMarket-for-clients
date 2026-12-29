# Local catalogue rehearsal

Use LocalMarket-POS-Pawn-Manager with the paired local login changes.
From the merchant repository run node local-catalogue/server.cjs ../LocalMarket
with the path to this checkout. The merchant local-catalogue README describes
the dedicated PostgreSQL instance, prerequisites, shutdown and isolated browser tests.

Open http://127.0.0.1:4801/ for customers and http://127.0.0.1:4802/business/#choose for merchants.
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
Real payment processing and courier operations are outside this integration.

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

## Start a Bargain locally

Use fictional details. Choose a listed product, start a Bargain and post a budget.
Open the corresponding shop's Bargain inbox. Local requests appear above the
separate sample requests. Select listed variants for the entire bundle. Free-text
exact matches require the listing name or name with variant. For other products
the buyer must allow alternatives. Only new stock is available.
A budget match reserves immediately. A counteroffer holds nothing until accepted.
Requests last 24 hours, quotes up to two hours and unpaid holds 60 minutes.
Checkout, cancellation and expiry share the PostgreSQL inventory ledger.
The practice pair polls while open. Buyer access is stored in that tab's session,
so reload in the same tab. This is a trusted loopback demo without real accounts,
cross-device recovery, external notifications or payments.
Run node local-catalogue/test-bargains.cjs from the merchant repository for
isolated browser and database tests with the customer repository at ../LocalMarket.

## Local messages

In the same buyer tab, sign in to the demo and use Ask the shop on a product,
Ask shop on a specific offer or Message shop on a connected order. Choose
Messages in that shop’s dashboard. Replies appear automatically. Each offer
revision has a separate history. Messages do not change quotes, stock or payments.

Use fictional text only. POST /api/chat stays on loopback. The database keeps
messages and blocks. Buyer access and drafts use the current tab session.
Reload that tab to recover. Retry reuses the original message key. General
chat is separate from formal after-sales cases. This trusted practice server
has no real account authentication or production moderation. Do not expose it.
Run node local-catalogue/test-chat.cjs from the merchant repository with the
customer repository at ../LocalMarket and ports 4791 and 4792 free.

### Paired chat workspace

Start the two matching branches together. The merchant launcher serves the
shared chat controls and styles to both loopback apps. The standalone previews
keep their original offline views. Use Share product for listed variants at
the same shop. Quick replies fill the draft for review before sending.
The merchant can review an existing Bargain from its conversation and submit
a new quote through the regular stock and budget checks.

Sent means the server saved the message. Delivered requires a receiving app
acknowledgement. Read means the thread was visible at the latest message,
without an open dialog. It cannot prove human attention. Typing expires in
a few seconds and does not transmit draft text. These practice apps poll full
conversations. Use synthetic data only. No external notifications.

### Search and attachments

Use Search messages or Unread in the inbox. Select Reply to quote a message.
Attach previews one JPG, PNG or PDF up to 1 MiB or a voice recording of up
to 30 seconds on browsers supporting WebM recording. Send explicitly after
review. Reopen Retry file in the same tab after a lost connection. Discard
removes the pending copy only and cannot retract a committed message.

Both branches are required. PostgreSQL stores file bytes separately from
chat history. Open fetches the file on demand. Retry uses the original key.
The local demo uses synthetic identities, file size and signature checks only.
It does not scan contents, remove metadata, enforce contact rules inside
files or expire saved files. Never use real documents or personal information.

Run node local-catalogue/test-media.cjs from the merchant project with
the same environment as test-chat.cjs to exercise both apps in Chromium.

Merchant display names, initials, taglines, colours and South African hours come from the local catalogue.
Closed shops stay browsable and carts remain saved. New reservations pause until reopening.
Existing reservations keep their original deadline. The customer app never receives merchant credentials or permissions.
