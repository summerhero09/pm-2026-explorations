> **Agent instructions.** Verify ranking against `app.js`, preserve active filters, and require catalog evidence for every exploration explanation. Keep this document and the UML in sync.

`feat(discover): rank preferences and add Worth a look`

- Weight **For you** matches and add a capped bonus from past RSVP topics.
- Show up to two **Worth a look** events beyond main-feed eligibility, each with an explanation.

[UML activity diagram in Figma](https://www.figma.com/design/CxEvaAxJRDv6sz5tnzxk8W?node-id=9-2)

## Ranking

Both lists honor active filters and use published events that have yet to end. Break ties by earliest start.

| List | Eligibility and order |
| --- | --- |
| **For you** | Keep current eligibility. Add **3 points** each for topic, community, and state matches, **2 points** for a followed host, **1 point** each for stage and background, and **1 point max** for a topic shared with an ended event the student still has an RSVP for. |
| **Worth a look** | Consider events outside the main list. Require **Financial aid → Cost & aid**, **Applications → Essays or ED vs. RD**, or **Choosing colleges → Building a list**. Show at most two, and omit the section when none qualify. |

## Explainability

- **Tag templates (implemented).** `app.js` uses the chosen topic and the event's decision tag to explain the match. “You picked Financial aid & scholarships, and this event is tagged Cost & aid.”
- **Generated copy (post-MVP).** Generate and review copy from verified event details during catalog review. Use the tag template when approved copy is unavailable.
