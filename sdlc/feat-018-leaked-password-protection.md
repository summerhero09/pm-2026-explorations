# FEAT-018 · Block leaked passwords in Supabase Auth

**P2 · Jake · Deferred.** The hosted Supabase project needs a Pro plan or higher for the built-in leaked-password check. Jake confirmed there is no budget for an upgrade. Retain this rollout plan for an eligible project. [MVP brief](../mvp/jellyboston_docs/final_brief_v0.md) · [Supabase pricing](https://supabase.com/pricing)

| Decision | Recommendation |
| --- | --- |
| Project and billing | Confirm the deployed project is already on Pro or higher before revisiting rollout. [Supabase password security](https://supabase.com/docs/guides/auth/password-security) |
| Scope and timing | Change only the leaked-password setting. Leave password length, character rules, email confirmation, sessions, and application code as configured. Test outside production first if an eligible test project exists. Schedule the live change once the walkthrough is confirmed and a team member can handle recovery. |
| Existing accounts | The check applies when users create or change passwords. Supabase documents that existing users can still sign in and may receive a weak-password signal. Commons currently surfaces sign-in errors and ignores the separate warning in a successful response. Treat bulk rotation and a new warning or reset flow as separate product decisions. [Supabase password security](https://supabase.com/docs/guides/auth/password-security) · [Commons Auth client](../api.js#L62) |
| Demo passwords | Use the existing account IDs. If a password needs rotation or was shared beyond its intended audience, use a unique generated replacement, test it, and update the private handoff with Jake’s approval. The team-assisted recovery workflow remains available while FEAT-007 is pending. [MVP brief](../mvp/jellyboston_docs/final_brief_v0.md) |

## Rollout and recovery

1. Record the prior setting and confirm fresh Student, Host, and Review sign-ins. In the approved project, open Authentication → Sign In / Providers → Email. Enable **Prevent the use of leaked passwords**. [Supabase Auth settings](https://supabase.com/docs/guides/auth/password-security)
2. In an eligible test environment, confirm a disposable signup rejects a known leaked test value and accepts a generated password. Check password changes if that environment supports them. On the deployed app, use fresh sessions for the three walkthrough accounts and confirm Student, Host workspace, and Review/Host preview load. Check the Security Advisor result and record outcomes without credentials.
3. If an account fails, distinguish a weak-password signal from a failed login or a role issue. Use approved team-assisted recovery for an affected demo account. If the setting causes a reproducible rollout failure that recovery cannot resolve, restore its recorded value with Jake’s approval and recheck all three sign-ins. Keep any replacement credentials active and private.

## Open questions

1. Who should own demo-account recovery and update the private teaching-team handoff if a password needs rotation? Should any already shared credentials be replaced at rollout?
2. If an eligible test project is unavailable, should we do the controlled production check with a disposable account, or wait for a test project?
