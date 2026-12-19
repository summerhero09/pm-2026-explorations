# FEAT-007 · Add self-service password reset

**P1 · Jake · Done.** **Forgot password?** supports student, host, and reviewer accounts through the same web recovery page. Team-assisted resets remain available. Jake confirmed the flow worked with the updated reset email. [MVP brief](../mvp/jellyboston_docs/final_brief_v0.md) · [Current Auth client](../api.js#L36)

| Decision | Recommendation |
| --- | --- |
| Request screen | Use the account’s sign-in email. After a valid submission, show **If an account exists for that email, we’ll send a reset link.** Use the same response for known and unknown addresses and handle rate limits without revealing account existence. [OWASP password recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) |
| Recovery page | Use a dedicated same-origin page with an allowlisted URL, such as `/reset-password.html`. It can accept the Supabase recovery callback before the Commons hash router runs and render without loading the event catalog. Show **Request a new link** when the link is expired, already used, or missing. [Supabase reset flow](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) |
| Password and session | Ask for the new password twice and use the current Auth password policy. On success, sign out across all sessions and return to normal sign-in. Verify the behavior with two independent browser sessions. [OWASP password recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) |
| Email delivery | Verify Auth SMTP separately from the host invite sender. Supabase’s default email service is restricted to project team addresses, so require working Auth SMTP and a successful test to a non-team inbox before public rollout. [Supabase Auth SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Recovery email template](https://supabase.com/docs/guides/auth/auth-email-templates) |

## Auth email sender and replies

The **From** address identifies Commons in the inbox. The SMTP credentials let Supabase send mail on Commons’ behalf. **Reply-To**, when set, routes replies to a monitored inbox. Supabase’s standard SMTP setup exposes a sender name and address. Use a monitored address or forwarding alias as the sender when possible, or include a support address in the template. Supabase Free includes custom SMTP. [Supabase SMTP settings](https://supabase.com/docs/guides/auth/auth-smtp) · [Supabase pricing](https://supabase.com/pricing)

| Option | Setup and tradeoff |
| --- | --- |
| Supabase default SMTP for internal testing | Use a test Auth account whose email is already on the Supabase project team. The built-in sender is limited to team addresses and two emails an hour. [Supabase Auth SMTP](https://supabase.com/docs/guides/auth/auth-smtp) |
| Resend with a domain Commons already controls | Verify the domain in Resend and enter the provider’s SMTP credentials and an address such as `auth@example.com` in Supabase Auth. The sender can be an alias on the verified domain without a dedicated mailbox. Route replies through an existing monitored inbox or name it in the template. Use the free quota if it covers the pilot. [Resend SMTP](https://resend.com/docs/send-with-smtp) · [Sender addresses](https://resend.com/docs/knowledge-base/how-do-I-create-an-email-address-or-sender-in-resend) · [Resend pricing](https://resend.com/pricing) |
| Gmail for a small pilot | Use a dedicated Commons Gmail inbox as the sender and reply destination. An eligible personal Gmail account can also send a short test, with its address visible to recipients. The inbox owner creates the account, enables 2-Step Verification, and enters a dedicated app password in Supabase Auth. [Google app passwords](https://support.google.com/accounts/answer/185833) |
| Custom Send Email Hook | Use a provider API if a separate `Reply-To` header is essential. The hook takes over Auth email delivery, so it adds code and tests for other Auth emails too. Defer unless a monitored sender or support line is insufficient. [Supabase Send Email Hook](https://supabase.com/docs/guides/auth/auth-hooks/send-email-hook) |

**Approved setup.** Use sender name **Commons**, `commons.team.mail@gmail.com` as both sender and username, `smtp.gmail.com`, port `465`, and the Google app password in the dashboard. Replies go to the Commons inbox. Port `587` timed out during the initial reset test. [Supabase Gmail SMTP settings](https://supabase.com/kb/troubleshooting/using-google-smtp-with-supabase-custom-smtp-ZZzU4Y)

## What sign-out means after a reset

1. A student left Commons signed in on a shared laptop. Later, they select **Forgot password?** in a browser on their own computer, open the email there, and choose a new password.
2. With global sign-out, Commons ends the recovery session and revokes the account’s other sessions. The student signs in again with the new password. The shared laptop can use an already-issued access token until it expires, but it cannot refresh that session. [Supabase sign-out](https://supabase.com/docs/reference/javascript/auth-signout)

**Recommendation.** Make global sign-out explicit after reset. Tell the student to sign in again on their devices and verify that a previously signed-in browser cannot refresh its old session. Avoid promising immediate lockout while existing access tokens are valid. [Supabase sign-out](https://supabase.com/docs/reference/javascript/auth-signout)

## Implementation and checks

1. Add an email-only reset request mode to the existing sign-in screen. In `api.js`, use `resetPasswordForEmail` with a fixed, environment-specific recovery URL. Allowlist the production and approved test paths in Supabase Auth. Verify the reset template resolves to the requested URL. [Sign-in screen](../app.js#L678) · [Supabase reset API](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail)
2. The dedicated page uses the bundled Supabase client with an in-memory recovery session and clears the callback URL. The new template links to the page directly, and the page verifies the one-time recovery token when the user submits a new password. The app also accepts valid callbacks from existing emails. It calls global sign-out after the update. A different account already signed in to the browser keeps its own session. [Recovery page](../reset-password.html) · [Recovery script](../reset-password.js)
3. Test valid, expired, reused, and missing links, including opening a link in a browser already signed in to a different account. Verify a direct page visit cannot reset a password, the old password stops working, and Student, Host, and Review access follows the recovered account’s existing role. Test session behavior in a second browser, mismatched passwords, provider policy errors, and known and unknown email requests.
4. Roll out with disposable accounts and approved inboxes. Confirm recovery and existing sign-up and confirmation email still work after any Auth SMTP changes. If delivery or redirects fail, hide the public reset entry and use the team-assisted workflow while fixing configuration.

## Local verification

- Fixtures passed for the reset request, indistinguishable request responses, missing and invalid links, password validation, retrying sign-out without another password change, and preserving an unrelated session. The bundled SDK fixture confirmed callback validation and URL cleanup.
- To test with live email from a local page, run `python3 -m http.server 8000`, add `http://localhost:8000/reset-password.html` to Supabase Redirect URLs, and open `http://localhost:8000/#/sign-in`. Use a disposable Commons account with an inbox outside the Supabase project team. The local app uses the same Supabase project as the deployed app, so a reset changes that account in both places.
- Supabase logged a verification redirect and subsequent expired/invalid errors during the Yale inbox test. This is consistent with email link prefetching. Fixtures confirmed that opening the updated link leaves the token unused until form submission. [Supabase email prefetching](https://supabase.com/docs/guides/auth/auth-email-templates#email-prefetching)

### Reset email template

After deploying the updated recovery page, open **Authentication → Email Templates → Reset password** and use the following link in the email body. To test locally before deploying, save this template for the test and request a fresh email from the local app. Requests made before the update keep the original one-click link.

```html
<a href="{{ .RedirectTo }}#token_hash={{ .TokenHash }}">Reset password</a>
```

## Changelog

- Added **Forgot password?**, a dedicated web recovery page, password confirmation, and global sign-out after reset.
- Bounded the reset request’s wait and added the sender address, spam-folder guidance, and a five-minute delivery estimate.
- Switched the Commons Gmail SMTP port to `465` after timeouts on `587`. Jake confirmed delivery to his Yale inbox.
- Updated the reset email template so opening the link leaves the one-time token unused until the user submits a new password. Jake confirmed the updated flow worked.
