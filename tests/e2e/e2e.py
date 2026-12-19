"""End-to-end browser test of the Commons app against a local stand-in for the Supabase API.

The real supabase-js runs in the page; only its HTTP calls are answered here, from an
in-memory copy of the seeded data. Database access rules are tested separately in SQL.
"""
import json, os, re, subprocess, sys, time, uuid
from urllib.parse import urlparse, parse_qs, unquote
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(HERE, "..", ".."))
DATA = json.load(open(os.path.join(HERE, "mock-data.json")))
SHOTS = os.environ.get("SHOTS_DIR", os.path.join(HERE, "shots"))
CHROME = os.environ.get("CHROME_PATH")  # optional: a system Chrome; otherwise Playwright's own Chromium
PORT = int(os.environ.get("PORT", "8766"))
SB = "https://dbqbwudbqravsjkoycub.supabase.co"
LOG, ERRORS = [], []

# The sample data was captured on Dec 10, 2026. Shift every event by the days since then so
# "upcoming" and "past" mean the same thing whenever the suite runs.
from datetime import datetime, timedelta, timezone
CAPTURED = datetime(2026, 12, 10, tzinfo=timezone.utc)
SHIFT = timedelta(days=(datetime.now(timezone.utc) - CAPTURED).days)
def shifted(e):
    e = {"cancelled_at": None, "cancel_note": None, **{k: v for k, v in e.items() if not k.startswith("_")}}
    if SHIFT and e.get("starts_at"):
        e["starts_at"] = (datetime.fromisoformat(e["starts_at"].replace("Z", "+00:00")) + SHIFT).isoformat().replace("+00:00", "Z")
    return e

st = {
    "orgs": {o["id"]: o for o in DATA["orgs"]},
    "events": {e["id"]: shifted(e) for e in DATA["events"]},
    "users": {}, "profiles": {}, "rsvps": [], "clicks": [], "questions": [], "suggestions": [], "invites": [], "plans": {}, "payments": [],
}

def uid_from(req):
    a = req.headers.get("authorization", "")
    m = re.match(r"Bearer tok-(.+)", a)
    return m.group(1) if m else None

def session_for(uid):
    u = st["users"][uid]
    return {"access_token": "tok-" + uid, "token_type": "bearer", "expires_in": 3600, "expires_at": int(time.time()) + 3600,
            "refresh_token": "r-" + uid, "user": {"id": uid, "aud": "authenticated", "role": "authenticated", "email": u["email"],
            "user_metadata": u["meta"], "app_metadata": {"provider": "email"}, "created_at": "2026-12-08T00:00:00Z"}}

def j(route, body, status=200):
    route.fulfill(status=status, content_type="application/json", body=json.dumps(body), headers={"access-control-allow-origin": "*"})

