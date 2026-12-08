# Commons — working MVP

Open `index.html` in a browser (or the deployed site). Data lives in Supabase: organizations, events, student and host accounts, RSVPs, next-step clicks, and advance questions are all saved. No build step.

## How it fits together

- `vendor/supabase.js` — Supabase JS client 2.120.0 (MIT), bundled so the site has no CDN dependency.
- `config.js` — project URL and publishable key. Safe to ship: row-level security in the database decides what each visitor can read or write.
- `api.js` — sign-up/sign-in and every read and write, mapped into the shapes the screens use.
- `app.js` — routes and screens. `boot.js` loads data, then starts the app.
- Database (Supabase project "FigmaChi"): tables `orgs`, `profiles`, `events`, `rsvps`, `next_step_clicks`, `event_questions`; functions `apply_org`, `event_stats`, `admin_queue`, `admin_review`. Hosts can only submit events as pending; students can only change their own preferences; hosts only see totals for their own events.

## Accounts

- **Students** sign up with a school email (or a counselor's email). They can RSVP right away; the Commons team confirms student status by hand during the pilot.
- **Hosts** sign up with a work email, then apply to verify their organization. The work email must be on the organization's domain. The Commons team approves the organization, and every event, before students see it.
- **Commons team** accounts (`profiles.is_admin`) see the Review page at `#/admin`.

Events from the seven fictional sample organizations are marked “Sample” and stay until real public events replace them.

## Demo path (core flow only)

The app is scoped to the MVP core flow in the roadmap. The Opportunities tab, the discussion board, the Recordings page, and the facilitator flow were removed (December 2026); follow-up Q&A threads are post-MVP.

**Student:** Discover → Personalize my feed (stage, topics, optional background, follow organizations) → the feed ranks events and says why each one appears → open an event and check who's behind it → sign up with a school email and RSVP (answering whether they had heard of the host) → take the event's next step on the official site → see it in My Events.

**Host:** Host workspace → verify the organization → create an event with a required next step (link to an official site) → confirm the guidelines and submit for review → Commons approves it → see RSVPs, the share of students new to the host, and next-step clicks.

## Validation

An end-to-end browser test runs the real Supabase client against a local stand-in for the API (38 checks: sign-up, RSVP with the heard-of-host question, next-step clicks, questions, preferences, host verification and event submission, admin approval, host reach). Database access rules were tested separately by impersonating anonymous, student, host, and admin users (21 checks).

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
