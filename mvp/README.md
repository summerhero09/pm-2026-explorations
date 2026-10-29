# Commons — student experience

Open `index.html` directly in a browser. No build step is required. Fonts load from Google Fonts, with system fallbacks offline. The prototype uses fictional people, hosts, and opportunities, with March 15, 2027 as its demo date. State resets on reload.

The student refresh follows [DESIGN.md](DESIGN.md) and the FigJam synthesis in [USER-FLOWS.md](USER-FLOWS.md). The requested pre-publication review and mentor-only answers resolve the synthesis's open discussion-policy questions for this prototype.

## Demo path

1. **Discover:** search events or hosts, use compact topic/format/location filters, toggle recommendations, or select a date. Switch to **Opportunities** for partner listings sorted by deadline.
2. **Verify:** open the shield in the navigation, or RSVP while unverified. Choose school email or counselor confirmation. Use demo code **482913**; invalid or empty codes show an error. No email is actually sent and school affiliation is not checked against a service.
3. **Event:** open the Meridian info session, RSVP, download a calendar entry, and submit an advance question. Its cheat sheet includes the deadline, required materials, and external application link.
4. **Opportunity:** view eligibility, tick off application materials, save a reminder, and open the official application link. External URLs are fictional fixture destinations, not live applications.
5. **Discussions:** open a question thread, mark it helpful, or submit a question/follow-up. Unverified students return to their draft after verification. Questions remain private in the review queue. Only verified mentors/advisors can submit answers.
6. **Organizations:** search partner organizations and filter by universities/colleges, access nonprofits, scholarship foundations, student/alumni networks, community programs, or the Commons team. Follow them and view events, recordings, and opportunities together.

## Prototype boundaries

There is no backend, identity service, AI moderation service, human moderation dashboard, email delivery, or playable video. Since automated review is unavailable, new questions and answers remain pending human review and never enter public threads. Existing discussion answers are reviewed fixtures. Verification codes and mentor permissions are front-end demo state, not production security controls.

The student navigation is the focus. Existing host and mentor screens remain reachable at `#/host` and `#/mentor`, and onboarding at `#/onboarding`. Add `?notes` before the hash to display existing design annotations. The older PDF is an archived wireframe and does not reflect this refresh. The header uses the supplied `Logo.png` wordmark. Organization and event imagery uses locally bundled stock photography; see [photo credits](assets/CREDITS.md).

## Validation

Local Chromium checks cover search/reset, verification success and failure, RSVP, private pending questions, and route rendering. Student routes were checked at 390px for horizontal overflow; desktop feed, event, and thread screenshots were visually reviewed. JavaScript syntax checks pass.

## Files

- `index.html`: document shell and font loading
- `styles.css`: brand tokens, shared styling, responsive student layouts
- `app.js`: routes, screens, and in-memory interactions
- `data.js`: fictional fixtures