def handle(route):
    req = route.request
    u = urlparse(req.url); path = u.path; qs = parse_qs(u.query)
    uid = uid_from(req)
    body = json.loads(req.post_data) if req.post_data else None
    LOG.append((req.method, path + ("?" + u.query if u.query else ""), body))
    single = "vnd.pgrst.object" in req.headers.get("accept", "")
    if req.method == "OPTIONS":
        return route.fulfill(status=200, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"})
    # ---------- auth ----------
    if path == "/auth/v1/signup":
        if any(x["email"] == body["email"] for x in st["users"].values()):
            return j(route, {"code": 422, "error_code": "user_already_exists", "msg": "User already registered"}, 422)
        nid = str(uuid.uuid4()); meta = body.get("data", {})
        st["users"][nid] = {"email": body["email"], "password": body["password"], "meta": meta}
        st["profiles"][nid] = {"id": nid, "role": "host" if meta.get("role") == "host" else "student", "full_name": meta.get("full_name") or None,
                               "school": meta.get("school") or None, "stage": None, "state": None, "topics": [], "first_gen": None, "need": None, "communities": [], "academic_interests": [],
                               "following": [], "verify_method": meta.get("verify_method"), "verification": "pending", "org_id": None, "is_admin": False}
        return j(route, session_for(nid))
    if path == "/auth/v1/token":
        for k, x in st["users"].items():
            if x["email"] == body.get("email") and x["password"] == body.get("password"):
                return j(route, session_for(k))
        return j(route, {"error": "invalid_grant", "error_description": "Invalid login credentials", "code": 400, "msg": "Invalid login credentials"}, 400)
    if path == "/auth/v1/logout":
        return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
    if path == "/auth/v1/user":
        return j(route, session_for(uid)["user"]) if uid else j(route, {"msg": "no"}, 401)
    if path == "/functions/v1/invite-host":
        st["invites"].append(body.get("id"))
        return j(route, {"sent": False, "status": "queued", "reason": "email_not_configured"})
    # ---------- rest ----------
    m = re.match(r"/rest/v1/(rpc/)?(\w+)", path)
    if not m:
        return j(route, {"message": "not found"}, 404)
    rpc, table = m.group(1), m.group(2)
    prof = st["profiles"].get(uid) if uid else None
    is_admin = bool(prof and prof["is_admin"]); my_org = prof and prof["org_id"]
    if rpc:
        if table == "apply_org":
            if st["profiles"][uid]["role"] != "host":
                return j(route, {"code": "P0001", "message": "Student accounts can't host. Create a separate host account with your work email."}, 400)
            dom = re.sub(r"^(https?://)?(www\.)?", "", body["p_domain"]).strip().lower()
            if st["users"][uid]["email"].split("@")[1] != dom:
                return j(route, {"code": "P0001", "message": f"Sign in with a work email on {dom} to verify this organization"}, 400)
            oid = uuid.uuid4().hex[:10]
            o = {"id": oid, "name": body["p_name"], "kind": body["p_kind"], "org_type": body["p_type"], "blurb": "", "verify_note": f"Work email on {dom} · organization reviewed by Commons",
                 "tone": "ink", "photo": None, "website": body["p_website"], "domain": dom, "status": "pending", "followers": 0, "created_by": uid, "demo": False}
            st["orgs"][oid] = o; prof["org_id"] = oid; prof["role"] = "host"
            return j(route, o)
        if table == "event_stats":
            ev = st["events"][body["p_event"]]
            if not (ev["org_id"] == my_org or is_admin):
                return j(route, {"code": "P0001", "message": "Not allowed"}, 400)
            rs = [r for r in st["rsvps"] if r["event_id"] == ev["id"]]
            return j(route, [{"rsvps": len(rs), "new_to_host": sum(1 for r in rs if r["heard_of_host"] is False),
                              "answered_heard": sum(1 for r in rs if r["heard_of_host"] is not None),
                              "next_step_clicks": sum(1 for c in st["clicks"] if c["event_id"] == ev["id"]),
                              "questions": sum(1 for q in st["questions"] if q["event_id"] == ev["id"])}])
        if table == "suggest_host":
            if not prof or prof.get("is_admin"): return j(route, {"code": "P0001", "message": "Commons reviewers cannot submit host suggestions"}, 400)
            is_host = prof["role"] == "host"
            if is_host and not (prof.get("org_id") and st["orgs"].get(prof["org_id"], {}).get("status") == "verified"):
                return j(route, {"code": "P0001", "message": "Your organization needs to be verified before you can refer other hosts"}, 400)
            em = body["p_email"].strip().lower()
            status = "duplicate" if any(x["contact_email"] == em and x["status"] in ("queued", "emailed") for x in st["suggestions"]) else "queued"
            row = {"id": str(uuid.uuid4()), "suggested_by": uid, "org_name": body["p_org"].strip(), "contact_name": body["p_name"] or None, "contact_email": em,
                   "website": body["p_website"] or None, "note": body["p_note"] or None, "status": status, "emailed_at": None, "error": None, "created_at": "2026-12-09T12:00:00Z",
                   "referrer_role": "host" if is_host else "student", "referrer_org": prof.get("org_id") if is_host else None}
            st["suggestions"].append(row)
            return j(route, [{"id": row["id"], "status": status}])
        if table == "manage_host_suggestion":
            row = next((x for x in st["suggestions"] if x["id"] == body["p_id"]), None)
            if not is_admin or not row:
                return j(route, {"message": "Suggestion not available"}, 403)
            action = body["p_action"]
            if action == "claim" and row["status"] in ("queued", "failed"):
                row["manual_claim"] = {"claim_id": str(uuid.uuid4()), "claimed_by": uid,
                                       "reviewer_name": prof["full_name"], "claimed_at": datetime.now(timezone.utc).isoformat()}
                row["status"] = "sending"
            elif action == "emailed" and row["status"] == "sending" and row.get("manual_claim", {}).get("claim_id") == body["p_claim_id"]:
                row["status"] = "emailed"
                row["emailed_at"] = datetime.now(timezone.utc).isoformat()
                del row["manual_claim"]
            else:
                return j(route, {"message": "Suggestion state changed"}, 400)
            return j(route, row["status"])
        if table == "request_partner_plan":
            oid = prof.get("org_id") if prof else None
            if not oid or st["orgs"][oid]["status"] != "verified": return j(route, {"code": "P0001", "message": "Verify your organization before requesting the Partner plan"}, 400)
            row = st["plans"].setdefault(oid, {"org_id": oid, "plan": "community", "active_until": None})
            row.update({"requested_at": "2026-12-10T20:00:00Z", "request_note": body.get("p_note") or None, "offer": body.get("p_offer") or "partner"})
            return j(route, row)
        if table == "admin_set_plan":
            if not is_admin: return j(route, {"code": "P0001", "message": "Commons team only"}, 400)
            row = st["plans"].setdefault(body["p_org"], {"org_id": body["p_org"]})
            row.update({"plan": body["p_plan"], "requested_at": None, "active_until": "2027-12-10" if body["p_plan"] == "partner" else None})
            return j(route, row)
        if table == "partner_report":
            pl = st["plans"].get(body["p_org"], {})
            if not (is_admin or (prof and prof.get("org_id") == body["p_org"] and pl.get("plan") == "partner")):
                return j(route, {"code": "P0001", "message": "The Partner report is part of the Partner plan"}, 400)
            evs = [e for e in st["events"].values() if e["org_id"] == body["p_org"] and e["status"] == "published"]
            def cnt(eid, cond=lambda r: True): return sum(1 for r in st["rsvps"] if r["event_id"] == eid and cond(r))
            rows = [{"id": e["id"], "title": e["title"], "starts_at": e["starts_at"], "type": e["event_type"], "topic": e["topic"], "rsvps": cnt(e["id"]),
                     "answered_heard": cnt(e["id"], lambda r: r.get("heard_of_host") is not None), "new_to_host": cnt(e["id"], lambda r: r.get("heard_of_host") is False),
                     "next_step_clicks": sum(1 for c in st["clicks"] if c["event_id"] == e["id"]), "questions": sum(1 for q in st["questions"] if q["event_id"] == e["id"])} for e in evs]
            tot = lambda k: sum(r[k] for r in rows)
            return j(route, {"generated_at": "2026-12-10T20:00:00Z", "min_group": 5,
                             "summary": {"events": len(rows), "upcoming": len(rows), "rsvps": tot("rsvps"), "students": tot("rsvps"), "answered_heard": tot("answered_heard"), "new_to_host": tot("new_to_host"), "next_step_clicks": tot("next_step_clicks"), "questions": tot("questions"), "repeat_students": 0},
                             "events": rows, "months": [{"month": "2026-12", "rsvps": tot("rsvps")}], "audience": None,
                             "needs": [{"key": "aid", "students": 9, "upcoming_events": 2}, {"key": "apps", "students": 6, "upcoming_events": 3}]})
        if table == "admin_queue":
            if not is_admin: return j(route, {"message": "Commons team only"}, 400)
            return j(route, {"students": [{"id": p["id"], "email": st["users"][p["id"]]["email"], "name": p["full_name"], "school": p["school"], "method": p["verify_method"]} for p in st["profiles"].values() if p["role"] == "student" and p["verification"] == "pending" and not p["is_admin"]],
                             "orgs": [{"id": o["id"], "name": o["name"], "domain": o["domain"], "website": o["website"], "kind": o["kind"], "email": st["users"].get(o["created_by"], {}).get("email")} for o in st["orgs"].values() if o["status"] == "pending"],
                             "events": [{"id": e["id"], "title": e["title"], "org": st["orgs"][e["org_id"]]["name"], "starts_at": e["starts_at"], "next_step_url": e["next_step_url"], "sponsored": e["sponsored"], "sponsor": e["sponsor"]} for e in st["events"].values() if e["status"] == "pending"],
                             "questions": [{"id": q["id"], "body": q["body"], "event": st["events"][q["event_id"]]["title"]} for q in st["questions"] if q["status"] == "pending"],
                             "plans": [{"org_id": o, "org": st["orgs"][o]["name"], "kind": st["orgs"][o].get("kind"), "type": st["orgs"][o].get("org_type"), "note": p.get("request_note"), "requested_at": p["requested_at"], "offer": p.get("offer", "partner"), "email": st["users"].get(st["orgs"][o].get("created_by"), {}).get("email")} for o, p in st["plans"].items() if p.get("requested_at") and p.get("plan") == "community"]})
        if table == "admin_review":
            if not is_admin: return j(route, {"message": "Commons team only"}, 400)
            k, i, d = body["p_kind"], body["p_id"], body["p_decision"]
            if k == "org": st["orgs"][i]["status"] = d
            elif k == "event": st["events"][i]["status"] = d
            elif k == "student": st["profiles"][i]["verification"] = d
            elif k == "question": next(q for q in st["questions"] if str(q["id"]) == i)["status"] = d
            return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
        if table == "admin_record_payment":
            if not is_admin: return j(route, {"code": "P0001", "message": "Commons team only"}, 400)
            row = {"id": len(st["payments"]) + 1, "org_id": body.get("p_org") or None, "payer_name": body["p_payer_name"], "payer_org": body.get("p_payer_org") or None,
                   "amount": body["p_amount"], "method": "zelle", "received_on": body.get("p_received_on"), "note": body.get("p_note") or None, "recorded_by": uid, "created_at": "2026-12-19T20:00:00Z"}
            st["payments"].append(row)
            if body.get("p_activate") and row["org_id"]:
                pl = st["plans"].setdefault(row["org_id"], {"org_id": row["org_id"]})
                annual = pl.get("plan") == "partner" and pl.get("offer", "partner") == "partner"
                pl.update({"plan": "partner", "offer": "partner" if annual else "pilot", "active_until": max(pl.get("active_until") or "", "2027-06-30"), "requested_at": None})
            return j(route, row)
        if table in ("host_update_event", "host_cancel_event"):
            e = st["events"].get(body["p_id"])
            if not prof or is_admin or not e or e["org_id"] != my_org: return j(route, {"code": "P0001", "message": "Event not found"}, 400)
            if table == "host_cancel_event":
                e.update({"cancelled_at": e["cancelled_at"] or "2026-12-19T20:00:00Z", "cancel_note": body.get("p_note") or None})
                return j(route, e)
            if e["cancelled_at"]: return j(route, {"code": "P0001", "message": "This event was cancelled"}, 400)
            for url in ("p_join_url", "p_recording_url"):
                if body.get(url) and not body[url].lower().startswith("https://"): return j(route, {"code": "P0001", "message": "Links must start with https://"}, 400)
            e.update({"starts_at": body.get("p_starts_at") or e["starts_at"], "mins": body["p_mins"], "join_url": body.get("p_join_url") or None,
                      "recording_url": body.get("p_recording_url") or None, "summary": [s for s in (body.get("p_summary") or []) if s.strip()] or None,
                      "audience": body.get("p_audience") or [], "decisions": body.get("p_decisions") or [], "identities": body.get("p_identities") or [],
                      "interests": body.get("p_interests") or [], "regions": body.get("p_regions") or []})
            return j(route, e)
        return j(route, {"message": "unknown rpc"}, 404)
    eq = lambda f: (qs.get(f, [""])[0].replace("eq.", "", 1))
    if table == "orgs" and req.method == "GET":
        rows = [o for o in st["orgs"].values() if o["status"] == "verified" or (uid and o["created_by"] == uid) or is_admin]
        return j(route, sorted(rows, key=lambda o: o["name"]))
    if table == "events":
        if req.method == "GET":
            rows = [e for e in st["events"].values() if e["status"] == "published" or (my_org and e["org_id"] == my_org) or is_admin]
            return j(route, sorted(rows, key=lambda e: e["starts_at"]))
        if req.method == "POST":
            ok = uid and body["org_id"] == my_org and st["orgs"][my_org]["status"] == "verified" and body.get("status") == "pending" and body.get("next_step_url") and body.get("created_by") == uid
            if not ok: return j(route, {"code": "42501", "message": "new row violates row-level security policy"}, 403)
            eid = uuid.uuid4().hex[:10]
            ev = {"id": eid, "going": 0, "views": 0, "summary": None, "cancelled_at": None, "cancel_note": None, "recording_url": None, "speakers": [], "demo": False, "next_step_deadline": None, **body}
            st["events"][eid] = ev
            return j(route, ev if single else [ev], 201)
    if table == "profiles":
        if req.method == "GET":
            p = st["profiles"].get(eq("id")) if uid and eq("id") == uid else None
            return j(route, p) if single and p else j(route, [p] if p else [])
        if req.method == "PATCH":
            allowed = {"full_name", "school", "stage", "state", "topics", "first_gen", "need", "following", "communities", "academic_interests"}
            if eq("id") != uid or set(body) - allowed: return j(route, {"message": "permission denied"}, 403)
            st["profiles"][uid].update(body); return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
    if table == "rsvps":
        if req.method == "GET":
            return j(route, [{"event_id": r["event_id"], "heard_of_host": r["heard_of_host"]} for r in st["rsvps"] if r["user_id"] == uid])
        if req.method == "POST":
            if not uid or st["events"][body["event_id"]]["status"] != "published" or st["events"][body["event_id"]]["cancelled_at"]: return j(route, {"code": "42501", "message": "rls"}, 403)
            if any(r["event_id"] == body["event_id"] and r["user_id"] == uid for r in st["rsvps"]): return j(route, {"code": "23505", "message": "duplicate"}, 409)
            st["rsvps"].append({"event_id": body["event_id"], "user_id": uid, "heard_of_host": body.get("heard_of_host")}); st["events"][body["event_id"]]["going"] += 1
            return route.fulfill(status=201, headers={"access-control-allow-origin": "*"})
        if req.method == "DELETE":
            before = len(st["rsvps"]); st["rsvps"] = [r for r in st["rsvps"] if not (r["event_id"] == eq("event_id") and r["user_id"] == uid)]
            if len(st["rsvps"]) < before: st["events"][eq("event_id")]["going"] -= 1
            return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
    if table == "next_step_clicks" and req.method == "POST":
        if body.get("user_id") != uid: return j(route, {"message": "rls"}, 403)
        st["clicks"].append(body); return route.fulfill(status=201, headers={"access-control-allow-origin": "*"})
    if table == "event_questions":
        if req.method == "POST":
            if not uid: return j(route, {"message": "rls"}, 403)
            st["questions"].append({"id": len(st["questions"]) + 1, "user_id": uid, "status": "pending", **body}); return route.fulfill(status=201, headers={"access-control-allow-origin": "*"})
        if req.method == "GET":
            if eq("user_id"): rows = [q for q in st["questions"] if q["user_id"] == uid]
            else: rows = [q for q in st["questions"] if q["event_id"] == eq("event_id") and (st["events"][q["event_id"]]["org_id"] == my_org or is_admin)]
            return j(route, rows)
    if table == "org_plans" and req.method == "GET":
        oid = qs.get("org_id", ["eq."])[0].split(".", 1)[1]
        pl = st["plans"].get(oid)
        mine = prof and (prof.get("org_id") == oid or is_admin)
        return j(route, [pl] if pl and mine else [])
    if table == "host_payments":
        if not is_admin: return j(route, [])
        if req.method == "GET": return j(route, sorted(st["payments"], key=lambda r: (r["received_on"] or "", r["id"]), reverse=True))
        if req.method == "DELETE":
            pid = int(qs["id"][0].split(".", 1)[1]); st["payments"] = [r for r in st["payments"] if r["id"] != pid]
            return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
    if table == "host_suggestions":
        if req.method == "GET":
            return j(route, [x for x in st["suggestions"] if x["suggested_by"] == uid or is_admin])
        if req.method == "PATCH" and is_admin:
            for x in st["suggestions"]:
                if x["id"] == qs["id"][0].split(".", 1)[1]: x.update(body)
            return route.fulfill(status=204, headers={"access-control-allow-origin": "*"})
    return j(route, {"message": f"unhandled {req.method} {path}"}, 500)

def main():
    os.makedirs(SHOTS, exist_ok=True)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    B = f"http://localhost:{PORT}/index.html"
    results = []
    def check(name, cond, detail=""):
        results.append((name, bool(cond), detail)); print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if detail else ""))
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}), args=["--no-sandbox"])
            ctx = b.new_context(viewport={"width": 1280, "height": 900})
            ctx.route(SB + "/**", handle)
            ctx.route(re.compile(r"https://fonts\.(googleapis|gstatic)\.com/.*"), lambda r: r.fulfill(status=200, body=""))
            ctx.route(re.compile(r"https://(studentaid\.gov|collegescorecard\.ed\.gov|www\.commonapp\.org|bigfuture\.collegeboard\.org|.*\.example\.(org|edu)|lincoln-test\.org)/.*"), lambda r: r.fulfill(status=200, content_type="text/html", body="<p>official site</p>"))
            pg = ctx.new_page()
            pg.on("pageerror", lambda e: ERRORS.append(str(e)))
            pg.on("console", lambda m: ERRORS.append(m.text) if m.type == "error" else None)
            shot = lambda n: pg.screenshot(path=os.path.join(SHOTS, f"{n}.png"))
            wait = lambda ms=400: pg.wait_for_timeout(ms)

            # A. anonymous visitor
            pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()
            n = pg.locator("a.ev").count(); check("anonymous feed loads upcoming events from the database", n == 14, f"{n} events")
            check("sample events are labeled", pg.locator("a.ev >> text=\"Sample\"").count() == n)
            shot("e2e-01-feed-anon")
            check("site footer shows the team inbox", "commons.team.mail@gmail.com" in pg.inner_text(".site-foot"))
            pg.goto(B + "#/event/e1"); wait()
            check("event page shows next step", pg.locator(".next-step").count() == 1)
            check("speaker background tags shown", "counselor knew only in-state schools" in pg.text_content("main"))
            pg.click("[data-act=reg]"); wait()
            check("RSVP while signed out goes to account page", "Join Commons" in pg.inner_text("main"), pg.url.split("#")[1])

            # B. student signs up
            pg.fill("#authName", "Test Student"); pg.fill("#authSchool", "Lincoln High School")
            pg.fill("#authEmail", "ts@lincoln-hs.k12.ca.us"); pg.fill("#authPassword", "short"); pg.click("[data-act=authsubmit]"); wait()
            check("short password rejected", "8 characters" in pg.inner_text("#authError"))
            check("typed fields survive an error", pg.input_value("#authSchool") == "Lincoln High School" and pg.input_value("#authName") == "Test Student")
            pg.fill("#authPassword", "goodpass123")
            pg.click("[data-act=authsubmit]"); pg.wait_for_load_state("load"); pg.wait_for_selector("a.ev, .onboarding-flow, .ed", timeout=8000); wait(600)
            check("after sign-up returns to the event", pg.url.endswith("#/event/e1"), pg.url.split("#")[1])
            prof = next(iter(st["profiles"].values()))
            check("profile row created with school + method", prof["school"] == "Lincoln High School" and prof["verify_method"] == "school email", f'{prof["school"]} / {prof["verify_method"]}')
            pg.click("[data-act=reg]"); wait()
            check("heard-of-host question appears", pg.locator("#modal").count() == 1)
            shot("e2e-02-heard-question")
            pg.click("#modal [data-v=no]"); wait(600)
            check("RSVP saved with heard_of_host = false", st["rsvps"] and st["rsvps"][0]["heard_of_host"] is False and st["events"]["e1"]["going"] == 313, str(st["rsvps"]))
            check("event page shows going state", "You're registered" in pg.inner_text("main"))
            with pg.expect_popup() as pop: pg.click(".next-step a.btn")
            pop.value.close(); wait(400)
            check("next-step click logged with user", len(st["clicks"]) == 1 and st["clicks"][0]["user_id"] == prof["id"], str(st["clicks"]))
            pg.fill("#preq", "Does applying for aid hurt my chances?"); pg.click("#event-question button[type=submit]"); wait(800)
            check("advance question saved", len(st["questions"]) == 1)
            check("question shows as awaiting review", "Awaiting review" in pg.inner_text("main"))
            shot("e2e-03-registered")
            pg.goto(B + "#/onboarding"); wait()
            pg.click("[data-act=obset][data-k=grade][data-v=Senior]")
            pg.select_option("[data-bind='ob.state']", "Connecticut"); wait(200)
            pg.click("[data-act=ob][data-v='2']"); wait(200)
            pg.click("[data-act=obset][data-k=fg][data-v=yes]"); pg.click("[data-act=obcomm][data-v=lgbtq]"); wait(150)
            check("community choice shows as private and optional", "private from hosts" in pg.inner_text("main"))
            pg.click("[data-act=ob][data-v='3']"); wait(200)
            pg.click("[data-act=obfollow][data-v=ashford]"); pg.click("[data-act=obdone]"); wait(600)
            check("preferences saved to profile", prof["stage"] == "Senior" and prof["first_gen"] == "yes" and "ashford" in prof["following"], f'{prof["stage"]} {prof["first_gen"]} {prof["following"]}')
            reason = pg.locator(".recommendation-reason").first.inner_text() if pg.locator(".recommendation-reason").count() else ""
            check("feed explains its picks", "Because" in reason, reason)
            check("state saved to profile", prof["state"] == "Connecticut", str(prof["state"]))
            check("community choice saved to profile", prof.get("communities") == ["lgbtq"], str(prof.get("communities")))
            lg = pg.locator("a.ev", has_text="Finding your people")
            check("LGBTQ+ event recommended for the student who asked", lg.count() >= 1 and "LGBTQ" in lg.first.inner_text(), lg.first.inner_text()[-200:] if lg.count() else "missing")
            ct_card = pg.locator("a.ev", has_text="Net price vs. sticker price")
            check("CT event recommended with a state reason", ct_card.count() == 1 and "you're in Connecticut" in ct_card.inner_text(), ct_card.inner_text()[-120:] if ct_card.count() else "missing")
            pg.select_option("select[data-filter=interests]", "engineering"); wait(300)
            titles = pg.locator("a.ev h3").all_inner_texts()
            check("interest filter", titles == ["Engineering and CS majors: what admissions looks for"], str(titles))
            pg.select_option("select[data-filter=interests]", "all"); pg.select_option("select[data-filter=decisions]", "edrd"); wait(300)
            check("decision filter", "Early decision vs. regular decision: should you commit?" in pg.locator("a.ev h3").all_inner_texts(), str(pg.locator("a.ev h3").all_inner_texts()))
            pg.select_option("select[data-filter=decisions]", "all"); pg.select_option("select[data-filter=identities]", "lgbtq"); wait(300)
            check("community filter", pg.locator("a.ev h3").all_inner_texts() == ["Finding your people: LGBTQ+ and cultural centers on campus"])
            pg.select_option("select[data-filter=identities]", "all"); pg.click("[data-act=morefilters]"); wait(200)
            pg.select_option("select[data-filter=host]", "studentorg"); wait(300)
            check("host type filter", set(pg.locator("a.ev h3").all_inner_texts()) == {"I almost crossed Ashford off my list", "Finding your people: LGBTQ+ and cultural centers on campus"}, str(pg.locator("a.ev h3").all_inner_texts()))
            pg.select_option("select[data-filter=host]", "all"); pg.select_option("select[data-filter=stage]", "senior"); wait(300)
            check("grade filter excludes junior-only events", "Building your college list: reach, target, likely" not in pg.locator("a.ev h3").all_inner_texts())
            pg.select_option("select[data-filter=stage]", "all"); wait(200)
            pg.select_option("select[data-filter=loc]", "mine"); wait(300)
            titles = pg.locator("a.ev h3").all_inner_texts()
            check("state filter shows only events for Connecticut", titles == ["Net price vs. sticker price: reading an aid letter"], str(titles))
            pg.goto(B + "#/event/e8"); wait()
            check("event page labels the state", "For students in Connecticut" in pg.text_content("main"))
            check("event page shows tags", "Cost & aid" in pg.text_content("main") and "FGLI" in pg.text_content("main"))
            pg.goto(B + "#/discover"); wait()
            pg.click("[data-act=clearf]"); wait(200)
            shot("e2e-04-feed-personalized")
            pg.reload(); pg.wait_for_selector("a.ev"); pg.goto(B + "#/my"); wait()
            check("RSVP persists after reload (My Events)", pg.locator("a.ev").count() == 1)
            pg.goto(B + "#/event/e1"); wait()
            pg.click("[data-act=unreg]"); wait(500)
            check("cancel RSVP deletes row", len(st["rsvps"]) == 0 and st["events"]["e1"]["going"] == 312)
            pg.click("[data-act=reg]"); wait(); pg.click("#modal [data-v=no]"); wait(500)
            pg.goto(B + "#/calendars"); wait()
            pg.click("[data-act=suggesthost]"); wait(200)
            check("suggest-a-host pop-up opens", pg.locator("#suggestForm").count() == 1)
            pg.click("#sgSend"); wait(200)
            check("suggestion needs an org name", "organization" in pg.inner_text("#sgErr").lower(), pg.inner_text("#sgErr"))
            pg.fill("#sgOrg", "Lincoln College Admissions"); pg.fill("#sgName", "Ana Ruiz"); pg.fill("#sgEmail", "Admissions@Lincoln-College.edu"); pg.fill("#sgNote", "Great aid office")
            pg.click("#sgSend"); wait(200)
            check("suggestion needs the email-once consent", "ok for us to email" in pg.inner_text("#sgErr").lower(), pg.inner_text("#sgErr"))
            pg.check("#sgOk"); shot("e2e-09-suggest-host"); pg.click("#sgSend"); wait(800)
            sg = st["suggestions"][-1] if st["suggestions"] else None
            check("suggestion saved (email lowercased) and invite requested", sg and sg["contact_email"] == "admissions@lincoln-college.edu" and st["invites"] == [sg["id"]] and pg.locator("#modal").count() == 0, str(sg))
            check("student sees a thank-you", "Thanks" in pg.inner_text("#toast"), pg.inner_text("#toast"))
            pg.click("[data-act=suggesthost]"); wait(200)
            pg.fill("#sgOrg", "Lincoln again"); pg.fill("#sgEmail", "admissions@lincoln-college.edu"); pg.check("#sgOk"); pg.click("#sgSend"); wait(800)
            check("repeat suggestion is not emailed twice", st["suggestions"][-1]["status"] == "duplicate" and len(st["invites"]) == 1 and "already been suggested" in pg.inner_text("#toast"), pg.inner_text("#toast"))
            orgs_before = len(st["orgs"])
            for path in ("#/host", "#/host/create"):
                pg.goto(B + path); wait(400)
                check(f"student account is blocked from {path}", "This is a student account" in pg.inner_text("main"))
            check("no org created by the student", len(st["orgs"]) == orgs_before)
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=signout]"); wait(600); pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()

            # C. host signs up, applies, gets approved, posts an event
            pg.goto(B + "#/host"); wait()
            check("host link without account shows host sign-up", "Create a host account" in pg.inner_text("main"))
            pg.fill("#authName", "Dana Host"); pg.fill("#authEmail", "dana@lincoln-test.org"); pg.fill("#authPassword", "hostpass123")
            pg.click("[data-act=authsubmit]"); pg.wait_for_load_state("load"); wait(1200)
            check("host lands on organization verification", "Trust starts with who you are" in pg.inner_text("main"), pg.url.split("#")[1])
            pg.fill("[data-bind='orgApp.name']", "Lincoln College Admissions"); pg.fill("[data-bind='orgApp.domain']", "other.org")
            pg.check("[data-act=orgconsent]"); pg.click("[data-act=orgv]"); wait(600)
            check("wrong domain rejected with message", "lincoln" not in pg.inner_text(".host-error").lower() and "other.org" in pg.inner_text(".host-error"), pg.inner_text(".host-error"))
            pg.fill("[data-bind='orgApp.domain']", "lincoln-test.org"); wait(100)
            pg.click("[data-act=orgv]"); wait(600)
            check("org application submitted and pending", "we're reviewing" in pg.inner_text("main").lower())
            shot("e2e-05-org-pending")
            pg.goto(B + "#/host/create"); wait()
            check("pending org cannot create events", "reviewing" in pg.inner_text("main").lower())
            # Commons team approves (admin flow tested below)
            org_id = next(o for o in st["orgs"].values() if o["domain"] == "lincoln-test.org")["id"]
            st["orgs"][org_id]["status"] = "verified"
            pg.goto(B + "#/host"); pg.reload(); pg.wait_for_selector("main"); wait(800)
            pg.goto(B + "#/host"); wait()
            check("verified host sees Refer a host", pg.locator("[data-act=suggesthost]").count() == 1)
            pg.click("[data-act=suggesthost]"); wait(200)
            check("referral pop-up names the host org", "Refer another host" in pg.inner_text("#modal") and "Lincoln College Admissions referred them" in pg.inner_text("#modal"), pg.inner_text("#modal")[:300])
            pg.fill("#sgOrg", "Ridgeview Community College"); pg.fill("#sgEmail", "admissions@ridgeview-test.edu"); pg.check("#sgOk"); shot("e2e-10-refer-host"); pg.click("#sgSend"); wait(800)
            rf = st["suggestions"][-1]
            check("host referral saved with referring org", rf["org_name"] == "Ridgeview Community College" and rf["referrer_role"] == "host" and rf["referrer_org"] == org_id, str(rf))
            pg.goto(B + "#/host/report"); wait(600)
            check("community host sees the report is a Partner feature", "part of the Partner plan" in pg.inner_text("main"))
            pg.goto(B + "#/host/plan"); wait(600)
            check("plan page shows price and current Community plan", "$2,000 / year" in pg.inner_text("main").lower() and "community · free" in pg.inner_text("main").lower(), re.sub(r"\s+", " ", pg.inner_text("main"))[:200])
            pg.click("[data-act=pilotreq]"); wait(800)
            txt = pg.inner_text("main")
            check("host joins the $25 spring pilot and sees Zelle instructions", st["plans"].get(org_id, {}).get("offer") == "pilot" and "commons.team.mail@gmail.com" in txt and "Lincoln College Admissions spring pilot" in txt, re.sub(r"\s+", " ", txt)[:300])
            shot("e2e-12-pilot-zelle")
            st["plans"].pop(org_id)  # same host, now testing the annual request on its own
            pg.goto(B + "#/host"); pg.reload(); pg.wait_for_selector("main"); wait(600); pg.goto(B + "#/host/plan"); wait(800)
            pg.fill("#partnerNote", "We run 6 info sessions a year"); pg.click("[data-act=partnerreq]"); wait(800)
            check("host requests Partner plan", st["plans"].get(org_id, {}).get("requested_at") and "request received" in pg.inner_text("main").lower(), str(st["plans"]))
            pg.goto(B + "#/host"); wait()
            check("verified host sees workspace", "Good guidance starts here" in pg.inner_text("main"), pg.inner_text("main")[:60])
            pg.goto(B + "#/host/create"); wait()
            pg.fill("[data-bind='draft.title']", "Reading your first aid offer"); pg.fill("[data-bind='draft.about']", "Walk through a real aid offer line by line.")
            pg.fill("[data-bind='draft.date']", "2026-12-20"); pg.fill("[data-bind='draft.joinUrl']", "https://lincoln-test.org/zoom"); wait(600)
            pg.click("[data-act=dtag][data-k=decisions][data-v=aid]"); pg.click("[data-act=dtag][data-k=identities][data-v=firstgen]"); pg.click("[data-act=dtag][data-k=interests][data-v=stem]"); pg.click("[data-act=dtag][data-k=interests][data-v=stem]"); wait(200)
            check("host form shows host type from org", "Host type" in pg.inner_text("main"))
            pg.select_option("#regionAdd", "New York"); wait(200); pg.select_option("#regionAdd", "New Jersey"); wait(200)
            pg.click("[data-act=rmregion][data-v='New Jersey']"); wait(200)
            check("host picks states as removable chips", pg.locator("[data-act=rmregion]").all_inner_texts() == ["New York ×"], str(pg.locator("[data-act=rmregion]").all_inner_texts()))
            pg.click("[data-act=hoststep][data-v='2']"); wait(300)
            pg.click("[data-act=hoststep][data-v='3']"); wait(300)
            check("next step required", "next step" in pg.inner_text(".host-error").lower())
            pg.fill("[data-bind='draft.resourceTitle']", "Start your FAFSA"); pg.fill("[data-bind='draft.resourceUrl']", "https://studentaid.gov/h/apply-for-aid/fafsa"); wait(600)
            pg.click("[data-act=hoststep][data-v='3']"); wait(300)
            pg.check("[data-act=dtog][data-k=policy]"); pg.click("[data-act=publish]"); wait(1000)
            new_ev = next((e for e in st["events"].values() if e["title"] == "Reading your first aid offer"), None)
            check("event saved with its tags", new_ev and new_ev.get("decisions") == ["aid"] and new_ev.get("identities") == ["firstgen"] and new_ev.get("interests") == [], str(new_ev and [new_ev.get(k) for k in ("decisions","identities","interests")]))
            check("event saved with its state", new_ev and new_ev.get("regions") == ["New York"], str(new_ev and new_ev.get("regions")))
            check("event submitted as pending with next step + join link", new_ev and new_ev["status"] == "pending" and new_ev["next_step_url"].startswith("https://studentaid") and new_ev["join_url"], str(new_ev and {k: new_ev[k] for k in ("status", "org_id", "join_url")}))
            check("host sees review status", "We’ll take it from here" in pg.inner_text("main"))
            shot("e2e-06-host-submitted")
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=signout]"); wait(600); pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()

            # D. Commons admin approves the event; student RSVPs; host sees reach
            stu_id = next(k for k, v in st["profiles"].items() if v["school"] == "Lincoln High School")
            nid = str(uuid.uuid4()); st["users"][nid] = {"email": "team@commons-test.org", "password": "adminpass123", "meta": {}}
            st["profiles"][nid] = {"id": nid, "role": "student", "full_name": "Commons Team", "school": None, "stage": None, "state": None, "topics": [], "first_gen": None, "need": None, "following": [], "verify_method": None, "verification": "verified", "org_id": None, "is_admin": True}
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=authmode][data-v=signin]"); wait(200)
            pg.fill("#authEmail", "team@commons-test.org"); pg.fill("#authPassword", "wrongpass1"); pg.click("[data-act=authsubmit]"); wait(600)
            check("wrong password message", "incorrect" in pg.inner_text("#authError"), pg.inner_text("#authError"))
            pg.fill("#authEmail", "team@commons-test.org"); pg.fill("#authPassword", "adminpass123"); pg.click("[data-act=authsubmit]"); pg.wait_for_load_state("load"); wait(1000)
            cid = str(uuid.uuid4()); st["users"][cid] = {"email": "maya@gmail-test.com", "password": "x" * 10, "meta": {}}
            st["profiles"][cid] = {**st["profiles"][stu_id], "id": cid, "full_name": "Maya Ortiz", "school": "Ridge High", "verify_method": "counselor: ms.lee@ridge-hs.org", "verification": "pending"}
            pg.goto(B + "#/admin"); wait(800)
            txt = pg.inner_text("main")
            cl = pg.locator("a:has-text('Email counselor')")
            href = cl.first.get_attribute("href") if cl.count() else ""
            check("counselor check is one click, cc's the team, shares nothing private", cl.count() == 1 and href.startswith("mailto:ms.lee%40ridge-hs.org?cc=commons.team.mail%40gmail.com") and "first" not in unquote(href).lower(), unquote(href)[:200])
            check("admin queue lists pending event and student", "Reading your first aid offer" in txt and "ts@lincoln-hs.k12.ca.us" in txt and "Does applying for aid" in txt)
            shot("e2e-07-admin")
            pg.locator(f"[data-act=review][data-k=event][data-v='{new_ev['id']}'][data-d=published]").click(); wait(800)
            check("admin publishes event", st["events"][new_ev["id"]]["status"] == "published")
            stu = next(k for k, v in st["profiles"].items() if v["school"] == "Lincoln High School")
            pg.locator(f"[data-act=review][data-k=student][data-v='{stu}'][data-d=verified]").click(); wait(800)
            check("admin verifies student", st["profiles"][stu]["verification"] == "verified")
            check("admin sees Partner plan request with note", "Partner plan requests · 1" in pg.inner_text("main") and "We run 6 info sessions a year" in pg.inner_text("main"))
            pg.locator("[data-act=setplan][data-d=partner]").click(); wait(800)
            check("admin activates Partner plan", st["plans"][org_id]["plan"] == "partner" and st["plans"][org_id]["active_until"] == "2027-12-10")
            txt = pg.inner_text("main")
            check("admin sees host suggestions with note and contact", "2 waiting to send on this page" in txt and "Lincoln College Admissions" in txt and "Great aid office" in txt, re.sub(r"\s+", " ", txt)[-400:])
            pg.locator(f"[data-act=sgmanage][data-d=claim][data-v='{sg['id']}']").click()
            mail = pg.locator("a:has-text('Open email draft')").first.get_attribute("href")
            pg.locator(f"[data-act=sgmanage][data-d=claim][data-v='{rf['id']}']").click()
            refmail = pg.locator("a:has-text('Open email draft')").nth(1).get_attribute("href")
            check("referral email names the referring org", "invited%20Ridgeview%20Community%20College%20to%20host" in refmail and "Referred by" in pg.inner_text("main"), refmail[:160])
            check("claimed manual email link is prefilled and copies the team", mail.startswith("mailto:admissions%40lincoln-college.edu?cc=commons.team.mail%40gmail.com") and "Apply%20to%20host" in mail, mail[:120])
            pg.click("[data-act=paymodal]"); wait(300)
            pg.fill("#payPayerOrg", "Yale Y-IEEE"); pg.fill("#payName", "Priya Shah"); pg.click("#paySend"); wait(800)
            txt = pg.inner_text("main")
            check("team records a $25 Zelle payment from a club not on Commons", len(st["payments"]) == 1 and st["payments"][0]["amount"] == 25 and st["payments"][0]["payer_org"] == "Yale Y-IEEE" and "$25" in txt and "Priya Shah" in txt and pg.locator(".report-table td:has-text('Yale Y-IEEE')").count() == 1, str(st["payments"]))
            with pg.expect_download() as dl: pg.click("[data-act=paycsv]")
            pcsv = open(dl.value.path()).read()
            check("payments CSV for the Dec 21 report", "Yale Y-IEEE" in pcsv and "25" in pcsv, pcsv[:160])
            shot("e2e-13-payments")
            pg.once("dialog", lambda dialog: dialog.accept())
            pg.locator(f"[data-act=sgmanage][data-d=emailed][data-v='{sg['id']}']").click(); wait(800)
            check("admin marks claimed suggestion emailed", sg["status"] == "emailed" and "invite sent" in pg.inner_text("main").lower())
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=signout]"); wait(600); pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=authmode][data-v=signin]"); wait(200)
            pg.fill("#authEmail", "ts@lincoln-hs.k12.ca.us"); pg.fill("#authPassword", "goodpass123"); pg.click("[data-act=authsubmit]"); pg.wait_for_load_state("load"); wait(1000)
            pg.goto(B + "#/account"); wait()
            check("student sees verified status", "Student status verified" in pg.text_content("main"), pg.inner_text("main")[:200])
            pg.goto(B + "#/event/" + new_ev["id"]); wait()
            check("new host event visible to students", "Reading your first aid offer" in pg.inner_text("main"))
            pg.click("[data-act=reg]"); wait(); pg.click("#modal [data-v=no]"); wait(600)
            check("join link shown after RSVP", pg.locator("a:has-text('Join link')").count() == 1)
            with pg.expect_popup() as pop: pg.click(".next-step a.btn")
            pop.value.close(); wait(300)
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=signout]"); wait(600); pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=authmode][data-v=signin]"); wait(200)
            pg.fill("#authEmail", "dana@lincoln-test.org"); pg.fill("#authPassword", "hostpass123"); pg.click("[data-act=authsubmit]"); pg.wait_for_load_state("load"); wait(1000)
            pg.goto(B + "#/host/event/" + new_ev["id"]); wait(1000)
            txt = pg.inner_text("main")
            check("host sees reach: 1 RSVP, 100% new, 1 click", "100%" in txt and re.search(r"RSVPs\s*1", txt) and re.search(r"Next-step clicks\s*1", txt), re.sub(r"\s+", " ", txt)[:300])
            shot("e2e-08-host-reach")
            pg.goto(B + "#/host/event/e1"); wait(600)
            check("host cannot open another org's event stats", "Event not found" in pg.inner_text("main"))
            pg.goto(B + "#/host/plan"); wait(800)
            check("plan page shows Partner active", "active until" in pg.inner_text("main").lower() and "partner (annual)" in pg.inner_text("main").lower(), re.sub(r"\s+", " ", pg.inner_text("main"))[:300])
            pg.goto(B + "#/host/report"); wait(1200)
            txt = pg.inner_text("main")
            check("Partner report shows cross-event table, trend and needs", "How your outreach is landing" in txt and "Reading your first aid offer" in txt and "engagement trend" in txt.lower() and "biggest gap" in txt.lower(), re.sub(r"\s+", " ", txt)[:300])
            shot("e2e-11-partner-report")
            with pg.expect_download() as dl: pg.click("[data-act=reportcsv]")
            csv = open(dl.value.path()).read()
            check("CSV export has the event row", "Reading your first aid offer" in csv and csv.startswith('"Event","Date"'), csv[:120])
            # E. host edits and cancels the event
            pg.goto(B + "#/host/event/" + new_ev["id"]); wait(600)
            pg.click("[data-act=evedit]"); wait(300)
            pg.fill("#eeMins", "90"); pg.fill("#eeJoin", "http://not-secure.example.org"); pg.click("#eeSave"); wait(300)
            check("edit rejects a non-https join link", "https://" in pg.inner_text("#eeErr"), pg.inner_text("#eeErr"))
            pg.fill("#eeJoin", "https://lincoln-test.org/zoom2"); pg.fill("#eeSummary", "Look for the net price line\nCall the aid office with questions")
            shot("e2e-14-edit-event"); pg.click("#eeSave"); wait(800)
            ev = st["events"][new_ev["id"]]
            check("host edits time, join link and summary without re-review", ev["mins"] == 90 and ev["join_url"].endswith("zoom2") and ev["summary"] == ["Look for the net price line", "Call the aid office with questions"] and ev["status"] == "published" and ev["decisions"] == ["aid"], str({k: ev[k] for k in ("mins", "join_url", "summary", "status", "decisions")}))
            pg.click("[data-act=evcancel]"); wait(300)
            pg.fill("#ecNote", "Our speaker is sick. New date soon."); pg.click("#ecSave"); wait(800)
            check("host cancels the event", st["events"][new_ev["id"]]["cancelled_at"] and "speaker is sick" in pg.inner_text("main") and pg.locator("[data-act=evedit]").count() == 0, re.sub(r"\s+", " ", pg.inner_text("main"))[:200])
            pg.goto(B + "#/account"); wait(); pg.click("[data-act=signout]"); wait(600); pg.goto(B + "#/discover"); pg.wait_for_selector("a.ev"); wait()
            check("cancelled event leaves the feed", "Reading your first aid offer" not in pg.inner_text("main"))
            pg.goto(B + "#/event/" + new_ev["id"]); wait(400)
            check("cancelled event page explains it to students", "Cancelled by the host" in pg.inner_text("main") and "speaker is sick" in pg.inner_text("main") and pg.locator("[data-act=reg]").count() == 0)
            shot("e2e-15-cancelled")

            # F. phone width (FEAT-009): nothing should scroll sideways
            ph = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            ph.route(SB + "/**", handle)
            ph.route(re.compile(r"https://fonts\.(googleapis|gstatic)\.com/.*"), lambda r: r.fulfill(status=200, body=""))
            pp = ph.new_page(); pp.on("pageerror", lambda e: ERRORS.append(str(e)))
            for name, path in (("landing", "#/"), ("feed", "#/discover"), ("event", "#/event/e1"), ("orgs", "#/calendars"), ("account", "#/account"), ("host-signup", "#/host")):
                pp.goto(B + path); pp.wait_for_timeout(700)
                over = pp.evaluate("""() => { const W = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(el).position !== 'fixed'; }).slice(0, 3).map(el => el.tagName + '.' + el.className); return { sw: document.documentElement.scrollWidth, W, bad }; }""")
                pp.screenshot(path=os.path.join(SHOTS, f"phone-{name}.png"), full_page=True)
                check(f"phone: {name} fits 390px", over["sw"] <= over["W"] + 1, str(over))
            ph.close()
            b.close()
    finally:
        srv.terminate()
    real_errors = [e for e in ERRORS if "Failed to load resource" not in e]
    check("no page errors", not real_errors, "; ".join(real_errors[:3]))
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    unhandled = [l for l in LOG if l[0] != "OPTIONS" and False]
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
