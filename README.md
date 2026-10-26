# Open Door — college-advice prototype

Open **[index.html](index.html)** directly in a desktop browser. No server, build step, dependencies, or internet connection is needed. Share that single HTML file with teammates.

This is a class-project prototype with warm paper backgrounds, forest-green accents, and distinct topic colors. Typography, event posters, and interface assets are embedded in the HTML; there are no external assets. All organizations, event details, program eligibility, verification claims, and answers are illustrative. Registrations, messages, moderation, and uploads are simulated. Data stays in memory and resets when the page reloads. Calendar buttons download a sample `.ics` file; email links use an intentionally invalid stub address.

## Screens

- Discover: a dated event feed, list/month views, community calendars, following/unfollowing, stage/topic/recording filters, recommended events, and past recordings. Recommendations prioritize topics chosen during onboarding; otherwise they show starter picks. The demo calendar begins in November 2026.
- Onboarding: three skippable context steps, plus optional student verification.
- Event detail: verification explanation, registration, calendar download, guest invite, and program pathway.
- My Events: registrations, cancellation, and simulated email reminder preferences.
- Recording: placeholder player, summary, follow-up queue, and post-watch program prompt.
- Ask a Verified Person: question submission, review status, and searchable answered library.
- Programs: directory, program detail, referral stubs, and moderated group Q&A.
- Host: verification application, dashboard, event creation, question approval/answers, and recording/summary upload simulation.
- Safety & moderation: group-only boundaries, verification explanation, and sample report form.

## Prototype Controls

Open the dashed **Prototype Controls** panel at bottom-right. The default panel shows Event sources, Program connections, Recordings & summaries, and Ask a verified person. Expand **More options** for trust, sharing, and display settings. Changes apply immediately; unavailable screens return to Discover. Decision notes are hidden by default for a cleaner preview.

1. Event model: hosted + external, external only, or hosted only.
2. Program contact path: referral, moderated group channel, or both side by side.
3. Recordings and summaries.
4. Async verified-person question queue.
5. Verified badge: checkmark, role label, or three-part verification.
6. Student verification in onboarding.
7. Guest referral / invite-a-friend links.
8. Calendar downloads and email reminders.
9. Sponsor placement: none, event label, or program banner.
10. Safety and moderation information.
11. Dashed `[TBD]` decision annotations.
12. Reset controls to defaults (preserves session registrations and submitted content).

## Suggested walkthrough

Select a community calendar and follow it, switch between List and Calendar views, or select a date to see its events. Start onboarding with “Make it yours” on Discover, register for an event, and open My Events. Simulate attendance or watching a past recording to reveal a program contact prompt. Switch program contact to Both and submit a group question. Submit a question through Ask a Verified Person, then use the Host dashboard to approve and answer it. Complete the sample host verification to create a new event in the feed.

## Validation

JavaScript syntax and 2,592 screen/control combinations were checked with a local Node harness, including registration, external handoff, moderation, answers, program questions, host verification, event creation, onboarding, and reset. Additional checks cover month/year navigation, date filtering, following/unfollowing, interest recommendations, empty states, and simplified controls. Generated HTML structure was checked across 18 screens/views. The harness checks generated content and state transitions; it does not replace browser testing. Visual browser QA was unavailable in the implementation session.
