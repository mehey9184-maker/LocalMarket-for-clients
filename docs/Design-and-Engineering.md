# LocalMarket | Design and engineering handoff

## Design choices for review

A green shopping-bag mark with a gold smile and a bold wordmark anchor the common header. A single warm yellow home feature illustrates multi-item shopping. Product cards use photos and direct prices, with used condition and merchant area visible. There are no sales counters, urgency promotions or ratings. The smaller screen has five primary destinations. Desktop keeps search central and shows direct order access. A manual area control is always available. The separate Preview control contains simulation tools.

Core tokens in style.css use ink #122e27, muted text #56645f, primary #00634e, accent #ffda76, white surfaces and pale green highlights. Embedded DM Sans uses regular and bold. A 4–8 px rhythm separates related controls, 12–16 px separates content and 20–28 px separates groups. Cards have rounded edges, restrained borders, visible focus and reduced-motion support. Small screens have a fixed purchase control and bottom tabs with reserved scroll space. Evidence covers representative states. Some smaller links and icons need physical touch-target review.

The sample catalogue uses 16 records, 12 generated photographs, six categories, one eligible fictional ordering area and other locations representing the phased rollout. All names, conditions and inventory records are invented. Nationwide discovery is represented by sample areas. No live shop or pilot is implied.

## Prototype assumptions to challenge

| Scenario | Current fixture | Recommendation before live use |
|---|---|---|
| A request specifies a fridge, cupboard and bed with an all-in R 5,000 ceiling. | A simulated exact event prices goods at R 4,650 with R 350 delivery. Two initial counteroffers exceed the ceiling and require explicit acceptance. | Keep a separate accepted-offer record. Require verified stock allocation, quoted handling and an explicit total before commitment. |
| A merchant claims to match a custom list. | Mock replies construct full specifications and allocate cents across the lines. Response capacity is 10 units per line. They do not consume ordinary catalogue SKUs. | Map actual merchant inventory and condition evidence, enforce scope and atomic holds, and test cross-cart contention before trading. |
| A bulky order needs stairs. | No suitable vehicle quote. Ground-floor mock delivery is R 350 per bulky shop group, smaller loads R 69. Bargain delivery uses one example R 350 quote. | Price each shipment using verified vehicle, load, destination, access and capacity. No provisional rate is a tariff. |
| A new checkout is started while one is unpaid. | Resume or release the existing checkout before starting another. Ordinary holds last 15 minutes, winning Bargain holds last 60. Request life is 24 hours, example response life two hours. | Verify cross-device hold, expiry and quote rules against a server clock. |
| A payment times out and later succeeds. | The status check resolves the original reference. A separate scenario shows a paid shop under review. | Reconcile provider events per child order. Validate external costs, failure paths, partial refund allocation, taxes and timing with qualified reviewers. |
| A seller requests direct payment in chat. | Basic text checks and local block/report flows illustrate the boundary. | Build audited participant access and moderation with appropriate disclosure and appeals. Do not rely on a browser pattern check. |

## Future ownership boundaries

- Supabase is planned for auth and Postgres. A server transaction must validate current seller, customer, category, payout, listing, area, stock and price before applying a change. Enforce one live winner per request, reserve every line or none, and bind retries to the original command, actor and payload.
- A single checkout links separate orders with immutable merchandise and delivery snapshots. Keep payments, refunds, commissions, payouts and shipments separate. Calculate 5% on refund-adjusted net goods. The actual processor cost belongs to merchant settlement under agreed terms. The fixture leaves unknown provider charges and actual payouts unset. No customer card charge is added.
- LocalRide controls dispatch and handover evidence. Out-of-order updates must never move a completed shipment backwards. Collection has its own shop handover. Server-side proof, insurance, claims and operational rules need approval.
- Keep merchant legal records private. Registered and eligible independent traders can qualify under the approved model. Assisted applications remain private until the relevant checks pass. No identity or bank data belongs in customer fixtures.
- Plan Cloudflare R2 for media with distinct public and private access. Use a durable event record for in-app history and optional FCM delivery. Re-fetch authorised state on notification open. Resend, BulkSMS ZA and Twilio remain evaluation candidates. Account recovery, security, retention and privacy processes need separate review.
- No provider SDKs, production secrets, deployment setup or remote telemetry are included.
