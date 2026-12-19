/* Commons data layer: Supabase auth + tables, mapped into the shapes app.js renders. */
(function () {
  "use strict";
  const cfg = window.COMMONS_CONFIG;
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  const startArr = (iso) => { const d = new Date(iso); return [d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]; };

  function mapOrg(o) {
    return { id: o.id, name: o.name, kind: o.kind || "Organization", type: o.org_type, tone: o.tone || "ink",
      blurb: o.blurb || "", verify: o.verify_note || "", followers: o.followers || 0,
      photo: o.photo, status: o.status, domain: o.domain, website: o.website, demo: o.demo };
  }

  function mapEvent(e) {
    const start = new Date(e.starts_at);
    const ended = new Date(start.getTime() + e.mins * 60000) < new Date();
    return {
      id: e.id, title: e.title, type: e.event_type, topic: e.topic, cal: e.org_id, source: e.source,
      start: startArr(e.starts_at), startsAt: e.starts_at, mins: e.mins, recorded: e.recorded,
      speakers: Array.isArray(e.speakers) ? e.speakers : [], going: e.going, views: e.views,
      sponsored: e.sponsored, sponsor: e.sponsor, cover: e.cover, tags: e.audience || [], regions: e.regions || [], decisions: e.decisions || [], identities: e.identities || [], interests: e.interests || [], about: e.about,
      externalUrl: e.join_url, joinUrl: e.join_url,
      past: ended, summary: e.summary || null, noRecordingYet: ended && e.recorded && !e.recording_url,
      recordingUrl: e.recording_url, cancelled: !!e.cancelled_at, cancelNote: e.cancel_note || null, audience: e.audience || [],
      pending: e.status === "pending", rejected: e.status === "rejected", status: e.status, demo: e.demo,
      nextStep: e.next_step_url ? { title: e.next_step_title, about: e.next_step_about, url: e.next_step_url,
        label: e.next_step_label || "Learn more", deadline: e.next_step_deadline } : null
    };
  }

  const API = {
    sb,
    user: null,
    profile: null,

    async load() {
      const { data: { session } } = await sb.auth.getSession();
      API.user = session ? session.user : null;
      const [orgs, events] = await Promise.all([
        sb.from("orgs").select("*").order("name"),
        sb.from("events").select("*").order("starts_at")
      ]);
      if (orgs.error) throw orgs.error;
      if (events.error) throw events.error;
      window.CALENDARS = orgs.data.map(mapOrg);
      window.EVENTS = events.data.map(mapEvent).filter((e) => window.CALENDARS.some((c) => c.id === e.cal));
      API.profile = null; API.rsvps = new Map();
      if (API.user) {
        const [p, r] = await Promise.all([
          sb.from("profiles").select("*").eq("id", API.user.id).maybeSingle(),
          sb.from("rsvps").select("event_id, heard_of_host")
        ]);
        API.profile = p.data || null;
        (r.data || []).forEach((x) => API.rsvps.set(x.event_id, x.heard_of_host));
      }
      return API;
    },

    async signUp({ email, password, fullName, school, role, verifyMethod }) {
      const { data, error } = await sb.auth.signUp({ email, password,
        options: { data: { full_name: fullName || "", school: school || "", role: role || "student", verify_method: verifyMethod || "" },
                   emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      return { needsConfirm: !data.session };
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async requestPasswordReset(email) {
      const redirectTo = new URL("reset-password.html", location.href).href;
      await sb.auth.resetPasswordForEmail(email, { redirectTo });
    },
    async signOut() { await sb.auth.signOut(); },

    async saveProfile(fields) {
      if (!API.user) return;
      const { error } = await sb.from("profiles").update(fields).eq("id", API.user.id);
      if (error) throw error;
      Object.assign(API.profile || {}, fields);
    },
    async rsvp(eventId, heardOfHost) {
      const { error } = await sb.from("rsvps").insert({ event_id: eventId, heard_of_host: heardOfHost });
      if (error && error.code !== "23505") throw error;
      API.rsvps.set(eventId, heardOfHost);
    },
    async cancelRsvp(eventId) {
      const { error } = await sb.from("rsvps").delete().eq("event_id", eventId).eq("user_id", API.user.id);
      if (error) throw error;
      API.rsvps.delete(eventId);
    },
    logClick(eventId) {
      // Fire-and-forget; never block the student's link.
      sb.from("next_step_clicks").insert({ event_id: eventId, user_id: API.user ? API.user.id : null }).then(() => {}, () => {});
    },
    async askQuestion(eventId, body) {
      const { error } = await sb.from("event_questions").insert({ event_id: eventId, body });
      if (error) throw error;
    },
    async myQuestions() {
      if (!API.user) return [];
      const { data, error } = await sb.from("event_questions").select("id, event_id, body, status").eq("user_id", API.user.id);
      if (error) throw error;
      return data;
    },
    async applyOrg({ name, domain, website, kind, type }) {
      const { data, error } = await sb.rpc("apply_org", { p_name: name, p_domain: domain, p_website: website, p_kind: kind, p_type: type });
      if (error) throw error;
      return data;
    },
    async submitEvent(ev) {
      const { data, error } = await sb.from("events").insert({ ...ev, status: "pending", created_by: API.user.id }).select().single();
      if (error) throw error;
      return mapEvent(data);
    },
    // FEAT-006: hosts edit logistics of their own events (no re-review) and cancel them.
    async updateEvent(id, p) {
      const { data, error } = await sb.rpc("host_update_event", { p_id: id, p_starts_at: p.startsAt, p_mins: p.mins, p_join_url: p.joinUrl,
        p_recording_url: p.recordingUrl, p_summary: p.summary, p_audience: p.audience, p_decisions: p.decisions, p_identities: p.identities,
        p_interests: p.interests, p_regions: p.regions });
      if (error) throw error;
      return API.replaceEvent(data);
    },
    async cancelEvent(id, note) {
      const { data, error } = await sb.rpc("host_cancel_event", { p_id: id, p_note: note || null });
      if (error) throw error;
      return API.replaceEvent(data);
    },
    replaceEvent(row) {
      const ev = mapEvent(row), i = window.EVENTS.findIndex((e) => e.id === ev.id);
      if (i >= 0) window.EVENTS[i] = ev; else window.EVENTS.push(ev);
      return ev;
    },
    async eventStats(eventId) {
      const { data, error } = await sb.rpc("event_stats", { p_event: eventId });
      if (error) throw error;
      return data && data[0];
    },
    async hostQuestions(eventId) {
      const { data, error } = await sb.from("event_questions").select("id, body, status, created_at").eq("event_id", eventId).order("created_at");
      if (error) throw error;
      return data;
    },
    async adminQueue() {
      const { data, error } = await sb.rpc("admin_queue");
      if (error) throw error;
      return data;
    },
    async adminReview(kind, id, decision) {
      const { error } = await sb.rpc("admin_review", { p_kind: kind, p_id: String(id), p_decision: decision });
      if (error) throw error;
    },
    // Student suggests a host. suggest_host() validates and rate-limits; invite-host emails them once.
    async suggestHost(f) {
      const { data, error } = await sb.rpc("suggest_host", { p_org: f.org, p_name: f.name, p_email: f.email, p_website: f.website, p_note: f.note });
      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) || {};
      if (row.status !== "queued") return row;
      const { data: sent } = await sb.functions.invoke("invite-host", { body: { id: row.id } });
      return { ...row, ...(sent || {}) };
    },
    // Partner plan: private per-org plan row, the request, and the cross-event report.
    async orgPlan(orgId) {
      const { data, error } = await sb.from("org_plans").select("*").eq("org_id", orgId).maybeSingle();
      if (error) throw error;
      return data || { org_id: orgId, plan: "community" };
    },
    async requestPartner(note, offer = "partner") {
      const { data, error } = await sb.rpc("request_partner_plan", { p_note: note || "", p_offer: offer });
      if (error) throw error;
      return data;
    },
    async partnerReport(orgId) {
      const { data, error } = await sb.rpc("partner_report", { p_org: orgId });
      if (error) throw error;
      return data;
    },
    // FEAT-012: payments received by Zelle, recorded by the Commons team.
    async payments() {
      const { data, error } = await sb.from("host_payments").select("*").order("received_on", { ascending: false }).order("id", { ascending: false });
      if (error) throw error;
      return data;
    },
    async recordPayment(p) {
      const { data, error } = await sb.rpc("admin_record_payment", { p_org: p.org || "", p_payer_name: p.payer, p_payer_org: p.payerOrg || "",
        p_amount: p.amount, p_received_on: p.date || null, p_note: p.note || "", p_activate: !!p.activate });
      if (error) throw error;
      return data;
    },
    async deletePayment(id) {
      const { error } = await sb.from("host_payments").delete().eq("id", id);
      if (error) throw error;
    },
    async adminSetPlan(orgId, plan) {
      const { data, error } = await sb.rpc("admin_set_plan", { p_org: orgId, p_plan: plan });
      if (error) throw error;
      return data;
    },
    async hostSuggestions(page, pageSize) {
      const start = page * pageSize;
      const { data, error } = await sb.from("host_suggestions")
        .select("*, manual_claim:host_suggestion_manual_claims(claim_id, claimed_by, reviewer_name, claimed_at)")
        .order("created_at", { ascending: false }).order("id", { ascending: false }).range(start, start + pageSize);
      if (error) throw error;
      return data;
    },
    async myHostSuggestions(page, pageSize) {
      const start = page * pageSize;
      const { data, error } = await sb.from("host_suggestions").select("id, org_name, status, created_at")
        .eq("suggested_by", API.user.id).eq("referrer_role", "student")
        .order("created_at", { ascending: false }).order("id", { ascending: false }).range(start, start + pageSize);
      if (error) throw error;
      return data;
    },
    async sendInvite(id) {
      const { data, error } = await sb.functions.invoke("invite-host", { body: { id } });
      if (error) throw error;
      return data;
    },
    async manageHostSuggestion(id, action, claimId = null) {
      const { data, error } = await sb.rpc("manage_host_suggestion", { p_id: id, p_action: action, p_claim_id: claimId });
      if (error) throw error;
      return data;
    },
    mapEvent, mapOrg
  };

  window.API = API;
})();
