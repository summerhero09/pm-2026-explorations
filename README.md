# Commons: working MVP

Commons is a free, verified feed of live college-guidance events for high-school juniors and seniors applying to selective colleges without much support around them. Students never pay; organizations do. Built by Figma Chi for Yale's product management course, December 2026.

- **Live site:** [pm-2026-explorations.vercel.app](https://pm-2026-explorations.vercel.app/). Every push to `main` deploys within a minute.
- **Contact:** [commons.team.mail@gmail.com](mailto:commons.team.mail@gmail.com). It's the site contact and the invite sender.
- **Team handbook:** [`mvp/jellyboston_docs/final_brief_v0.md`](mvp/jellyboston_docs/final_brief_v0.md) has status, the task list, the changelog and how to work on the app safely. Read it before changing anything.
- **Logins for graders:** [`mvp/jellyboston_docs/walkthrough_logins.md`](mvp/jellyboston_docs/walkthrough_logins.md).
- **How the MVP compares with the roadmap:** [`sdlc/feat-030-mvp-reconciliation.md`](sdlc/feat-030-mvp-reconciliation.md).

## What it does

**Students**

- Browse without an account.
- Personalize the feed with stage, state, topics, academic interests, follows, and optional first-gen, need and community choices. Those last choices are never shown to hosts.
- Filter by six tag categories and by state.
- RSVP, answering "Had you heard of this host before?"
- Take each event's one official next step.
- Send a question ahead, add the event to a calendar, and suggest a host.

**Hosts**

- Sign up with a work email and verify the organization by its domain.
- Create events with tags and a required next step. Every event is reviewed before students see it.
- Edit time, links, recap and tags, or cancel.
- See reach as totals only: RSVPs, % new to the host, next-step clicks.
- Refer other hosts.
- Request the $2,000/yr Partner plan, which unlocks the cross-event Partner report. Hosts pay by Zelle to the team's phone number, shown on the Plan page (placeholder `[1234567890]` until `ZELLE.phone` in `app.js` is set). The site connects to no payment service.

**Commons team** (`#/admin`)

- Approve organizations, events, students and questions.
- Email a student's counselor to confirm enrollment.
- Send host invites.
- Turn the Partner plan on once the Zelle payment arrives.
- Open a read-only host preview.

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no build step. The browser talks straight to Supabase (project "FigmaChi"). Row-level security and a few `SECURITY DEFINER` functions decide what each visitor can read or write.

| Path | Job |
|---|---|
| `index.html` | Loads everything below |
| `config.js` | Supabase URL and publishable key (safe to be public) |
| `vendor/supabase.js` | supabase-js 2.120.0, bundled |
| `data.js` | Fixed vocabulary: topics, formats, event tags, states, communities |
| `api.js` | Every read and write; `mapEvent()` turns rows into what screens render |
| `app.js` | Routes, screens, recommendations and click handlers |
| `boot.js` | Loads data, builds the student profile, starts the app |
| `styles.css`, `theme/` | Base styles, then the visual redesign layer (see `DESIGN.md`) |
| `supabase/migrations/` | Every schema change, in order. Applied to the live project by hand or with the Supabase MCP. |
| `supabase/functions/invite-host/` | Edge function that emails host invites (Gmail SMTP or Resend) |
| `supabase/rollbacks/` | Scripts to unpublish imported batches |
| `tests/` | Browser test suite (94 checks) and notes on database tests |
| `sdlc/` | Plans and checks for individual features and fixes |

## Run it locally

```bash
python3 -m http.server     # from the repo root, then open http://localhost:8000
```

It uses the **live** database, so anything you create is real.

To run the browser tests, which use a mocked database and never touch live data:

```bash
pip install playwright && python -m playwright install chromium
python tests/e2e/e2e.py
```

## Turning on invite emails

Invites stay "queued" until a sender is configured; the team can send them by hand from the Review page. To send from the team Gmail:

1. Turn on 2-Step Verification for commons.team.mail@gmail.com.
2. Create an app password at <https://myaccount.google.com/apppasswords>.
3. In Supabase → Edge Functions → Secrets, add it as `GMAIL_APP_PASSWORD`.

No redeploy is needed. Test by suggesting a host with an address you control.

## Ground rules

- **Never** commit the Supabase service-role key or the Gmail app password.
- Student identity answers (first-gen, need, communities) are never shown to hosts. Host numbers stay as totals; audience breakdowns need 5+ students.
- Every new table needs row-level security and policies.
- When a PR adds a migration, apply it to the live project too, or the site breaks.
