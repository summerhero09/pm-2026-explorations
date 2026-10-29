/* Commons — clickable MVP wireframe. No backend; all state lives in memory and resets on reload. */
(function () {
  "use strict";

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TODAY = window.DEMO_TODAY;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DOWL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const evDate = (e) => new Date(...e.start);
  const dlDate = (s) => new Date(s.deadline[0], s.deadline[1], s.deadline[2], 23, 59);
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const fmtDay = (d) => `${DOW[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
  const fmtLongDay = (d) => `${DOWL[d.getDay()]}, ${MONTH[d.getMonth()]} ${d.getDate()}`;
  const fmtTime = (d) => { let h = d.getHours(), m = d.getMinutes(); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return `${h}:${String(m).padStart(2, "0")} ${ap}`; };
  const daysUntil = (d) => Math.ceil((d - TODAY) / 86400000);
  const endTime = (e) => new Date(evDate(e).getTime() + e.mins * 60000);

  const calById = (id) => CALENDARS.find((c) => c.id === id);
  const evById = (id) => EVENTS.find((e) => e.id === id);
  const schById = (id) => SCHOLARSHIPS.find((s) => s.id === id);
  const mentorById = (id) => MENTORS.find((m) => m.id === id);

  const TAG_WHY = { fgli: "you're first-gen", income: "matches your aid profile", junior: "made for juniors", ct: "you're in Connecticut", senior: "for seniors", rural: "rural students" };
  const TONES = { green: ["#E0E7EC", "#344847", "#B2C2CF"], red: ["#F5F4D8", "#344847", "#D1C406"], blue: ["#B2C2CF", "#344847", "#E0E7EC"], yellow: ["#F5F4D8", "#344847", "#D1C406"], plum: ["#E0E7EC", "#344847", "#B2C2CF"], ink: ["#344847", "#F5F4D8", "#647171"] };

  const ICONS = {
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v7a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-7z"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>'
  };
  const ic = (n, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;

  function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

  // Geometric cover art (Luma-style square covers) — deterministic per id
  function cover(id, tone, label) {
    const [bg, fg, ac] = TONES[tone] || TONES.ink; const v = hash(id) % 4;
    let shapes = "";
    if (v === 0) shapes = `<circle cx="72" cy="70" r="34" fill="${ac}"/><circle cx="28" cy="30" r="12" fill="${fg}" opacity=".85"/>`;
    if (v === 1) shapes = `<path d="M10 52a40 40 0 0 1 80 0z" fill="${ac}"/><rect x="10" y="60" width="80" height="6" rx="3" fill="${fg}" opacity=".8"/><rect x="10" y="72" width="54" height="6" rx="3" fill="${fg}" opacity=".45"/>`;
    if (v === 2) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) shapes += `<circle cx="${22 + i * 14}" cy="${22 + j * 14}" r="4" fill="${fg}" opacity=".7"/>`; shapes += `<path d="M100 100H46A54 54 0 0 1 100 46z" fill="${ac}"/>`; }
    if (v === 3) shapes = `<path d="M24 92V50a26 26 0 0 1 52 0v42z" fill="${ac}"/><circle cx="50" cy="50" r="9" fill="${fg}"/><rect x="0" y="88" width="100" height="12" fill="${fg}" opacity=".15"/>`;
    return `<span class="cover"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${bg}"/>${shapes}<text x="9" y="94" font-family="Inter,Arial,sans-serif" font-size="8" font-weight="700" fill="${fg}" letter-spacing=".4">${esc((label || "").toUpperCase())}</text></svg></span>`;
  }
  const ORG_TYPES = { university: "Universities & colleges", nonprofit: "Access nonprofits", foundation: "Scholarship foundations", network: "Student & alumni networks", community: "Community programs", commons: "Commons team" };
  const ORG_DETAILS = {
    commons: {type:"commons"}, hillcrest:{type:"university",photo:"campus-group"},
    meridian:{type:"foundation",photo:"study-group"}, brightpath:{type:"nonprofit",photo:"library-group"},
    ashford:{type:"network",photo:"campus-group"}, northgate:{type:"university"}, ctaccess:{type:"community",photo:"library-group"}
  };
  const stockPhoto = (name, cls = "") => `<img class="stock-photo ${cls}" src="assets/${name}.jpg" alt="" loading="lazy" width="1000" height="667">`;
  const evCover = (e) => {
    const photo = ORG_DETAILS[e.cal]?.photo;
    return photo ? `<span class="cover photo-cover">${stockPhoto(photo)}</span>` : cover(e.id, TOPICS[e.topic].tone, e.type);
  };
  const badge = (label, icon, tone = "info") => `<span class="status-tag tag-${tone}">${ic(icon)}<span>${esc(label)}</span></span>`;
  const typeTag = (type) => { const types = {Panel:["users","info"],AMA:["msg","accent"],Workshop:["edit","success"],"Info session":["cal","info"],"Q&A":["msg","accent"]}; const [icon,tone]=types[type]||["cal","neutral"]; return badge(type,icon,tone); };

  const initials = (n) => n.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
  function logo(cal, size = 36) {
    const [bg, fg] = TONES[cal.tone] || TONES.ink;
    return `<span class="logo" style="width:${size}px;height:${size}px;background:${bg};color:${fg};font-size:${Math.round(size * .36)}px">${esc(initials(cal.name))}</span>`;
  }
  function avatar(m, size = 30) {
    const tones = ["#344847", "#506261", "#3F607C"]; const c = tones[hash(m.id || m.name) % tones.length];
    return `<span class="avatar" style="width:${size}px;height:${size}px;background:${c};font-size:${Math.round(size * .38)}px">${esc(initials(m.name))}</span>`;
  }
  const topicPill = (t) => badge(TOPICS[t].short, {aid:"award",apps:"edit",choosing:"compass",visits:"globe",stories:"users"}[t], {aid:"success",apps:"accent",choosing:"info",visits:"warning",stories:"info"}[t]);
  const verifiedMark = (txt = "Verified") => `<span class="pill verified">${ic("shield")}${esc(txt)}</span>`;
  const sourcePill = (e) => e.source === "commons" ? `<span class="pill t-ink">Commons Live</span>`
    : e.source === "external" ? `<span class="pill outline">${ic("globe")}External · links out</span>`
      : `<span class="pill outline">Hosted on Commons</span>`;
  const note = (html, inline = false) => `<div class="note${inline ? " inline" : ""}">${html}</div>`;

  // ---------- state ----------
  const S = {
    role: "student",
    registered: new Set(),
    saved: new Set(["s1"]),
    following: new Set(STUDENT.following),
    checks: { s1: new Set(["e0", "d0"]) },
    verified: false,
    orgType: "all", orgSearch: "", search: "", verifyMethod: "email", verifyStage: "start", votes: new Set(), pending: [], tab: "events", topic: "all", forYou: false, fmt: "all", src: "all", pickDay: null,
    calMonth: [2027, 2], qaTopic: "all", qaSearch: "",
    myQs: MY_QUESTIONS.slice(),
    queue: MENTOR_QUEUE.slice(), answeredByMe: [],
    orgVerifyStep: 4, mentorVerifyStep: 4, trainingDone: new Set([0, 1, 2, 3]),
    ob: { step: 1, grade: "Junior", state: "Connecticut", school: "Riverside High School", fg: true, fw: true, topics: new Set(["aid", "choosing", "apps"]), follow: new Set(["hillcrest", "meridian", "ashford"]) },
    draft: null, orgPlan: "Free", uploads: {}, reminders: { day: true, hour: true, deadlines: true }
  };
  const hostCalId = () => S.role === "mentor" ? "commons" : ORG.cal;

  // ---------- recommendation ----------
  function whyFor(e) {
    const r = [];
    if (S.following.has(e.cal)) r.push(`you follow ${calById(e.cal).name}`);
    (e.tags || []).forEach((t) => { if (STUDENT.tags.includes(t) && TAG_WHY[t]) r.push(TAG_WHY[t]); });
    if (STUDENT.topics.includes(e.topic) && !r.length) r.push(`you picked ${TOPICS[e.topic].short.toLowerCase()}`);
    return r.slice(0, 2);
  }
  const score = (x) => whyFor(x).length;

  // ---------- chrome ----------
  const NAV = {
    student: [["#/discover", "compass", "Discover"], ["#/calendars", "grid", "Organizations"], ["#/my", "cal", "My Events"], ["#/ask", "msg", "Discussions"], ["#/recordings", "video", "Recordings"]],
    org: [["#/host", "home", "Dashboard"], ["#/host/create", "plus", "Create event"], ["#/host/verify", "shield", "Verification"], ["#/calendar/" + ORG.cal, "grid", "Public page"]],
    mentor: [["#/mentor", "inbox", "Question pool"], ["#/mentor/create", "plus", "Host an event"], ["#/mentor/profile", "user", "My profile"], ["#/mentor/verify", "shield", "Verification"]]
  };
  const HOME = { student: "#/discover", org: "#/host", mentor: "#/mentor" };
  const WHO = {
    student: { name: STUDENT.fullName, id: "maya" },
    org: { name: "Dana Whitfield", id: "dana" },
    mentor: { name: "Jordan Lee", id: "jordan" }
  };

  function topbar(path) {
    return `<header class="topbar"><div class="topbar-in"><a class="brand" href="#/discover"><img src="Logo.png?v=380x70" width="380" height="70" alt="Commons"></a><nav class="nav" aria-label="Main navigation">${NAV[S.role].map(([h,i,t]) => `<a href="${h}" title="${t}" aria-label="${t}" ${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'aria-current="page"':''} class="${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'on':''}">${ic(i)}<span>${t}</span></a>`).join('')}</nav><a class="icon-btn" href="#/verify" title="${S.verified?'Student verified':'Verify student status'}" aria-label="Student verification">${ic('shield')}</a>${avatar(WHO[S.role],32)}</div></header><div class="prototype-label">Student preview · March 2027 · fictional people & organizations</div>`;
  }

  function logoMark() { return `<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 19V11a7 7 0 0 1 14 0v8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="11" r="2.4" fill="#fff"/></svg>`; }

  // ---------- routing ----------
  const routes = [
    [/^\/$/, discover],
    [/^\/onboarding$/, onboarding],
    [/^\/verify$/, verification],
    [/^\/thread\/(\w+)$/, thread],
    [/^\/discover$/, discover],
    [/^\/event\/(\w+)$/, eventPage],
    [/^\/scholarship\/(\w+)$/, scholarshipPage],
    [/^\/calendars$/, calendars],
    [/^\/calendar\/(\w+)$/, calendarPage],
    [/^\/my$/, myEvents],
    [/^\/ask$/, ask],
    [/^\/recordings$/, recordings],
    [/^\/host$/, hostDash],
    [/^\/host\/create$/, () => createEvent("org")],
    [/^\/host\/event\/(\w+)$/, hostInsights],
    [/^\/host\/verify$/, orgVerify],
    [/^\/mentor$/, mentorQueue],
    [/^\/mentor\/create$/, () => createEvent("mentor")],
    [/^\/mentor\/profile$/, mentorProfile],
    [/^\/mentor\/verify$/, mentorVerify]
  ];
  const ROLE_OF = (p) => p.startsWith("/host") ? "org" : p.startsWith("/mentor") ? "mentor" : null;

  function render() {
    const path = (location.hash || "#/").slice(1).split("?")[0] || "/";
    const forced = ROLE_OF(path); if (forced) S.role = forced;
    else if (S.role !== "student" && !/^\/(event|scholarship|calendar)\//.test(path) && path !== "/") S.role = "student";
    let html = `<div class="empty">Page not found. <a class="link" href="${HOME[S.role]}">Go home</a></div>`;
    for (const [re, fn] of routes) { const m = path.match(re); if (m) { html = fn(...m.slice(1)); break; } }
    $("#app").innerHTML = topbar(path) + `<main>${html}</main>`;
    document.querySelectorAll(".icon-btn[title]").forEach(el=>el.dataset.tooltip=el.title);
    const draft=$("#askQ"); if(draft && sessionStorage.getItem("commons-question")) { draft.value=sessionStorage.getItem("commons-question"); sessionStorage.removeItem("commons-question"); draft.closest("details").open=true; }
    const preq=$("#preq"); if(preq) { const key="commons-preq-"+path.split("/").pop(); preq.value=sessionStorage.getItem(key)||""; sessionStorage.removeItem(key); }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  window.addEventListener("scroll", () => { const t = $(".topbar"); if (t) t.classList.toggle("scrolled", scrollY > 4); });
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
  const rerender = () => { const y = scrollY; render(); window.scrollTo(0, y); };

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2400); }
  function modal(html) { closeModal(); const d = document.createElement("div"); d.className = "modal-bg"; d.id = "modal"; d.innerHTML = `<div class="modal" role="dialog">${html}</div>`; d.addEventListener("click", (e) => { if (e.target === d) closeModal(); }); document.body.appendChild(d); }
  function closeModal() { const m = $("#modal"); if (m) m.remove(); }

  // ---------- LANDING ----------
  function landing() {
    S.role = "student";
    const picks = ["e2", "e4", "e3", "p3", "e7"].map(evById);
    const pos = [[20, 30], [200, 0], [370, 60], [90, 210], [280, 230]];
    return `<section class="hero">
      <div>
        <span class="pill t-green">Free for students, always</span>
        <h1 style="margin:16px 0 14px">Hear it from people<br>who've <em>been there.</em></h1>
        <p class="ink2" style="font-size:17px;max-width:470px">Commons is where college-bound juniors and seniors find free, verified events — aid panels, admissions info sessions, AMAs with first-gen students — plus the scholarships those hosts are talking about.</p>
        <div class="row" style="margin-top:22px"><a class="btn primary" href="#/onboarding">Get started — I'm a student</a><a class="btn" href="#/discover">Browse events</a></div>
        <p class="small muted" style="margin-top:10px">Browse without an account. Verify you're a student to register or ask a question.</p>
      </div>
      <div class="hero-art">${picks.map((e, i) => `<a href="#/event/${e.id}" style="position:absolute;left:${pos[i][0]}px;top:${pos[i][1]}px;width:150px;transform:rotate(${[-6, 4, -3, 5, -4][i]}deg)">${evCover(e)}</a>`).join("")}</div>
    </section>
    <div class="cols3">
      <a class="entry" href="#/onboarding">${ic("compass")}<h3 style="margin:8px 0 4px">I'm a student</h3><p class="small muted">Junior spring through senior fall. Find events, scholarships and answers from verified mentors.</p></a>
      <a class="entry" href="#/host/verify" data-act="role" data-v="org">${ic("cal")}<h3 style="margin:8px 0 4px">I host events for students</h3><p class="small muted">Nonprofits, admissions and aid offices, scholarship foundations. Hosting is free; verification required.</p></a>
      <a class="entry" href="#/mentor/verify" data-act="role" data-v="mentor">${ic("msg")}<h3 style="margin:8px 0 4px">I'm a college student or grad</h3><p class="small muted">Verify with your college email, finish minor-safety training, then answer questions in public.</p></a>
    </div>
    ${note("<b>Separate entry points.</b> Students and hosts come in through different doors (Luma's 'very separate channels' idea). Each host type has its own verification before anything they post reaches students — D.C. #3.")}`;
  }

  // ---------- ONBOARDING ----------
  function onboarding() {
    const o = S.ob; const steps = `<div class="steps">${[1, 2, 3, 4].map((i) => `<i class="${i <= o.step ? "on" : ""}"></i>`).join("")}</div>`;
    const nav = (back, next, nextLabel = "Continue") => `<div class="row between" style="margin-top:22px">${back ? `<button class="btn ghost" data-act="ob" data-v="${o.step - 1}">${ic("chevL")}Back</button>` : `<a class="btn ghost" href="#/discover">Skip for now</a>`}<button class="btn primary" data-act="ob" data-v="${next}">${nextLabel}</button></div>`;
    let body = "";
    if (o.step === 1) body = `<h2>Let's set up your feed</h2><p class="muted" style="margin:6px 0 18px">Three quick questions so we can show what matters for where you are. Takes a minute; you can skip any of it.</p>
      <div class="stack"><div class="field"><span>Where are you in the process?</span><div class="stack-s">
      ${[["Junior", "Junior (spring)", "Building a list, scholarships for juniors, summer planning"], ["Senior", "Senior (fall)", "Applications, aid forms, fly-ins, deadlines"], ["Other", "Something else", "Earlier in high school, gap year, or a counselor"]].map(([v, b, s]) => `<button class="opt ${o.grade === v ? "on" : ""}" data-act="obset" data-k="grade" data-v="${v}"><span><b>${b}</b><small>${s}</small></span></button>`).join("")}
      </div></div>
      <div class="cols2"><label class="field"><span>State</span><select class="input" data-bind="ob.state">${["Connecticut", "California", "New York", "Texas", "Ohio", "Tennessee"].map((s) => `<option ${o.state === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label class="field"><span>High school</span><input class="input" data-bind="ob.school" value="${esc(o.school)}"></label></div></div>` + nav(false, 2);
    if (o.step === 2) body = `<h2>A little about your background</h2><p class="muted" style="margin:6px 0 18px">Optional. Used only to recommend events and scholarships you qualify for. Hosts never see this about you individually.</p>
      <div class="stack">
        <label class="toggle card flat" data-act="obtog" data-k="fg"><span class="sw ${o.fg ? "on" : ""}"></span><span><b>I'll be the first in my family to go to college</b><br><span class="small muted">First-generation programs, AMAs, and grants</span></span></label>
        <label class="toggle card flat" data-act="obtog" data-k="fw"><span class="sw ${o.fw ? "on" : ""}"></span><span><b>I've used a fee waiver or get free/reduced lunch</b><br><span class="small muted">Need-based aid and income-based scholarships</span></span></label>
      </div>
      ${note("<b>Why ask?</b> D.C. #4 — the product must surface what's relevant instead of becoming another database to search. Two yes/no signals are enough to rank the feed; no GPA, test scores or essays (out of scope per D.C. #2).")}` + nav(true, 3);
    if (o.step === 3) body = `<h2>What do you want to hear about?</h2><p class="muted" style="margin:6px 0 14px">Pick topics, then follow a few calendars — like following a page.</p>
      <div class="chips">${Object.entries(TOPICS).map(([k, t]) => `<button class="chip ${o.topics.has(k) ? "on" : ""}" data-act="obtopic" data-v="${k}">${t.label}</button>`).join("")}</div>
      <p class="section-title" style="margin-top:20px">Suggested calendars</p>
      <div class="stack-s">${CALENDARS.filter((c) => c.id !== "commons").slice(0, 5).map((c) => `<div class="card flat row between" style="padding:12px 14px"><div class="org">${logo(c)}<div><div class="nm">${esc(c.name)}</div><div class="sub">${esc(c.kind)} · ${c.followers.toLocaleString()} followers</div></div></div><button class="btn sm ${o.follow.has(c.id) ? "" : "primary"}" data-act="obfollow" data-v="${c.id}">${o.follow.has(c.id) ? "Following" : "Follow"}</button></div>`).join("")}</div>` + nav(true, 4);
    if (o.step === 4) body = `<h2>Verify you're a student</h2><p class="muted" style="margin:6px 0 18px">You can browse everything now. Verifying lets you register for events and send questions to mentors.</p>
      <div class="stack">
        <div class="card flat"><div class="field"><span>School email</span><input class="input" placeholder="maya.t@riverside.k12.ct.us" value="maya.t@riverside.k12.ct.us"></div><p class="hint" style="margin-top:6px">We send a one-time code. We don't contact your school.</p></div>
        <div class="card flat"><div class="row between"><div><b>No school email?</b><p class="small muted">Ask your counselor for a Commons code, or use a personal email and verify later.</p></div><button class="btn sm" data-act="onboardcounselor">Use counselor code</button></div></div>
      </div>
      ${note("<b>Verification is light for students</b> (school email or counselor confirmation) and strict for hosts and mentors. Browsing never requires it, so it isn't a barrier — D.C. #1.")}
      <div class="row between" style="margin-top:22px"><button class="btn ghost" data-act="ob" data-v="3">${ic("chevL")}Back</button><div class="row"><button class="btn" data-act="obdone" data-v="0">Skip, browse first</button><button class="btn primary" data-act="obdone" data-v="1">Send code & finish</button></div></div>`;
    return `<div class="ob">${steps}${body}</div>`;
  }

  // ---------- DISCOVER ----------
  function filteredEvents() {
    let list = EVENTS.filter((e) => !e.past && !e.pending);
    if (S.search) list = list.filter(e => (e.title + " " + TOPICS[e.topic].label + " " + calById(e.cal).name).toLowerCase().includes(S.search.toLowerCase()));
    if (S.topic !== "all") list = list.filter((e) => e.topic === S.topic);
    if (S.fmt === "recorded") list = list.filter((e) => e.recorded);
    if (S.fmt === "live") list = list.filter((e) => !e.recorded);
    if (S.src !== "all") list = list.filter((e) => (S.src === "external" ? e.source === "external" : e.source !== "external"));
    if (S.forYou) list = list.filter((e) => score(e) > 0);
    if (S.pickDay) list = list.filter((e) => sameDay(evDate(e), S.pickDay));
    return list.sort((a, b) => evDate(a) - evDate(b));
  }
  function filteredScholarships() {
    let list = SCHOLARSHIPS.filter(s => (s.name + calById(s.cal).name).toLowerCase().includes(S.search.toLowerCase()));
    if (S.forYou) list = list.filter((s) => s.tags.some((t) => STUDENT.tags.includes(t)));
    return list.sort((a, b) => dlDate(a) - dlDate(b));
  }

  function evCard(e, opts = {}) {
    const c = calById(e.cal), d = evDate(e);
    return `<a class="ev" href="#/event/${e.id}"><div><div class="time">${opts.showDate ? fmtDay(d)+' · ' : ''}${fmtTime(d)} ET <span> / ${e.mins} MIN</span></div><h3>${esc(e.title)}</h3><div class="meta event-org">${logo(c,20)}<span class="org-name">${esc(c.name)}</span><span title="Verified organization">${ic('shield')}</span></div><div class="event-foot">${typeTag(e.type)}<span class="row">${e.source==='external'?`<span title="Hosted externally">${ic('ext')}</span>`:''}${e.recorded?`<span title="Recording included">${ic('video')}</span>`:''}${S.registered.has(e.id)?badge('Going','check','success'):''}${e.sponsored?badge('Sponsored','spark','warning'):''}</span></div></div>${evCover(e)}</a>`;
  }

  function miniCal() {
    const [y, m] = S.calMonth; const first = new Date(y, m, 1); const start = first.getDay(); const days = new Date(y, m + 1, 0).getDate();
    const evDays = new Set(EVENTS.filter((e) => !e.past && e.start[0] === y && e.start[1] === m).map((e) => e.start[2]));
    let cells = ""; let i = 0;
    for (let k = 0; k < start; k++, i++) cells += "<td></td>";
    for (let dd = 1; dd <= days; dd++, i++) {
      if (i % 7 === 0) cells += "</tr><tr>";
      const date = new Date(y, m, dd); const isT = sameDay(date, TODAY); const has = evDays.has(dd); const pick = S.pickDay && sameDay(date, S.pickDay);
      cells += `<td class="${isT ? "today" : ""} ${has ? "has" : ""}" style="position:relative">${has ? `<button data-act="pickday" data-v="${y}-${m}-${dd}" style="border:0;background:${pick ? "var(--green-bg)" : "transparent"};padding:0;border-radius:50%"><span>${dd}</span></button><i class="dot"></i>` : `<span class="${date < TODAY && !isT ? "muted" : ""}">${dd}</span>`}</td>`;
    }
    return `<div class="card cal-mini"><div class="row between" style="margin-bottom:6px"><b style="font-size:14px">${MONTH[m]} ${y}</b><div class="row" style="gap:2px"><button class="btn ghost sm" title="Previous month" aria-label="Previous month" data-act="calm" data-v="-1">${ic("chevL")}</button><button class="btn ghost sm" title="Next month" aria-label="Next month" data-act="calm" data-v="1">${ic("chevR")}</button></div></div>
      <table><tr>${DOW.map((d) => `<th>${d[0]}</th>`).join("")}</tr><tr>${cells}</tr></table>
      ${S.pickDay ? `<button class="btn ghost sm block" style="margin-top:6px" data-act="pickday" data-v="">Showing ${fmtDay(S.pickDay)} · clear</button>` : `<p class="xs muted" style="margin-top:6px">Dots mark days with events. Tap one to filter.</p>`}</div>`;
  }

  function discover() {
    const events = S.tab === 'events', list = events ? filteredEvents() : filteredScholarships();
    const select = (key,label,options) => `<label class="compact-select"><span class="sr-only">${label}</span><select data-filter="${key}">${options.map(([v,l])=>`<option value="${v}" ${S[key]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
    const active = S.topic!=='all'||S.fmt!=='all'||S.src!=='all'||S.pickDay||S.search||S.forYou;
    return `<section class="feed-heading"><div><p class="eyebrow">YOUR NEXT CHAPTER</p><h1>A little guidance.<br>A world of possibility.</h1><p class="muted">Find your people, your answers, and your next step.</p></div><div class="heading-art" aria-hidden="true"><div></div><i></i><b>GROW, TOGETHER.</b></div></section>
    <div class="grid2"><section><div class="feed-toolbar"><div class="tabs" aria-label="Discover view"><button data-act="tab" data-v="events" aria-pressed="${events}" class="${events?'on':''}">${ic('cal')} Events</button><button data-act="tab" data-v="scholarships" aria-pressed="${!events}" class="${!events?'on':''}">${ic('award')} Opportunities</button></div><button class="icon-btn ${S.forYou?'selected':''}" data-act="foryou" aria-pressed="${S.forYou}" aria-label="Recommended for you" title="Recommended for you">${ic('spark')}</button></div>
    <div class="search-box">${ic('search')}<input id="feedSearch" aria-label="Search events or opportunities" placeholder="${events?'Search events, topics, or organizations':'Search opportunities or organizations'}" value="${esc(S.search)}"></div>
    <div class="filterbar">${events?select('topic','Topic',[['all','All topics'],...Object.entries(TOPICS).map(([k,t])=>[k,t.short])])+select('fmt','Recording',[['all','Any format'],['recorded','Recorded'],['live','Live only']])+select('src','Location',[['all','All locations'],['commons','On Commons'],['external','External']]):'<span class="small muted">Application deadlines, soonest first</span>'}${active?'<button class="btn ghost sm" data-act="clearf">Reset</button>':''}</div>
    <div class="results-meta"><span>${list.length} ${events?'events':'opportunities'}${S.pickDay?' · '+fmtDay(S.pickDay):''}</span><span>${S.forYou?'FOR YOU':'EXPLORE ALL'}</span></div>
    ${list.length?list.map(x=>events?evCard(x,{showDate:true}):schRow(x)).join(''):'<div class="empty"><h3>No matches yet.</h3><p>Try another search or reset your filters.</p><button class="btn" data-act="clearf">Reset filters</button></div>'}</section>
    <aside class="stack">${!S.verified?`<a href="#/verify" class="verify-banner">${ic('shield')}<div><b>Make yourself at home.</b><p>Verify to RSVP and ask questions.</p></div>${ic('chevR')}</a>`:''}${miniCal()}<div class="host-sidebar"><div class="row between"><h3>Following</h3><a class="icon-btn" href="#/calendars" title="Explore organizations" aria-label="Explore organizations">${ic('plus')}</a></div>${[...S.following].map(calById).map(c=>`<a class="org host-mini" href="#/calendar/${c.id}">${logo(c,36)}<div><b>${esc(c.name)}</b><div class="sub">${EVENTS.filter(e=>e.cal===c.id&&!e.past).length} upcoming events</div></div></a>`).join('')}<a class="text-link" href="#/calendars">Explore organizations ${ic('chevR')}</a></div><a class="resource-link" href="#/recordings">${ic('play')}<div><b>On your own time</b><p>Recordings & takeaways</p></div>${ic('chevR')}</a></aside></div>`;
  }

  function schRow(s) {
    const d = dlDate(s); const cal = calById(s.cal); const left = daysUntil(d);
    const match = s.tags.filter((t) => STUDENT.tags.includes(t)).map((t) => TAG_WHY[t]).slice(0, 2);
    const evs = EVENTS.filter((e) => e.scholarship === s.id);
    const nextEv = evs.filter((e) => !e.past).sort((a, b) => evDate(a) - evDate(b))[0]; const rec = evs.find((e) => e.past && !e.noRecordingYet);
    return `<a class="sch" href="#/scholarship/${s.id}">
      <div class="due"><small>${MON[d.getMonth()]}</small><b>${d.getDate()}</b></div>
      <div><h3>${esc(s.name)}</h3><div class="meta row" style="gap:10px;margin-top:4px;font-size:13px;color:var(--muted)"><span class="row" style="gap:6px">${logo(cal, 18)}${esc(cal.name)}</span><span>${s.essays.length} essay${s.essays.length === 1 ? "" : "s"} · ${s.recs.reduce((a, r) => a + r.n, 0)} rec${s.recs.reduce((a, r) => a + r.n, 0) === 1 ? "" : "s"}</span><span>${left} days left</span></div>
        <div class="row" style="gap:6px;margin-top:8px">${s.sponsoredBy ? `${badge("Sponsored · "+s.sponsoredBy,"spark","warning")}` : ""}${nextEv ? `<span class="pill t-blue">${ic("cal")}Info session ${MON[evDate(nextEv).getMonth()]} ${evDate(nextEv).getDate()}</span>` : ""}${rec ? `<span class="pill outline">${ic("video")}Recording</span>` : ""}${S.saved.has(s.id) ? `<span class="pill t-green">${ic("check")}Saved</span>` : ""}</div>
        ${match.length ? `<div class="why">${ic("spark")}Likely a fit: ${esc(match.join(", "))}</div>` : ""}</div>
      <div class="amt">${esc(s.award)}</div></a>`;
  }

  // ---------- EVENT PAGE ----------
  function eventPage(id) {
    const e = evById(id); if (!e) return `<div class="empty">Event not found.</div>`;
    const d = evDate(e); const cal = calById(e.cal); const mentors = (e.mentors || []).map(mentorById); const sch = e.scholarship && schById(e.scholarship);
    const going = S.registered.has(e.id); const isHost = S.role !== "student";
    const hasRec = e.past && !e.noRecordingYet;
    let reg;
    if (e.past) reg = hasRec ? `<div class="reg"><div class="reg-head">Recording available</div><div class="reg-body"><p class="small ink2">This event happened on ${fmtDay(d)}. Watch the recording or read the summary below.</p><a class="btn primary block" style="margin-top:12px" href="#/event/${e.id}" data-act="showrec">${ic("play")}Watch recording</a></div></div>` : `<div class="reg"><div class="reg-head">Past event</div><div class="reg-body"><p class="small muted">The host hasn't posted a recording yet. Follow ${esc(cal.name)} to get notified.</p></div></div>`;
    else if (going) reg = `<div class="reg"><div class="reg-head" style="background:var(--green-bg);color:var(--green)">${ic("check")} You're registered</div><div class="reg-body stack-s">
        <p class="small ink2">We'll email the join link a day before and an hour before.${e.recorded ? " Can't make it? The recording will be here afterward." : ""}</p>
        <div class="row"><button class="btn sm" data-act="ics" data-v="${e.id}">${ic("cal")}Add to calendar</button><button class="btn sm" data-act="invite" data-v="${e.id}">${ic("link")}Invite a friend</button><button class="btn sm ghost" data-act="unreg" data-v="${e.id}">Cancel</button></div>
        <p class="xs muted">Your invite link is tracked so the host can see referrals — no personal info is shared.</p></div></div>`;
    else if (e.source === "external") reg = `<div class="reg"><div class="reg-head">Registration on the host's site</div><div class="reg-body"><p class="small ink2">${esc(cal.name)} runs this event on their own site. We verified the host; registration happens there.</p><button class="btn primary block" style="margin-top:12px" data-act="extreg" data-v="${e.id}">Register on ${esc(e.externalUrl.split("/")[0])} ${ic("ext")}</button><button class="btn block" style="margin-top:8px" data-act="ics" data-v="${e.id}">${ic("cal")}Add to calendar</button></div></div>`;
    else reg = `<div class="reg"><div class="reg-head">Registration</div><div class="reg-body"><p class="small ink2">Free. Join online from any device.${e.recorded ? " Recorded for anyone who can't attend live." : ""}</p><button class="btn primary block" style="margin-top:12px" data-act="reg" data-v="${e.id}">${isHost ? "Register (student view)" : "RSVP · free"}</button><p class="xs muted" style="margin-top:8px">${e.going} students going</p></div></div>`;

    const rec = e.past && hasRec ? `<div id="rec" class="stack"><div class="player">${evCover(e).replace('class="cover"', 'class="cover" style="position:absolute;inset:0;opacity:.18;border-radius:0;aspect-ratio:auto;height:100%"')}<span class="playbtn">${ic("play")}</span><div class="bar-ui"><span>20:14</span><i></i><span>${e.mins}:00</span></div></div>
        <div class="card"><h3>Summary</h3><p class="xs muted" style="margin:2px 0 10px">Written by the host · ${(e.views || 0).toLocaleString()} views</p><ul class="prose" style="margin:0;padding-left:18px">${(S.uploads[e.id] ? S.uploads[e.id].summary : e.summary).map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}</ul></div></div>` : "";

    const verifyBox = `<details class="trust"><summary>${ic("shield")} Verified organization · trust details</summary><ul><li>${esc(cal.verify)}</li>${mentors.length ? `<li>Mentors verified individually and completed minor-safety training</li>` : ""}<li>${e.sponsored ? `Sponsored by ${esc(e.sponsor)} — sponsor segment is last and labeled` : "No sponsor · nothing to sell"}</li><li>Group event · no private messaging with attendees</li></ul></details>`;

    return `<div class="ed">
      <div class="ed-left stack">${evCover(e)}
        <div><p class="section-title">Presented by</p><a class="org" href="#/calendar/${cal.id}">${logo(cal)}<div><div class="nm">${esc(cal.name)}</div><div class="sub">${esc(cal.kind)}</div></div></a>
          ${!isHost ? `<button class="btn sm block" style="margin-top:10px" data-act="follow" data-v="${cal.id}">${S.following.has(cal.id) ? "Following" : "Follow calendar"}</button>` : ""}</div>
        ${mentors.length ? `<div><p class="section-title">Mentors on this event</p><div class="people">${mentors.map((m) => `<div class="org">${avatar(m, 32)}<div><div class="nm">${esc(m.name)} ${m.top ? `<span class="pill t-green" style="font-size:10.5px;padding:1px 6px">Top contributor</span>` : ""}</div><div class="sub">${esc(m.school)} · ${esc(m.year)}</div></div></div>`).join("")}</div></div>` : ""}
        <div class="small muted">${ic("users")} ${e.going} going${e.views ? ` · ${e.views.toLocaleString()} recording views` : ""}</div>
      </div>
      <div class="stack" style="gap:20px">
        <div class="row" style="gap:6px">${topicPill(e.topic)}${typeTag(e.type)}${sourcePill(e)}${e.sponsored ? `${badge("Sponsored · "+e.sponsor,"spark","warning")}` : ""}</div>
        <h1>${esc(e.title)}</h1>
        <div class="stack-s" style="gap:12px">
          <div class="fact"><span class="ic date"><small>${MON[d.getMonth()]}</small><b>${d.getDate()}</b></span><div><b>${fmtLongDay(d)}</b><div class="small muted">${fmtTime(d)} – ${fmtTime(endTime(e))} ET</div></div></div>
          <div class="fact"><span class="ic">${ic("video")}</span><div><b>${e.source === "external" ? "Online · on host's site" : "Online on Commons"}</b><div class="small muted">${e.recorded ? "Live + recorded" : "Live only — not recorded"}</div></div></div>
        </div>
        ${rec || reg}
        ${verifyBox}
        <div><h3>About this event</h3><div class="prose" style="margin-top:8px"><p>${esc(e.about)}</p></div></div>
        ${sch ? `<section class="card cheat-sheet"><p class="eyebrow">YOUR CHEAT SHEET</p><div class="row between"><div><h3>${esc(sch.name)}</h3><p class="small muted">${esc(sch.award)} · due ${MON[sch.deadline[1]]} ${sch.deadline[2]}</p></div><a class="btn" href="https://${esc(sch.url)}" target="_blank" rel="noopener noreferrer">Apply ${ic("ext")}</a></div><div class="row between" style="margin-top:16px"><span class="small">${sch.essays.length} essays · ${sch.recs.reduce((n,r)=>n+r.n,0)} recommendations · ${sch.docs.length} documents</span><a class="text-link" href="#/scholarship/${sch.id}">View requirements ${ic("chevR")}</a></div></section>` : ""}
        ${!e.past && e.source !== "external" ? `<div class="card flat"><h3>Send a question ahead of time</h3><p class="small muted" style="margin:4px 0 10px">The host picks questions to answer live. Questions are reviewed before sharing.</p><div class="row"><input class="input" style="flex:1" placeholder="e.g. Does applying for aid hurt my chances?" id="preq" aria-label="Question for the event"><button class="btn" data-act="preq" data-v="${e.id}">Submit</button></div></div>` : ""}
        ${S.pending.filter(q=>q.event===e.id).map(q=>`<div class="card"><p>${esc(q.q)}</p><span class="small muted">${ic("clock")} Awaiting review · only visible to you</span></div>`).join("")}
        ${note("<b>Trust layer on every event</b> (Chris's 'Open Door' feature the team wanted to keep): who's hosting, how they were verified, and whether it's sponsored are all visible before you register. Recordings + summaries serve students whose jobs or family commitments block live attendance.")}
      </div></div>`;
  }

  // ---------- SCHOLARSHIP PAGE ----------
  function scholarshipPage(id) {
    const s = schById(id); if (!s) return `<div class="empty">Not found.</div>`;
    const cal = calById(s.cal); const d = dlDate(s); const left = daysUntil(d);
    const checks = S.checks[s.id] || (S.checks[s.id] = new Set());
    const items = [...s.essays.map((x, i) => ["e" + i, `Essay ${i + 1}: "${x.prompt}"`, x.limit]), ...s.recs.map((r, i) => ["r" + i, `Recommendation: ${r.who}`, r.n > 1 ? `${r.n} letters` : "1 letter"]), ...s.docs.map((x, i) => ["d" + i, x, "Document"])];
    const done = items.filter(([k]) => checks.has(k)).length;
    const evs = EVENTS.filter((e) => e.scholarship === s.id).sort((a, b) => evDate(a) - evDate(b));
    const up = evs.filter((e) => !e.past); const recs = evs.filter((e) => e.past && !e.noRecordingYet);
    const fit = s.tags.filter((t) => STUDENT.tags.includes(t));
    const row = ([k, label, sub]) => `<div class="check"><button class="box ${checks.has(k) ? "on" : ""}" aria-label="${esc(label)}" aria-pressed="${checks.has(k)}" data-act="chk" data-s="${s.id}" data-v="${k}">${ic("check")}</button><div style="flex:1"><div style="font-size:14.5px;${checks.has(k) ? "text-decoration:line-through;color:var(--muted)" : ""}">${esc(label)}</div><div class="xs muted">${esc(sub)}</div></div></div>`;
    return `<a class="small muted" href="#/discover" data-act="tab" data-v="scholarships">${ic("chevL").replace("<svg", '<svg style="width:14px;height:14px;vertical-align:-2px"')} All opportunities</a>
    <div class="grid2" style="margin-top:14px">
      <div class="stack" style="gap:20px">
        <div class="row" style="gap:6px"><span class="pill t-green">${ic("award")}Scholarship</span>${s.sponsoredBy ? `${badge("Sponsored · "+s.sponsoredBy,"spark","warning")}` : ""}<span class="pill outline">${esc(s.grade)}</span></div>
        <h1>${esc(s.name)}</h1>
        <div class="row" style="gap:24px"><div><p class="label">Award</p><b>${esc(s.award)}</b></div><div><p class="label">Deadline</p><b>${fmtLongDay(d)}, ${d.getFullYear()}</b></div><div><p class="label">Competitiveness</p><b>${esc(s.applicants)}</b></div></div>
        <div class="card"><h3>Who can apply</h3><ul class="prose" style="margin:8px 0 0;padding-left:18px">${s.eligibility.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          ${fit.length ? `<div class="why" style="margin-top:12px">${ic("spark")}From your profile, you likely qualify (${esc(fit.map((t) => TAG_WHY[t]).join(", "))}). Always confirm on the official page.</div>` : ""}</div>
        <div class="card"><div class="row between"><h3>What you'll need</h3><span class="small muted">${done} of ${items.length} done</span></div><div class="progress" style="margin:10px 0 6px"><i style="width:${items.length ? (done / items.length) * 100 : 0}%"></i></div>
          <div>${items.map(row).join("") || `<p class="small muted">No essays or documents — just the online form.</p>`}</div>
          <p class="xs muted" style="margin-top:8px">Your checklist is private. We don't store your essays — write them wherever you already do.</p></div>
        <div class="card"><h3>Meet the organization</h3><p class="small muted" style="margin:2px 0 12px">Every scholarship on Commons comes with someone who explains it.</p>
          <div class="stack-s">${up.map((e) => `<a class="card flat row between" style="padding:12px" href="#/event/${e.id}"><div class="row">${ic("cal")}<div><b class="small">${esc(e.title)}</b><div class="xs muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ET · ${esc(e.type)}</div></div></div><span class="pill t-blue">Upcoming</span></a>`).join("")}
          ${recs.map((e) => `<a class="card flat row between" style="padding:12px" href="#/event/${e.id}"><div class="row">${ic("video")}<div><b class="small">${esc(e.title)}</b><div class="xs muted">Recorded ${fmtDay(evDate(e))} · ${(e.views || 0).toLocaleString()} views</div></div></div><span class="pill outline">Recording</span></a>`).join("")}
          ${!up.length && !recs.length ? `<p class="small muted">No events yet.</p>` : ""}</div></div>
        ${note("<b>Entered once by the host.</b> When a host creates an event promoting a scholarship, they fill in deadline, essays, recs and documents in the same form — that's what renders here. Students get one page with everything plus a person who explains it, instead of five tabs of research (Problem Space: fragmented discovery).")}
      </div>
      <div class="stack sticky">
        <div class="card"><p class="label">Time left</p><div class="countdown">${left} days</div><p class="small muted">Due ${MON[d.getMonth()]} ${d.getDate()} at 11:59 PM</p>
          <a class="btn primary block apply-cta" style="margin-top:14px" href="https://${esc(s.url)}" target="_blank" rel="noopener noreferrer">Apply on official site ${ic("ext")}</a>
          <button class="btn block" style="margin-top:8px" data-act="save" data-v="${s.id}">${S.saved.has(s.id) ? ic("check") + "Saved · reminders on" : ic("bell") + "Save + remind me"}</button>
          <p class="xs muted" style="margin-top:8px">Reminders 2 weeks and 3 days before. Rec-letter nudge 4 weeks before.</p></div>
        <div class="card"><p class="section-title">Posted by</p><a class="org" href="#/calendar/${cal.id}">${logo(cal)}<div><div class="nm">${esc(cal.name)}</div><div class="sub">${esc(cal.kind)}</div></div></a><div class="trust" style="margin-top:12px;padding:10px 12px"><h4 style="font-size:12.5px">${ic("shield")}${esc(cal.verify)}</h4></div></div>
        <a class="card flat row" href="#/ask" data-act="askabout" data-v="${s.id}">${ic("msg")}<div><b class="small">Have a question about this?</b><div class="xs muted">Ask verified mentors — answers are public</div></div></a>
      </div></div>`;
  }

  // ---------- CALENDARS ----------
  function calendars() {
    const list=CALENDARS.filter(c=>(S.orgType==="all" || ORG_DETAILS[c.id]?.type===S.orgType) && (c.name+" "+c.kind+" "+c.blurb).toLowerCase().includes(S.orgSearch.toLowerCase()));
    return `<div class="page-head"><div><p class="eyebrow">GOOD PEOPLE. OPEN DOORS.</p><h1>Partner organizations</h1><p class="muted">Find the people and programs that can help you move forward.</p></div></div>
    <div class="org-filters"><div class="search-box">${ic("search")}<input id="orgSearch" aria-label="Search organizations" placeholder="Search organizations or programs" value="${esc(S.orgSearch)}"></div><label class="compact-select"><span class="sr-only">Organization type</span><select data-filter="orgType"><option value="all">All organization types</option>${Object.entries(ORG_TYPES).map(([k,v])=>`<option value="${k}" ${S.orgType===k?'selected':''}>${v}</option>`).join('')}</select></label>${S.orgType!=="all"||S.orgSearch?'<button class="btn ghost" data-act="clearorg">Reset</button>':''}</div>
    <p class="results-meta" role="status">${list.length} organization${list.length===1?'':'s'}</p><div class="host-board">${list.map(c=>`<article class="host-card"><a href="#/calendar/${c.id}"><div class="org-cover">${ORG_DETAILS[c.id]?.photo?stockPhoto(ORG_DETAILS[c.id].photo):cover(c.id,c.tone,c.kind)}</div><div class="org-card-body"><div class="row between">${logo(c,44)}<span class="org-verified" title="${esc(c.verify)}">${badge('Verified','shield','success')}</span></div><p class="eyebrow">${esc(c.kind)}</p><h2>${esc(c.name)}</h2><p class="muted small">${esc(c.blurb)}</p><div class="host-counts"><span>${EVENTS.filter(e=>e.cal===c.id&&!e.past).length} events</span><span>${SCHOLARSHIPS.filter(s=>s.cal===c.id).length} opportunities</span>${ic('chevR')}</div></div></a><div class="org-card-footer"><button class="btn block ${S.following.has(c.id)?'':'primary'}" data-act="follow" data-v="${c.id}">${ic(S.following.has(c.id)?'check':'plus')}${S.following.has(c.id)?'Following':'Follow organization'}</button></div></article>`).join('')}</div>${!list.length?'<div class="empty"><h3>No organizations found</h3><p>Try a different type or search.</p><button class="btn" data-act="clearorg">Reset filters</button></div>':''}`;
  }

  function calendarPage(id) {
    const c = calById(id); if (!c) return `<div class="empty">Not found.</div>`;
    const [bg, fg, ac] = TONES[c.tone] || TONES.ink;
    const up = EVENTS.filter((e) => e.cal === id && !e.past).sort((a, b) => evDate(a) - evDate(b));
    const past = EVENTS.filter((e) => e.cal === id && e.past);
    const sch = SCHOLARSHIPS.filter((s) => s.cal === id);
    const own = S.role === "org" && id === ORG.cal;
    return `<div class="partner-banner">${ORG_DETAILS[c.id]?.photo?stockPhoto(ORG_DETAILS[c.id].photo):cover(c.id,c.tone,c.kind)}</div>
      <div class="partner-identity"><div class="partner-avatar">${logo(c,72)}</div><div>${own ? `<a class="btn" href="#/host/create">${ic("plus")}Create event</a>` : S.role === "student" ? `<button class="btn ${S.following.has(id)?'':'primary'}" data-act="follow" data-v="${id}">${ic(S.following.has(id)?'check':'plus')}${S.following.has(id)?'Following':'Follow organization'}</button>` : ''}</div></div>
      <div class="grid2"><div class="stack" style="gap:20px"><div><h1>${esc(c.name)}</h1><p class="ink2" style="margin-top:6px">${esc(c.blurb)}</p><div class="row" style="margin-top:10px">${verifiedMark(c.verify)}<span class="small muted">· ${c.followers.toLocaleString()} followers</span></div></div>
        <div><p class="section-title">Upcoming</p>${up.length ? up.map((e) => evCard(e, { showDate: true, why: false })).join("") : `<div class="empty">No upcoming events.</div>`}</div>
        ${past.length ? `<div><p class="section-title">Recordings</p><div class="cols2">${past.map(recCard).join("")}</div></div>` : ""}
      </div><div class="stack sticky">${sch.length ? `<div class="card"><p class="section-title">Opportunities</p><div class="stack-s">${sch.map((s) => `<a class="row between" href="#/scholarship/${s.id}"><span><b class="small">${esc(s.name)}</b><br><span class="xs muted">Due ${MON[s.deadline[1]]} ${s.deadline[2]}</span></span>${ic("chevR").replace("<svg", '<svg style="width:16px"')}</a>`).join("")}</div></div>` : ""}
        <div class="card flat"><p class="section-title">About this organization</p><p class="small ink2">${esc(c.kind)}</p><p class="small muted" style="margin-top:6px">${esc(c.verify)}</p></div></div></div>`;
  }

  // ---------- MY EVENTS ----------
  function myEvents() {
    const regs = [...S.registered].map(evById).filter(Boolean).sort((a, b) => evDate(a) - evDate(b));
    const saved = [...S.saved].map(schById).sort((a, b) => dlDate(a) - dlDate(b));
    return `<div class="page-head"><div><h1>My Events</h1><p class="muted">Everything you've signed up for and saved, with reminders.</p></div><button class="btn" data-act="icsall">${ic("cal")}Add all to Google Calendar</button></div>
    <div class="grid2"><div class="stack" style="gap:24px">
      <div><p class="section-title">Registered · ${regs.length}</p>${regs.length ? regs.map((e) => evCard(e, { showDate: true, why: false })).join("") : `<div class="empty">You haven't registered for anything yet. <a class="link" href="#/discover">Find an event</a></div>`}</div>
      <div><p class="section-title">Saved scholarships · ${saved.length}</p>${saved.length ? saved.map((s) => { const c = S.checks[s.id] || new Set(); const total = s.essays.length + s.recs.length + s.docs.length; return `<a class="sch" href="#/scholarship/${s.id}"><div class="due"><small>${MON[s.deadline[1]]}</small><b>${s.deadline[2]}</b></div><div><h3>${esc(s.name)}</h3><div class="progress" style="margin:8px 0 4px;max-width:260px"><i style="width:${total ? (c.size / total) * 100 : 0}%"></i></div><span class="xs muted">${c.size} of ${total} requirements done · ${daysUntil(dlDate(s))} days left</span></div><div class="amt">${esc(s.award)}</div></a>`; }).join("") : `<div class="empty">No saved scholarships.</div>`}</div>
      <div><p class="section-title">My questions</p>${S.myQs.map(myQ).join("")}</div>
    </div>
    <div class="stack sticky"><div class="card"><h3>Reminders</h3><p class="small muted" style="margin:2px 0 12px">Sent to maya.t@riverside.k12.ct.us</p>
      ${[["day", "Event: 1 day before"], ["hour", "Event: 1 hour before"], ["deadlines", "Scholarship deadlines: 2 weeks + 3 days"]].map(([k, l]) => `<label class="toggle" style="padding:6px 0" data-act="remind" data-v="${k}"><span class="sw ${S.reminders[k] ? "on" : ""}"></span><span class="small">${l}</span></label>`).join("")}</div>
      <div class="card flat"><p class="small ink2"><b>Can't attend live?</b> Registered events that are recorded show up in Recordings automatically.</p></div>
      ${note("<b>Re-engagement</b>, not an application tracker. The Submission cut trackers and essay storage (students already use Common App and Google Docs), so this page is only events, saved scholarships and reminders.")}
    </div></div>`;
  }
  function myQ(q) {
    if (q.status === "review") return `<div class="qa"><div class="row between">${topicPill(q.topic)}<span class="pill t-yellow">In review · usually under 48h</span></div><div class="q">${esc(q.q)}</div><p class="xs muted">Screened for personal info, then sent to the mentor pool.</p></div>`;
    const m = mentorById(q.mentor);
    return `<div class="qa"><div class="row between">${topicPill(q.topic)}<span class="pill t-green">${ic("check")}Answered</span></div><div class="q">${esc(q.q)}</div><div class="ans"><div class="org" style="margin-bottom:6px">${avatar(m, 22)}<span class="small"><b>${esc(m.name)}</b> · ${esc(m.school)}</span></div>${esc(q.a)}</div></div>`;
  }

  // ---------- ASK A MENTOR ----------
  function questionComposer(parent = '') {
    return `<details class="card composer" ${S.askAbout?'open':''}><summary>${ic('plus')} Ask a ${parent?'follow-up':'question'}</summary><div class="stack"><label class="field">Topic<select class="input" id="askTopic">${Object.entries(TOPICS).map(([k,t])=>`<option value="${k}">${t.short}</option>`).join('')}</select></label><label class="field">Your question<textarea class="input" id="askQ" placeholder="What's on your mind?">${S.askAbout?'About '+esc(schById(S.askAbout).name)+': ':''}</textarea></label><p class="small muted">Reviewed before posting. Flagged questions go to a human reviewer.</p><button class="btn primary" data-act="ask" data-v="${parent}">Submit for review</button></div></details>`;
  }
  function ask() {
    const lib = QA.filter(q=>(S.qaTopic==='all'||q.topic===S.qaTopic)&&(q.q+' '+(q.a||'')).toLowerCase().includes(S.qaSearch.toLowerCase()));
    return `<div class="page-head"><div><p class="eyebrow">YOU DON'T HAVE TO FIGURE IT OUT ALONE</p><h1>Ask the community.</h1><p class="muted">Real questions. Answers from verified mentors and advisors.</p></div></div><div class="grid2"><section class="stack">${questionComposer()}<div class="search-box">${ic('search')}<input id="qaSearch" aria-label="Search discussions" placeholder="Search discussions" value="${esc(S.qaSearch)}"></div><label class="compact-select"><span class="sr-only">Discussion topic</span><select data-filter="qaTopic"><option value="all">All topics</option>${Object.entries(TOPICS).map(([k,t])=>`<option value="${k}" ${S.qaTopic===k?'selected':''}>${t.short}</option>`).join('')}</select></label>${lib.map(q=>`<article class="thread-card"><div class="vote-count">${ic('msg')}<b>${q.a?1:0}</b></div><a href="#/thread/${q.id}"><div class="tag-row">${topicPill(q.topic)}${badge(q.a?"Answered":"Open question",q.a?"check":"msg",q.a?"success":"info")}</div><h3>${esc(q.q)}</h3><p class="small muted">${esc(q.asker)} · ${q.a?'Answered by '+esc(mentorById(q.mentor).name):'Waiting for a mentor'}</p></a>${ic('chevR')}</article>`).join('')||'<div class="empty">No discussions match your search.</div>'}</section><aside class="stack"><div class="card mist-card"><h3>A space to ask freely.</h3><p class="small">Every question is reviewed. Only verified mentors and advisors can answer.</p><div class="review-steps"><span>01 / Automated review</span><span>02 / Human review if flagged</span><span>03 / Shared with the community</span></div></div>${S.pending.length?`<div class="card"><h3>Your review queue</h3>${S.pending.map(q=>`<div class="pending-question"><p>${esc(q.q)}</p>${badge("In review","clock","warning")}<p class="small muted">Only you can see this.</p></div>`).join('')}</div>`:''}<div class="card"><p class="eyebrow">HERE TO HELP</p>${MENTORS.map(m=>`<div class="org host-mini">${avatar(m,32)}<div><b>${esc(m.name)} ${ic('shield')}</b><div class="sub">${esc(m.school)}</div></div></div>`).join('')}</div></aside></div>`;
  }
  function qaCard(q) {
    const m = mentorById(q.mentor);
    return `<article class="qa"><h3><a href="#/thread/${q.id}">${esc(q.q)}</a></h3>${m?`<div class="ans"><div class="org">${avatar(m,32)}<div><b>${esc(m.name)}</b><p class="small muted">Verified ${m.id==='marcus'?'advisor':'mentor'} · ${esc(m.school)}</p></div>${ic('shield')}</div><p>${esc(q.a)}</p></div>`:'<p class="muted">Waiting for a verified mentor.</p>'}</article>`;
  }
  function thread(id) {
    const q=QA.find(q=>q.id===id); if(!q) return '<div class="empty">Discussion not found.</div>';
    return `<a class="text-link" href="#/ask">${ic('chevL')} All discussions</a><div class="thread-layout"><article><div class="tag-row">${topicPill(q.topic)}${badge("Question reviewed","shield","success")}</div><h1>${esc(q.q)}</h1><p class="muted small">${esc(q.asker)} · ${esc(q.when)}</p><div class="thread-actions"><button class="btn ghost" data-act="helpful" data-v="${q.id}" aria-pressed="${S.votes.has(q.id)}">${ic('check')} Helpful · ${q.helpful}</button><button class="icon-btn" data-act="report" title="Report discussion" aria-label="Report discussion">${ic('flag')}</button></div><div class="answer-branch">${qaCard(q)}</div>${(q.followups||[]).map(f=>`<div class="followup"><p class="eyebrow">STUDENT FOLLOW-UP · REVIEWED</p><p>${esc(f.q)}</p><p class="small muted">Awaiting a verified mentor</p></div>`).join('')}${questionComposer(id)}<p class="small muted answer-policy">${ic('lock')} Answers are reserved for verified mentors and advisors.</p></article><aside class="card mist-card"><h3>Good questions help everyone.</h3><p class="small">Keep personal details private. Follow-ups are reviewed before they appear.</p><a class="text-link" href="#/ask">Explore more questions ${ic('chevR')}</a></aside></div>`;
  }
  function verification() {
    const email=S.verifyMethod==='email';
    let body;
    if(S.verified) body=`<div class="verification-icon">${ic('check')}</div><p class="eyebrow">YOU'RE ALL SET</p><h1>Welcome to the community.</h1><p class="muted">You're verified. RSVP and ask away.</p><button class="btn primary block" data-act="verifyfinish">${S.verifyAfter?'Continue to your event':'Explore Commons'}</button><a class="text-link" href="#/onboarding">Personalize your feed ${ic('chevR')}</a>`;
    else if(S.verifyStage==='code') body=`<div class="verification-icon">${ic('inbox')}</div><p class="eyebrow">ONE LAST STEP</p><h1>${email?'Check your school inbox.':'Confirm with your counselor.'}</h1><p class="muted">${email?'Enter the six-digit code sent to your school email.':'Enter the code your counselor provided.'}</p><label class="field">Verification code<input class="input code-input" id="verifyCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label><p class="small muted">Prototype: use <b>482913</b>. No email is sent.</p><p id="verifyError" class="error-text" role="alert"></p><button class="btn primary block" data-act="confirmstudent">Verify student status ${ic('chevR')}</button><button class="btn ghost" data-act="verifystart">Change verification method</button>`;
    else body=`<div class="verification-icon">${ic('shield')}</div><p class="eyebrow">A COMMUNITY BUILT ON TRUST</p><h1>Your next chapter<br>starts with you.</h1><p class="muted">Confirm you're in high school to RSVP and ask questions.</p><div class="verification-options"><button class="opt ${email?'on':''}" data-act="verifymethod" data-v="email">${ic('inbox')}<span><b>School email</b><small>A quick verification code</small></span></button><button class="opt ${!email?'on':''}" data-act="verifymethod" data-v="counselor">${ic('users')}<span><b>Counselor confirmation</b><small>No school email needed</small></span></button></div>${email?'<label class="field">School email<input id="schoolEmail" type="email" class="input" placeholder="you@school.edu" autocomplete="email"></label>':'<p class="small muted">Ask your school counselor for a confirmation code.</p>'}<p id="verifyError" class="error-text" role="alert"></p><button class="btn primary block" data-act="sendstudent">${email?'Send verification code':'I have a counselor code'} ${ic('chevR')}</button><a class="text-link" href="#/discover">Browse for now</a><p class="small muted">${ic('lock')} Your proof stays private. No ID photo required.</p>`;
    return `<div class="verification-page"><section class="verification-card stack">${body}</section><p class="subtitle">01 VERIFY &nbsp; / &nbsp; 02 MAKE IT YOURS &nbsp; / &nbsp; 03 EXPLORE</p></div>`;
  }

  // ---------- RECORDINGS ----------
  function recCard(e) {
    const cal = calById(e.cal); const pending = e.noRecordingYet && !S.uploads[e.id];
    return `<a class="card stack-s" href="#/event/${e.id}" style="padding:12px">${evCover(e).replace('class="cover"', 'class="cover" style="aspect-ratio:16/9"')}<div class="row" style="gap:6px">${topicPill(e.topic)}${pending ? `<span class="pill t-yellow">Recording pending</span>` : `<span class="pill outline">${ic("video")}${e.mins} min</span>`}</div><b>${esc(e.title)}</b><span class="xs muted">${esc(cal.name)} · ${fmtDay(evDate(e))}${e.views ? ` · ${e.views.toLocaleString()} views` : ""}</span></a>`;
  }
  function recordings() {
    const past = EVENTS.filter((e) => e.past && (!e.noRecordingYet || S.uploads[e.id])).sort((a, b) => evDate(b) - evDate(a));
    return `<div class="page-head"><div><h1>Recordings</h1><p class="muted">Past events with the full recording and a one-minute summary from the host.</p></div></div>
      <div class="cols3">${past.map((e) => `<div>${recCard(e)}</div>`).join("")}</div>
      ${note("<b>Async matters for our user.</b> Low-resource students often work or care for family during event times (Jake's design constraint). Recordings + summaries let one event keep helping after it ends.")}`;
  }

  // ---------- ORG HOST: DASHBOARD ----------
  function hostDash() {
    const cal = calById(ORG.cal);
    const mine = EVENTS.filter((e) => e.cal === ORG.cal);
    const up = mine.filter((e) => !e.past).sort((a, b) => evDate(a) - evDate(b)); const past = mine.filter((e) => e.past);
    const totalReg = mine.reduce((a, e) => a + e.going, 0);
    const row = (e) => `<tr class="click" data-go="#/host/event/${e.id}"><td><div class="row" style="flex-wrap:nowrap"><span style="width:44px;flex-shrink:0">${evCover(e)}</span><div><b>${esc(e.title)}</b><div class="xs muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ET</div></div></div></td><td>${esc(e.type)}</td><td>${e.going}</td><td>${e.scholarship ? `<span class="pill t-green">${ic("award")}Linked</span>` : `<span class="muted xs">—</span>`}</td><td>${e.past ? (e.noRecordingYet && !S.uploads[e.id] ? `<span class="pill t-yellow">Upload recording</span>` : `<span class="pill outline">Recorded</span>`) : e.pending ? `<span class="pill t-yellow">In review</span>` : `<span class="pill t-green">Live on feed</span>`}</td></tr>`;
    return `<div class="page-head"><div class="org">${logo(cal, 52)}<div><h1 style="font-size:28px">${esc(cal.name)}</h1><div class="row" style="margin-top:4px">${verifiedMark("Verified host")}<span class="pill outline">${S.orgPlan} plan</span></div></div></div><div class="row"><a class="btn" href="#/calendar/${ORG.cal}">View public page</a><a class="btn primary" href="#/host/create">${ic("plus")}Create event</a></div></div>
    <div class="cols4" style="margin-bottom:24px">${[["Followers", cal.followers.toLocaleString()], ["Registrations (all time)", totalReg.toLocaleString()], ["Upcoming events", up.length], ["Recording views", past.filter((e) => !e.noRecordingYet).reduce((a, e) => a + (e.views || 0), 0).toLocaleString()]].map(([a, b]) => `<div class="stat"><span class="label">${a}</span><b>${b}</b></div>`).join("")}</div>
    <div class="grid2"><div class="stack" style="gap:24px">
      <div class="card" style="padding:6px 8px"><table class="tbl"><tr><th>Upcoming</th><th>Type</th><th>Going</th><th>Scholarship</th><th>Status</th></tr>${up.map(row).join("") || `<tr><td colspan="5" class="muted">No upcoming events.</td></tr>`}</table></div>
      <div class="card" style="padding:6px 8px"><table class="tbl"><tr><th>Past</th><th>Type</th><th>Attended</th><th>Scholarship</th><th>Recording</th></tr>${past.map(row).join("")}</table></div>
    </div><div class="stack sticky">
      <div class="card"><h3>Your plan: ${S.orgPlan}</h3><p class="small muted" style="margin:4px 0 12px">Hosting, listing, and basic insights are free for nonprofits and community orgs.</p>
        <div class="stack-s small">${["Unlimited events + recordings", "Registrations, attendance, referrals", "Scholarship pages"].map((x) => `<div class="row" style="gap:8px">${ic("check").replace("<svg", '<svg style="width:15px;color:var(--green)"')}${x}</div>`).join("")}${["Audience insights (aggregate)", "Labeled feed boost", "Opt-in contacts"].map((x) => `<div class="row muted" style="gap:8px">${ic("lock").replace("<svg", '<svg style="width:15px"')}${x}</div>`).join("")}</div>
        ${S.orgPlan === "Free" ? `<button class="btn block" style="margin-top:14px" data-act="upgrade">See Partner plan</button>` : ""}</div>
      ${note("<b>Monetization lives on the host side</b> (D.C. #1): free for nonprofits; universities and for-profits pay for boosts and analytics. Insights are aggregate only — no student-data sales (Source of Truth).")}
    </div></div>`;
  }

  // ---------- CREATE EVENT (org + mentor) ----------
  function newDraft(mode) {
    return { mode, title: mode === "mentor" ? "AMA: applying to Ashford as a first-gen student" : "Senior Bridge Grant: essay lab", type: mode === "mentor" ? "AMA" : "Workshop", topic: mode === "mentor" ? "stories" : "aid", date: "2027-04-08", time: "18:00", mins: 60, recorded: true, source: "hosted", url: "", about: "", sponsored: false, sponsor: "", promotes: mode !== "mentor",
      schMode: "new", linkId: "s2",
      sch: { name: "Bright Path Senior Bridge Grant", award: "$1,500 for first-year college costs", deadline: "2027-05-21", eligibility: "Current junior in a Bright Path partner school\nFirst-generation college student", essays: [{ prompt: "What will you need most in your first semester of college?", limit: "300 words" }, { prompt: "Tell us about someone who helped you get here.", limit: "200 words" }], recs: "1 teacher", docs: "Unofficial transcript", url: "brightpath.example.org/bridge" } };
  }
  function createEvent(mode) {
    if (!S.draft || S.draft.mode !== mode) S.draft = newDraft(mode);
    const D = S.draft; const isM = mode === "mentor"; const types = isM ? ["AMA", "Workshop", "Q&A"] : EVENT_TYPES;
    const cal = calById(isM ? "commons" : ORG.cal);
    const previewEv = { id: "draft", title: D.title || "Untitled event", type: D.type, topic: D.topic, cal: cal.id, source: isM ? "commons" : D.source, start: dtArr(D), mins: +D.mins, recorded: D.recorded, mentors: isM ? ["jordan"] : [], going: 0, sponsored: D.sponsored, sponsor: D.sponsor, tags: [] };
    const f = (k, label, type = "text", extra = "") => `<label class="field"><span>${label}</span><input class="input" type="${type}" data-bind="draft.${k}" value="${esc(D[k])}" ${extra}></label>`;
    const sp = D.sch;
    const existing = SCHOLARSHIPS.filter((x) => x.cal === ORG.cal);
    const linkPick = `<div class="field"><span>Which scholarship?</span><div class="chips">${existing.map((x) => `<button class="chip ${D.schMode === "link" && D.linkId === x.id ? "on" : ""}" data-act="schlink" data-v="${x.id}">${esc(x.name)} · existing</button>`).join("")}<button class="chip ${D.schMode === "new" ? "on" : ""}" data-act="schlink" data-v="new">${ic("plus")} New scholarship</button></div></div>`;
    const linked = D.schMode === "link" && schById(D.linkId);
    const schPanel = !D.promotes ? "" : linked ? `<div class="sub-panel stack">${linkPick}<div class="row between"><div><b>${esc(linked.name)}</b><p class="small muted">${esc(linked.award)} · due ${MON[linked.deadline[1]]} ${linked.deadline[2]} · ${linked.essays.length} essays, ${linked.recs.length} rec, ${linked.docs.length} docs</p></div><a class="btn sm" href="#/scholarship/${linked.id}">View page</a></div><p class="hint">This event will be added to the existing scholarship page. No need to re-enter requirements.</p></div>` : D.promotes ? `<div class="sub-panel stack">${linkPick}<div><b>Scholarship details</b><p class="small muted">Shown on a scholarship page students can save. Linked to this event automatically.</p></div>
      <div class="cols2"><label class="field"><span>Scholarship name</span><input class="input" data-bind="draft.sch.name" value="${esc(sp.name)}"></label><label class="field"><span>Award</span><input class="input" data-bind="draft.sch.award" value="${esc(sp.award)}"></label></div>
      <div class="cols2"><label class="field"><span>Application deadline</span><input class="input" type="date" data-bind="draft.sch.deadline" value="${esc(sp.deadline)}"></label><label class="field"><span>Official application link</span><input class="input" data-bind="draft.sch.url" value="${esc(sp.url)}"></label></div>
      <label class="field"><span>Eligibility (one per line)</span><textarea class="input" style="min-height:64px" data-bind="draft.sch.eligibility">${esc(sp.eligibility)}</textarea></label>
      <div class="field"><span>Essays</span>${sp.essays.map((x, i) => `<div class="row" style="flex-wrap:nowrap"><input class="input" style="flex:1" data-bind="draft.sch.essays.${i}.prompt" value="${esc(x.prompt)}"><input class="input" style="width:120px" data-bind="draft.sch.essays.${i}.limit" value="${esc(x.limit)}"><button class="btn ghost sm" data-act="rmessay" data-v="${i}">${ic("x")}</button></div>`).join("")}<button class="btn sm" style="width:max-content" data-act="addessay">${ic("plus")}Add essay</button></div>
      <div class="cols2"><label class="field"><span>Recommendation letters</span><input class="input" data-bind="draft.sch.recs" value="${esc(sp.recs)}"></label><label class="field"><span>Other documents (comma-separated)</span><input class="input" data-bind="draft.sch.docs" value="${esc(sp.docs)}"></label></div></div>` : "";
    return `<div class="page-head"><div><h1>${isM ? "Host an event as a mentor" : "Create event"}</h1><p class="muted">${isM ? "Mentor events run under Commons Live. Our team reviews each one before it goes live." : `Posting as ${esc(cal.name)}. Your first event was reviewed by Commons; new events go live right away.`}</p></div></div>
    <div class="grid2"><div class="stack" style="gap:18px">
      <div class="card stack">
        ${f("title", "Event name")}
        <div class="field"><span>Format</span><div class="chips">${types.map((t) => `<button class="chip ${D.type === t ? "on" : ""}" data-act="dset" data-k="type" data-v="${t}">${t}</button>`).join("")}</div></div>
        <div class="field"><span>Topic</span><div class="chips">${Object.entries(TOPICS).map(([k, t]) => `<button class="chip ${D.topic === k ? "on" : ""}" data-act="dset" data-k="topic" data-v="${k}">${t.short}</button>`).join("")}</div></div>
        <div class="cols3">${f("date", "Date", "date")}${f("time", "Start (ET)", "time")}${f("mins", "Length (min)", "number", 'min="15" step="15"')}</div>
        <label class="field"><span>Description</span><textarea class="input" data-bind="draft.about" placeholder="What will students learn? Lead with information — any sponsor segment goes last.">${esc(D.about)}</textarea></label>
      </div>
      <div class="card stack">
        ${!isM ? `<div class="field"><span>Where it happens</span><div class="cols2"><button class="opt ${D.source === "hosted" ? "on" : ""}" data-act="dset" data-k="source" data-v="hosted"><span><b>On Commons</b><small>Students register here; we host the stream and recording</small></span></button><button class="opt ${D.source === "external" ? "on" : ""}" data-act="dset" data-k="source" data-v="external"><span><b>On our site</b><small>Listed here, registration links out</small></span></button></div></div>
        ${D.source === "external" ? f("url", "Registration link") : ""}` : ""}
        <label class="toggle" data-act="dtog" data-k="recorded"><span class="sw ${D.recorded ? "on" : ""}"></span><span><b class="small">Record this event</b><br><span class="xs muted">Strongly recommended — many students can't attend live</span></span></label>
        <label class="toggle" data-act="dtog" data-k="sponsored"><span class="sw ${D.sponsored ? "on" : ""}"></span><span><b class="small">This event has a sponsor</b><br><span class="xs muted">Shown as a "Sponsored" label. Sponsor segment must come last.</span></span></label>
        ${D.sponsored ? f("sponsor", "Sponsor name") : ""}
        ${!isM ? `<label class="toggle" data-act="dtog" data-k="promotes"><span class="sw ${D.promotes ? "on" : ""}"></span><span><b class="small">This event promotes a scholarship or application</b><br><span class="xs muted">Add its requirements once — students see them on a scholarship page</span></span></label>` : ""}
        ${schPanel}
      </div>
      ${isM ? `<div class="card sunk small ink2">${ic("shield").replace("<svg", '<svg style="width:15px;vertical-align:-3px;color:var(--green)"')} Mentor events are group-only and moderated. Attendees can't message you, and you shouldn't share contact info. Your safety training is complete.</div>` : ""}
      <div class="row" style="justify-content:flex-end"><a class="btn ghost" href="${isM ? "#/mentor" : "#/host"}">Cancel</a><button class="btn primary" data-act="publish">${isM ? "Submit for review" : "Publish event"}</button></div>
    </div>
    <div class="stack sticky"><p class="section-title">Preview in student feed</p><div style="pointer-events:none">${evCard(previewEv, { showDate: true, why: false })}</div>
      ${D.promotes && !isM && D.schMode === "new" ? `<p class="section-title" style="margin-top:6px">Creates scholarship page</p><div style="pointer-events:none">${schRow({ id: "draftS", name: sp.name, cal: cal.id, award: sp.award, deadline: dateArr(sp.deadline), essays: sp.essays, recs: [{ n: parseInt(sp.recs) || 0 }], docs: [], tags: [] })}</div>` : ""}
      ${note("<b>One form, two outputs.</b> If a host promotes a scholarship, they enter its requirements here and Commons generates the scholarship page — so scholarship info always comes from a verified host with an event attached.")}</div></div>`;
  }
  function dtArr(D) { const [y, m, d] = (D.date || "2027-04-08").split("-").map(Number); const [h, mi] = (D.time || "18:00").split(":").map(Number); return [y, m - 1, d, h, mi]; }
  function dateArr(s) { const [y, m, d] = (s || "2027-04-14").split("-").map(Number); return [y, m - 1, d]; }

  function publish() {
    const D = S.draft; const isM = D.mode === "mentor"; const id = "n" + Date.now().toString(36);
    let schId;
    if (D.promotes && !isM && D.schMode === "link") schId = D.linkId;
    else if (D.promotes && !isM) {
      schId = "s" + id; const sp = D.sch;
      SCHOLARSHIPS.push({ id: schId, name: sp.name, cal: ORG.cal, award: sp.award, deadline: dateArr(sp.deadline), grade: "Juniors and seniors",
        eligibility: sp.eligibility.split("\n").filter(Boolean), tags: ["fgli", "junior"], essays: sp.essays.filter((x) => x.prompt),
        recs: sp.recs ? [{ who: sp.recs, n: parseInt(sp.recs) || 1 }] : [], docs: sp.docs.split(",").map((x) => x.trim()).filter(Boolean), url: sp.url, applicants: "new on Commons" });
    }
    EVENTS.push({ id, title: D.title || "Untitled event", type: D.type, topic: D.topic, cal: isM ? "commons" : ORG.cal, source: isM ? "commons" : D.source, start: dtArr(D), mins: +D.mins || 60,
      recorded: D.recorded, hosts: [isM ? "Commons Live" : calById(ORG.cal).name], mentors: isM ? ["jordan"] : [], going: 0, sponsored: D.sponsored, sponsor: D.sponsor,
      scholarship: schId, externalUrl: D.url || "example.org", tags: ["fgli", "junior"], about: D.about || "Details coming soon.", pending: isM });
    S.draft = null;
    if (isM) { toast("Submitted — Commons reviews mentor events within 2 days"); go("#/mentor/profile"); }
    else { toast(schId ? (D.schMode === "link" ? "Published · linked to the existing scholarship page" : "Published · event + new scholarship page are live")  : "Published · live on the student feed"); go("#/host/event/" + id); }
  }

  // ---------- ORG HOST: INSIGHTS ----------
  function hostInsights(id) {
    const e = evById(id); if (!e) return `<div class="empty">Not found.</div>`;
    const paid = S.orgPlan !== "Free"; const attended = e.past ? Math.round(e.going * .64) : 0; const sch = e.scholarship && schById(e.scholarship);
    const refs = [["Guest · Junior, CT", 9], ["Guest · Senior, NY", 6], ["Guest · Junior, TX", 4], ["Guest · Junior, CA", 3]];
    const up = S.uploads[e.id];
    const uploadPanel = e.past ? (e.noRecordingYet && !up ? `<div class="card stack"><div class="row between"><h3>Post the recording</h3><span class="pill t-yellow">Pending</span></div>
        <div class="empty" style="padding:26px;cursor:pointer" data-act="fakeupload">${ic("upload").replace("<svg", '<svg style="width:26px;height:26px;display:block;margin:0 auto 8px"')}<b class="ink2">Drop video file or paste a link</b><br><span class="xs">MP4, MOV, YouTube, or Zoom cloud link</span><div id="upname" class="small strong" style="margin-top:8px"></div></div>
        <label class="field"><span>Summary for students (one point per line)</span><textarea class="input" id="upsum">Bright Path is a free summer program plus a $2,000 award for first-gen and low-income juniors.\nYou need three short essays and one teacher recommendation.\nAsk your teacher at least three weeks before April 14.</textarea><span class="hint">Shown under the recording. Keep it skimmable — most students read this first.</span></label>
        ${sch ? `<div class="row small">${ic("award").replace("<svg", '<svg style="width:15px"')}Linked to <b>${esc(sch.name)}</b> — the recording will appear on its scholarship page.</div>` : ""}
        <div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="pubrec" data-v="${e.id}">Publish recording</button></div></div>`
      : `<div class="card row between"><div class="row">${ic("video")}<div><b>Recording published</b><div class="xs muted">${up ? "Just now" : "Feb"} · visible on the event${sch ? " and scholarship" : ""} page</div></div></div><a class="btn sm" href="#/event/${e.id}">View as student</a></div>`) : "";
    const stat = (a, b) => `<div class="stat"><span class="label">${a}</span><b>${b}</b></div>`;
    const locked = (title, body, why) => `<div class="card locked"><h3>${title}</h3><div class="${paid ? "" : "blur"}" style="margin-top:12px">${body}</div>${paid ? "" : `<div class="over"><div><span class="pill t-ink">${ic("lock")}Partner plan</span><p class="small ink2" style="margin:8px 0 10px;max-width:260px">${why}</p><button class="btn sm primary" data-act="upgrade">See Partner plan</button></div></div>`}</div>`;
    return `<a class="small muted" href="#/host">${ic("chevL").replace("<svg", '<svg style="width:14px;height:14px;vertical-align:-2px"')} Dashboard</a>
    <div class="page-head" style="margin-top:12px"><div class="row" style="flex-wrap:nowrap"><span style="width:64px;flex-shrink:0">${evCover(e)}</span><div><h1 style="font-size:26px">${esc(e.title)}</h1><p class="muted small">${fmtLongDay(evDate(e))} · ${fmtTime(evDate(e))} ET · ${esc(e.type)} · ${e.source === "external" ? "External listing" : "On Commons"}</p></div></div><div class="row"><a class="btn" href="#/event/${e.id}">View as student</a>${!e.past ? `<button class="btn" data-act="invite" data-v="${e.id}">${ic("link")}Share link</button>` : ""}</div></div>
    <div class="cols4" style="margin-bottom:20px">${stat("Registered", e.going)}${stat(e.past ? "Attended live" : "Page views", e.past ? attended : Math.round(e.going * 3.1) || 0)}${stat("Recording views", e.past ? (up ? 0 : e.views || 0) : "—")}${stat("From referrals", Math.round(e.going * .18))}</div>
    <div class="grid2"><div class="stack" style="gap:18px">
      ${uploadPanel}
      <div class="card"><h3>Top referrers</h3><p class="xs muted" style="margin:2px 0 10px">Each registrant gets a tracked invite link. Shown without names — reward them through your own program if you like.</p><table class="tbl">${refs.map(([a, b]) => `<tr><td>${a}</td><td style="text-align:right"><b>${b}</b> <span class="muted xs">sign-ups</span></td></tr>`).join("")}</table></div>
      ${locked("Who's coming", `<div class="bars">${[["First-gen", 71], ["Fee-waiver eligible", 64], ["Juniors", 58], ["Seniors", 37], ["Rural", 22]].map(([a, b]) => `<div class="bar"><span>${a}</span><i style="width:${b}%"></i><span class="muted">${b}%</span></div>`).join("")}</div><p class="xs muted" style="margin-top:10px">Top states: CT, NY, CA, TX, OH</p>`, "See the aggregate mix of who registers — never individual profiles.")}
      ${locked("Opt-in contacts", `<table class="tbl">${["Junior · CT · opted in to Bright Path emails", "Senior · NY · opted in", "Junior · TX · opted in"].map((x) => `<tr><td>${x}</td><td style="text-align:right" class="muted">●●●●@●●●●.com</td></tr>`).join("")}</table><p class="xs muted" style="margin-top:8px">Only students who check "Share my email with this host" at registration.</p>`, "Follow up with students who chose to hear from you.")}
    </div><div class="stack sticky">
      ${!e.past ? `<div class="card"><h3>Boost in feed</h3><p class="small muted" style="margin:4px 0 12px">Appear in more students' "For you" feeds, labeled as promoted.</p><button class="btn block" ${paid ? "" : "disabled"} data-act="boost">${paid ? "Boost for 7 days" : ic("lock") + "Partner plan"}</button></div>` : ""}
      ${note("<b>Free vs. paid.</b> Free hosts see registrations, attendance and referrals. Paid hosts (universities, for-profits) unlock aggregate demographics, boosts and opt-in contacts — 'access to high-intent, low-resource students' is what they pay for, without selling individual data.")}
    </div></div>`;
  }

  // ---------- ORG VERIFY ----------
  function orgVerify() {
    const st = S.orgVerifyStep;
    const steps = [["Application submitted", "Org details and contact"], ["Domain email confirmed", "dana@brightpath.example.org"], ["Nonprofit / institution check", "501(c)(3) lookup (EIN 00-0000000)"], ["First event reviewed", "A Commons moderator reviews your first event before it goes live"], ["Verified host badge", "Badge appears on every event and scholarship"]];
    const form = `<div class="card stack"><h3>Organization details</h3>
      <div class="cols2"><label class="field"><span>Organization name</span><input class="input" value="Bright Path Scholars"></label><label class="field"><span>Website</span><input class="input" value="brightpath.example.org"></label></div>
      <div class="field"><span>Organization type</span><div class="cols2">${[["College-access nonprofit", "Free · 501(c)(3) lookup"], ["University office", "Partner · .edu domain"], ["Scholarship foundation", "Free · foundation check"], ["Company / ed-tech", "Partner · manual review"]].map(([a, b], i) => `<button class="opt ${i === 0 ? "on" : ""}"><span><b>${a}</b><small>${b}</small></span></button>`).join("")}</div></div>
      <div class="cols2"><label class="field"><span>Your work email</span><input class="input" value="dana@brightpath.example.org"><span class="hint">Must be on your org's domain — no Gmail/Yahoo.</span></label><label class="field"><span>EIN (nonprofits)</span><input class="input" value="00-0000000"></label></div>
      <label class="toggle"><span class="sw on"></span><span class="small">We agree to the info-first rule: no sponsor pitch until the end, labeled; no info gated behind signing up for our product.</span></label>
      ${st === 0 ? `<div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="orgv">Submit application</button></div>` : ""}</div>`;
    return `<div class="page-head"><div><h1>Host verification</h1><p class="muted">Every organization is verified before anything it posts reaches students.</p></div>${st === 4 ? `<button class="btn ghost sm" data-act="orgreset">Demo: start a new application</button>` : ""}</div>
    <div class="grid2"><div class="stack">${form}${note("<b>Verify identity, not opinions.</b> The whiteboard asked which 'verified' we mean. For hosts, Commons verifies identity and affiliation (domain, nonprofit or .edu status) and reviews the first event against the info-first rule — D.C. #3.")}</div>
    <div class="card sticky"><h3>Status</h3><div class="status" style="margin-top:14px">${steps.map(([a, b], i) => `<div class="st ${i < st || st === 4 ? "done" : i === st ? "now" : ""}"><span class="n">${i < st || st === 4 ? ic("check") : ""}</span><div><b class="small">${a}</b><div class="xs muted">${b}</div></div></div>`).join("")}</div>
      ${st > 0 && st < 4 ? `<button class="btn block" data-act="orgv">Demo: advance to next step</button>` : st === 4 ? `<a class="btn primary block" href="#/host">Go to dashboard</a>` : ""}</div></div>`;
  }

  // ---------- MENTOR ----------
  function mentorQueue() {
    const me = mentorById("jordan");
    return `<div class="page-head"><div><h1>Question pool</h1><p class="muted">Questions from students, screened for personal info. Claim one and answer in public.</p></div><div class="row">${verifiedMark("Verified mentor")}<span class="pill t-green">Top contributor</span></div></div>
    <div class="cols4" style="margin-bottom:22px">${[["Open in pool", S.queue.length], ["Answered by you", me.answers + S.answeredByMe.length], ["Marked helpful", me.helpful], ["Re-verify by", "Sep 2027"]].map(([a, b]) => `<div class="stat"><span class="label">${a}</span><b>${b}</b></div>`).join("")}</div>
    <div class="grid2"><div>
      ${S.queue.length ? S.queue.map((q) => `<div class="qa" id="q-${q.id}"><div class="row between">${topicPill(q.topic)}<span class="xs muted">${esc(q.asker)} · ${q.age} ago</span></div><div class="q">${esc(q.q)}</div>
        ${q.flagged ? `<div class="flag" style="margin-bottom:10px">${ic("flag").replace("<svg", '<svg style="width:13px;vertical-align:-2px"')} The filter removed personal details. A moderator approved the rest.</div>` : ""}
        ${S.open === q.id ? `<textarea class="input" id="ans" placeholder="Answer for everyone who might have this question. Share experience, not guarantees.">${q.id === "mx3" ? "If you need to compare aid offers, Regular Decision or non-binding Early Action is usually safer. ED is binding — you can only get out if the aid offer truly isn't affordable. Run the school's net price calculator first; if the number works for your family, ED can be a real advantage." : ""}</textarea><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ghost sm" data-act="mclose">Cancel</button><button class="btn primary sm" data-act="manswer" data-v="${q.id}">Post public answer</button></div>`
          : `<div class="row"><button class="btn sm primary" data-act="mopen" data-v="${q.id}">Answer</button><button class="btn sm ghost" data-act="mskip" data-v="${q.id}">Skip</button><button class="btn sm ghost" data-act="report">${ic("flag")}Flag</button></div>`}</div>`).join("")
        : `<div class="empty">The pool is empty. Nice work!</div>`}
      ${S.answeredByMe.length ? `<p class="section-title" style="margin-top:22px">You just answered</p>${S.answeredByMe.map(qaCard).join("")}` : ""}
    </div><div class="stack sticky">
      <div class="card"><h3>Answering guidelines</h3><ul class="small ink2" style="margin:10px 0 0;padding-left:18px;display:grid;gap:6px"><li>Answers are public and show your name, school and year.</li><li>Never share or ask for contact info or social handles.</li><li>No chancing or ranking profiles.</li><li>Say what worked for you; point to official sources for rules and numbers.</li><li>Anything about safety or crisis → flag it for staff.</li></ul></div>
      ${note("<b>Mentors are facilitators, not hosts.</b> Individual verified students and grads (no org tie needed) answer from a shared pool. Incentives in the prototype are non-cash: badge, profile, top-contributor recognition (whiteboard 'Facilitator Flow').")}
    </div></div>`;
  }

  function mentorProfile() {
    const m = mentorById("jordan"); const answered = QA.filter((q) => q.mentor === "jordan").concat(S.answeredByMe);
    const evs = EVENTS.filter((e) => (e.mentors || []).includes("jordan")).sort((a, b) => evDate(a) - evDate(b));
    return `<p class="small muted" style="margin-bottom:12px">This is how students see your profile.</p>
    <div class="grid2"><div class="stack" style="gap:22px">
      <div class="row" style="gap:18px;flex-wrap:nowrap">${avatar(m, 84)}<div><h1>${esc(m.name)}</h1><p class="ink2" style="margin-top:4px">${esc(m.school)} · ${esc(m.year)} · ${esc(m.major)} · from ${esc(m.from)}</p><div class="row" style="margin-top:8px">${verifiedMark(m.via)}<span class="pill t-green">Top contributor</span><span class="pill outline">${ic("shield")}Minor-safety trained</span></div></div></div>
      <p class="prose">${esc(m.bio)}</p>
      <div><p class="section-title">Events</p>${evs.map((e) => evCard(e, { showDate: true, why: false })).join("")}</div>
      <div><p class="section-title">Recent answers</p>${answered.map(qaCard).join("")}</div>
    </div><div class="stack sticky"><div class="cols2">${[["Answers", m.answers + S.answeredByMe.length], ["Helpful", m.helpful]].map(([a, b]) => `<div class="stat"><span class="label">${a}</span><b>${b}</b></div>`).join("")}</div>
      <div class="card flat small ink2">Students can't message you. To go deeper, they're pointed to established 1:1 mentorship programs.</div>
      ${note("<b>Identifiable, verifiable source</b> — D.C. #3. Every answer and event shows the mentor's real name, school, year and how they were verified. Grads re-verify yearly.")}</div></div>`;
  }

  function mentorVerify() {
    const st = S.mentorVerifyStep; const mods = [["Working with minors: boundaries", "12 min"], ["No private contact policy", "6 min"], ["Spotting risk and reporting", "10 min"], ["Giving advice without guarantees", "8 min"]];
    const done = S.trainingDone;
    return `<div class="page-head"><div><h1>Mentor verification</h1><p class="muted">Two parts: prove your affiliation, then finish safety training. Both are required before you can answer or host.</p></div>${st === 4 ? `<button class="btn ghost sm" data-act="mreset">Demo: start as a new mentor</button>` : ""}</div>
    <div class="grid2"><div class="stack">
      <div class="card stack"><div class="row between"><h3>1 · College affiliation</h3>${st >= 2 ? `<span class="pill t-green">${ic("check")}Verified</span>` : ""}</div>
        <div class="cols2"><button class="opt on"><span><b>Current student</b><small>Verify with your college email</small></span></button><button class="opt"><span><b>Graduate</b><small>Upload diploma or transcript</small></span></button></div>
        <div class="cols2"><label class="field"><span>College email</span><input class="input" value="jordan.lee@ashford.edu"></label><label class="field"><span>School · year · major</span><input class="input" value="Ashford University · 2028 · Economics"></label></div>
        <p class="hint">In scope: students and grads of selective colleges, and college-access advisors. Not in scope for now: admissions officers and paid private consultants (conflict of interest).</p>
        ${st === 0 ? `<div class="row" style="justify-content:flex-end"><button class="btn primary" data-act="mv">Send verification code</button></div>` : ""}</div>
      <div class="card stack" style="${st < 2 ? "opacity:.55" : ""}"><div class="row between"><h3>2 · Safety training</h3><span class="small muted">${done.size} of ${mods.length} complete</span></div>
        <div class="progress"><i style="width:${(done.size / mods.length) * 100}%"></i></div>
        ${mods.map(([a, b], i) => `<div class="check"><span class="box ${done.has(i) ? "on" : ""}" ${st >= 2 ? `data-act="mod" data-v="${i}"` : ""}>${ic("check")}</span><div style="flex:1"><div>${a}</div><div class="xs muted">${b} · short quiz</div></div>${done.has(i) ? `<span class="pill t-green">Passed</span>` : `<button class="btn sm" ${st >= 2 ? `data-act="mod" data-v="${i}"` : "disabled"}>Start</button>`}</div>`).join("")}</div>
      ${note("<b>Trained to work with minors</b> — D.C. #5 requires mentors to be trained before any interaction. Affiliation is checked by college email (students) or diploma/transcript (grads), re-verified every year.")}
    </div>
    <div class="card sticky"><h3>Status</h3><div class="status" style="margin-top:14px">${[["Affiliation", "College email or diploma"], ["Identity check", "Name matches school records"], ["Safety training", "4 modules + quizzes"], ["Active mentor", "Answer questions and host events"]].map(([a, b], i) => { const d = st === 4 || i < st || (i === 2 && done.size === 4 && st >= 2); return `<div class="st ${d ? "done" : i === st ? "now" : ""}"><span class="n">${d ? ic("check") : ""}</span><div><b class="small">${a}</b><div class="xs muted">${b}</div></div></div>`; }).join("")}</div>
      ${st === 1 ? `<button class="btn block" data-act="mv">Demo: confirm identity</button>` : st === 2 || st === 3 ? `<button class="btn block primary" ${done.size === 4 ? "" : "disabled"} data-act="mvdone">Activate mentor account</button>` : st === 4 ? `<a class="btn primary block" href="#/mentor">Go to question pool</a>` : ""}</div></div>`;
  }

  // ---------- events (delegation) ----------
  function verifyModal(after) { S.verifyAfter = after || null; go("#/verify"); }
  function downloadIcs(evs) {
    const p = (n) => String(n).padStart(2, "0"); const f = (d) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
    const body = evs.map((e) => `BEGIN:VEVENT\nUID:${e.id}@commons.example\nDTSTART;TZID=America/New_York:${f(evDate(e))}\nDTEND;TZID=America/New_York:${f(endTime(e))}\nSUMMARY:${e.title}\nDESCRIPTION:Commons event (demo)\nEND:VEVENT`).join("\n");
    const blob = new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Commons demo//EN\n${body}\nEND:VCALENDAR`], { type: "text/calendar" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = evs.length === 1 ? "commons-event.ics" : "commons-events.ics"; a.click();
    toast("Calendar file downloaded");
  }
  function setPath(obj, path, val) { const ks = path.split("."); let o = obj; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = val; }

  document.addEventListener("change", ev => { const k=ev.target.dataset.filter; if(k) { S[k]=ev.target.value; rerender(); } });
  document.addEventListener("input", (ev) => {
    const el = ev.target; const b = el.dataset && el.dataset.bind;
    if (b) {
      const [root, ...rest] = b.split("."); const target = root === "draft" ? S.draft : S.ob;
      setPath(target, rest.join("."), el.value);
      if (root === "draft") { clearTimeout(S._pv); S._pv = setTimeout(() => { const a = document.activeElement; const sel = a && a.dataset && a.dataset.bind; const pos = a && a.selectionStart; rerender(); if (sel) { const n = document.querySelector(`[data-bind="${sel}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } } }, 450); }
    }
    if (el.id === "orgSearch") { S.orgSearch=el.value; clearTimeout(S._os); S._os=setTimeout(()=>{ const pos=el.selectionStart; rerender(); const n=$("#orgSearch"); if(n) { n.focus(); n.setSelectionRange(pos,pos); } },200); }
    if (el.id === "feedSearch") { S.search=el.value; clearTimeout(S._fs); S._fs=setTimeout(()=>{ const pos=el.selectionStart; rerender(); const n=$("#feedSearch"); n.focus(); n.setSelectionRange(pos,pos); },200); }
    if (el.id === "qaSearch") { S.qaSearch = el.value; clearTimeout(S._qs); S._qs = setTimeout(() => { rerender(); const n = $("#qaSearch"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); }
  });

  document.addEventListener("click", (ev) => {
    const goEl = ev.target.closest("[data-go]"); if (goEl) { go(goEl.dataset.go); return; }
    const el = ev.target.closest("[data-act]"); if (!el) return;
    const a = el.dataset.act, v = el.dataset.v;
    const stop = () => { ev.preventDefault(); ev.stopPropagation(); };
    switch (a) {
      case "clearorg": S.orgType="all"; S.orgSearch=""; rerender(); break;
      case "showrec": stop(); document.getElementById("rec")?.scrollIntoView({behavior:"smooth"}); break;
      case "onboardcounselor": S.verifyMethod="counselor"; S.verifyStage="start"; go("#/verify"); break;
      case "verifymethod": S.verifyMethod=v; rerender(); break;
      case "verifystart": S.verifyStage="start"; rerender(); break;
      case "sendstudent": { const email=$("#schoolEmail"); if(email && (!email.value.trim() || !email.checkValidity())) { $("#verifyError").textContent="Enter a valid school email address."; break; } S.verifyStage="code"; rerender(); break; }
      case "confirmstudent": if($("#verifyCode").value!=="482913") { $("#verifyError").textContent="That code doesn't match. Try 482913 for this demo."; break; } S.verified=true; STUDENT.verified=true; rerender(); break;
      case "verifyfinish": { const dest=S.verifyAfter; S.verifyAfter=null; if(dest) go("#/event/"+dest); else if(S.questionReturn) { const h=S.questionReturn; S.questionReturn=null; go(h); } else go("#/discover"); break; }

      case "role": if (el.tagName === "A") { S.role = v; return; } S.role = v; go(HOME[v]); break;
      case "notes": document.body.classList.toggle("notes"); toast(document.body.classList.contains("notes") ? "Design notes on" : "Design notes off"); break;
      case "close": closeModal(); break;
      case "tab": S.tab = v; if (el.tagName === "A") return; rerender(); break;
      case "topic": S.topic = v; rerender(); break;
      case "fmt": S.fmt = v; rerender(); break;
      case "src": S.src = v; rerender(); break;
      case "foryou": stop(); S.forYou = !S.forYou; rerender(); break;
      case "clearf": S.search = ""; S.topic = "all"; S.fmt = "all"; S.src = "all"; S.forYou = false; S.pickDay = null; rerender(); break;
      case "pickday": stop(); if (!v) S.pickDay = null; else { const [y, m, d] = v.split("-").map(Number); S.pickDay = S.pickDay && sameDay(S.pickDay, new Date(y, m, d)) ? null : new Date(y, m, d); } rerender(); break;
      case "calm": { let [y, m] = S.calMonth; m += +v; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } S.calMonth = [y, m]; rerender(); break; }
      case "verify": verifyModal(); break;

      case "reg": stop(); if (S.role !== "student") { toast("Switch to the student view to register"); break; } if (!S.verified) { verifyModal(v); break; } S.registered.add(v); toast("You're registered · reminder set"); rerender(); break;
      case "unreg": S.registered.delete(v); toast("Registration cancelled"); rerender(); break;
      case "extreg": if (!S.verified) { verifyModal(v); break; } window.open("https://"+evById(v).externalUrl, "_blank", "noopener,noreferrer"); break;
      case "ics": downloadIcs([evById(v)]); break;
      case "icsall": downloadIcs([...S.registered].map(evById).filter((e) => e && !e.past)); break;
      case "invite": { const url = `commons.example/e/${v}?ref=${S.role === "student" ? "maya" : "host"}`; try { navigator.clipboard.writeText(url); } catch (e) { } toast("Invite link copied: " + url); break; }
      case "follow": stop(); S.following.has(v) ? S.following.delete(v) : S.following.add(v); toast(S.following.has(v) ? `Following ${calById(v).name}` : "Unfollowed"); rerender(); break;
      case "preq": { const i=$("#preq"); if(!i.value.trim()) { toast("Write a question first"); break; } if(!S.verified) { sessionStorage.setItem("commons-preq-"+v,i.value); verifyModal(v); break; } S.pending.unshift({q:i.value.trim(),event:v,status:"review"}); i.value=""; rerender(); toast("Question awaiting review · visible only to you until approved"); break; }
      case "save": S.saved.has(v) ? S.saved.delete(v) : S.saved.add(v); toast(S.saved.has(v) ? "Saved · reminders 2 weeks and 3 days before" : "Removed from saved"); rerender(); break;
      case "apply": stop(); toast("Opens " + schById(v).url + " (demo)"); break;
      case "chk": { const set = S.checks[el.dataset.s] || (S.checks[el.dataset.s] = new Set()); set.has(v) ? set.delete(v) : set.add(v); rerender(); break; }
      case "askabout": S.askAbout = v; break;
      case "ask": { const q=$("#askQ").value.trim(); if(!q) { toast("Write a question first"); break; } if(!S.verified) { sessionStorage.setItem("commons-question",q); S.questionReturn=location.hash; verifyModal(); break; } S.pending.unshift({id:"pending"+Date.now(),q,topic:$("#askTopic").value,parent:v,status:"review"}); S.askAbout=null; toast("Awaiting human review · automated review is unavailable in this prototype"); go("#/ask"); break; }
      case "qatopic": S.qaTopic = v; rerender(); break;
      case "helpful": { const q = QA.find((x) => x.id === v) || S.answeredByMe.find((x) => x.id === v); if (q) { S.votes.has(v) ? (S.votes.delete(v),q.helpful--) : (S.votes.add(v),q.helpful++); rerender(); } break; }
      case "report": toast("Reported to Commons moderators"); break;
      case "remind": stop(); S.reminders[v] = !S.reminders[v]; rerender(); break;
      // onboarding
      case "ob": S.ob.step = +v; rerender(); break;
      case "obset": S.ob[el.dataset.k] = v; rerender(); break;
      case "obtog": stop(); S.ob[el.dataset.k] = !S.ob[el.dataset.k]; rerender(); break;
      case "obtopic": S.ob.topics.has(v) ? S.ob.topics.delete(v) : S.ob.topics.add(v); rerender(); break;
      case "obfollow": S.ob.follow.has(v) ? S.ob.follow.delete(v) : S.ob.follow.add(v); rerender(); break;
      case "obdone": S.following = new Set(S.ob.follow); STUDENT.topics = [...S.ob.topics]; STUDENT.grade = S.ob.grade === "Other" ? "Junior" : S.ob.grade;
        STUDENT.tags = [S.ob.fg && "fgli", S.ob.fw && "income", STUDENT.grade.toLowerCase(), S.ob.state === "Connecticut" && "ct"].filter(Boolean);
        S.forYou = true; S.ob.step = 1; if(v === "1" && !S.verified) { S.verifyStage="start"; go("#/verify"); } else go("#/discover"); break;
      // host
      case "dset": S.draft[el.dataset.k] = v; rerender(); break;
      case "dtog": stop(); S.draft[el.dataset.k] = !S.draft[el.dataset.k]; rerender(); break;
      case "schlink": if (v === "new") S.draft.schMode = "new"; else { S.draft.schMode = "link"; S.draft.linkId = v; } rerender(); break;
      case "addessay": S.draft.sch.essays.push({ prompt: "", limit: "250 words" }); rerender(); break;
      case "rmessay": S.draft.sch.essays.splice(+v, 1); rerender(); break;
      case "publish": publish(); break;
      case "upgrade": modal(`<button class="modal-x" data-act="close">${ic("x")}</button><h2>Partner plan</h2><p class="small muted" style="margin:6px 0 14px">For universities, pre-college programs and companies. Nonprofits and community orgs stay free.</p>
          <div class="stack-s small">${["Aggregate audience insights (first-gen %, grade, state)", "Labeled 'Promoted' boost in For-you feeds", "Opt-in contacts from students who choose to share", "Priority review for new events"].map((x) => `<div class="row" style="gap:8px">${ic("check").replace("<svg", '<svg style="width:15px;color:var(--green)"')}${x}</div>`).join("")}</div>
          <div class="card sunk" style="margin-top:14px"><b>$99 / month</b> <span class="xs muted">· illustrative price, to be tested with partners</span></div>
          <p class="xs muted" style="margin-top:10px">Sponsors and partners never buy a better position in recommendations — only labeled placements.</p>
          <button class="btn primary block" style="margin-top:14px" data-act="doupgrade">Start Partner plan (demo)</button>`); break;
      case "doupgrade": S.orgPlan = "Partner"; closeModal(); toast("Partner plan on (demo) · insights unlocked"); rerender(); break;
      case "boost": toast("Boosted for 7 days · shown as 'Promoted'"); break;
      case "fakeupload": { const n = $("#upname"); if (n) n.textContent = "bright-path-info-night.mp4 · 412 MB · uploaded"; break; }
      case "pubrec": { const s = ($("#upsum") || { value: "" }).value.split("\n").map((x) => x.trim()).filter(Boolean); S.uploads[v] = { summary: s }; const e = evById(v); e.noRecordingYet = false; e.summary = s; toast("Recording published to the event and scholarship pages"); rerender(); break; }
      case "orgv": S.orgVerifyStep = Math.min(4, S.orgVerifyStep + 1); toast(S.orgVerifyStep === 4 ? "Verified host badge granted" : "Step complete"); rerender(); break;
      case "orgreset": S.orgVerifyStep = 0; rerender(); break;
      // mentor
      case "mopen": S.open = v; rerender(); setTimeout(() => { const t = $("#ans"); if (t) t.focus(); }, 0); break;
      case "mclose": S.open = null; rerender(); break;
      case "mskip": S.queue = S.queue.filter((q) => q.id !== v); S.queue.push(MENTOR_QUEUE.find((q) => q.id === v)); rerender(); break;
      case "manswer": { if (S.role!=="mentor" || S.mentorVerifyStep!==4 || S.trainingDone.size!==4) { toast("Verified mentor status is required to answer"); break; } const t = $("#ans").value.trim(); if (!t) { toast("Write an answer first"); break; } S.pending.unshift({q:t,status:"review",kind:"answer"}); S.open=null; toast("Answer awaiting human review before publication"); rerender(); break; }
      case "mv": S.mentorVerifyStep = Math.min(2, S.mentorVerifyStep + 1); toast("Step complete"); rerender(); break;
      case "mod": S.trainingDone.add(+v); toast("Module passed"); rerender(); break;
      case "mvdone": S.mentorVerifyStep = 4; toast("You're an active mentor"); rerender(); break;
      case "mreset": S.mentorVerifyStep = 0; S.trainingDone = new Set(); rerender(); break;
    }
  });

  if (new URLSearchParams(location.search).has("notes")) document.body.classList.add("notes");
  render();
})();
