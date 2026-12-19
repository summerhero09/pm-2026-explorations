// invite-host: emails one invitation to a host that a student suggested or a verified host referred.
// Called by the app right after suggest_host() saves the suggestion, and by the
// Commons team from the Review page to send queued suggestions.
//
// Sending (Supabase → Edge Functions → Secrets), first match wins:
//   GMAIL_APP_PASSWORD  16-character Google app password for the team inbox. Sends through
//                       smtp.gmail.com on port 465 (Supabase blocks outgoing ports 25 and 587).
//   GMAIL_USER          optional: defaults to commons.team.mail@gmail.com
//   RESEND_API_KEY + INVITE_FROM  fallback: Resend with a verified domain.
// Optional: INVITE_REPLY_TO (defaults to the team inbox), SITE_URL (defaults to the Vercel site).
// With no sender configured, suggestions stay "queued" for the team to send by hand.
import { createClient } from "npm:@supabase/supabase-js@2";

const TEAM_EMAIL = "commons.team.mail@gmail.com";

type Mail = { to: string; subject: string; text: string; html: string };
// Returns null when no sender is configured, otherwise an error string ("" on success).
async function sendMail(m: Mail): Promise<string | null> {
  const replyTo = Deno.env.get("INVITE_REPLY_TO") || TEAM_EMAIL;
  const gmailPass = (Deno.env.get("GMAIL_APP_PASSWORD") || "").replace(/\s+/g, "");
  if (gmailPass) {
    const user = Deno.env.get("GMAIL_USER") || TEAM_EMAIL;
    try {
      // Loaded only when Gmail is configured, so the manual fallback never depends on it.
      const nodemailer = (await import("npm:nodemailer@6.9.16")).default;
      const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass: gmailPass } });
      await t.sendMail({ from: `Commons <${user}>`, to: m.to, replyTo, subject: m.subject, text: m.text, html: m.html });
      return "";
    } catch (e) { return `gmail: ${(e as Error).message}`.slice(0, 500); }
  }
  const apiKey = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("INVITE_FROM");
  if (!apiKey || !from) return null;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: replyTo }),
  });
  return res.ok ? "" : (await res.text()).slice(0, 500);
}
const senderConfigured = () => !!(Deno.env.get("GMAIL_APP_PASSWORD") || (Deno.env.get("RESEND_API_KEY") && Deno.env.get("INVITE_FROM")));

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// referrer: null = a student suggested them (never named); otherwise the name of the verified host org that referred them.
function inviteEmail(org: string, contact: string | null, signupUrl: string, referrer: string | null) {
  const hi = contact ? `Hi ${contact},` : "Hi there,";
  const subject = referrer ? `${referrer} invited ${org} to host on Commons` : `A student suggested ${org} for Commons`;
  const who = referrer ? `${referrer}, which hosts sessions for students on Commons, recommended` : "A high school student using Commons suggested";
  const text = `${hi}

${who} that ${org} host a live session for students there.

Commons is a free, verified events feed that helps high-school juniors and seniors, especially first-generation and lower-income students, find college guidance from colleges, nonprofits and student groups. It's a pilot built by a team of Yale students.

Hosting is free: verify your organization with a work email, post a live Q&A, panel or info session, and point students to one clear next step (an application, a scholarship, a program).

Apply to host: ${signupUrl}

You're getting this one email because ${referrer ? "another organization referred" : "a student suggested"} you. We won't email you again unless you sign up. If you'd rather not hear from us, just reply and let us know.

The Commons team`;
  const html = `<p>${esc(hi)}</p>
<p>${esc(who)} that <b>${esc(org)}</b> host a live session for students there.</p>
<p>Commons is a free, verified events feed that helps high-school juniors and seniors, especially first-generation and lower-income students, find college guidance from colleges, nonprofits and student groups. It's a pilot built by a team of Yale students.</p>
<p>Hosting is free: verify your organization with a work email, post a live Q&amp;A, panel or info session, and point students to one clear next step (an application, a scholarship, a program).</p>
<p><a href="${esc(signupUrl)}" style="display:inline-block;padding:10px 18px;background:#1d3b2a;color:#fff;border-radius:8px;text-decoration:none">Apply to host on Commons</a></p>
<p style="color:#666;font-size:13px">You're getting this one email because ${referrer ? "another organization referred" : "a student suggested"} you. We won't email you again unless you sign up. If you'd rather not hear from us, just reply and let us know.</p>
<p>The Commons team</p>`;
  return { subject, text, html };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  // Who is calling?
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: userData } = await admin.auth.getUser(token);
  const user = userData?.user;
  if (!user) return json({ error: "Sign in first" }, 401);

  let id = "";
  try { id = String((await req.json()).id || ""); } catch { /* fall through */ }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "Missing suggestion id" }, 400);

  const { data: s } = await admin.from("host_suggestions").select("*").eq("id", id).maybeSingle();
  if (!s) return json({ error: "Suggestion not found" }, 404);
  const { data: prof } = await admin.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  if (s.suggested_by !== user.id && !prof?.is_admin) return json({ error: "Not allowed" }, 403);
  if (s.status !== "queued" && !(prof?.is_admin && s.status === "failed")) return json({ sent: false, status: s.status });

  if (!senderConfigured()) return json({ sent: false, status: "queued", reason: "email_not_configured" });

  // Claim the row so two calls can't both send.
  const { data: claimed } = await admin.from("host_suggestions").update({ status: "sending", error: null })
    .eq("id", id).in("status", ["queued", "failed"]).select("id");
  if (!claimed?.length) return json({ sent: false, status: "already_handled" });

  // Each address is invited at most once.
  const { count } = await admin.from("host_suggestions").select("id", { count: "exact", head: true })
    .eq("contact_email", s.contact_email).eq("status", "emailed"); // emails are stored lowercased by suggest_host
  if (count) {
    await admin.from("host_suggestions").update({ status: "duplicate" }).eq("id", id);
    return json({ sent: false, status: "duplicate" });
  }

  const site = (Deno.env.get("SITE_URL") || "https://pm-2026-explorations.vercel.app").replace(/\/$/, "");
  let referrer: string | null = null;
  if (s.referrer_role === "host" && s.referrer_org) {
    const { data: ro } = await admin.from("orgs").select("name").eq("id", s.referrer_org).maybeSingle();
    referrer = ro?.name || null;
  }
  const mail = inviteEmail(s.org_name, s.contact_name, `${site}/#/host`, referrer);
  const err = await sendMail({ to: s.contact_email, ...mail });
  if (err === null) {
    await admin.from("host_suggestions").update({ status: "queued" }).eq("id", id);
    return json({ sent: false, status: "queued", reason: "email_not_configured" });
  }
  if (err) {
    await admin.from("host_suggestions").update({ status: "failed", error: err }).eq("id", id);
    return json({ sent: false, status: "failed" }, 502);
  }
  await admin.from("host_suggestions").update({ status: "emailed", emailed_at: new Date().toISOString() }).eq("id", id);
  return json({ sent: true, status: "emailed" });
});
