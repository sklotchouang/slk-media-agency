# Client-facing pricing: per-episode plans from 25 November 2026 (source of truth for every agent)

**From 25 November 2026 every NEW prospect is shown per-episode pricing** (Samuel, in writing, 25 November 2026: deals were being lost on price). It went live as soon as it was built. Existing clients keep their current plans. Never push the new plans to an existing client.

If `components/PricingPlans.js`, `components/PricingCalculator.js` or `lib/checkout.js` and this sheet ever disagree, tell Samuel: one of them is out of date.

## The links to send

- Pricing page: https://slkmediaagency.com/pricing
- Straight to the calculator: https://slkmediaagency.com/pricing#build
- Strategy call (unchanged): https://link.slkmediaagency.com/strmeet
- After-payment page: https://slkmediaagency.com/thank-you. Myfundbox sends the new client there only once Samuel sets it as the redirect inside each checkout (not set yet).
- Never send https://slkmediaagency.com/pricing/promotion. It shows a "This promotion has ended" page that points to /pricing.

## The three plans (new prospects only)

Plan names (Samuel, 25 November 2026, final): 1-Episode Plan ($597), 2-Episode Plan ($997), 4-Episode Plan ($1,597), everywhere (website, chatbot, SDR agents, price cards). Named by episode count so nobody reads "weekly" or "bi-weekly" as the billing period; every plan is billed monthly. Earlier names for the same plans: Monthly Show / Monthly Show Plan, Biweekly Show / Bi-weekly Show Plan, Weekly Show / Weekly Show Plan. Never use them with a prospect. Say "consultation call" and "reporting", never "a call and a report".

| Plan | Episodes a month | Clips a month | Price | Call and report | How to buy |
|---|---|---|---|---|---|
| 1-Episode Plan | 1 | 5 | $597 a month | Monthly consultation call and monthly reporting | Direct checkout, no call needed |
| 2-Episode Plan (badge: Most popular) | 2 | 10 | $997 a month | Monthly consultation call and monthly reporting | Direct checkout, no call needed |
| 4-Episode Plan | 4 | 20 | $1,597 a month | Weekly consultation call and weekly reporting | Book a call. No direct checkout |

Price per episode, shown on the pricing page as a smaller second line under the monthly price (Samuel, 25 November 2026): 1-Episode Plan $597, 2-Episode Plan $498.50, 4-Episode Plan $399.25. The monthly price stays the main price. This is a display of the same prices, not a new price. Still never quote per clip.

No guarantee of any kind on the pricing page: no money-back, redo or results promise (Samuel, 25 November 2026).

Every plan is full service:
- a custom thumbnail for every clip,
- captions, hashtags and calls to action for every clip,
- posting on every platform,
- a dedicated project manager,
- preliminary research on the show and audience,
- a social media strategy plan.

(Samuel, 25 November 2026: the old wording "a strategy document before the first clip" is replaced by these two items. On /pricing the cards are headed 1-Episode Plan, 2-Episode Plan and 4-Episode Plan; the first card lists everything, the next two say "Everything in ..., plus:" and only the differences.)

## The episode rules

- Every episode gets 5 clips.
- In a month with no new episode, we cut the clips from the back catalogue.
- If the client releases more episodes than the plan covers, the client picks which episode gets clipped.

## Calculator (`components/PricingCalculator.js`, on /pricing#build)

