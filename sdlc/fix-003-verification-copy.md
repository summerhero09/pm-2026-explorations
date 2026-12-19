# FIX-003 · Make verification claims accurate

**P3 · Jake · Implemented.** Event and account copy now distinguish organization verification, student verification, and sign-in. [Event trust panel](../app.js#L610) · [Account status](../app.js#L679)

| Decision | Approved for the MVP |
| --- | --- |
| Organization and speaker claims | Show the organization’s verification note when its status is verified. Show speakers’ names and stated affiliations. Defer individual verification or training claims until explicit records support them. |
| Student access | Keep browsing and outbound links public. Require a student account for Commons RSVPs and advance questions under the existing rules, including while student verification is pending. Keep advance questions in the existing review queue. |
| Verification enrollment | Keep the current school email and counselor sign-up options for Dec 21. Show the recorded status in Account and explain manual review. Keep existing verified records and remove general verification claims where there is no supporting record. |

## Enrollment and host metrics

- **Today.** Sign-up records school email or a counselor contact. New student profiles start pending. Commons staff confirm student status through Review. Email confirmation and student verification are separate steps. The counselor contact is recorded for manual follow-up.
- **If approval became required.** Show pending, rejected, and retry states, give students a way to return to the event after approval, and enforce the rule in both the UI and database write policies. Decide how to handle existing RSVPs and demo accounts. The manual review wait could cost students a spot before the event starts and reduce RSVPs and audience data for hosts.
- **If visitors stay signed out.** Event browsing alone adds no host reach metric. Clicks from **Register on the host’s site** and official next-step links are logged, including for signed-out visitors. These are click totals. Commons RSVPs supply account-linked counts and the optional **New to you** response. External registrations and attendance are outside these metrics.

## Implementation and checks

- Update the student sign-in, account and counselor copy, and the event trust panel in `app.js`. Use the current organization and profile status fields.
- Local fixtures covered events with and without speakers, signed-out and student account views, pending RSVP persistence in **My Events**, and advance question submission for review. Confirm the RSVP and review queue on the deployed app after rollout.

No enrollment, permission, or metrics changes are part of this fix.
