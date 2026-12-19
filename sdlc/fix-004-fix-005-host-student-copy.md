# FIX-004 and FIX-005 · Host plan and Student trust copy

**Owner:** Jake  
**Status:** Approved by Jake and implemented together.

## FIX-004 Host plan label

Use **Partner (annual)** and **Community (free)** on the Host dashboard, in the event overview, on **Plan & insights**, and during event creation. [Shared plan label](../app.js#L722)

The **Your Plan** card shows the plan label by itself. The **Create an event** header uses that same label in a badge next to the page title on all three steps. **Hosting included** tells the host that they can create and submit events on either tier without a separate hosting charge. **Partner (annual)** or **Community (free)** identifies the host’s current plan. Partner adds reporting across events.

| Host plan | Previous creation badge | Approved creation badge |
| --- | --- | --- |
| Partner | `Hosting included · Partner · annual` | `Partner (annual). Hosting included.` |
| Community | `Hosting included · Community · free` | `Community (free). Hosting included.` |

The badge leads with the host’s plan status. The second sentence confirms that hosting is included.

## FIX-005 Student event trust details

Open a Student event and expand **Trust details**. Jake approved option C, the short list with parentheses. For an unsponsored demo event, the approved items are shown below. [Event trust panel](../app.js#L611)

- Work email on commons-demo.org (demo organization)
- No sponsor
- Group event (no private messaging with attendees)

Sponsored events show the sponsor name and the existing sponsor-segment disclosure.

Stored verification notes use the same style. For example, `Registered 501(c)(3) · org email domain` displays as **Registered 501(c)(3) (org email domain)**.

## Implementation and checks

1. Share the approved Host labels through `hostPlanLabel()` and place the plan first in the event creation badge. Check both tiers in each affected view.
2. Keep the Student disclosure’s native `<details>` and `<summary>` elements and its list. Treat spaced middle dots in verification notes as separators and group the details in parentheses. Escape the resulting text before rendering. [Catalog mapping](../api.js#L13)
3. Check demo and real organization fixtures, sponsored and unsponsored events, and events with and without speakers. The separate FIX-003 plan tracks the accuracy of speaker claims. [Verification copy plan](fix-003-verification-copy.md)

Local route checks passed for both Host tiers on all four surfaces, Student trust details with demo and real organization fixtures, sponsor disclosure, escaped catalog notes, and RSVP with a stubbed API.
