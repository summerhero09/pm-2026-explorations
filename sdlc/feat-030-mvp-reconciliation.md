# FEAT-030 · Roadmap vs. the working MVP

Owner: Rose · Dec 19, 2026 · Compares the roadmap in *Figma Chi Final MVP Document.md* (§4, Themes 1–4) and its Convergence section with the app on the live database. Use this to explain differences in the Dec 21 submission.

Database counts on Dec 19:

- **Real organizations:** 12, with 12 published events (5 upcoming) and 2 in review.
- **Sample organizations** (labeled "Sample"): 8, with 23 events (12 upcoming).
- **Accounts:** 20 student, 2 host.

## Project by project

| Roadmap project | MVP? | In the app | Difference to explain |
|---|---|---|---|
| T1·1 Verified mentors who share students' backgrounds | MVP | Hosts verify the **organization**: sign-in email on the org's domain, then Commons team review. Every event is reviewed before students see it. Speakers appear with their stated affiliation and background tags (e.g. first-gen); first-gen students get speaker-match reasons in the feed. | **Speakers are not individually verified.** No video interview, minor-safety training, background check or annual re-verification. Trust rests on the verified org plus event review. FIX-003 removed copy that claimed otherwise. Hosts can't add or edit speakers in the app; the team does it. |
| T1·2 Follow-up Q&A with anonymous names | post-MVP | Not built. Students can send a question **before** the event; it's held for team review, then shown to the host. | As planned. Pre-event questions are the MVP stand-in for live Q&A. Live Q&A happens on the host's video platform (join link). |
| T2·1 Next step after every session | MVP | Required on every event: title, official https link, label. Clicks are logged and count toward host reach. | **No deadline field** on the host form (the roadmap example has "due [date]"). Ending the live session with the step on screen is a host guideline, not enforced. |
| T2·2 Fee waivers and cost facts | post-MVP | Not built. | As planned. |
| T2·3 Recording, recap & reminders | recording link MVP | **Done Dec 19 (FEAT-006):** hosts add a recording link and up to 5 summary points from their event page after it ends. Students see "Recording available / pending / unavailable". Calendar (.ics) download after RSVP. | No recap email and no automatic reminders (post-MVP, as planned). |
| T3·1 Public event seeding | MVP | Jake's catalog of real organizations and external events. Students register on the host's site and Commons logs the click. | **Target was 30 events at launch; there are 5 upcoming real events today.** Labeled samples fill the gap until FEAT-027/029. |
| T3·2 Event tagging & filtering | MVP | Six categories: stage, decision, community, interest, host type, format; plus state. Filters for each. Student identity choices stay private. | Matches. Added a state filter (location matching) beyond the roadmap. |
| T3·3 Event personalization | MVP | Onboarding (stage, state, topics, optional first-gen/need/communities/academic interests, follows). "For you" ranks by these plus past RSVPs, with up to two reasons per card. "Worth a look" adds two more picks. | Matches. |
| T3·4 Counselor share links | post-MVP | Not built. | As planned. |
| T4·1 Pilot schools recruiters skip | MVP (no dev) | Not in the app; outreach work. | Not started in the app; no school-level tracking. |
| T4·2 New-reach report | MVP | RSVP asks "Had you heard of [host] before?" Hosts see RSVPs, % new to them and next-step clicks, as totals only. | Matches. |
| T4·3 Host value & pricing pilot | MVP | **$25 spring pilot (FEAT-012):** a host clicks "Join the spring pilot" and sees Zelle instructions (commons.team.mail@gmail.com, memo "<Org> spring pilot"). The team records each payment on the Review page, which turns on the Partner report through June 30, 2027. Payments total, list and CSV feed the Dec 21 report. | The roadmap planned interviews and commitments. For the course's $100 requirement we sell a real paid pilot instead. **Payment is by Zelle, recorded by hand; no Stripe**, so nothing is charged in the app. The $2,000/yr annual Partner plan can still be requested and is invoiced outside the app. |
| T4·4 Recurring host programming | post-MVP | Partly: hosts can now edit time, length, links, recap and tags, and cancel. No templates or recurring series. | Edit/cancel built early because hosts need it for a real pilot. |
| T4·5 Partner impact & intelligence | post-MVP | **Built early:** `#/host/report` has a cross-event table, monthly trend, audience interests (only with 5+ students), unmet needs and a CSV. | Pulled forward because it is what the $25 pilot and $2,000 plan sell. Privacy rules from the roadmap hold: totals only; first-gen, need and community answers are never used. |

## Verification and trust (Convergence section)

| The doc says | The app does |
|---|---|
| **Students:** school email or counselor confirmation to RSVP and ask questions; personal email can create an account but doesn't prove high-school status. | Anyone can browse. Signing up records the method: school email, or counselor plus the counselor's email. Status stays **pending** until the Commons team approves it on the Review page. Pending students can still RSVP and send questions (questions are moderated anyway). **Counselor confirmation is manual (FEAT-008):** whoever is on review duty clicks **Email counselor**. That opens a prefilled email, cc'd to the team inbox, asking only for confirmation of enrollment, with nothing about the student's background. They approve when the counselor replies from a school address. The student's account page says it usually takes two school days and gives the team inbox. |
| **Facilitators:** identity and affiliation verified, minor-safety training, annual re-verification. | Not built (see T1·1). |
| **Organizations:** org-domain email plus organizational review; every event reviewed, whatever the plan. | Matches. Plan status is never shown to students and doesn't change review. |
| **Content rules:** sponsor pitch last and labeled; sponsors can't buy ranking; sponsored content capped near 1 in 5. | Sponsored events carry a label and the sponsor's name, and ranking ignores sponsorship. **The 1-in-5 cap is not enforced in code**: there are no sponsored events yet, and the team would enforce it at review. |
| **Safety of minors:** no direct messages between adults and minors. | No messaging exists. Hosts never see student identities, only totals; students' questions reach hosts only after team review. |

## Built beyond the roadmap

- Students suggest hosts, and verified hosts refer hosts (the "host, co-host and referral loop" distribution channel). Each contact gets one invite email at most. Invites go from commons.team.mail@gmail.com once the Gmail app password is set (FEAT-015/016).
- Student accounts can't become hosts.
- Reviewer accounts get a read-only host preview.

## Gaps worth stating in the submission

1. Speaker-level verification (T1·1) is the largest gap. Today's trust model is the verified organization plus event review.
2. The real catalog is below the 30-event launch target.
3. Student verification and counselor checks are manual. That works at pilot scale but needs a staffed review rota.
4. Money moves outside the app (Zelle). The app records it so the $100 report is auditable.
