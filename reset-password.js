(function () {
  "use strict";

  const form = document.getElementById("reset-form");
  const status = document.getElementById("reset-status");
  const problem = document.getElementById("reset-error");
  const retrySignOut = document.getElementById("retry-sign-out");
  const newLink = document.getElementById("request-new-link");
  const signIn = document.getElementById("reset-sign-in");
  const save = form.querySelector('button[type="submit"]');
  const callback = new URLSearchParams(location.hash.slice(1));
  const clearCallback = () => history.replaceState(null, "", location.pathname);
  let tokenHash = callback.get("token_hash");
  const sessionCallback = callback.get("type") === "recovery"
    && callback.has("access_token") && callback.has("refresh_token");

  function showInvalidLink() {
    clearCallback();
    form.reset();
    form.hidden = true;
    status.textContent = "This reset link is missing, expired, or already used.";
    newLink.hidden = false;
    signIn.hidden = false;
  }

  if (!tokenHash && !sessionCallback) {
    showInvalidLink();
    return;
  }

  const { supabaseUrl, supabaseKey } = window.COMMONS_CONFIG;
  // Hold the recovery session in memory so it never replaces another account's browser session.
  const recovery = window.supabase.createClient(supabaseUrl, supabaseKey, {
    auth: { storageKey: "commons-password-recovery", persistSession: false, autoRefreshToken: false, detectSessionInUrl: !tokenHash }
  }).auth;
  let recoveredUserId = null;

  function showPasswordForm() {
    clearCallback();
    status.textContent = "Choose a new password for your Commons account.";
    form.hidden = false;
  }

  if (tokenHash) {
    // Opening the email link alone must leave the one-time token available for the user.
    showPasswordForm();
  } else {
    const { data: { subscription } } = recovery.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session?.user?.id) {
        recoveredUserId = session.user.id;
        showPasswordForm();
        subscription.unsubscribe();
      } else if ((event === "INITIAL_SESSION" && !session) || event === "SIGNED_IN") {
        showInvalidLink();
        subscription.unsubscribe();
      }
    });
  }

  function showError(message) {
    problem.textContent = message;
    problem.hidden = false;
  }

  async function finishSignOut() {
    retrySignOut.disabled = true;
    problem.hidden = true;
    try {
      const { error } = await recovery.signOut({ scope: "global" });
      if (error) throw error;
    } catch {
      showError("Your password was saved, but we couldn’t confirm sign-out on all devices. Retry sign-out.");
      retrySignOut.hidden = false;
      retrySignOut.disabled = false;
      return;
    }

    // Clear this browser's regular login if it belongs to the recovered account.
    try {
      const browserAuth = window.supabase.createClient(supabaseUrl, supabaseKey, {
        auth: { detectSessionInUrl: false, autoRefreshToken: false }
      }).auth;
      const { data: { session } } = await browserAuth.getSession();
      if (session?.user?.id === recoveredUserId) await browserAuth.signOut({ scope: "local" });
    } catch {
      // Global sign-out has already revoked the account's refresh sessions.
    }
    retrySignOut.hidden = true;
    status.textContent = "Password updated. Sign in again with your new password.";
    signIn.hidden = false;
    signIn.focus();
  }

  retrySignOut.addEventListener("click", finishSignOut);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if ((!recoveredUserId && !tokenHash) || form.hidden || save.disabled) return;
    problem.hidden = true;
    const { password, confirmation } = form.elements;
    if (password.value.length < 8) {
      showError("Use at least 8 characters.");
      return;
    }
    if (password.value !== confirmation.value) {
      showError("The passwords don’t match.");
      confirmation.focus();
      return;
    }

    save.disabled = true;
    try {
      if (tokenHash) {
        const { data, error } = await recovery.verifyOtp({ token_hash: tokenHash, type: "recovery" });
        if (error) throw error;
        recoveredUserId = data.session?.user?.id;
        tokenHash = null;
        if (!recoveredUserId) return showInvalidLink();
      }
      const { error } = await recovery.updateUser({ password: password.value });
      if (error) throw error;
    } catch (error) {
      save.disabled = false;
      if (error.name === "AuthSessionMissingError" || ["otp_expired", "session_not_found", "refresh_token_not_found", "bad_jwt"].includes(error.code)) {
        tokenHash = null;
        showInvalidLink();
      } else if (error.code === "same_password") {
        showError("Choose a password different from your previous password.");
      } else if (error.code === "weak_password") {
        showError("Choose a stronger password, such as a longer password with a mix of characters.");
      } else {
        showError("We couldn’t save your password. Try again or request a new reset link.");
        newLink.hidden = false;
      }
      return;
    }

    form.reset();
    form.hidden = true;
    newLink.hidden = true;
    status.textContent = "Password saved. Signing out…";
    await finishSignOut();
  });
})();
