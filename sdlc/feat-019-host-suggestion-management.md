# FEAT-019 · Manage host suggestions

**P1 · Jake · Implemented.** Signed-in students can see and withdraw their own host suggestions. Commons reviewers can reopen skipped suggestions from **Review**. [MVP brief](../mvp/jellyboston_docs/final_brief_v0.md) · [Migration](../supabase/migrations/20261219220500_feat019_host_suggestion_management.sql)

| Decision | Implemented workflow |
| --- | --- |
| Student entry point | Put **My host suggestions** beside **Suggest a host** on Organizations. Show the organization name, submission date, and a plain-language status. Keep the reviewer queue as the place to see delivery errors and contact details. |
| Withdrawal | Jake approved withdrawal for **Queued** and **Failed** suggestions. After confirmation, keep the row as **Withdrawn** so the student can see what happened and the submission still counts toward the daily limit. If a retry already claimed the row, refresh the status. If the provider result is uncertain, keep the invite in progress for the team to check. |
| Reopening | Show **Reopen** for skipped rows in Review. Return the row to **Queued** for a separate send action. If another active suggestion or prior invite already covers the same contact, keep the skipped status and explain why it could not reopen. |
| Manual invites | **Email it myself** claims the suggestion and enables **Open email draft** for the claimant. Review shows the claimant and the claim time. Jake approved letting any reviewer mark it emailed after confirming it was sent, or release it after confirming the unsent draft was discarded. A released suggestion returns to the queue. Claims stay active until a reviewer resolves them. |

## Implementation and checks

1. The migration adds the `withdrawn` status and an RPC for controlled status transitions. Withdrawal checks ownership, student role, and queued or failed status. Reopen checks reviewer access, skipped status, and the normalized contact email against the queue and invite history. Reviewer-only claim metadata stays separate from student-readable rows. [Migration](../supabase/migrations/20261219220500_feat019_host_suggestion_management.sql)
2. Make each status transition conditional on its expected current state. Reuse the invite function’s claim pattern for automatic delivery and add the equivalent claim for manual email. Coordinate reopen and queue insertion with the existing duplicate checks so concurrent actions on the same contact cannot create competing queue entries. Keep host referral attribution and student anonymity in outgoing invites. [Invite sender](../supabase/functions/invite-host/index.ts#L70)
3. In `api.js`, add a paged query for the student’s own suggestions and call the new RPCs. In `app.js`, add the student list, confirmation, and empty, loading, and error states. Refresh the list or Review queue after a change, including when a stale action loses a race.
4. Verify student ownership across two accounts, signed-out and regular-host restrictions, reviewer reopen access, and direct API authorization. Exercise queued and terminal statuses, duplicate contacts, a withdrawal racing a send, and a discarded manual draft. Confirm reopened suggestions stay queued until a reviewer takes a send action.
5. Apply and verify the database migration before deploying the updated invite function and frontend. If the rollout needs to be paused, hide the new actions and retain withdrawal history.

## Local verification

The PostgreSQL checks passed for student ownership, queued and failed withdrawal, reviewer reopening, duplicate contacts, manual-claim privacy, resolution by a second reviewer, stale claims, and send and withdrawal status guards. Student and Review route checks and mocked invite delivery checks also passed. Deployment to the hosted project is pending.
