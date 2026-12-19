# FEAT-032 · Simplify host navigation

**P2 · Jake · Done.** Signed-in hosts use **Dashboard → Upcoming & in review → Published event → View student event page**. Commons reviewers retain Host preview and the return to Student view. [MVP brief](../mvp/jellyboston_docs/final_brief_v0.md#remaining-tasks-divided-jakerose-1219) · [Reviewer flow](fix-001.md#developer-guide)

| Decision | Approved behavior |
| --- | --- |
| Who sees the switch | Hide it for signed-in host accounts. Reviewer controls take precedence. Visitors and students keep **For hosts** entry points. |
| Host return path | The Commons logo takes signed-in hosts to **Dashboard**, including from a direct event link. |
| Advance questions | Hide the form and block submission in the app for host accounts, including on direct event links. Students continue to send questions for review. This is an app-level rule. |
| Event status | Hosts can inspect their own event through **Preview rejected event**. Both the workspace and the preview show **Rejected**. Published events keep **View student event page**. |

## Implementation and checks

- Local fixture checks covered the signed-out host entry, pending host account, reviewer navigation, and both host preview links. They also checked that a rejected event is visible only to its own host in the event page, student submissions enter review, and the app blocks question submission by host and reviewer accounts. [Navigation](../app.js#L253) · [Event preview](../app.js#L594) · [Question submission](../app.js#L552)
- Live walkthrough verification follows deployment.
