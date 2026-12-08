# Commons — interactive prototype

Open `index.html` directly in a browser. No build step is required. Fonts load from Google Fonts, with system fallbacks offline. The prototype uses fictional people, hosts, and opportunities, with March 15, 2027 as its demo date. State resets on reload.

The student refresh follows [DESIGN.md](DESIGN.md) and the FigJam synthesis in [USER-FLOWS.md](USER-FLOWS.md). The requested pre-publication review and mentor-only answers resolve the synthesis's open discussion-policy questions for this prototype.

## Demo path (core flow only)

The app is scoped to the MVP core flow in the roadmap. The Opportunities tab, the discussion board, the Recordings page, and the facilitator flow were removed (December 2026); follow-up Q&A threads are post-MVP.

**Student:** Discover → Personalize my feed (stage, topics, optional background, follow organizations) → the feed ranks events and says why each one appears → open an event and check who's behind it → RSVP (verify with a school email; demo code **482913**) → take the event's next step on the official site → see it in My Events.

**Host:** Host workspace → verify the organization → create an event with a required next step (link to an official site) → confirm the guidelines and submit for review → see registrations and attendance.

## Prototype boundaries

There is no backend, identity service, AI moderation service, human moderation dashboard, email delivery, or playable video. Since automated review is unavailable, new questions and answers remain pending human review and never enter public threads. Existing discussion answers are reviewed fixtures. Verification codes and mentor permissions are front-end demo state, not production security controls.

Open `index.html?demo` to show the **Student / Host** switcher below the header. Every new event stays in review; role switching does not publish it. Onboarding remains at `#/onboarding`. Add `?notes` before the hash to display existing design annotations. The older PDF is an archived wireframe and does not reflect this refresh. The header uses the supplied `Logo.png` wordmark. Organization and event imagery uses locally bundled stock photography; see [photo credits](assets/CREDITS.md).

## Validation

Local Chromium checks cover search/reset, verification success and failure, RSVP, private pending questions, and route rendering. Student routes were checked at 390px for horizontal overflow; desktop feed, event, and thread screenshots were visually reviewed. JavaScript syntax checks pass.

## Files

- `index.html`: document shell and font loading
- `styles.css`: brand tokens, shared styling, responsive student layouts
- `app.js`: routes, screens, and in-memory interactions
- `data.js`: fictional fixtures


## October 2026 refinement

- Softer warm-neutral canvas (`#F5F4EE`), lighter blue-gray panels, preserved Pine actions.
- Simple host event workspace, review status, and aggregate attendance; simplified facilitator answer queue with opinion labeling.
- Syntax and DOM-stub behavioral checks passed for route rendering, event validation, pending-content isolation, and facilitator verification gates. A later submission pass captured and visually reviewed the desktop flows using standalone Chromium; core routes passed 390px horizontal-overflow checks.
- See [brief deliverable recommendations](REVIEW-NOTES.md).

## Submission screenshots

[35 numbered screenshots and flow index](submission/README.md). Event examples now mix student experiences with counselor workshops and institutional guidance; all stories remain fictional.

Opportunities now includes host-shared cultural centers and guidance programs alongside scholarships. Related events offer direct official-site links and a Learn more route. Public resources are fixture-backed. Hosts can now attach an optional resource during event creation; it stays private with the event until review.

## Student personalization

Discover → **Personalize my feed** → application stage/location → topics and optional background → follow organizations → **Show my feed**. The For you view uses these choices to filter and rank events, with visible recommendation reasons. **Edit preferences** reopens setup. Skipping all choices keeps the event catalog available; no background trait is inferred from an unanswered question. State is in memory and resets on reload.

## Expanded host flow

Host workspace → organization verification → event details → cover and optional resource → preview and confirm guidelines → submit for review → attendance. Drafts survive navigation within the session. Validation checks required content, future date, duration, sponsor name, HTTPS resource links, verification, and policy confirmation. There is no real email, review, billing, or storage service.

**Plan & insights** distinguishes Community (free hosting/basic attendance) from a proposed annual Partner subscription (deeper reporting). Previewing a plan changes demo state only. Public trust badges are unrelated to payment; sponsored content is disclosed separately. See [pricing recommendation and evidence](PRICING-RECOMMENDATION.md).

Host screenshots 08–11 were refreshed; 28–33 cover verification, resource editing, final preview, plan comparison, and illustrative Partner reporting. Browser checks covered invalid submissions and URLs, domain mismatch, saved drafts, private pending events, plan switching, and mobile overflow.

[Host screenshot walkthrough](submission/HOST-FLOW.md) includes verified identity, draft resuming, event setup, review, attendance, and plan comparison.