- Episodes a month: 1 to 8. 1 episode = $597, 2 episodes = $997, then +$300 for every episode above 2.
- Reference prices: 1 = $597, 2 = $997, 3 = $1,297, 4 = $1,597, 5 = $1,897, 6 = $2,197, 7 = $2,497, 8 = $2,797.
- Clips: 5 for every episode, plus any extra clips.
- Extra clips: $60 each.
- 1 or 2 episodes: a monthly call and a monthly report. 3 or more episodes: a weekly call and a weekly report, and the plan is started by booking a call.
- Website behaviour (a build choice, not part of Samuel's spec; flagged to him): the calculator shows the direct checkout only for a plain Monthly Show (1 episode) or Biweekly Show (2 episodes) with nothing added, because each checkout charges one fixed amount. Anything with extras or add-ons, and anything at 3 or more episodes, goes to the strategy call.
- "Clips only" (the client posts the clips) is RETIRED for new prospects (Samuel, 25 November 2026). It is not in the calculator and is never offered.

## Add-ons (per episode, any plan)

- Full-episode (long-form) edit: $150 per episode.
- Show notes: $50 per episode.
- SEO show notes: $100 per episode.
- Extra clips: $60 each.

## Terms

- Month to month, billed upfront every month.
- No prepay discount on any plan. The old 10% prepay discount is gone.
- The client owns every clip.
- Pause up to 60 days: not discussed on 25 November 2026, so it stays as it was (on the page and in the FAQ). Flagged to Samuel.

## Checkouts (Myfundbox)

All checkout links live in ONE place: `lib/checkout.js` in the website repo.

- Monthly Show, $597 a month: https://pay.myfundbox.com/OVP/?token=1DDrjflsY6e2JMpnU6jKzA (Samuel, 25 November 2026).
- Biweekly Show, $997 a month: https://pay.myfundbox.com/OVP/?token=IXcC8MsKeFTU-UGVJfv9ig (Samuel, 25 November 2026).
- An older $997 checkout exists (https://pay.myfundbox.com/OVP/?token=nqEFAw0ZzvYeM2sHwa0ABw). It charges the right amount, but its page reads "Done With You". It is NOT wired in. It may only be used for Biweekly Show if Samuel says yes.
- Weekly Show has no checkout. It is sold on the strategy call.
- Failed payments go to https://slkmediaagency.com/payment-failed (Failure Page URL in the Myfundbox Checkout Customizer).
- Every new checkout should send the buyer to https://slkmediaagency.com/thank-you after payment (Samuel sets this inside Myfundbox).
- Both new checkouts must charge every month (recurring). The old products were described in the wiki as a one-time charge.

## Retired for new prospects (25 November 2026)

- Done For You Starter ($997, 10 clips), Done For You ($1,597, 20 clips) and Done For You Plus ($1,897, dropped entirely).
- Their checkouts (tokens nqEFAw0ZzvYeM2sHwa0ABw, YqnycQ4nQ-hWYXg64XvGBg, xAlmD9YT1xUcuR5nBQPv_g) are off the website and are never sent to a new prospect.
- Existing clients on these plans keep them.
- The 10-day trial ($497) and "Clips only" (the client posts the clips) are also retired for new prospects (Samuel, 25 November 2026). If someone asks for a trial: Monthly Show is month to month, so the first month is the low-risk way to start. Since 16 December 2026 (Samuel) a prospect who asks for a trial, a test or sample clips gets a yes instead: they send a link to an episode of their choice and we make 3 clips from it in Clip Studio within 24 hours, at no price (never called free, never the word trial).

## Honor rule for leads already quoted a promotion price (until 30 November 2026, unchanged)

- Anyone who was ALREADY shown or quoted a promotion price before 2 November 2026 can still buy at that promotion price until 30 November 2026 (inclusive). Being SENT the promotion page by any message of ours before 2 November 2026 counts (Samuel, 11 November 2026). After 30 November 2026 nobody gets a promotion price.
- Never advertise it and never raise it first. Only when an honored lead asks to buy at the price they were quoted.
- The promotion checkouts are reserved for those honored leads, sent by hand only: Done For You Starter $697 https://pay.myfundbox.com/OVP/?token=SIoJ8jmLealcbfdLHdTGGw ; Done For You (promo) $997 https://pay.myfundbox.com/OVP/?token=yvTAp4UksMbLKpwqkAbLtg ; Done For You Plus (promo) $1,597 https://pay.myfundbox.com/OVP/?token=ap4vMqLYmIo6jPOsQ5RLzA
- The website chatbot never names a promotion price and never shares these checkouts. If a visitor says they were quoted one before 2 November, it says the quoted price stands until 30 November and points to the strategy call.
- A creator who already joined at a promotion price keeps it for as long as they stay.

## Not changed

- The 10-day trial ($497) is RETIRED for new prospects (Samuel, 25 November 2026). Never offer it, even when asked. If someone asks for a trial, the answer is: There is no trial. Monthly Show is month to month, so the first month is the low-risk way to start. Since 16 December 2026 (Samuel) a prospect who asks for a trial, a test or sample clips gets a yes instead: they send a link to an episode of their choice and we make 3 clips from it in Clip Studio within 24 hours, at no price (never called free, never the word trial).
- The Custom Social Media Strategy Report is $103.55.
- No free work. No guarantees of views, downloads or sponsors. Never say "spots left".
- Never say or imply that AI makes the clips.
- Say "a month", not "per clip", when quoting a plan.

## History

The promotion (21 October to 2 November 2026) and the Done For You line-up (2 to 25 November 2026) are in git history of this file and in the tag `pricing-backup-2026-10-21`. None of it may be quoted to a new prospect.

## Test: one episode, five clips, $197 once (Samuel, 11 December 2026)

- NOT a plan and not public. Only every second person who asks the price is offered it, for 40 people in all (production system Rule 244). The website menu, /pricing, the chatbot, the follow-ups and the call scripts never name it.
- What it is: 5 edited clips from one episode, sent as video files within 5 business days of getting the episode. Editing only (Samuel, 11 December 2026): no thumbnails, no written captions or hashtags, no posting. If they start a monthly plan within 30 days, the $197 comes off the first month.
- Page: https://slkmediaagency.com/one-episode . Checkout: https://pay.myfundbox.com/OVP/?token=Q_EoYFoj2iwVezSBDCtnKg (checked 11 December 2026: $197.00, One-Off).
- It is never called a trial in our copy. The plans and prices above are unchanged.
- It passes if at least 2 of the 20 people offered it pay, and at least 1 of them starts a monthly plan within 30 days. Otherwise the page and the checkout come off.
