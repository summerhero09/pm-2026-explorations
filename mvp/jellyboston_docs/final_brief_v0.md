# App Demo brief

Shared README and progress tracker for the Commons MVP. Humans and AI agents working on the app should read this first and update it when they ship something (move items to **Done**, add a line to the **Changelog**).

Last updated: Dec 19, 2026, evening (Rose: Partner plan paid by Zelle to a phone number, host event edits and cancel, team Gmail, counselor email, tests in repo, MVP reconciliation; the $25 pilot and payments log were removed).

**Status in one line:** the core student and host flows, event tags, location matching, student community choices, host suggestions, host event edits, and the Partner plan request (paid by Zelle outside the app) all work end to end on the live database. **Still to do by hand before Dec 21:** replace the placeholder Zelle number [1234567890] with the team's real one (`ZELLE.phone` in app.js); collect the $100 from real hosts; create the Gmail app password so invites send by themselves (see **Team Gmail**). How the app compares with the roadmap: [FEAT-030 reconciliation](../../sdlc/feat-030-mvp-reconciliation.md).

**For the Dec 11 presentation:** both demo logins are loaded with content (see **Presentation demo content**). Jake's FEAT-024 and FIX-001 migrations were applied to Supabase on Dec 10 at 5:40 pm; before that, finishing onboarding on the live site failed because profiles.academic\_interests didn't exist. **When a PR adds a file under supabase/migrations/, someone must also apply it to the FigmaChi project** (Supabase MCP apply\_migration or SQL editor), or the live app breaks.

