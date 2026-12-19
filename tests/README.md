# Tests

## Browser test (`tests/e2e/`)

`e2e.py` drives the real app in Chromium with Playwright. The page runs the real supabase-js; the test answers its HTTP calls from an in-memory copy of the seeded data (`mock-data.json`), so it never touches the live database and needs no keys.

It walks every main flow (about 95 checks):

- **Student:** the anonymous feed; sign-up; RSVP with the "heard of this host?" question; next-step click; advance question; preferences; personalized picks; every filter; suggest a host.
- **Host:** sign-up; organization verification; the domain check; Refer a host; $25 spring pilot with Zelle instructions; the Partner plan request; creating an event with tags and a state; editing and cancelling an event.
- **Commons team:** the review queue; the "Email counselor" link; recording a Zelle payment and exporting the CSV; host suggestions; turning on Partner.
- **Phone:** six screens at 390 px wide, checked for sideways scrolling.

### Run it

```bash
pip install playwright
python -m playwright install chromium     # once
python tests/e2e/e2e.py                    # from the repo root; serves the repo on localhost:8766
```

It prints `PASS`/`FAIL` per check and ends with `N/N checks passed`. The exit code is non-zero if any check fails.

Screenshots go to `tests/e2e/shots/` (ignored by git). Options, as environment variables:

| Variable | Default | Use |
|---|---|---|
| `SHOTS_DIR` | `tests/e2e/shots` | Where screenshots go |
| `CHROME_PATH` | Playwright's Chromium | Use an installed Chrome instead |
| `PORT` | `8766` | Local server port |

The sample data was captured on Dec 10, 2026. The test shifts every event by the days since then, so "upcoming" and "past" stay the same whenever you run it.

### When you change the app

- **New Supabase call:** add it to `handle()` in `e2e.py`, mirroring the real rule in `supabase/migrations/`. Unknown RPCs return 404 and the test fails.
- **Changed copy:** some checks match visible text (for example `"Partner (annual)"`). Update the check together with the copy.

## Database rules

Row-level security and the SECURITY DEFINER functions are tested in SQL against the live project, inside `begin … rollback` so nothing is kept. Each test impersonates a role with `set local role authenticated` plus `request.jwt.claims`. The checks each migration got are listed in `mvp/jellyboston_docs/final_brief_v0.md`.
