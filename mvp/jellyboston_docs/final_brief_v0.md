# App Demo brief

## Links and access

The app is live, saves real data, and redeploys by itself on every push to main. The demo is due Dec 11 and the working app Dec 21\.

| What | Where | How to get access |
| :---- | :---- | :---- |
| Live site | [pm-2026-explorations.vercel.app](https://pm-2026-explorations.vercel.app/) | Public |
| Code | [github.com/summerhero09/pm-2026-explorations](https://github.com/summerhero09/pm-2026-explorations) (app is in mvp/) | Public repo |
| Hosting | Vercel project in Chris’ github account, root directory mvp, no build step | Chris owns it \- we don’t need access (anything pushed to main will get deployed automatically) |
| Database \+ login | [Supabase project “FigmaChi”](https://supabase.com/dashboard/project/dbqbwudbqravsjkoycub) | Everyone should be invited already |

Supabase settings already done: **Confirm email is off**, so sign-up works instantly and sends no email.

## Test logins

Sign in from the person icon at the top right of the live site. These are demo accounts on a fake domain, so they can also go to the graders.

| Flow | Email | Password | What it can do |
| :---- | :---- | :---- | :---- |
| Student | student@commons-demo.org | 123456789 | Personalize the feed, RSVP, take next steps, send questions |
| Host | host@commons-demo.org | CommonsHost2026\! | Belongs to the verified demo org “Commons Demo College”: create events, see reach |
| Commons team (Review page) | None yet | — | Approves organizations, events, students and questions at \#/admin |

No account has the Commons team role yet, so host-submitted events can't be approved. To give an account the role, run this in the Supabase SQL editor, then refresh the site and a **Review** link appears:

update public.profiles set is\_admin \= true  
where id \= (select id from auth.users where email \= 'you@example.com');

There is also a stray test account, student@demo.org, with one RSVP. Delete it before counting real users.

## How it's built

Plain HTML, CSS and JavaScript with no framework and no build step; Supabase holds the data and the logins. The browser talks to Supabase directly, and database row-level security decides what each visitor can read or write.

| File (in mvp/) | Job |
| :---- | :---- |
| index.html | Loads the scripts below in order |
| config.js | Supabase URL and publishable key (safe to be public) |
| vendor/supabase.js | Supabase JS client 2.120.0, bundled locally |
| data.js | Fixed vocabulary only: topics and event formats |
| api.js | Every read and write: sign-up/in, RSVP, clicks, questions, host apply, event submit, stats, admin review |
| app.js | All screens and routes (\#/discover, \#/event/\<id\>, \#/host, \#/admin, …) and click handlers |
| boot.js | Loads data from Supabase, builds the student profile, starts the app |
| styles.css | Styling |

| Table | Holds | Who can write |
| :---- | :---- | :---- |
| orgs | Host organizations; status pending / verified / rejected | Hosts apply via apply\_org(); only the Commons team changes status |
| profiles | One per account: role, stage, state, topics, first-gen, need, follows, verification, org\_id, is\_admin | Users edit only their own preference fields |
| events | Events with next step, join link, speakers (JSON with background tags), status | Verified hosts insert as pending with a required next step; the team publishes |
| rsvps | Student RSVPs \+ the “heard of this host before?” answer | Students, own rows, published events only |
| next\_step\_clicks | One row per next-step click | Anyone, write-only |
| event\_questions | Questions sent ahead of an event | Students write; the host's org and the team read |

Database functions: apply\_org (checks the sign-in email is on the org's domain), event\_stats (totals for the host's own events only), admin\_queue and admin\_review (Commons team only).

## What works now

Both sides of the core flow work end to end against the live database. All seven organizations and 15 events are fictional samples, shown with a “Sample” label and dated around December 2026\.

**Student**

* Browse without an account; sign up with a school email, or a counselor's email if the student has no school address. Student status is confirmed by hand on the Review page.  
* Onboarding (3 skippable steps): application stage, state, topics, optional first-gen and financial-need questions, organizations to follow. Saved to the profile.  
* Feed filters: keyword search; topic (5 topics); recorded vs live; on Commons vs external; click a calendar day.  
* “For you” toggle: keeps only events with at least one match and sorts by how many matches. It shows why each event appears (“Because you follow X and a speaker is first-gen like you”). Matches checked: org followed, topic picked, stage vs the event's audience (junior/senior), first-gen student \+ first-gen speaker, and Connecticut (hard-coded).  
* Event page: host and how it was verified, speakers with background tags, sponsor label, and one “next step” link to an official site (clicks are logged). There is also a box to send a question ahead (held for review).  
* RSVP asks “Had you heard of \[host\] before?” and saves the answer. After RSVP: join link (if the host gave one), calendar file, copy link, cancel. My Events lists RSVPs.

**Host**

* Sign up with a work email, then apply to verify the organization; the email must be on the org's domain. The org stays pending until the Commons team approves it.  
* Create an event in 3 steps: details plus optional join link, cover and a required next step, then a guidelines check. Submitted events stay hidden until approved.  
* Event page for hosts: RSVPs, % of attendees new to the host, next-step clicks, questions sent ahead. Totals only, never individual students.  
* Plan page compares the free plan with the proposed Partner plan; preview only, no billing.

**Commons team**

* Review page (\#/admin): approve or reject pending organizations, events, students and questions.

## What's still missing

The biggest gaps are real events, the \$100 payment, and a team account to approve things. The roadmap marks these MVP projects as partly built: tagging (Theme 2 P2), personalization (Theme 2 P3) and verified mentors (Theme 1 P1).

**Before the Dec 11 demo**

- [ ] Give one or more teammates the Commons team role (SQL above) so events can be approved live.  
- [ ] Replace the sample orgs and events with 40–60 real public ones (Theme 2 P1): college virtual info sessions, QuestBridge and access-nonprofit webinars, cultural-center panels. Each one should say “Hosted by X · Listed on Commons” and have a real next-step link. Insert them as published rows in orgs and events.  
- [ ] Record a short screen recording of the core flow as a backup for the live demo.

**Before the Dec 21 deadline**

- [ ] \$100 payment: add a Stripe Payment Link button (OR NOT, they can just pay us lol) on the host Plan page for whatever the team sells (e.g. a labeled featured listing or a pilot reach report). The team still has to decide the offer and the buyer; students never pay.  
- [ ] Event tags to match the roadmap's 6 categories. Today events have a topic, an audience (junior/senior) and a format. Missing: decision (list / cost and aid / ED vs RD / essays), audience tags (first-gen, FGLI, affinity), interest (STEM, arts…) and host type. Each needs a field on the host form, filters in the feed, and seed data.  
- [ ] Personalization gaps: ranking doesn't use past RSVPs (the roadmap says it should), and “for you” is just a count of matches.  
- [ ] Location: students pick a state, but events have no region field, so only Connecticut matches. Add a region or “most relevant to” field on events if local tailoring stays in scope.  
- [ ] Hosts can't edit or cancel an event, change its join link, or add a recording link or summary after it ends. Do these with SQL until they're built.  
- [ ] No “forgot password” screen. For now, reset passwords in Supabase → Authentication → Users.  
- [ ] Counselor confirmation only stores the counselor's email; someone on the team has to contact them.  
- [ ] Check the main screens on a phone.

**Post-MVP in the roadmap (don't build now):** follow-up Q\&A threads with anonymous names, fee waiver and cost facts, recap emails and deadline reminders, counselor weekly share links, the reach-new-students boost, and Partner cross-event reporting.

## Working on it safely

* **Run locally:** open mvp/index.html through any static server (e.g. python3 \-m http.server \-d mvp). It talks to the live database, so anything you create locally is real data.  
* **Deploys:** every push to main goes live within a minute. Use a branch and pull request for anything risky.  
* **Database changes:** make them in the Supabase SQL editor. Every new table needs row-level security turned on and policies added, or the browser can't read it, or worse, anyone can write to it. The key in config.js is the public one; never put the service-role key in the repo.  
* **Clearing sample data:** sample rows have demo \= true. Commons Demo College (id \= 'demo-host') is also marked demo but backs the test host login, so keep it: delete from public.orgs where demo and id \<\> 'demo-host'; removes the sample orgs and their events.  
* **Times:** events are stored in UTC (starts\_at) and shown in each visitor's own time zone.  
* **Grading checks** from the assignment: the core flow works without hand-holding, matches the MVP scope in the doc (or the Dec 21 submission explains changes), and graders can open it with a test login.

## Priority List
P3: top priority
* **FEAT-001** Scraping. Replace sample orgs and events with 40-60 real public ones
* **FEAT-002** [A] Event tags to match the roadmap's 6 categories. Today events have a topic, an audience (junior/senior) and a format. Missing: decision (list / cost and aid / ED vs RD / essays), audience tags (first-gen, FGLI, affinity), interest (STEM, arts…) and host type. Each needs a field on the host form, filters in the feed, and seed data.
* **FEAT-003** [B] Location: students pick a state, but events have no region field, so only Connecticut matches. Add a region or “most relevant to” field on events if local tailoring stays in scope.
* **FEAT-004** Record a short screen recording of the core flow as a backup for the live demo. [after we finish all features]

P2: medium priority
* **FEAT-005** [Post-MVP] Personalization gaps: ranking doesn't use past RSVPs (the roadmap says it should), and “for you” is just a count of matches.

P1: low priority (After Dec 11)
* **FEAT-006** Hosts can't edit or cancel an event, change its join link, or add a recording link or summary after it ends. Do these with SQL until they're built.
* **FEAT-007** No “forgot password” screen. For now, reset passwords in Supabase → Authentication → Users.
* **FEAT-008** Counselor confirmation only stores the counselor's email; someone on the team has to contact them.
* **FEAT-009** Check the main screens on a phone.
