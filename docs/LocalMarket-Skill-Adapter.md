# LocalMarket customer prototype | Skill adapter

27 December 2026 · Local review edition 2

## Authority and scope

Apply the founder's LocalMarket build brief, Business Blueprint v0.10 and Customer App Spec v0.9. The brief authorises the isolated prototype and evidence log. Earlier design-stage statements stay in the source snapshots as history. Live integration, hosting, paid services and launch remain outside the brief. The founder subsequently authorized source publication to the separate LocalMarket-for-clients GitHub repository, not deployment.

The [LocalEats collection](https://github.com/mehey9184-maker/Localskills/tree/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats) identifies itself as 1.1.0. GitHub resolved main to `1498000ec9b1724eed1010847917ffe89eac97d4` before source retrieval and again during final review. Source files were fetched by that immutable revision. The adapter translates selected methods. All LocalEats originals remain unchanged.

## How to apply the skills

Use intelligence to resolve scope and route each decision to its relevant specialist. Record the affected LM and BR IDs, obtain reproducible local evidence, retain failed runs and separate mock findings from future checks. For a consequential unresolved decision, show a realistic customer scenario and a recommendation before adopting a rule.

| Source skill | Job here and transferable technique | Excluded assumptions | Evaluation scenario and expected result |
|---|---|---|---|
| localeats-intelligence | Coordinate evidence, founder authority, handoffs and stop conditions. | LocalEats priorities, repository ownership and release permission. | Older design draft says no code. Current brief allows the local mock and ledger only. No external systems change. |
| localeats-product-strategy | Prioritise trusted purchase completion and contribution after costs. | Food unit economics, imported growth targets or discounts. | R 5,000 goods, R 350 delivery and R 1,000 goods refund give R 200 commission. Record merchant processor expense separately and leave unknown amounts unset. |
| localeats-customer-research | Separate observation, inference and untested hypotheses. Test one customer decision at a time. | Assuming a restaurant cohort represents retail customers. | Ask a shopper with R 5,000 for three items to explain whether delivery fits. Observe without prompting. Browser checks provide no evidence of human comprehension. |
| localeats-ux-review | Shared typography, action hierarchy, restrained motion, responsive cards, keyboard and recovery. Consult DESIGN and DESIGN-STUDIO including `4D. | LocalEats palette, branded food cards, promotional art and camera inputs. | At 320 px find a size, see the current price, recover from sold-out stock and reach the cart without horizontal scrolling. |
| localeats-engineering-delivery | Reproducible fixture, small modules, before/after correction and journey regressions. | Existing apps, repositories, pipelines and deployment actions. | A search check accidentally matches a prior page. Synchronise on the category route and rerun all widths. |
| localeats-backender | Explicit authority, idempotent command results, independent events, expiry and reconciliation. | Single restaurant order, meal caches, dashboard paths, calling a live database. | Exact and counteroffer actions compete. Only one reservation wins. A delayed success resolves against its original checkout after expiry. Repeat against real concurrent clients before integration. |
| localeats-security-review | Trace guest, participant and seller boundaries with denied and permitted fixtures. | Treating client filtering, a badge or a screenshot as access control. | Remove second-hand eligibility while new goods remain active. Reject a used listing. Require service-side controls before real activity. |
| localeats-growth-marketing | Use one honest action, local inventory evidence, explicit opt-in and clear copy. | Download pressure, fake urgency, invented ratings, restaurant metrics and incentives. | An unsupported area offers nationwide discovery with no claim of local fulfilment. Marketing begins off. |
| localeats-pickup-launch | Preserve cart through sign-in, review costs, keep request and confirmation distinct. | Pickup-only operation, pay in shop, radius rules and food menus. | A buyer chooses collection and LocalRide for different shops. Each order keeps its own fulfilment terms. |
| localeats-merchant-pickup | Shop-specific ownership, event ordering, retries, readiness and handover separation. | Restaurant workflow, cashier confirmation as payment, courier exclusion across all orders. | Assignment is separate from carrier custody. Duplicate events cannot advance a second time. |

## Design and evidence decisions

- Keep prominent product search, shop identity, photographic cards and product-led browsing. Use the structured request pattern for multi-item Bargains. Order help begins with a specific merchant order.
- Fix potential confusion between delivery-inclusive and merchandise-only requests by keeping a named budget, fees, difference and total on the offer screen.
- Keep manual area selection and a visible browse-only fallback. No claim of pilot coverage.
- Evaluate independently with customers before treating discoverability, price comprehension or repeat purchase as established. No participants were contacted.
- During research the supplied spec `1 and blueprint `14 supplied earlier page observations. Public reference checks covered [Temu search](https://www.temu.com/za/support/c3/--for--on-temu-f-44-s-157.html), split shipment support, [order-linked support](https://www.temu.com/za/support/c3/how-can-i--with-an-item--f-46-s-171.html) and [Alibaba RFQ](https://helpcenter.alibaba.com/s/buyer/knowledge?category=9207638&categoryId=9207638&knowledge=20111414&language=en&pageId=128&questionId=ff589db60ef341ec837e5f33fe6ecddbsgvpc278077001&questionId2=20111414). Logged-in competitor checkouts and fulfilment operations were not tested. No competitor artwork was reused.

## Independent regression obligations (review edition 2)

- UX review: after choosing an out-of-stock variant at an eligible local shop, explain that specific stock problem and offer a different size or similar products, not a location change. Check 320/390/768/1440 CSS px.
- Backend and UX: an unknown/pending payment retains the original winning reservation even when the 60-minute timer expires. The Bargain hub and detail must say payment under review, omit the misleading pay-by countdown and cancellation action, and link to the original reconciliation. Do not create a second payment or order.
- Commerce: explicitly verify two-shop collection plus LocalRide checkout, paid/held distinction, no customer card surcharge and separate child orders. Negative states must be independently exercised before an interface is called verified. Preserve failing evidence and rerun after corrections.
- Evidence: independent browser assertions are not customer research, multi-client concurrency, provider settlement, or production proof. The source review found and corrected both UI issues above; the 28 independent scenario checks passed after correction.

## Pinned source manifest

| LocalEats path | Git blob |
|---|---|
| [README.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/README.md) | `ceebd667d1a05383f4e278133c83c62d988925bb` |
| [localeats-intelligence/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-intelligence/SKILL.md) | `f7feb748bec0fd22769674617abc5f0621b2a1dd` |
| [localeats-product-strategy/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-product-strategy/SKILL.md) | `a8a229ddd20608e1c054b392c218dbdad52d8ebe` |
| [localeats-customer-research/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-customer-research/SKILL.md) | `18db6ee3f710891ae59bdccb9bbe8f2f655b74d7` |
| [localeats-ux-review/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-ux-review/SKILL.md) | `d505577eb69492b2794bcd29ab0ab3e7e03f0220` |
| [localeats-engineering-delivery/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-engineering-delivery/SKILL.md) | `357ddec8a5256168b407b4bae1b1eb1022a48eb2` |
| [localeats-backender/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-backender/SKILL.md) | `d3cc374b003903825cdc57d1f7704ec9cc6d2827` |
| [localeats-security-review/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-security-review/SKILL.md) | `07913b76da5f54d31f9865df6374ca612dc2e640` |
| [localeats-growth-marketing/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-growth-marketing/SKILL.md) | `fb2f8e7c25e27d7b3ee3499a9a61b7996daffe9e` |
| [localeats-pickup-launch/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-pickup-launch/SKILL.md) | `40187fa6a496a1ca3e59fb009e8ee0d0117a25dc` |
| [localeats-merchant-pickup/SKILL.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-merchant-pickup/SKILL.md) | `b6549e05c68f292f5206c3b87e82ede7c0e1917c` |
| [localeats-ux-review/DESIGN.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-ux-review/DESIGN.md) | `e8809a4c974ebd27c25690736b4bcdfe52d95a78` |
| [localeats-ux-review/DESIGN-STUDIO.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-ux-review/DESIGN-STUDIO.md) | `f89d694acb918035d91c2201e50ddcf14167d4a2` |
| [localeats-ux-review/SOURCES.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-ux-review/SOURCES.md) | `718770fdfdb5ca75c8d11fe503dac75b5a2ab18d` |
| [localeats-engineering-delivery/BACKEND-PLAYBOOK.md](https://github.com/mehey9184-maker/Localskills/blob/1498000ec9b1724eed1010847917ffe89eac97d4/LocalEats/localeats-engineering-delivery/BACKEND-PLAYBOOK.md) | `f9567dbb7e455f6b586eb6fcd1d38b8421d4ad26` |

