# Commons — User Flows & Product Rules

Synthesized from the **User Flow** tab of the [PM-26 Whiteboard (FigJam)](https://www.figma.com/board/etrFzHQ9HzfHN27VPHV0Iz/PM-26-Whiteboard?node-id=144-312). It captures the flows, rules and open questions behind the prototype so they can guide later work.

Status key: **Decided** = stated as a rule on the board. **Suggested** = proposed wording or direction. **Open** = unresolved (marked TBD or posed as a question).

---

## 1. Flows at a glance

| Flow | Who | Status on the board |
|---|---|---|
| [Student](#2-student-flow) | High schoolers (focus: first-gen / low-income, "FGLI") | Fully mapped |
| [Host](#3-host-flow) | Organizations that run events | Tiers and verification defined; the flow diagram itself is an empty box |
| [Facilitator](#4-facilitator-flow) | Individual mentors (verified students, grads, advisors) | Scope and incentives defined; flow is just "Answer questions" |
| Counselor | School counselors | Section exists but is empty |

---

## 2. Student flow

```
Login → Verification → Onboarding (survey) → Main Feed
                                                │
        ┌───────────────────────┬───────────────┼─────────────────────────┐
        ▼                       ▼               ▼                         ▼
  View recordings /     See opportunities   See interested          Post a question on a
  cheat sheets /        posted by partner   virtual event           message board
  guides (post-event)   orgs                     │                  (topic-based?)
                              │                  ▼                         │
                              ▼            Attend event                    ▼
                        Apply to those          │  ├─► Ask questions   Question verified
                        programs                ▼                      before main feed? (TBD)
                                          Sign up for external               │
                                          service, if enticed                ▼
                                                                       Get answer
```

**Steps**

1. **Login.**
2. **Verification.** Confirms the user is a high schooler. Methods listed: high school status, high school email, picture of ID.
3. **Onboarding survey.** Feeds the personalization filters (see [Curation](#curation-filters)).
4. **Main feed.** The hub; everything below branches from it:
   - **See an interesting virtual event → attend → ask questions** during it → optionally **sign up for an external service** if enticed.
   - **View recordings, cheat sheets and guides** posted after events.
   - **See opportunities posted by partner orgs → apply to those programs.**
   - **Post a question** on a message board (possibly topic-based) → question verified before going on the main feed (TBD) → **get an answer**.

**Verification decision (Suggested)**
- Let students **browse without verifying**, then require verification to **ask a question or RSVP**.
- Preferred proof: a **school email or counselor confirmation**.
- The **ID photo is a last-resort fallback**, or skipped in the prototype.

**Open questions**
- Is the question message board organized by topic?
- Must a question be verified before it appears on the main feed?

---

## 3. Host flow

### Host types, tier and verification

| Host type | Examples | Likely tier | Verify via |
|---|---|---|---|
| Access nonprofits | QuestBridge, Matriculate, College Possible, Posse, ScholarMatch, LEDA, I'm First | Free | 501(c)(3) lookup |
| Community and gov't programs | TRIO/Upward Bound, GEAR UP, Boys & Girls Clubs, public libraries, state aid agencies | Free | .gov/.org domain, program directory |
| University admissions and aid offices | Info sessions, fly-in programs, FAFSA/financial aid workshops | Paid | .edu email |
| University-affiliated groups | First-gen centers, cultural centers, student orgs, QuestBridge chapters | Free | .edu email plus faculty or staff sponsor |
| University pre-college programs | Yale Young Global Scholars, MIT MITES, Yale Summer Session | Paid | .edu email, program page |
| Independent pre-college and summer programs | Telluride (TASP), SEO, Prep for Prep | Free/paid (varies) | Org check, past-event review |
| Scholarship foundations | Gates Scholarship, Jack Kent Cooke, Dell Scholars, Coca-Cola Scholars | Free or paid boost | Foundation check |
| Mentorship programs, nonprofit | iMentor and similar | Free | 501(c)(3) lookup |
| Mentorship programs, for-profit | Crimson Education | Paid (referral fee) | Business registration, disclosure tag |
| Ed-tech and academic apps | GoodNotes, Quizlet, Khan Academy, Grammarly | Paid | Company domain, manual review |
| Test prep and college search platforms | Princeton Review/Kaplan, Niche | Paid | Company domain, manual review |
| Employer and corporate pipeline programs | JPMorgan, Google, Bank of America (internships, scholarships, career events) | Paid | Company domain |
| Schools, districts, counselor groups | School counselors, NACAC college fairs | Free | District or org confirmation |
| Alumni and student networks | Local alumni clubs, Ivy-wide student groups | Free | Org affiliation, .edu email |
| Us (internal) | Platform-run AMAs and panels | n/a | n/a |

### Tiered model

- **Free:** nonprofits, community orgs, student groups. Free listing and basic analytics.
- **Paid:** universities and for-profits. They pay for **boosts and analytics** (impressions, insights, opt-in contacts).
- **Us:** internal events that **seed supply at launch**.
- *Potential:* charge for "cheat sheets" and "recordings".

### Host verification (Suggested)

Org email domain plus a nonprofit or university check, with a **manual review of the first event**. Verified hosts get a **badge**.

### Hosting structure

| Structure | Meaning | Notes |
|---|---|---|
| **Hosted by us** | We actively host events and panels and do the outreach | Seeds early supply |
| **Partner org hosts on our platform** | The org runs the event inside Commons | Verified via the table above |
| **External events** | Hosted by another org, promoted on our platform | **Needs verification of the host org** |

---

## 4. Facilitator (mentor) flow

The board only draws one step, **Answer questions**. The rest is policy.

### Who can facilitate (Decided)

- **In scope:** verified students and grads (top 20 / top 50 schools) and college advisors.
- **Out of scope:** admissions officers (harder to verify) and private consultants (conflict of interest).
- **Sign-up:** individuals can sign up with **no org tie required**, only a verified affiliation.
- **Benefits:** badge, profile, resume line, top-contributor recognition. **No pay in the prototype.**

### Verification (Decided)

College email, transcript or diploma, or LinkedIn. **Re-verify yearly.**

### Incentive options considered

| # | Option | Pros | Risks / notes |
|---|---|---|---|
| 1 | **Volunteer with non-cash incentives** (the Reddit AMA model). Verified badge, profile, resume line; maybe service hours or top-contributor recognition. | Cheapest and simplest for the prototype | Supply may be thin |
| 2 | **Sponsor-funded stipends.** Orgs or colleges pay into a mentor pool; the platform pays mentors per answered question or per month. | Fits the freemium model, since sponsors already pay for access to FGLI students | Paid answers can start to feel like ads; needs disclosure like an Amazon-style "sponsored" tag |
| 3 | **Paid mentorship offboarded.** Send real 1:1 mentorship to Crimson or similar; the platform takes a referral or affiliate fee. | Keeps paid 1:1 contact off-platform (safety) | Pushes FGLI students toward expensive services |
| 4 | **Paid live sessions as host events.** A mentor hosts a workshop or office hours, treated like any other event. | Reuses the event system | Blurs the host/mentor line; better left for later |

**Prototype direction:** option 1. Option 2 is the likely later model. Option 4 is deferred.

**Open questions (from the board)**
- Do individual contributors need to be associated with an org?
- Are they compensated, and what do they get out of volunteering?

---

## 5. Event model

### Event types

| Mode | Types |
|---|---|
| **Live** (tag as recorded / not recorded) | AMA (1 to many) · Panel (webinar style) · Workshop · Info sessions · Program deadline |
| **Async** | Q & A · Discussion thread |

### Content topics

Scholarship support · College selection tips and tricks · Senior year visit opportunities · Current student stories · Mentorships

### Curation filters

Events can be curated by: location · FGLI status · identity · academic interest · extracurricular interest · interest in specific colleges / types of colleges · interest in scholarships.

---

## 6. Trust, safety and sponsorship rules

### Content moderation

- Questions and answers go through an **automated filter** before posting publicly (for example, no personal info).
- **Human review only for flagged items.**

### Info-first rule (Suggested wording)

- No sponsor pitch until the **final segment**, and it must be **labeled**.
- No info gated behind sign-up for the host's product.
- **Ranking is never for sale.** Sponsors buy a labeled slot, not a better position in recommendations.
- Sponsored items are **capped at about 1 in 5** feed items.

**Open question:** how do we balance ads / sponsored content and bias?

---

## 7. Open questions and gaps

1. **Counselor flow** is empty on the board. Counselors appear only as a student verification method and a host type.
2. **Host flow** has no diagram yet (an empty box sits next to the tiered-model notes).
3. Is the student message board **topic-based**?
4. Are student questions **verified before reaching the main feed**? (TBD)
5. Do facilitators need **org affiliation**, and are they **compensated**?
6. How do we **balance sponsored content and bias**?
7. Whether and what to charge for **cheat sheets and recordings**.
8. The decided **1-in-5 sponsored cap** and "no ranking for sale" rule need a concrete enforcement design.

## 8. Related files

- [DESIGN.md](DESIGN.md): brand and visual guidelines.
- [README.md](README.md): how the clickable prototype works and a suggested demo path.