**Rollout status:** FEAT-023 is in main. FEAT-024 and FIX-001 are deployed, and Jake confirmed academic preferences and reviewer access on the live app. Catalog retagging remains a separate P2 task. [Rollout checks](../../sdlc/feat-024-fix-001-rollout.md#deployed-checks-confirmed-by-jake)

## Links and access

The app is live, saves real data, and redeploys by itself on every push to main. The demo is due Dec 11 and the working app Dec 21\.

| What | Where | How to get access |
| :---- | :---- | :---- |
| Live site | [pm-2026-explorations.vercel.app](https://pm-2026-explorations.vercel.app/) | Public |
| Code | [github.com/summerhero09/pm-2026-explorations](https://github.com/summerhero09/pm-2026-explorations) (app files are at the **repo root**; this mvp/ folder only holds these team docs) | Public repo |
| Hosting | Vercel project in Chris’ GitHub account, no build step | Chris owns it \- we don’t need access (anything pushed to main deploys automatically). **Root Directory must be blank** (it used to be mvp) — Chris, please confirm in Vercel → Settings → General. If it still says mvp, the site serves this docs folder instead of the app. |
| Database \+ login | [Supabase project “FigmaChi”](https://supabase.com/dashboard/project/dbqbwudbqravsjkoycub) | Everyone should be invited already |

Supabase settings already done: **Confirm email is off**, so sign-up works instantly and sends no email.

## Test logins

Sign in from the person icon at the top right of the live site. These are demo accounts on a fake domain, so they can also go to the graders.

| Flow | Email | Password | What it can do |
| :---- | :---- | :---- | :---- |
| Student | student@commons-demo.org | 123456789 | Personalize the feed, RSVP, take next steps, send questions, suggest a host. Verified; Senior in California, first-gen, follows Ashford, Bright Path and Commons Demo College. |
| Host | host@commons-demo.org | 123456789 | Belongs to the verified demo org “Commons Demo College”: create events, see reach, refer other hosts |
| Commons team (Review page) | team@commons-team.org (role “team”, not a student) | 123456789 | Approves organizations, events, students and questions at \#/admin |

**Student accounts can't become hosts.** The host pages show “This is a student account” and the database (apply\_org) refuses org applications from student accounts, so the shared student login stays a student. To test hosting, sign up a separate host account with a work email.

Sign in with the Commons team account to switch between **Student view** and the read-only **Host preview** for Commons Demo College. Use the student and host demo accounts to test submissions. [Reviewer setup and access](../../sdlc/fix-001.md#developer-guide)

The shared team@commons-team.org login (for graders and the team), Rose (rose.z@yale.edu) and Jake (jake.boston@yale.edu) have the Commons team role, given Dec 10. It can approve organizations, events, students and questions and send host invites, so change its password after grading. To give it to another account, run this in the Supabase SQL editor, then refresh the site and a **Review** link appears:

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

Current accounts (Dec 21): the three demo logins above, rose.z@yale.edu and jake.boston@yale.edu (students with the team role), and the 12 sample students demo.student01–12@commons-demo.org, whose RSVPs give the demo host its reach numbers. On Dec 21 Rose deleted every other account (2 test hosts with their orgs "Figma Chi" and "host test 1", and 7 early sign-ups); the stray student@demo.org was deleted on Dec 19 (FEAT-013).

### Team Gmail (FEAT-016)

**commons.team.mail@gmail.com** is the team's one public address:

- the site footer contact;
- the sender and reply-to for host invites;
- cc'd on counselor emails and on "Email it myself" invites.

It is one constant in app.js (`TEAM_EMAIL`) and one in the invite-host function. Keep the login in the team's password manager, not in this repo.

**To make invites send by themselves (FEAT-015):**

1. Sign in to the account and turn on 2-Step Verification.
2. Create an app password at myaccount.google.com/apppasswords. **Jake already made one** for password-reset emails (FEAT-007, Supabase Auth SMTP); the same 16 characters work here. The account's normal password does not: Google refuses it for app sign-ins.
3. Paste the 16 characters into Supabase → Edge Functions → Secrets as `GMAIL_APP_PASSWORD`.
4. Test by suggesting a host with an address you control. The Review page should show "emailed".

**Zelle:** hosts pay to a **phone number**, shown on the Plan page. It is a placeholder, `[1234567890]`, until someone sets `ZELLE.phone` in app.js to the number enrolled in Zelle at a teammate's bank. No payment service is connected to the site.

## Presentation demo content

Added Dec 10 for the presentation (migration demo\_presentation\_content; everything fictional and marked demo).

* **Commons Demo College (host@commons-demo.org)** has 5 events, one of each title (two duplicate pending copies of *Finding your essay story* were deleted on Dec 21): *First-gen info night* (Dec 16, published: 10 RSVPs, 4 new to the college, 4 next-step clicks, 3 questions), *Reading your financial aid offer* (Jan 13, published: 7 RSVPs, 1 question), *Engineering student panel* (Jan 27, published), *Finding your essay story* (Apr 8, published), and *Writing your “Why us?” essay* (Nov 18, past: 11 RSVPs, 64% new, 7 clicks, a 3-point summary). None is in review now, so to show approval live, create a new event as the host and approve it with team@commons-team.org.  
* **Demo student (student@commons-demo.org)** is verified, follows Commons Demo College, and has RSVP'd to the info night, the aid Q\&A, Ashford's *I almost crossed Ashford off my list* and *Finding your people: LGBTQ+ and cultural centers*; it has one question on the info night and one host suggestion. Jake's scraped events are external, so students register on the host's site (Commons logs the click) instead of RSVPing.  
* **Review page** shows two queued host suggestions: one from the student (Lincoln High College Access Club) and one host referral from Commons Demo College (Ridgeview Community College). Their contacts are .example addresses, so nothing can be delivered.  
* **Placeholder students:** 12 accounts demo.student01–12@commons-demo.org (random passwords, can't sign in, already verified) supply the other RSVPs, clicks and questions, so the host's reach pages show realistic totals. This was a fallback; nothing else needed fake accounts.  
* **To remove all of it:** delete from public.events where id in ('dh1','dh2','dh3','dh4'); delete from public.host\_suggestions where contact\_email like '%.example.%'; delete from auth.users where email like 'demo.student%@commons-demo.org'; (RSVPs, clicks and questions cascade).

## How it's built

Plain HTML, CSS and JavaScript with no framework and no build step; Supabase holds the data and the logins. The browser talks to Supabase directly, and database row-level security decides what each visitor can read or write.

| File (repo root) | Job |
| :---- | :---- |
| index.html | Loads the scripts below in order |
| config.js | Supabase URL and publishable key (safe to be public) |
| vendor/supabase.js | Supabase JS client 2.120.0, bundled locally |
| data.js | Fixed vocabulary: topics, event formats, US states, event tag categories (EVENT\_TAGS, STAGES, HOST\_TYPES), student community choices |
| api.js | Every read and write: sign-up/in, RSVP, clicks, questions, host apply, event submit, stats, admin review. mapEvent() turns DB rows into what app.js renders. |
| app.js | All screens and routes (\#/discover, \#/event/\<id\>, \#/host, \#/admin, …), recommendation logic (reasonsFor), and click handlers |
| boot.js | Loads data from Supabase, builds the student profile (STUDENT), starts the app |
| styles.css | Styling |

| Table | Holds | Who can write |
| :---- | :---- | :---- |
| orgs | Host organizations; status pending / verified / rejected; org\_type (university, nonprofit, foundation, community, network, company, commons) | Host accounts apply via apply\_org() (student accounts are refused); only the Commons team changes status |
| profiles | One per account: role, stage, state, topics, first-gen, need, communities, follows, verification, org\_id, is\_admin | Users edit only their own preference fields. Readable only by the user and admins, never by hosts. |
| events | Events with next step, join link, speakers (JSON with background tags), audience, regions, decisions, identities, interests, status | Verified hosts insert as pending with a required next step; the team publishes |
| rsvps | Student RSVPs \+ the “heard of this host before?” answer | Students, own rows, published events only |
| next\_step\_clicks | One row per next-step click | Anyone, write-only |
| event\_questions | Questions sent ahead of an event | Students write; the host's org and the team read |
| org\_plans | One row per org: plan (community / partner), active\_until, requested\_at, request note | Hosts request via request\_partner\_plan(); only the team activates it (admin\_set\_plan) after the Zelle payment arrives. Readable by the org's hosts and the team. |
| host\_suggestions | Hosts suggested by students or referred by verified hosts (referrer\_role student/host, referrer\_org): org name, contact name/email, website, note, status (queued / sending / emailed / duplicate / skipped / failed) | Students add via suggest\_host() only; they read their own rows. The team reads all and changes status. |

Database functions:

- **apply\_org:** checks the sign-in email is on the org's domain.
- **event\_stats:** totals for the host's own events only.
- **admin\_queue** and **admin\_review:** Commons team only.
- **suggest\_host:** students and verified hosts, not reviewers; 5 a day; marks repeat contact emails as duplicates.
- **request\_partner\_plan(note):** a verified host asks for the Partner plan.
- **admin\_set\_plan, partner\_report:** team, or the org on an active plan for the report.
- **host\_update\_event:** own org only. Changes time, length, join link, recording link, summary and tags. No re-review; refused on cancelled events.
- **host\_cancel\_event:** own org only. Sets cancelled\_at and an optional note; the event leaves the feed and the database refuses new RSVPs.

Edge function **invite-host** (code in supabase/functions/invite-host/, deployed to Supabase, v3 on Dec 19): sends one invite email per suggested contact.

- **Gmail (preferred):** sends from commons.team.mail@gmail.com over SMTP port 465 when the `GMAIL_APP_PASSWORD` secret is set. Supabase blocks ports 25 and 587.
- **Resend (fallback):** used if `RESEND_API_KEY` and `INVITE_FROM` are set instead.

Replies go to the team inbox (`INVITE_REPLY_TO` overrides that). Until a sender is set, suggestions stay "queued" and the team sends them by hand from the Review page. Redeploy after editing the code (Supabase CLI or MCP deploy\_edge\_function).

Migrations applied so far (Supabase → Database → Migrations): commons\_core\_schema, drop\_partial\_schema, core\_schema, admin\_review, anon\_policies\_without\_helpers, event\_regions, event\_tags, student\_communities, students\_cannot\_host, host\_suggestions, feat001\_real\_catalog, feat024\_onboarding\_interests, fix001\_reviewer\_preview, host\_referrals, demo\_presentation\_content, team\_role, partner\_plan, partner\_report\_access\_fix, pilot\_payments, host\_event\_tools, remove\_pilot\_payments (Dec 19; the last one undoes pilot\_payments). SQL for each is in supabase/migrations/.

Applied Dec 10. `20261210220300_feat024_onboarding_interests` adds the private academic-interest preference and expands allowed tags. `20261210220353_fix001_reviewer_preview` adds reviewer submission restrictions to the existing database policies and functions.

### Event tags (roadmap Theme 2, Project 2)

Every event can be tagged in the roadmap's six categories. The three tag lists use short keys; the database **rejects any other value**, so the scraper must use exactly these.

| Category | Stored in | Allowed values (key → label) |
| :---- | :---- | :---- |
| Stage | events.audience | junior → Juniors, senior → Seniors |
| Decision | events.decisions | list → Building a list, aid → Cost & aid, edrd → ED vs. RD, essays → Essays |
| Audience / community | events.identities | firstgen → First-gen, fgli → FGLI, lgbtq → LGBTQ+, affinity → Cultural & affinity (empty \= all students) |
| Interest | events.interests | stem, engineering, humanities, arts (empty \= any interest) |
| Host type | from orgs.org\_type | university → College; nonprofit / foundation / community → Nonprofit; network → Student org; company → Company; commons → Commons team |
| Format | events.event\_type | Panel, AMA, Workshop, Info session, Q\&A |

Location: events.regions holds **full U.S. state names** (e.g. "New York"). Empty means the event is relevant everywhere; only fill it for state-specific events (state aid, in-state admissions, local programs).

To add a category value: update the check constraint on public.events (or profiles) **and** the matching list in data.js.

## What works now

Both sides of the core flow work end to end against the live database. All 8 organizations and 19 events are fictional samples (demo \= true), shown with a “Sample” label and dated December 2026 to February 2027\.

**Student**

* Browse without an account; sign up with a school email, or a counselor's email if the student has no school address. Student status is confirmed by hand on the Review page.  
* Onboarding (3 skippable steps): application stage, state (all 50), topics, optional first-gen and financial-need questions, optional community choices (LGBTQ+, Cultural & affinity; private, never shown to hosts), organizations to follow. Saved to the profile.  
* FEAT-023 adds organization search and a type dropdown in step 3. Follows stay selected when filters hide those organizations.
* Feed filters: keyword search (also matches tag names); Topic, Decision, Community, Interest up front; under “More filters”: Grade, Format, Recording, Host type, Where it is hosted (on Commons vs external), State; click a calendar day.  
* “For you” weights topic, community, and state matches above host follows, application stage, and background. A topic from an ended event the student RSVP’d to adds up to one ranking point. Cards show up to two reasons. “Worth a look” can surface two additional events that pass the active filters and link a chosen topic to an event decision tag.
* Step 2 offers private academic preferences and shows new community choices when upcoming events support them. An academic match adds up to 2 points and can qualify an event for **For you**. Students who share only academic interests or state can browse the full filtered list, with matches ranked higher.
* FIX-002 filters explicit stage mismatches before ranking **For you** or selecting **Worth a look**. A senior won't see a junior-only event in either personalized list. Events for both stages or without a stage tag proceed through the usual matching rules.
* Event page: host and how it was verified, “For students in \<state\>” label, tag labels, speakers with background tags, sponsor label, and one “next step” link to an official site (clicks are logged). There is also a box to send a question ahead (held for review, with a character limit and live count).  
* RSVP asks “Had you heard of \[host\] before?” and saves the answer. After RSVP: join link (if the host gave one), calendar file, copy link, cancel. My Events lists RSVPs.  
* Hosts can refer hosts too: verified hosts get a “Refer a host” button in the host workspace and on the Organizations page. The pop-up says the invite will mention their organization, and the invite email reads “\<Org\> invited \<new org\> to host on Commons”. Student suggestions still never name the student. Unverified hosts and Commons reviewers can't send suggestions.  
* Suggest a host: on the Organizations page (\#/calendars), signed-in students can click “Suggest a host” and enter the organization, contact name and email, website and an optional note, and confirm it's OK to email them once. The contact gets one invite email with a link to the host sign-up (\#/host). The email never names the student, and each address is emailed at most once.  
* Student accounts can't become hosts: the host pages show “This is a student account”, and the database refuses organization applications from student accounts.

**Host**

* Sign up with a work email, then apply to verify the organization; the email must be on the org's domain. The org stays pending until the Commons team approves it.  
* Create an event in 3 steps: details (format, topic, grade, optional decision / community / interest tags, optional states; host type is shown from the verified org and can't be changed), optional join link, cover and a required next step, then a guidelines check. Submitted events stay hidden until approved.  
* Event page for hosts: RSVPs, % of attendees new to the host, next-step clicks, questions sent ahead. Totals only, never individual students.
* **Manage event (FEAT-006):** on the host's event page, **Edit details** changes date and time, length, join link, recording link, summary (up to 5 lines), audience and tags right away, with no re-review. Title, description, speakers, next step and sponsor still go through the team: email commons.team.mail@gmail.com. **Cancel event** takes an optional note for students. The event leaves the feed and organization pages, takes no new RSVPs, and its page shows "Cancelled by the host" with the note.
* **Paying for Partner (FEAT-012):** after **Request Partner plan**, the Plan page shows how to pay: send $2,000 for the Partner plan (1 year) by Zelle to the team's phone number (placeholder [1234567890]), memo "<Org> Partner plan". Nothing is charged in the app and no payment service is connected. The team activates the plan from the Review page once the money arrives.  
* **Partner plan (\$2,000/yr, Roadmap Theme 3 · Project 3):** per-event reach stays free on each event page. On the Plan page a verified host can **Request Partner plan** (optional note). The Commons team sees it under **Partner plan requests** on the Review page and clicks **Activate for 1 year** (or Decline); billing is by invoice outside the app. Partner hosts get **\#/host/report**:
  * *Outreach effectiveness:* every published event side by side (RSVPs, new-to-you %, next-step clicks and click-through, questions) plus a CSV download.
  * *Engagement trend:* RSVPs by month and returning students.
  * *Audience interests:* application stage, state, topics and academic interests of attendees.
  * *Unmet needs:* students on Commons per topic vs. upcoming events, with the biggest gap flagged.
  * *What stands out:* 2–4 plain-sentence takeaways computed from the above.
  * Privacy: totals only; audience shown only when 5+ students (3+ per state/topic/interest); first-gen, need and community answers are never used. Plan status lives in the private org\_plans table (the org's hosts + the team only) and is never shown to students.
  * Commons Demo College is an active Partner (until Dec 2027), so the demo host and the team's host preview can open the report.

**Commons team**

* Review page (\#/admin): approve or reject pending organizations, events, students and questions. **Host suggestions** shows each suggestion’s status. Reviewers can send or claim queued and failed invites, reopen skipped suggestions, and resolve manual email claims. [Host suggestion management](../../sdlc/feat-019-host-suggestion-management.md)
* **Counselor check (FEAT-008):** whoever is on review duty handles it. Students who signed up through a counselor show an **Email counselor** button. It opens a prefilled email, cc'd to the team inbox, that asks only whether the student is enrolled and shares nothing about their background. Approve the student once the counselor replies from a school address. Meanwhile the student's account page says the check usually takes two school days and gives the team inbox. Pending students can still browse, RSVP and send (moderated) questions.
* **Host preview** lets Commons reviewers browse the demo host dashboard and event details. Reviewer accounts retain moderation access. Host creation, organization applications, student host suggestions, and advance questions are blocked for reviewers.

## Open decisions (team)

| Decision | Why it matters | Options |
| :---- | :---- | :---- |
| Who sends host-invite emails | **Decided Dec 19: team Gmail.** Code is deployed. | Waiting on the app password: Jake's FEAT-007 one can be reused (see **Team Gmail**). Until then, use "Email it myself" on the Review page. |
| Team Gmail account | **Decided: commons.team.mail@gmail.com** | Used everywhere the app shows or sends email. |
| What we sell for the \$100 and to whom | **Dec 19:** no in-app pilot or payments log. The only paid plan in the app is Partner ($2,000/yr), paid by Zelle to a phone number. **Still open:** what the four clubs pay toward the $100, and how the team records who paid for the Dec 21 report (outside the app). | Set the real Zelle number in app.js. |
| Keep or delete sample data for graders | Real events from the scraper should replace the samples; mixing both may confuse graders. | Keep the samples labeled “Sample” until real events are in, then delete (SQL in “Working on it safely”). |

## Priority List

P3: top priority

* **FEAT-001 [done]** Scraping (Jake). Replace sample orgs and events with 40–60 real public ones (Theme 2 P1): college virtual info sessions, QuestBridge and access-nonprofit webinars, cultural-center panels. Each one should say “Hosted by X · Listed on Commons” and have a real next-step link. Insert them as published rows in orgs and events, and fill audience, decisions, identities, interests and regions using the keys in “Event tags” above.  
* **FEAT-022 [done]** Past events (implemented). Retain ended online events on organization pages under “Past events” and show each event’s recording status.
* **FEAT-011 [done]** Confirm the Vercel Root Directory is blank (see Links) and click through the live site once after the latest deploys: personalize the feed as the test student (state, community choices), try the new filters, suggest a host from the Organizations page, create an event with tags as the test host, and approve it from the Review page.  
* **FEAT-00 [done]4** Record a short screen recording of the core flow as a backup for the live demo. \[after we finish all features\]
* **FEAT-024 / FIX-001 rollout [done]** Confirmed academic preferences and reviewer access on the deployed app. [Rollout checks](../../sdlc/feat-024-fix-001-rollout.md#deployed-checks-confirmed-by-jake)

P2: medium priority

* **FEAT-016 [done Dec 19]** Team Gmail commons.team.mail@gmail.com: site footer, invite sender and reply-to (see **Team Gmail**).  
* **FEAT-015 [code done Dec 19; needs the Gmail app password]** Turn on automatic host-invite emails once the sender is decided: with Resend, set RESEND\_API\_KEY and INVITE\_FROM (and INVITE\_REPLY\_TO) in Supabase → Edge Functions → Secrets; with Gmail, swap the Resend call in supabase/functions/invite-host/index.ts for SMTP and redeploy. Then test by suggesting a host with your own non-student email. Until then, send queued suggestions by hand from the Review page.  
* **FEAT-012 [Dec 19: Zelle-to-phone instructions on the Plan page; the real number and collecting are still to do]** \$100 payment (due Dec 21): the Partner request → activate flow is built, but no money moves in the app. Next: add a Stripe Payment Link (or send an invoice) when a request comes in, for whatever we sell (e.g. a labeled featured listing or a pilot reach report). The team still has to decide the offer and the buyer; students never pay.  

P1: low priority (After Dec 11)

* **FEAT-006 [done Dec 19]** Hosts can't edit or cancel an event, change its join link or tags, or add a recording link or summary after it ends. Do these with SQL until they're built.  
* **FEAT-007 [done]** Added **Forgot password?** and web recovery with global sign-out after reset. Jake confirmed email delivery and the reset flow after updating the recovery template. [Implementation changelog](../../sdlc/feat-007-password-reset.md#changelog)
* **FEAT-008 [done Dec 19]** Counselor confirmation only stores the counselor's email; someone on the team has to contact them.  
* **FEAT-009 [automated check done Dec 19]** Check the main screens on a phone (the feed now has more filters; check the filter bar wraps cleanly).  
* **FEAT-013 [account deleted Dec 19; sample data is Jake's FEAT-027]** Before sending to graders: delete the stray student@demo.org account, and decide whether to keep or delete the sample data (SQL below).  
* **FEAT-017 [done Dec 19: tests/, 94 checks]** Put the automated browser test in the repo. Claude had been running a Playwright test (68 checks across the student, host, admin and suggest-a-host flows, against a mocked Supabase), but it only lives in Claude's workspace, so nobody else can run it yet.  
* **FEAT-018 [deferred]** Supabase’s built-in leaked-password protection requires a hosted project on Pro or higher. No upgrade is planned. [Supabase pricing](https://supabase.com/pricing)
* **FEAT-019 [DONE]** Student suggestion history and withdrawal, reviewer reopening, and manual invite claims are implemented. [Implementation and rollout](../../sdlc/feat-019-host-suggestion-management.md)
* **FEAT-032 [done]** Simplified host navigation and preserved reviewer access to Host preview. [Implementation plan](../../sdlc/feat-032-host-navigation.md)
* **FEAT-026** Disable commenting from host view 
* **FEAT-027** Delete sample events 
* **FEAT-028** Scrape photos for existing groups
* **FEAT-029** Scrape our 'premium' hosts:
<hosts>
1. Yale Y-IEEE
2. Yale Q&A
3. Stanford 
4. University at Buffalo APO
5. UC San Diego Filipinx club 
</hosts>

Bugs are tracked separately in Commons\_bug\_list.md.

**Post-MVP in the roadmap (don't build now):** follow-up Q\&A threads with anonymous names, fee waiver and cost facts, recap emails and deadline reminders, counselor weekly share links, the reach-new-students boost, and Partner cross-event reporting.

**Post-MVP feature:** Explore generated “Worth a look” explanations from verified catalog evidence. Review generated copy before publishing and use tag templates as the fallback.

## Remaining Tasks Divided Jake/Rose (12/19)
<prompt>
The following section contains feature work divided between Commons' two primary developers, Jake and Rose. This scopes out what we need to implememnt before final submission on Dec 21st alongside some new features added. FOR AI AGENTS: please update these tasks and mark them `DONE` on completion. Additionally, in the process of implementing these features that you find a bug or another feature that we should add -- alert the developer who is prompting. If approved, please add it to the section `Additional Identified Tasks` with the feature ID and assign it to the developer who is running the current agent that found it.
</prompt>

**Rose**

**P3 · Submission requirements**

1. **FEAT-012 [changed Dec 19: Partner plan paid by Zelle to a phone number; collection in progress]** Agree on the $25 offer and collect payment by Dec 21. The four named clubs can reach $100 if each pays. Track Stanford as pending while the team identifies a club. Use a payment link or invoice and record the amount received, who paid, and what the team learned. Explain what the paid offer includes alongside free Community hosting.
   * *Rose, Dec 19:* the $25 spring pilot and the Review page payments log were built and then removed. The site connects to no payment service.
   * *Built:* after a host requests the Partner plan, the Plan page says to Zelle $2,000 for the Partner plan (1 year) to the team's phone number (placeholder **[1234567890]**). The team activates the plan from the Review page.
   * *Still to do:* put the real number in `ZELLE.phone` (app.js), collect the payments, and keep the record of who paid outside the app.
2. **FEAT-009 [automated check DONE Dec 19; real-phone pass still recommended]** Run the teaching-team walkthrough on a phone in a fresh session. Check onboarding and filter layout, RSVP, My Events after reload, the official next step, and the host and Review pages. If the walkthrough includes joining or watching a session, configure and test one working join or recording link.
   * *Done:* the test suite opens the landing page, feed, event, organizations, account and host sign-up at 390 px. None scrolls sideways; screenshots are in tests/e2e/shots/. Hosts can now set a join or recording link from their event page (FEAT-006).
   * *Recommended:* one pass on a real phone after Jake picks the walkthrough event.
3. **FEAT-030 [DONE Dec 19]** Reconcile the roadmap with the tested submission walkthrough. Record any MVP differences, including manual counselor confirmation and the scope of speaker verification. [Reconciliation](../../sdlc/feat-030-mvp-reconciliation.md). README rewritten to match the app.

**P2 · Follow-up after the walkthrough**

1. **FEAT-006 [DONE Dec 19]** Add host tools for event edits, cancellation, join links, tags, and recordings or summaries. For the submission walkthrough, configure the chosen event through the existing creation or admin flow.
2. **FEAT-008 [DONE Dec 19]** Define who handles manual counselor confirmation and what students see while it is pending.
3. **FEAT-013 [DONE Dec 19]** Review the stray student account and coordinate sample-data cleanup with Jake under FEAT-027.
4. **FEAT-017 [DONE Dec 19]** Add the existing mocked Playwright suite to the repo so both developers can rerun it.

**P1 · Defer until submission requirements are covered**

1. **FEAT-016 [DONE Dec 19]** Set up the team Gmail account for invite replies, account ownership, and site contact.
2. **FEAT-015 [code DONE Dec 19; needs GMAIL\_APP\_PASSWORD, then a test send]** Configure automatic host-invite email and test the sender with an authorized address. Use the manual Review workflow in the meantime.

**Jake**

**P3 · Submission requirements**

1. **FEAT-031** Prepare the teaching-team walkthrough. Share the public URL, private demo credentials, and direct links for Student, Host workspace, and Review. Pick a labeled Commons-hosted event with an available RSVP and a working official next step. Confirm the RSVP persists in My Events after reload, then walk through host reach and the Review queue.
2. **FEAT-024 / FIX-001 rollout [done]** STEM persisted after reload and ranked two engineering events first. Review, Host preview, reviewer restrictions, and normal account access passed Jake's deployed checks. [Rollout checks](../../sdlc/feat-024-fix-001-rollout.md#deployed-checks-confirmed-by-jake)
3. **FIX-003 [done]** Correct the blanket speaker-verification and training claim on event pages. Show those claims only when supported by a verification record. Otherwise show the verified organization's status and the speaker's stated affiliation. Describe the student verification and counselor flow the app actually enforces.
4. **FEAT-029** Support Rose's paid-pilot outreach to Yale Y-IEEE, Yale Q&A, University at Buffalo APO, and the UC San Diego Filipinx club. Keep Stanford pending. Expand the host scrape after the payment and walkthrough are covered.

**P2 · Follow-up after the walkthrough**

1. **FEAT-027** Review the sample catalog after confirming the grader walkthrough. Retain labeled fixtures needed for RSVP, host reach, and Review. Remove all samples once replacement events and grader links are verified, just keep one for walkthrough purposes. We want to keep our final MVP site fresh with real data (this is why). Keep it accessible in the future though in case we want to rollback
2. **FEAT-032 [done]** The Commons logo takes hosts to Dashboard, replacing the view switch. Hosts can preview published and rejected events from the workspace, and the app blocks advance-question submissions from host accounts. [Implementation and checks](../../sdlc/feat-032-host-navigation.md)
4. **FEAT-018 [deferred]** Built-in leaked-password protection requires a hosted Supabase project on Pro or higher. No upgrade is planned. [Rollout plan](../../sdlc/feat-018-leaked-password-protection.md)
5. **FEAT-024 retagging** Prepare a separate reviewed event and host batch with exact before-and-after values and a rollback script. [Retagging plan](../../sdlc/feat-024-onboarding-interests.md#retagging-runbook)
6. **FIX-004 [DONE]** Use **Partner (annual)** and **Community (free)** across all four Host surfaces. The event creation badge shows the plan first, followed by **Hosting included.** [Combined copy plan](../../sdlc/fix-004-fix-005-host-student-copy.md#fix-004-host-plan-label)
7. **FIX-005 [DONE]** Use **Trust details** for the Student event disclosure and a short list with parentheses. [Combined copy plan](../../sdlc/fix-004-fix-005-host-student-copy.md#fix-005-student-event-trust-details)

**P1 · Defer until submission requirements are covered**

1. **FEAT-019 [DONE]** Students can view and withdraw queued or failed suggestions. Reviewers can reopen skipped suggestions and resolve manual claims. [Implementation and rollout](../../sdlc/feat-019-host-suggestion-management.md)
2. **FEAT-028** Source photos for existing groups.
3. **FEAT-007 [done]** Jake confirmed self-service web password recovery after switching Gmail SMTP to port `465` and updating the reset email template. [Implementation changelog](../../sdlc/feat-007-password-reset.md#changelog)

**Additional Identified Tasks**

* **FEAT-031 (Jake, P3)** Teaching-team walkthrough and access.
* **FIX-003 (Jake, P3)** Accurate event and student verification copy.

## Done

* **FEAT-007** Self-service password recovery with Gmail delivery, verification when the user submits a new password, and global sign-out. [Implementation changelog](../../sdlc/feat-007-password-reset.md#changelog)
* **FEAT-006** Host event edits and cancellation (migration host\_event\_tools).
* **FEAT-008** Counselor confirmation via a prefilled "Email counselor" button; pending copy for students.
* **FEAT-012 (app)** Partner plan paid by Zelle to a phone number, shown on the Plan page. No in-app payments, and Stripe was dropped. (The $25 pilot and payments log from earlier the same day were removed by migration remove\_pilot\_payments.)
* **FEAT-013** Stray student@demo.org account deleted.
* **FEAT-016** Team Gmail commons.team.mail@gmail.com wired into the site and invites.
* **FEAT-017** Browser test suite in tests/ (94 checks, incl. phone width).
* **FEAT-030** Roadmap vs. MVP reconciliation and README rewrite.
* **FIX-002** Filtered explicit stage mismatches from both personalized lists as a follow-up to FEAT-024. [Fix plan and UML](../../sdlc/fix-002-recommendation-stage.md)
* **FEAT-023** Organization search and type filters in onboarding step 3, with follow selections preserved across filter changes.
* **FIX-001** Read-only Commons reviewer host preview and submission restrictions. Reviewer and regular-account paths checked on the deployed app.
* **FEAT-024** Academic interests, additional community choices, and capped academic matching. Academic ranking and preference persistence checked on the deployed app. Retagging awaits separate batch review.
* **FEAT-005** Weighted recommendations, a capped past-RSVP topic bonus, and up to two “Worth a look” events with tag-based explanations.
* **FEAT-002** Event tags in the roadmap's 6 categories: tag fields on the host form, feed filters for every category, tags on event pages, all sample events tagged, plus 4 new sample events so every filter value has a match (PR \#7).  
* **FEAT-003** Location: events.regions (“most relevant to students in…”), host state picker, “For \<state\>” feed filter, state-based recommendations replacing the hard-coded Connecticut rule (PR \#6).  
* **FEAT-014** Students choose their own community tags in onboarding (LGBTQ+, Cultural & affinity), private to the student; matching events are recommended. Reasons the student chose (state, community) now show first, and ranking counts all reasons, not just the two on the card (PR \#8).  
* **FEAT-010** Commons team role given to the shared team@commons-team.org login, rose.z@yale.edu and jake.boston@yale.edu (Dec 10, DB only).  
* **FEAT-025** Hosts refer other hosts; invite names the referring organization (Dec 10).  
* **FEAT-020** Students suggest hosts from the Organizations page; one invite email per contact through the invite-host function (sending needs FEAT-015); Review page list with manual fallbacks (PR \#12).  
* **FEAT-021** Student accounts barred from becoming hosts, in the app and in the database (PR \#10).  
* Shared student test account restored to a student after it was accidentally turned into a host (DB fix, no PR).  
* App moved out of mvp/ to the repo root (PR \#5).

## Changelog

| Date | PR | Change |
| :---- | :---- | :---- |
| Dec 19 | this PR | Removed the $25 spring pilot and the Review page payments log (migration remove\_pilot\_payments drops host\_payments, admin\_record\_payment and org\_plans.offer; both were empty). The Plan page now tells hosts to Zelle $2,000 for the Partner plan to a phone number (placeholder [1234567890]); no payment service is connected. Tests updated (94 checks). |
| Dec 19 | this PR | Rose's batch. $25 spring pilot paid by Zelle, plus a Review page payments log with progress to $100 and a CSV (FEAT-012). Hosts edit and cancel events; cancelled events leave the feed and refuse new RSVPs (FEAT-006). "Email counselor" button and pending copy (FEAT-008). Team Gmail in the footer, invite sender via Gmail SMTP with invite-host v3, and cc on manual emails (FEAT-016/015). Stray account deleted (FEAT-013). Test suite in tests/ with 95 checks, including 390 px phone checks (FEAT-017/009). Roadmap reconciliation and new README (FEAT-030). Fixed during testing: the Zelle box was hidden by the dev-notes `.note` style, and payments from clubs not on Commons showed "Organization" instead of the club name. Migrations pilot\_payments and host\_event\_tools. |
| Dec 10 | this PR | Partner plan: org\_plans table, request → team activation flow, Partner report (\#/host/report) with cross-event comparison, trend, audience, unmet needs and CSV; migrations partner\_plan, partner\_report\_access\_fix (null-safe access check) |
| Dec 10 | \#18 | team@commons-team.org now has its own “team” role instead of “student” (migration team\_role); team accounts skip the “This is a student account” host block. Rose and Jake stay student accounts with the team role flag. |
| Dec 10 | — | Visual redesign (visual-design branch): theme layer in `theme/` (tokens, unified components, motion, faces, landing), loaded after `styles.css`. Signed-out visitors at `#/` see a landing page with student and host entry points. Onboarding, RSVP and next-step get success moments via `celebrate()`. Avatars use logo faces. A presentation enhancer adds onboarding step transitions, a two-column organization board with a sticky Back/Continue bar, collapsed long chip lists, grouped event tags, scroll reveal, smooth toggles, a Discover banner and an RSVP splash. `app.js` changes are 5 one-line hooks; `styles.css` is untouched. See DESIGN.md §08–§10. |
| Dec 10 | this PR | Hosts can refer other hosts (workspace + Organizations page; invite names the referring org; Review page shows “Referred by”); presentation demo content; applied Jake's FEAT-024 and FIX-001 migrations to Supabase; migrations host\_referrals, demo\_presentation\_content |
| Dec 10 | — | FIX-002: Filtered explicit stage mismatches before ranking “For you” or selecting “Worth a look”. “All events” keeps its existing filters. |
| Dec 10 | — | FIX-001: Added read-only reviewer preview for Commons Demo College. Moderation remains available, and reviewer submissions are blocked in the app and migration. |
| Dec 10 | — | FEAT-024: Added academic interests, expanded community choices, and a capped academic ranking bonus. Catalog retagging remains a separate P2 task. |
| Dec 10 | — | FEAT-023: Added search and type filters to onboarding step 3. Filter changes preserve follow selections. |
| Dec 10 | — | FEAT-005: Weighted the “For you” feed, added a capped past-RSVP topic bonus, and added “Worth a look” cards with tag-based explanations. Generated copy is post-MVP. |
| Dec 10 | — | FEAT-001: Imported the first 11 reviewed organizers and 11 external events into FigmaChi with migration `20261210050409_feat001_real_catalog`. An exact-batch unpublish script is in `supabase/rollbacks/`. |
| Dec 9 | \#12 | Students can suggest hosts (Organizations page pop-up); invite-host email function; Review page list; migration host\_suggestions |
| Dec 9 | \#10 | Student accounts are barred from hosting (host pages + apply\_org check); migration students\_cannot\_host |
| Dec 9 | \#8 | Student community choices in onboarding; recommendation reasons reordered and ranking counts all reasons |
| Dec 9 | \#7 | Event tags (decision, community, interest, host type) with host-form pickers, feed filters, sample data |
| Dec 9 | — | FEAT-015: Organization pages use “Past events” and label recordings as available, pending, or unavailable. |
| Dec 9 | \#6 | Event regions / state matching |
| Dec 9 | — | BUG-003: question box shows the character limit and a live count (Jake) |
| Dec 9 | \#5 | App moved from mvp/ to repo root |
| Dec 9 | — | BUG-001: recommendation reasons read naturally after “Because” (Jake) |

## Working on it safely

* **Run locally:** from the repo root, run python3 \-m http.server and open http://localhost:8000. It talks to the live database, so anything you create locally is real data.
* **Test before you merge:** `python tests/e2e/e2e.py` runs 94 browser checks against a mocked database (setup in tests/README.md). If you add a Supabase call, add it to the mock too.  
* **Deploys:** every push to main goes live within a minute. Use a branch and pull request for anything risky.  
* **Database changes:** make them as migrations (Supabase SQL editor or the Supabase MCP apply\_migration) and list them in this doc. Every new table needs row-level security turned on and policies added, or the browser can't read it, or worse, anyone can write to it. Students can only update the profile columns that have a column-level grant (full\_name, school, stage, state, topics, first\_gen, need, following, communities); a new student-editable column needs grant update (col) on public.profiles to authenticated. The key in config.js is the public one; never put the service-role key in the repo.  
* **Clearing sample data:** sample rows have demo \= true. Commons Demo College (id \= 'demo-host') is also marked demo but backs the test host login, so keep it: delete from public.orgs where demo and id \<\> 'demo-host'; removes the sample orgs and their events. The Connecticut aid-letter sample event (e8) and the California/Nevada WACAC event show off state matching. Commons Demo College's events (dh1–dh4) are the presentation content; remove them with the SQL in **Presentation demo content**.  
* **Times:** events are stored in UTC (starts\_at) and shown in each visitor's own time zone.  
* **Privacy rule from the roadmap:** student identity choices (first-gen, need, communities) are optional and never shared with hosts. Don't add anything that exposes profiles to hosts; host stats stay as totals.  
* **Grading checks** from the assignment: the core flow works without hand-holding, matches the MVP scope in the doc (or the Dec 21 submission explains changes), and graders can open it with a test login.
