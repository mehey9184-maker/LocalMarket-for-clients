# Active shopping review
Baseline a39c148 — separate review branch, fictional data.
 
Implemented:
- Corner dock follows active Bargains and orders through in-app navigation, selectable per merchant/offer.
- Expanded chat uses the existing validated draft, failure and retry rules; badges refresh asynchronously without replacing the shopping page.
- Deadline retained away from checkout; uncertain payment shows check/review instead of misleading expiry.
- Paid order links only to winning quote conversation; new order-specific messages stay separate.
- Completed delivery/collection and confirmed Bargain cancellation remove activity but keep history. An order cancellation request still awaits review.
- Product heading/price moved ahead of gallery; direct mobile Orders navigation; condensed chat breakdown and sticky composer.
 
Boundary: no production authentication, real refund or cancellation processor, payment, messages, push, or shared tab/device synchronization. Real device keyboard/safe-area checks still required.
