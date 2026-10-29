# Commons — final MVP wireframe

Clickable prototype of **Commons**, a Luma-style event platform where high-intent, under-resourced juniors and seniors hear from verified people who've been through the college process. Built from the Solution Space doc's *Submission* tab.

**Open `index.html` in a browser.** No server, build step, or internet needed. All data is mock and resets on reload. Every organization and person is fictional. The demo date is March 15, 2027 (junior spring).

- **Notes** (top bar) toggles the dashed design-note callouts that tie each screen to a design constraint. Open `index.html?notes` to start with them on.
- **Student / Org host / Mentor** (top bar) switches views.
- `Commons-MVP-wireframe.pdf` is the annotated screenshot deck for submission.

## Screens

**Student**: landing · onboarding (4 skippable steps + light verification) · Discover with Events and Scholarships tabs (filters, "For you" with reasons) · event page (host verification, sponsor label, register, linked scholarship) · scholarship page (eligibility, requirements checklist, deadline, official link, related events/recordings) · calendar (org) pages · My Events · Ask a Mentor (pooled, screened, public answers; no DMs) · Recordings.

**Org host**: verification application + status · dashboard · create event (promoting a scholarship links an existing one or collects its deadline, essays, recs and documents, which generate the student-facing scholarship page) · event insights (free vs. Partner plan) · recording + summary upload.

**Mentor**: verification (college email or diploma) + minor-safety training · question pool and public answering · public profile · host an event (reviewed by Commons).

## Suggested demo path

1. Landing → **Get started** → onboarding → Discover.
2. Open *Meridian Scholars Award: info session*, then **Register**. You're asked to verify first.
3. Switch to the **Scholarships** tab, open Meridian, and tick off checklist items.
4. Switch to **Org host** → Create event → keep "promotes a scholarship" on → **Publish**. Then check the student Scholarships tab.
5. Dashboard → past *info night* → upload recording → **Publish recording** → View as student.
6. Switch to **Mentor** → Question pool → answer the Early Decision question. Back as Student, it's in Ask a Mentor.

## Files

`index.html` · `styles.css` · `app.js` (screens + interactions) · `data.js` (mock data).
