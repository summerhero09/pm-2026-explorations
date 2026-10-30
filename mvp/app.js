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
    const photo = e.cover || ORG_DETAILS[e.cal]?.photo;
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
    ob: { step: 1, grade: "Junior", state: "Connecticut", school: "Riverside High School", fg: null, fw: null, topics: new Set(["aid", "choosing", "apps"]), follow: new Set(["hillcrest", "meridian", "ashford"]) },
    hostStep: 1, hostError: "", orgConsent: false, orgApp: {name: "Bright Path Scholars", domain: "brightpath.example.org", email: "dana@brightpath.example.org"},
    personalized: false, draft: null, orgPlan: "Free", uploads: {}, reminders: { day: true, hour: true, deadlines: true }
  };
  const hostCalId = () => S.role === "mentor" ? "commons" : ORG.cal;

  // ---------- recommendation ----------
  function whyFor(e) {
    const r = [];
    if (S.following.has(e.cal)) r.push(`you follow ${calById(e.cal).name}`);
    (e.tags || []).forEach((t) => { if (STUDENT.tags.includes(t) && TAG_WHY[t]) r.push(TAG_WHY[t]); });
    if (STUDENT.topics.includes(e.topic)) r.push(`you picked ${TOPICS[e.topic].short.toLowerCase()}`);
    return r.slice(0, 2);
  }
  const score = (x) => whyFor(x).length;

  // ---------- chrome ----------
  const NAV = {
    student: [["#/discover", "compass", "Discover"], ["#/calendars", "grid", "Organizations"], ["#/my", "cal", "My Events"], ["#/ask", "msg", "Discussions"], ["#/recordings", "video", "Recordings"]],
    org: [["#/host", "home", "Dashboard"], ["#/host/create", "plus", "Create event"], ["#/host/verify", "shield", "Verification"], ["#/host/plan", "chart", "Plan & insights"]],
    mentor: [["#/mentor", "inbox", "Matched questions"], ["#/mentor/profile", "user", "My profile"], ["#/mentor/verify", "shield", "Verification"]]
  };
  const HOME = { student: "#/discover", org: "#/host", mentor: "#/mentor" };
  const WHO = {
    student: { name: STUDENT.fullName, id: "maya" },
    org: { name: "Dana Whitfield", id: "dana" },
    mentor: { name: "Jordan Lee", id: "jordan" }
  };

  function topbar(path) {
    return `<header class="topbar"><div class="topbar-in"><a class="brand" href="#/discover"><img src="Logo.png?v=380x70" width="380" height="70" alt="Commons"></a><nav class="nav" aria-label="Main navigation">${NAV[S.role].map(([h,i,t]) => `<a href="${h}" title="${t}" aria-label="${t}" ${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'aria-current="page"':''} class="${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'on':''}">${ic(i)}<span>${t}</span></a>`).join('')}</nav><a class="icon-btn" href="${S.role==="org"?"#/host/verify":S.role==="mentor"?"#/mentor/verify":"#/verify"}" title="${S.role==='student'?(S.verified?'Student verified':'Verify student status'):'View verification'}" aria-label="Verification">${ic('shield')}</a>${avatar(WHO[S.role],32)}</div></header><div class="prototype-bar"><span class="prototype-label">Prototype · fictional people & organizations</span><nav class="role-switch" aria-label="Preview role">${[["student","Student"],["org","Host"],["mentor","Facilitator"]].map(([r,label])=>`<a href="${HOME[r]}" data-act="role" data-v="${r}" ${S.role===r?'aria-current="page"':""}>${label}</a>`).join("")}</nav></div>`;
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
    [/^\/opportunity\/(\w+)$/, resourcePage],
    [/^\/calendars$/, calendars],
    [/^\/calendar\/(\w+)$/, calendarPage],
    [/^\/my$/, myEvents],
    [/^\/ask$/, ask],
    [/^\/recordings$/, recordings],
    [/^\/host$/, hostDash],
    [/^\/host\/create$/, () => createEvent("org")],
    [/^\/host\/event\/(\w+)$/, hostInsights],
    [/^\/host\/verify$/, orgVerify],
    [/^\/host\/plan$/, hostPlan],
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
    const o=S.ob;
    const next=(step,label='Continue')=>`<button class="btn primary" data-act="ob" data-v="${step}">${label} ${ic('chevR')}</button>`;
    const choice=(key,value,title,desc)=>`<button class="opt ${o[key]===value?'on':''}" data-act="obset" data-k="${key}" data-v="${value}" aria-pressed="${o[key]===value}"><span><b>${title}</b><small>${desc}</small></span>${o[key]===value?ic('check'):''}</button>`;
    const background=(key,label)=>`<fieldset class="background-choice"><legend>${label}</legend><div class="chips">${[['yes','Yes'],['no','No'],['','Prefer not to say']].map(([value,text])=>`<button class="chip ${(o[key]||'')===value?'on':''}" aria-pressed="${(o[key]||'')===value}" data-act="obset" data-k="${key}" data-v="${value}">${text}</button>`).join('')}</div></fieldset>`;
    let body='';
    if(o.step===1) body=`<h1>Start where you are.</h1><p class="muted">A few choices to find the people and events that fit you.</p><div class="stack"><label class="field">Your application stage</label>${choice('grade','Junior','Junior · building my list','Explore colleges, costs, and stories from current students.')}${choice('grade','Senior','Senior · getting ready to apply','Find application help, financial aid guidance, and visits.')}${choice('grade','Other','Still exploring','Browse without choosing a stage.')}<label class="field">Location <span class="small muted">Optional · helps surface local guidance</span><select class="input" data-bind="ob.state">${['','Connecticut','California','New York','Texas','Ohio','Tennessee','Other U.S. state','Outside the U.S.'].map(state=>`<option value="${state}" ${o.state===state?'selected':''}>${state||'Prefer not to say'}</option>`).join('')}</select></label></div>`;
    if(o.step===2) body=`<h1>What would help you most?</h1><p class="muted">Pick any topics. You can change these later.</p><div class="onboarding-topics">${Object.entries(TOPICS).map(([key,t])=>`<button class="opt ${o.topics.has(key)?'on':''}" data-act="obtopic" data-v="${key}" aria-pressed="${o.topics.has(key)}"><span>${t.label}</span>${o.topics.has(key)?ic('check'):ic('plus')}</button>`).join('')}</div><section class="card stack"><h3>A little more context · optional</h3><p class="small muted">Used for recommendations, not shared with hosts individually. Leave these unanswered if you prefer.</p>${background('fg','First in your family to go to college?')}${background('fw','Interested in support for students with financial need?')}</section>`;
    if(o.step===3) body=`<h1>Find your people.</h1><p class="muted">Follow colleges and organizations to see their events. Choose any—or none.</p><div class="stack-s">${CALENDARS.filter(c=>c.id!=='commons').map(c=>`<div class="card flat row between"><div class="org">${logo(c)}<div><b>${esc(c.name)}</b><p class="small muted">${esc(c.kind)}</p></div></div><button class="btn sm" aria-label="${o.follow.has(c.id)?'Unfollow':'Follow'} ${esc(c.name)}" aria-pressed="${o.follow.has(c.id)}" data-act="obfollow" data-v="${c.id}">${o.follow.has(c.id)?ic('check')+' Following':'Follow'}</button></div>`).join('')}</div><div class="card mist-card"><h3>Your feed, your way</h3><p class="small">${o.grade==='Other'?'Exploring college':esc(o.grade)+' year'} · ${o.topics.size} topics · ${o.follow.size} organizations</p><p class="small muted">You can browse now. Verification is only needed to RSVP or ask a question.</p></div>`;
    return `<div class="ob onboarding-flow"><div class="row between"><p class="eyebrow">MAKE COMMONS YOURS · ${o.step} OF 3</p><a class="text-link small" href="#/discover">Skip for now</a></div><div class="steps" aria-label="Step ${o.step} of 3">${[1,2,3].map(i=>`<i class="${i<=o.step?'on':''}"></i>`).join('')}</div>${body}<div class="row between"><div>${o.step>1?`<button class="btn ghost" data-act="ob" data-v="${o.step-1}">${ic('chevL')} Back</button>`:''}</div>${o.step<3?next(o.step+1):'<button class="btn primary" data-act="obdone">Show my feed '+ic('chevR')+'</button>'}</div></div>`;
  }

  // ---------- DISCOVER ----------
  function filteredEvents() {
    let list = EVENTS.filter((e) => !e.past && !e.pending);
    if (S.search) list = list.filter(e => (e.title + " " + TOPICS[e.topic].label + " " + calById(e.cal).name).toLowerCase().includes(S.search.toLowerCase()));
    if (S.topic !== "all") list = list.filter((e) => e.topic === S.topic);
    if (S.fmt === "recorded") list = list.filter((e) => e.recorded);
    if (S.fmt === "live") list = list.filter((e) => !e.recorded);
    if (S.src !== "all") list = list.filter((e) => (S.src === "external" ? e.source === "external" : e.source !== "external"));
    if (S.forYou && (STUDENT.tags.length || STUDENT.topics.length || S.following.size)) list = list.filter((e) => score(e) > 0);
    if (S.pickDay) list = list.filter((e) => sameDay(evDate(e), S.pickDay));
    return list.sort((a, b) => (S.forYou ? score(b)-score(a) : 0) || evDate(a) - evDate(b));
  }
  function filteredScholarships() {
    let list = SCHOLARSHIPS.filter(s => (s.name + calById(s.cal).name).toLowerCase().includes(S.search.toLowerCase()));
    if (S.forYou) list = list.filter((s) => s.tags.some((t) => STUDENT.tags.includes(t)));
    return list.sort((a, b) => dlDate(a) - dlDate(b));
  }

  function evCard(e, opts = {}) {
    const c = calById(e.cal), d = evDate(e);
    return `<a class="ev" href="#/event/${e.id}"><div><div class="time">${opts.showDate ? fmtDay(d)+' · ' : ''}${fmtTime(d)} ET <span> / ${e.mins} MIN</span></div><h3>${esc(e.title)}</h3><div class="meta event-org">${logo(c,20)}<span class="org-name">${esc(c.name)}</span><span title="Verified organization">${ic('shield')}</span></div><div class="event-foot">${typeTag(e.type)}<span class="row">${e.source==='external'?`<span title="Hosted externally">${ic('ext')}</span>`:''}${e.recorded?`<span title="Recording included">${ic('video')}</span>`:''}${S.registered.has(e.id)?badge('Going','check','success'):''}${e.sponsored?badge('Sponsored','spark','warning'):''}</span></div>${S.forYou && whyFor(e).length?`<p class="small recommendation-reason">${ic("spark")} Because ${esc(whyFor(e).join(" and "))}</p>`:""}</div>${evCover(e)}</a>`;
  }

  function miniCal() {
    const [y, m] = S.calMonth; const first = new Date(y, m, 1); const start = first.getDay(); const days = new Date(y, m + 1, 0).getDate();
    const evDays = new Set(EVENTS.filter((e) => !e.pending && !e.past && e.start[0] === y && e.start[1] === m).map((e) => e.start[2]));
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
    const events = S.tab === 'events', list = events ? filteredEvents() : [...RESOURCES.filter(r=>(r.name+' '+r.kind+' '+r.summary+' '+calById(r.cal).name).toLowerCase().includes(S.search.toLowerCase()) && (!S.forYou || r.tags.some(t=>STUDENT.tags.includes(t)))), ...filteredScholarships()];
    const select = (key,label,options) => `<label class="compact-select"><span class="sr-only">${label}</span><select data-filter="${key}">${options.map(([v,l])=>`<option value="${v}" ${S[key]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
    const active = S.topic!=='all'||S.fmt!=='all'||S.src!=='all'||S.pickDay||S.search||S.forYou;
    return `<section class="feed-heading"><div><p class="eyebrow">YOUR NEXT CHAPTER</p><h1>A little guidance.<br>A world of possibility.</h1><p class="muted">Find your people, your answers, and your next step.</p></div><div class="heading-art" aria-hidden="true"><div></div><i></i><b>GROW, TOGETHER.</b></div></section>
    <div class="personalization-bar"><span>${S.personalized?`${ic("spark")} Your picks: ${STUDENT.topics.map(t=>esc(TOPICS[t].short)).join(" · ") || "Explore all topics"}`:"A feed that starts with you."}</span><a class="text-link" href="#/onboarding">${S.personalized?"Edit preferences":"Personalize my feed"} ${ic("chevR")}</a></div>
    <div class="grid2"><section><div class="feed-toolbar"><div class="tabs" aria-label="Discover view"><button data-act="tab" data-v="events" aria-pressed="${events}" class="${events?'on':''}">${ic('cal')} Events</button><button data-act="tab" data-v="scholarships" aria-pressed="${!events}" class="${!events?'on':''}">${ic('award')} Opportunities</button></div><button class="icon-btn ${S.forYou?'selected':''}" data-act="foryou" aria-pressed="${S.forYou}" aria-label="Recommended for you" title="Recommended for you">${ic('spark')}</button></div>
    <div class="search-box">${ic('search')}<input id="feedSearch" aria-label="Search events or opportunities" placeholder="${events?'Search events, topics, or organizations':'Search opportunities or organizations'}" value="${esc(S.search)}"></div>
    <div class="filterbar">${events?select('topic','Topic',[['all','All topics'],...Object.entries(TOPICS).map(([k,t])=>[k,t.short])])+select('fmt','Recording',[['all','Any format'],['recorded','Recorded'],['live','Live only']])+select('src','Location',[['all','All locations'],['commons','On Commons'],['external','External']]):'<span class="small muted">From your hosts: communities, programs & scholarships</span>'}${active?'<button class="btn ghost sm" data-act="clearf">Reset</button>':''}</div>
    <div class="results-meta"><span>${list.length} ${events?'events':'opportunities'}${S.pickDay?' · '+fmtDay(S.pickDay):''}</span><span>${S.forYou?'FOR YOU':'EXPLORE ALL'}</span></div>
    ${list.length?list.map(x=>events?evCard(x,{showDate:true}):x.kind?resourceCard(x):schRow(x)).join(''):'<div class="empty"><h3>No matches yet.</h3><p>Try another search or reset your filters.</p><button class="btn" data-act="clearf">Reset filters</button></div>'}</section>
    <aside class="stack">${!S.verified?`<a href="#/verify" class="verify-banner">${ic('shield')}<div><b>Make yourself at home.</b><p>Verify to RSVP and ask questions.</p></div>${ic('chevR')}</a>`:''}${miniCal()}<div class="host-sidebar"><div class="row between"><h3>Following</h3><a class="icon-btn" href="#/calendars" title="Explore organizations" aria-label="Explore organizations">${ic('plus')}</a></div>${[...S.following].map(calById).map(c=>`<a class="org host-mini" href="#/calendar/${c.id}">${logo(c,36)}<div><b>${esc(c.name)}</b><div class="sub">${EVENTS.filter(e=>e.cal===c.id&&!e.past&&!e.pending).length} upcoming events</div></div></a>`).join('')}<a class="text-link" href="#/calendars">Explore organizations ${ic('chevR')}</a></div><a class="resource-link" href="#/recordings">${ic('play')}<div><b>On your own time</b><p>Recordings & takeaways</p></div>${ic('chevR')}</a></aside></div>`;
  }

  function schRow(s) {
    const d = dlDate(s); const cal = calById(s.cal); const left = daysUntil(d);
    const match = s.tags.filter((t) => STUDENT.tags.includes(t)).map((t) => TAG_WHY[t]).slice(0, 2);
    const evs = EVENTS.filter((e) => e.scholarship === s.id && !e.pending);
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
    if (e.pending) return `<div class="empty">This event is awaiting review. <a href="#/discover">Browse published events</a></div>`;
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
    else reg = `<div class="reg"><div class="reg-head">Registration</div><div class="reg-body"><p class="small ink2">Free. Join online from any device.${e.recorded ? " Recorded for anyone who can't attend live." : ""}</p><button class="btn primary block" style="margin-top:12px" data-act="reg" data-v="${e.id}">${isHost ? "Register (student view)" : "RSVP"}</button><p class="xs muted" style="margin-top:8px">${e.going} students going</p></div></div>`;

    const rec = e.past && hasRec ? `<div id="rec" class="stack"><div class="player">${evCover(e).replace('class="cover"', 'class="cover" style="position:absolute;inset:0;opacity:.18;border-radius:0;aspect-ratio:auto;height:100%"')}<span class="playbtn">${ic("play")}</span><div class="bar-ui"><span>20:14</span><i></i><span>${e.mins}:00</span></div></div>
        <div class="card"><h3>Summary</h3><p class="xs muted" style="margin:2px 0 10px">Written by the host · ${(e.views || 0).toLocaleString()} views</p><ul class="prose" style="margin:0;padding-left:18px">${(S.uploads[e.id] ? S.uploads[e.id].summary : e.summary).map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}</ul></div></div>` : "";

    const verifyBox = `<details class="trust"><summary>${ic("shield")}<span>Verified organization · trust details</span></summary><ul><li>${esc(cal.verify)}</li>${mentors.length ? `<li>Mentors verified individually and completed minor-safety training</li>` : ""}<li>${e.sponsored ? `Sponsored by ${esc(e.sponsor)} — sponsor segment is last and labeled` : "No sponsor · nothing to sell"}</li><li>Group event · no private messaging with attendees</li></ul></details>`;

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
        ${RESOURCES.some(r=>r.event===e.id)?`<section class="card stack"><p class="eyebrow">SHARED BY THE HOST</p><h3>Keep exploring after the event</h3>${RESOURCES.filter(r=>r.event===e.id).map(r=>`<div class="stack-s"><b>${esc(r.name)}</b><p class="small muted">${esc(r.summary)}</p><div class="row"><a class="btn primary" href="https://${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.action)} ${ic('ext')}</a><a class="text-link" href="#/opportunity/${r.id}">Learn more ${ic('chevR')}</a></div></div>`).join('')}</section>`:''}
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
    const evs = EVENTS.filter((e) => e.scholarship === s.id && !e.pending).sort((a, b) => evDate(a) - evDate(b));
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

  function resourceCard(r) {
    const cal=calById(r.cal);
    return `<a class="card stack-s" style="display:block;margin-bottom:16px" href="#/opportunity/${r.id}"><div class="row between">${badge(r.kind,r.kind==='Cultural center'?'users':'msg','info')}${ic('chevR')}</div><h3 style="margin:12px 0 8px">${esc(r.name)}</h3><p class="small muted">${esc(r.summary)}</p><p class="small" style="margin-top:12px">${ic('shield')} ${esc(cal.name)} · ${esc(r.availability)}</p></a>`;
  }
  function resourcePage(id) {
    const r=RESOURCES.find(r=>r.id===id); if(!r) return '<div class="empty">Opportunity not found.</div>';
    const cal=calById(r.cal), e=evById(r.event);
    return `<a class="text-link" href="#/discover" data-act="tab" data-v="scholarships">${ic('chevL')} All opportunities</a><div class="page-head"><div><p class="eyebrow" style="margin-top:24px">${esc(r.kind)}</p><h1>${esc(r.name)}</h1><p class="muted">${esc(r.summary)}</p></div></div><div class="grid2"><div class="stack"><section class="card stack"><h2>About this opportunity</h2><p>${esc(r.about)}</p><h3>Who it's for</h3><p class="muted">${esc(r.audience)}</p><h3>What you can explore</h3><ul class="prose">${r.details.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section><section class="card stack"><p class="eyebrow">MEET THE PEOPLE BEHIND IT</p><h3>${esc(e.title)}</h3><p class="small muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ET</p><a class="text-link" href="#/event/${e.id}">View related event ${ic('chevR')}</a></section></div><aside class="stack"><section class="card stack"><h3>Your next step</h3><p class="small muted">${esc(r.availability)}</p><a class="btn primary block" href="https://${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.action)} ${ic('ext')}</a><p class="small muted">Opens the host's website. You can explore without registering for an event.</p></section><section class="card stack"><p class="eyebrow">SHARED BY</p><a class="org" href="#/calendar/${cal.id}">${logo(cal)}<b>${esc(cal.name)}</b></a>${verifiedMark('Verified organization')}<p class="small muted">${esc(cal.verify)}</p></section></aside></div>`;
  }

  // ---------- CALENDARS ----------
  function calendars() {
    const list=CALENDARS.filter(c=>(S.orgType==="all" || ORG_DETAILS[c.id]?.type===S.orgType) && (c.name+" "+c.kind+" "+c.blurb).toLowerCase().includes(S.orgSearch.toLowerCase()));
    return `<div class="page-head"><div><p class="eyebrow">GOOD PEOPLE. OPEN DOORS.</p><h1>Partner organizations</h1><p class="muted">Find the people and programs that can help you move forward.</p></div></div>
    <div class="org-filters"><div class="search-box">${ic("search")}<input id="orgSearch" aria-label="Search organizations" placeholder="Search organizations or programs" value="${esc(S.orgSearch)}"></div><label class="compact-select"><span class="sr-only">Organization type</span><select data-filter="orgType"><option value="all">All organization types</option>${Object.entries(ORG_TYPES).map(([k,v])=>`<option value="${k}" ${S.orgType===k?'selected':''}>${v}</option>`).join('')}</select></label>${S.orgType!=="all"||S.orgSearch?'<button class="btn ghost" data-act="clearorg">Reset</button>':''}</div>
    <p class="results-meta" role="status">${list.length} organization${list.length===1?'':'s'}</p><div class="host-board">${list.map(c=>`<article class="host-card"><a href="#/calendar/${c.id}"><div class="org-cover">${ORG_DETAILS[c.id]?.photo?stockPhoto(ORG_DETAILS[c.id].photo):cover(c.id,c.tone,c.kind)}</div><div class="org-card-body"><div class="row between">${logo(c,44)}<span class="org-verified" title="${esc(c.verify)}">${badge('Verified','shield','success')}</span></div><p class="eyebrow">${esc(c.kind)}</p><h2>${esc(c.name)}</h2><p class="muted small">${esc(c.blurb)}</p><div class="host-counts"><span>${EVENTS.filter(e=>e.cal===c.id&&!e.past&&!e.pending).length} events</span><span>${SCHOLARSHIPS.filter(s=>s.cal===c.id).length} opportunities</span>${ic('chevR')}</div></div></a><div class="org-card-footer"><button class="btn block ${S.following.has(c.id)?'':'primary'}" data-act="follow" data-v="${c.id}">${ic(S.following.has(c.id)?'check':'plus')}${S.following.has(c.id)?'Following':'Follow organization'}</button></div></article>`).join('')}</div>${!list.length?'<div class="empty"><h3>No organizations found</h3><p>Try a different type or search.</p><button class="btn" data-act="clearorg">Reset filters</button></div>':''}`;
  }

  function calendarPage(id) {
    const c = calById(id); if (!c) return `<div class="empty">Not found.</div>`;
    const [bg, fg, ac] = TONES[c.tone] || TONES.ink;
    const up = EVENTS.filter((e) => e.cal === id && !e.past && !e.pending).sort((a, b) => evDate(a) - evDate(b));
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
    return `<div class="page-head"><div><p class="eyebrow">YOU DON'T HAVE TO FIGURE IT OUT ALONE</p><h1>Ask the community.</h1><p class="muted">Real questions. Answers from verified mentors and advisors.</p></div></div><div class="grid2"><section class="stack">${questionComposer()}<div class="search-box">${ic('search')}<input id="qaSearch" aria-label="Search discussions" placeholder="Search discussions" value="${esc(S.qaSearch)}"></div><label class="compact-select"><span class="sr-only">Discussion topic</span><select data-filter="qaTopic"><option value="all">All topics</option>${Object.entries(TOPICS).map(([k,t])=>`<option value="${k}" ${S.qaTopic===k?'selected':''}>${t.short}</option>`).join('')}</select></label>${lib.map(q=>`<article class="thread-card"><div class="vote-count">${ic('msg')}<b>${q.a?1:0}</b></div><a href="#/thread/${q.id}"><div class="tag-row">${topicPill(q.topic)}${badge(q.a?"Answered":"Open question",q.a?"check":"msg",q.a?"success":"info")}</div><h3>${esc(q.q)}</h3><p class="small muted">${esc(q.asker)} · ${q.a?'Answered by '+esc(mentorById(q.mentor).name):'Waiting for a mentor'}</p></a>${ic('chevR')}</article>`).join('')||'<div class="empty">No discussions match your search.</div>'}</section><aside class="stack"><div class="card mist-card"><h3>A space to ask freely.</h3><p class="small">Every question is reviewed. Only verified mentors and advisors can answer.</p><div class="review-steps"><span>01 / Automated review</span><span>02 / Human review if flagged</span><span>03 / Shared with the community</span></div></div>${S.pending.some(q=>q.kind!=="answer")?`<div class="card"><h3>Your review queue</h3>${S.pending.filter(q=>q.kind!=="answer").map(q=>`<div class="pending-question"><p>${esc(q.q)}</p>${badge("In review","clock","warning")}<p class="small muted">Only you can see this.</p></div>`).join('')}</div>`:''}<div class="card"><p class="eyebrow">HERE TO HELP</p>${MENTORS.map(m=>`<div class="org host-mini">${avatar(m,32)}<div><b>${esc(m.name)} ${ic('shield')}</b><div class="sub">${esc(m.school)}</div></div></div>`).join('')}</div></aside></div>`;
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
  function hostPlanLabel() { return S.orgPlan==='Partner' ? 'Partner · annual · demo' : 'Community · free'; }
  function hostDash() {
    const cal=calById(ORG.cal), mine=EVENTS.filter(e=>e.cal===ORG.cal);
    const rows=list=>list.map(e=>`<a class="workspace-event" href="#/host/event/${e.id}"><span class="workspace-thumb">${evCover(e)}</span><div><h3>${esc(e.title)}</h3><p class="small muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ET · ${e.going} registrations</p></div>${badge(e.pending?'In review':e.past?'View attendance':'Published',e.pending?'clock':e.past?'chart':'check',e.pending?'warning':'neutral')}${ic('chevR')}</a>`).join('')||'<p class="muted">No events yet.</p>';
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>Good guidance starts here.</h1><p class="muted">${esc(cal.name)}</p></div><a class="btn primary" href="#/host/create">${ic('plus')}${S.draft?'Continue draft':'Create event'}</a></div><div class="flow-strip"><a href="#/host/verify">${ic('shield')} 1. Verify organization</a><span>2. Create & preview</span><span>3. Submit for review</span><span>4. See your impact</span></div><div class="grid2"><div class="stack"><section class="card stack"><div class="row between"><h2>Upcoming & in review</h2><span class="small muted">${mine.filter(e=>!e.past).length} event${mine.filter(e=>!e.past).length===1?'':'s'}</span></div>${rows(mine.filter(e=>!e.past))}</section><section class="card stack"><h2>Past events</h2>${rows(mine.filter(e=>e.past))}</section></div><aside class="stack"><section class="card stack"><div class="row between"><h3>Your organization</h3>${ic('shield')}</div>${badge(S.orgVerifyStep===4?'Identity verified':'Verification needed','shield',S.orgVerifyStep===4?'success':'warning')}<p class="small muted">Verification confirms who you are. Every event is reviewed separately.</p><a class="text-link" href="#/host/verify">View verification ${ic('chevR')}</a></section><section class="card stack"><p class="eyebrow">YOUR PLAN</p><h3>${hostPlanLabel()}</h3><p class="small muted">Hosting and basic attendance are included. No per-event hosting fee.</p><a class="text-link" href="#/host/plan">Plan & insights ${ic('chevR')}</a></section><a class="text-link" href="#/calendar/${ORG.cal}">View public organization page ${ic('chevR')}</a></aside></div>`;
  }

  function newDraft(mode) {
    return {mode,title:'Finding your essay story',type:'Workshop',topic:'apps',date:'2027-04-08',time:'18:00',mins:60,recorded:true,source:'hosted',url:'',about:'',sponsored:false,sponsor:'',cover:'library-group',audience:'Juniors and seniors',resourceTitle:'',resourceKind:'Guidance program',resourceUrl:'',resourceAbout:'',resourceAction:'Learn more',policy:false};
  }
  function hostDraftErrors(D) {
    const errors=[];
    if(!D.title.trim()) errors.push('Add an event name.');
    if(!D.about.trim()) errors.push('Describe what students will learn.');
    if(!D.date || !D.time || !Number.isFinite(new Date(...dtArr(D)).getTime()) || new Date(...dtArr(D))<=TODAY) errors.push('Choose a future date and time.');
    if(!Number.isFinite(+D.mins)||+D.mins<15||+D.mins>240) errors.push('Use a duration between 15 and 240 minutes.');
    if(D.sponsored&&!D.sponsor.trim()) errors.push('Name the sponsor.');
    if(D.resourceTitle.trim()||D.resourceUrl.trim()||D.resourceAbout.trim()) {
      if(!D.resourceTitle.trim()||!D.resourceAbout.trim()) errors.push('Add a resource title and short description.');
      if(!validHostUrl(D.resourceUrl)) errors.push('Use a complete https:// resource link.');
    }
    return errors;
  }
  function validHostUrl(value) {try {const u=new URL(value);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password;}catch{return false;}}
  function createEvent(mode) {
    if(!S.draft||S.draft.mode!==mode){S.draft=newDraft(mode);S.hostStep=1;S.hostError='';}
    const D=S.draft, step=S.hostStep;
    const field=(key,label,type='text')=>`<label class="field">${label}<input class="input" type="${type}" data-bind="draft.${key}" value="${esc(D[key])}" ${key==='mins'?'min="15" max="240"':''}></label>`;
    const select=(key,label,values)=>`<label class="field">${label}<select class="input" data-bind="draft.${key}">${values.map(([v,l])=>`<option value="${esc(v)}" ${D[key]===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
    let body='';
    if(step===1) body=`<section class="card stack"><h2>What are you bringing to students?</h2>${field('title','Event name')}<div class="cols2">${select('type','Format',EVENT_TYPES.map(t=>[t,t]))}${select('topic','Topic',Object.entries(TOPICS).map(([k,t])=>[k,t.short]))}</div><div class="cols3">${field('date','Date','date')}${field('time','Start time (ET)','time')}${field('mins','Duration (minutes)','number')}</div>${select('audience','Who is this for?',[['Juniors and seniors','Juniors and seniors'],['Juniors','Juniors'],['Seniors','Seniors']])}<label class="field">What will students learn?<textarea class="input" data-bind="draft.about" placeholder="Give students a clear reason to join.">${esc(D.about)}</textarea></label><p class="small muted">Online on Commons · moderated group session</p></section>`;
    if(step===2) body=`<section class="card stack"><h2>Give your event a face.</h2><p class="small muted">Choose a cover from the demo photo library.</p><div class="cover-choices">${[['library-group','Community'],['study-group','Workshop'],['campus-group','Campus']].map(([img,label])=>`<button class="cover-choice ${D.cover===img?'selected':''}" aria-pressed="${D.cover===img}" data-act="dset" data-k="cover" data-v="${img}">${stockPhoto(img)}<span>${label} ${D.cover===img?ic('check'):''}</span></button>`).join('')}</div></section><section class="card stack"><h2>A next step after the event</h2><p class="small muted">Optional: share a program, cultural center, scholarship, or useful guide.</p>${select('resourceKind','Resource type',['Guidance program','Cultural center','Scholarship','Guide'].map(t=>[t,t]))}${field('resourceTitle','Resource title')}${field('resourceUrl','Official link (https://)','url')}<label class="field">Short description<textarea class="input" data-bind="draft.resourceAbout" placeholder="What will students find here?">${esc(D.resourceAbout)}</textarea></label>${select('resourceAction','Link label',[['Learn more','Learn more'],['Apply on official site','Apply on official site'],['Explore the center','Explore the center']])}</section><section class="card stack"><h3>Recording & disclosure</h3><label class="row"><input type="checkbox" data-act="dtog" data-k="recorded" ${D.recorded?'checked':''}> Make a recording available afterward</label><label class="row"><input type="checkbox" data-act="dtog" data-k="sponsored" ${D.sponsored?'checked':''}> Includes a sponsored segment</label>${D.sponsored?field('sponsor','Sponsor name')+'<p class="small muted">Students see a Sponsored label. The sponsor segment must come last.</p>':''}</section>`;
    if(step===3) body=`<section class="card stack"><p class="eyebrow">READY FOR REVIEW</p><h2>${esc(D.title)}</h2><p>${esc(D.about)}</p><div class="flow-strip"><span>${esc(D.date)} · ${esc(D.time)} ET</span><span>${esc(D.mins)} minutes</span><span>${esc(D.audience)}</span></div><p class="small">${D.recorded?'Recording planned':'Live session only'} · ${D.sponsored?'Sponsored by '+esc(D.sponsor):'No sponsored segment'}</p>${D.resourceTitle?`<div class="card sunk stack-s"><p class="eyebrow">HOST RESOURCE · ${esc(D.resourceKind)}</p><h3>${esc(D.resourceTitle)}</h3><p class="small muted">${esc(D.resourceAbout)}</p><p class="small host-url">${esc(D.resourceUrl)}</p><span class="small">Button: ${esc(D.resourceAction)}</span></div>`:''}</section><section class="card stack"><h3>Student access comes first</h3><label class="row policy-check"><input type="checkbox" data-act="dtog" data-k="policy" ${D.policy?'checked':''}><span>I confirm this is a moderated group event, core guidance is available without buying a product, and any sponsor segment is labeled and comes last.</span></label><p class="small muted">Submission sends this event to Commons review. It will not appear in the student feed yet.</p></section>`;
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE · STEP ${step} OF 3</p><h1>Create an event</h1><p class="muted">${['Details first. A clear invitation goes a long way.','Add an image and a useful next step.','Check the student experience before submitting.'][step-1]}</p></div><span class="pill outline">Hosting included · ${hostPlanLabel()}</span></div><div class="flow-strip">${['Event details','Cover & resources','Preview & submit'].map((t,i)=>`<span ${step===i+1?'aria-current="step" class="strong"':''}>${i+1}. ${t}</span>`).join('')}</div><div class="grid2"><div class="stack">${body}${S.hostError?`<p class="host-error" role="alert">${esc(S.hostError)}</p>`:''}<div class="row between"><a class="btn ghost" href="#/host">Save draft & exit</a><div class="row">${step>1?`<button class="btn" data-act="hoststep" data-v="${step-1}">Back</button>`:''}${step<3?`<button class="btn primary" data-act="hoststep" data-v="${step+1}">Continue ${ic('chevR')}</button>`:'<button class="btn primary" data-act="publish">Submit for review</button>'}</div></div><p class="small muted">Drafts are kept during this demo session; reloading clears them.</p></div><aside class="stack"><section class="card host-preview"><div class="host-preview-cover">${stockPhoto(D.cover)}</div><div class="stack"><p class="eyebrow">STUDENT PREVIEW</p>${typeTag(D.type)}<h2>${esc(D.title)||'Your event title'}</h2><p class="small muted">${esc(D.date)} · ${esc(D.time)} ET</p><p>${esc(D.about)||'Your session description appears here.'}</p>${D.sponsored?badge('Sponsored · '+D.sponsor,'flag','warning'):badge('Verified organization','shield','success')}</div></section><section class="card stack"><h3>No hosting charge</h3><p class="small muted">Your plan affects reporting tools, not permission to host. Review standards are the same for every organization.</p></section></aside></div>`;
  }
  function dtArr(D) { const [y, m, d] = (D.date || "2027-04-08").split("-").map(Number); const [h, mi] = (D.time || "18:00").split(":").map(Number); return [y, m - 1, d, h, mi]; }
  function dateArr(s) { const [y, m, d] = (s || "2027-04-14").split("-").map(Number); return [y, m - 1, d]; }

  function publish() {
    const D=S.draft;if(!D)return;
    const ready=D.mode==='mentor'?S.mentorVerifyStep===4&&S.trainingDone.size===4:S.orgVerifyStep===4;
    const errors=hostDraftErrors(D);
    if(!ready)errors.push('Complete organization verification before submitting.');
    if(!D.policy)errors.push('Confirm the student-access guidelines.');
    if(errors.length){S.hostError=errors.join(' ');rerender();return;}
    const id='n'+Date.now().toString(36);
    EVENTS.push({id,title:D.title.trim(),type:D.type,topic:D.topic,cal:D.mode==='mentor'?'commons':ORG.cal,source:'hosted',start:dtArr(D),mins:+D.mins,recorded:D.recorded,hosts:[calById(ORG.cal).name],mentors:[],going:0,sponsored:D.sponsored,sponsor:D.sponsor,cover:D.cover,tags:D.audience==='Juniors'?['junior']:D.audience==='Seniors'?['senior']:['junior','senior'],about:D.about.trim(),pending:true,hostResource:D.resourceTitle.trim()?{title:D.resourceTitle.trim(),kind:D.resourceKind,url:D.resourceUrl.trim(),about:D.resourceAbout.trim(),action:D.resourceAction}:null});
    S.draft=null;S.hostStep=1;S.hostError='';toast('Submitted for review · hidden from students');go('#/host/event/'+id);
  }

  // ---------- ORG HOST: INSIGHTS ----------
  function hostInsights(id) {
    const e=evById(id);if(!e||e.cal!==ORG.cal)return '<div class="empty">Event not found.</div>';
    const attended=e.past?Math.round(e.going*.64):null;
    return `<a class="text-link" href="#/host">${ic('chevL')} Your events</a><div class="page-head"><div><p class="eyebrow">EVENT OVERVIEW</p><h1>${esc(e.title)}</h1><p class="muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ET</p></div>${badge(e.pending?'In review':e.past?'Completed':'Published',e.pending?'clock':'check',e.pending?'warning':'success')}</div><div class="grid2"><div class="stack">${e.pending?`<section class="card stack"><h2>Submitted. We’ll take it from here.</h2><p class="muted">Hidden from students while Commons reviews the event, host links, and sponsor disclosure.</p><div class="status">${[['Submitted','Your event and resources are saved.'],['In review','Commons checks the student experience.'],['Published','Appears in discovery only after approval.']].map(([t,d],i)=>`<div class="st ${i===0?'done':i===1?'now':''}"><span class="n">${i===0?ic('check'):''}</span><div><b>${t}</b><p class="small muted">${d}</p></div></div>`).join('')}</div><p class="small muted">Prototype: submissions stay pending; no live review service.</p></section>${e.hostResource?`<section class="card stack"><p class="eyebrow">RESOURCE INCLUDED IN REVIEW</p><h3>${esc(e.hostResource.title)}</h3><p>${esc(e.hostResource.about)}</p><p class="small host-url">${esc(e.hostResource.url)}</p><span class="pill outline">${esc(e.hostResource.kind)}</span></section>`:''}`:`<div class="cols3">${[['Registrations',e.going],['Attended live',attended??'After event'],['Recording views',e.past?(e.views||0):'After event']].map(([t,n])=>`<div class="stat"><span class="label">${t}</span><b>${n}</b></div>`).join('')}</div><section class="card stack"><h2>Your event's reach</h2><p class="small muted">Illustrative aggregate data · no individual student profiles</p>${e.past?`<div class="attendance-track"><span style="width:64%"></span></div><div class="row between"><b>64% attended live</b><span class="small muted">${attended} of ${e.going} registrations</span></div>`:'<p class="muted">Attendance appears after the event.</p>'}<a class="text-link" href="#/event/${e.id}">View student event page ${ic('chevR')}</a></section><section class="card stack"><div class="row between"><h3>Reporting across events</h3><span class="pill outline">Partner</span></div>${S.orgPlan==='Partner'?'<p class="small muted">Sample comparison · last 2 events</p><div class="cols2"><div class="stat"><span class="label">Total registrations</span><b>390</b></div><div class="stat"><span class="label">Completed events</span><b>1</b></div></div><p class="small muted">Illustrative report. Production reporting would aggregate completed events and suppress small audience groups.</p>':'<p class="small muted">Basic attendance above is included. Partner adds reporting across events and aggregate audience trends.</p><a class="btn" href="#/host/plan">Compare plans</a>'}</section>`}</div><aside class="stack"><section class="card host-preview"><div class="host-preview-cover">${evCover(e)}</div><div class="stack"><h3>${esc(calById(e.cal).name)}</h3>${verifiedMark('Identity verified')}<p class="small muted">${e.recorded?'Recording planned':'Live only'} · ${e.sponsored?'Sponsored by '+esc(e.sponsor):'No sponsor'}</p></div></section><section class="card stack"><p class="eyebrow">YOUR PLAN</p><h3>${hostPlanLabel()}</h3><p class="small muted">No per-event hosting charge.</p><a class="text-link" href="#/host/plan">View plan ${ic('chevR')}</a></section></aside></div>`;
  }
  function hostPlan() {
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>A plan for your organization.</h1><p class="muted">Host freely. Pay for deeper reporting when you need it.</p></div><span class="pill outline">${hostPlanLabel()}</span></div><div class="cols2"><section class="card stack"><p class="eyebrow">COMMUNITY</p><h2>Free hosting</h2><p>For verified colleges, nonprofits, and community organizations.</p><ul class="plan-features"><li>Unlimited event listings and host resources</li><li>Registrations and basic attendance counts</li><li>Recordings and summaries for students</li><li>The same verification and event review</li></ul>${S.orgPlan==='Free'?badge('Current plan','check','success'):'<button class="btn" data-act="planpreview" data-v="Free">Preview Community plan</button>'}</section><section class="card stack"><p class="eyebrow">PARTNER · ANNUAL SUBSCRIPTION</p><h2>Understand your impact.</h2><p>For organizations running an ongoing college-access program.</p><ul class="plan-features"><li>Everything in Community</li><li>Reports across events and application seasons</li><li>Aggregate audience and engagement trends</li><li>Reporting exports and team reporting tools (proposed)</li></ul><p class="small muted">Proposed billing: one organization, billed yearly. Price to be validated with pilot partners.</p><button class="btn primary" data-act="planpreview" data-v="Partner">${S.orgPlan==='Partner'?'Partner preview active':'Preview Partner plan'}</button><p class="small muted">Demo only · no purchase or billing</p></section></div><section class="card stack" style="margin-top:24px"><h2>Sponsorship is separate.</h2><p>Optional, clearly labeled placements are purchased per campaign. They do not change recommendation ranking or buy faster review.</p><p class="small muted">Commercial programs pay to be featured and are labeled Sponsored. A subscription is never a student-facing trust badge.</p></section>`;
  }

  // ---------- ORG VERIFY ----------
  function orgVerify() {
    const st=S.orgVerifyStep, app=S.orgApp;
    const stages=[['Organization details','Name, website, and a work email.'],['Domain confirmation','Confirm access to the organization’s email.'],['Institution review','Commons checks the organization and its affiliation.'],['Verified identity','Every event still requires its own review.']];
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>Trust starts with who you are.</h1><p class="muted">Organization verification is included on every plan.</p></div>${st===4?'<button class="btn" data-act="orgreset">Try verification demo</button>':''}</div><div class="grid2"><section class="card stack"><h2>${st===4?'Verified organization':'Your organization'}</h2>${[['name','Organization name'],['domain','Website domain'],['email','Work email']].map(([k,label])=>`<label class="field">${label}<input class="input" ${st>0?'readonly':''} type="${k==='email'?'email':'text'}" data-bind="orgApp.${k}" value="${esc(app[k])}"></label>`).join('')}<p class="small muted">Use an email on your organization’s domain. Identity verification is separate from your subscription.</p>${st===0?`<label class="row policy-check"><input type="checkbox" data-act="orgconsent" ${S.orgConsent?'checked':''}><span>I represent this organization and agree to moderated group events, clear sponsorship labels, and student access without a product purchase.</span></label><button class="btn primary" data-act="orgv">Submit organization</button>`:st===4?badge('Domain and organization reviewed','shield','success'):'<p class="small muted">Application received. Follow the review steps on the right.</p>'}${S.hostError?`<p class="host-error" role="alert">${esc(S.hostError)}</p>`:''}</section><aside class="card stack"><h2>Verification status</h2><div class="status">${stages.map(([t,d],i)=>`<div class="st ${st===4||i<st?'done':i===st?'now':''}"><span class="n">${st===4||i<st?ic('check'):''}</span><div><b>${t}</b><p class="small muted">${d}</p></div></div>`).join('')}</div>${st>0&&st<4?'<button class="btn" data-act="orgv">Simulate next verification step</button>':st===4?'<a class="btn primary" href="#/host">Go to workspace</a>':''}<p class="small muted">Prototype walkthrough: no email is sent and no live identity check is performed.</p></aside></div>`;
  }

  // ---------- MENTOR ----------
  function mentorQueue() {
    const me = mentorById("jordan");
    return `<div class="page-head"><div><p class="eyebrow">FACILITATOR WORKSPACE</p><h1>Questions for you</h1><p class="muted">Share your experience. Help more than one student.</p></div><div class="row">${verifiedMark("Verified mentor")}<span class="pill t-green">Top contributor</span></div></div>
    <div class="cols4" style="margin-bottom:22px">${[["Open in pool", S.queue.length], ["Awaiting review", S.pending.filter(q=>q.kind==="answer").length], ["Marked helpful", me.helpful], ["Re-verify by", "Sep 2027"]].map(([a, b]) => `<div class="stat"><span class="label">${a}</span><b>${b}</b></div>`).join("")}</div>
    <div class="flow-strip"><a href="#/mentor/verify">${ic("shield")} 1. Verify & train</a><span>2. Answer a matched question</span><span>3. Review before public posting</span></div><div class="grid2"><div>
      ${S.pending.filter(q=>q.kind==="answer").map(q=>`<div class="card stack pending-answer">${badge("Answer in review","clock","warning")}<h3>${esc(q.question)}</h3><p>${esc(q.q)}</p><p class="small muted">${q.opinion?"Personal experience · ":""}Only visible to you until approved.</p></div>`).join("")}
      ${S.queue.length ? S.queue.map((q) => `<div class="qa" id="q-${q.id}"><div class="row between">${topicPill(q.topic)}<span class="xs muted">${esc(q.asker)} · ${q.age} ago</span></div><div class="q">${esc(q.q)}</div>
        ${q.flagged ? `<div class="flag" style="margin-bottom:10px">${ic("flag").replace("<svg", '<svg style="width:13px;vertical-align:-2px"')} The filter removed personal details. A moderator approved the rest.</div>` : ""}
        ${S.open === q.id ? `<label class="field">Your public answer<textarea class="input" id="ans" placeholder="Answer for everyone who might have this question. Share experience, not guarantees."></textarea></label><label class="row small"><input type="checkbox" id="answerOpinion" checked> Personal experience / opinion</label><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn ghost sm" data-act="mclose">Cancel</button><button class="btn primary sm" data-act="manswer" data-v="${q.id}">Submit answer for review</button></div>`
          : `<div class="row"><button class="btn sm primary" data-act="mopen" data-v="${q.id}">Answer</button><button class="btn sm ghost" data-act="mskip" data-v="${q.id}">Skip</button><button class="btn sm ghost" data-act="report">${ic("flag")}Flag</button></div>`}</div>`).join("")
        : `<div class="empty">The pool is empty. Nice work!</div>`}
      ${S.answeredByMe.length ? `<p class="section-title" style="margin-top:22px">You just answered</p>${S.answeredByMe.map(qaCard).join("")}` : ""}
    </div><div class="stack sticky">
      <div class="card"><h3>Your perspective matters</h3><p class="small muted" style="margin-top:8px">Sample matches for Jordan: first-gen college experience, applications, and financial aid.</p><h3 style="margin-top:20px">Before you answer</h3><ul class="small ink2" style="margin:10px 0 0;padding-left:18px;display:grid;gap:6px"><li>Answers are public and show your name, school and year.</li><li>Never share or ask for contact info or social handles.</li><li>No chancing or ranking profiles.</li><li>Say what worked for you; point to official sources for rules and numbers.</li><li>Anything about safety or crisis → flag it for staff.</li></ul></div>
      ${note("<b>Mentors are facilitators, not hosts.</b> Individual verified students and grads (no org tie needed) answer from a shared pool. Incentives in the prototype are non-cash: badge, profile, top-contributor recognition (whiteboard 'Facilitator Flow').")}
    </div></div>`;
  }

  function mentorProfile() {
    const m = mentorById("jordan"); const answered = QA.filter((q) => q.mentor === "jordan").concat(S.answeredByMe);
    const evs = EVENTS.filter((e) => !e.pending && (e.mentors || []).includes("jordan")).sort((a, b) => evDate(a) - evDate(b));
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
      const [root, ...rest] = b.split("."); const target = root === "draft" ? S.draft : root === "orgApp" ? S.orgApp : S.ob;
      setPath(target, rest.join("."), el.value);
      if (root === "draft") { S.hostError=""; clearTimeout(S._pv); S._pv = setTimeout(() => { const a = document.activeElement; const sel = a && a.dataset && a.dataset.bind; const pos = a && a.selectionStart; rerender(); if (sel) { const n = document.querySelector(`[data-bind="${sel}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } } }, 450); }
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
      case "obdone": S.following = new Set(S.ob.follow); STUDENT.topics = [...S.ob.topics]; STUDENT.grade = S.ob.grade;
        STUDENT.tags = [S.ob.fg==='yes' && "fgli", S.ob.fw==='yes' && "income", S.ob.grade!=='Other' && S.ob.grade.toLowerCase(), S.ob.state === "Connecticut" && "ct"].filter(Boolean);
        S.personalized=true; S.forYou=true; S.tab='events'; S.search=''; S.topic='all'; S.fmt='all'; S.src='all'; S.pickDay=null; S.ob.step=1; go("#/discover"); break;
      // host
      case "dset": S.draft[el.dataset.k] = v; rerender(); break;
      case "dtog": stop(); S.draft[el.dataset.k] = !S.draft[el.dataset.k]; rerender(); break;
      case "schlink": if (v === "new") S.draft.schMode = "new"; else { S.draft.schMode = "link"; S.draft.linkId = v; } rerender(); break;
      case "addessay": S.draft.sch.essays.push({ prompt: "", limit: "250 words" }); rerender(); break;
      case "rmessay": S.draft.sch.essays.splice(+v, 1); rerender(); break;
      case "hoststep": {const next=+v;S.hostError='';if(next>S.hostStep){const errors=hostDraftErrors(S.draft);if(errors.length){S.hostError=errors.join(' ');rerender();break;}} S.hostStep=next;render();break;}
      case "planpreview": S.orgPlan=v==='Partner'?'Partner':'Free';rerender();toast('Demo plan changed · no billing');break;
      case "publish": publish(); break;
      case "upgrade": go('#/host/plan');break;
      case "fakeupload": { const n = $("#upname"); if (n) n.textContent = "bright-path-info-night.mp4 · 412 MB · uploaded"; break; }
      case "pubrec": { const s = ($("#upsum") || { value: "" }).value.split("\n").map((x) => x.trim()).filter(Boolean); S.uploads[v] = { summary: s }; const e = evById(v); e.noRecordingYet = false; e.summary = s; toast("Recording published to the event and scholarship pages"); rerender(); break; }
      case "orgconsent": S.orgConsent=!S.orgConsent;break;
      case "orgv": {S.hostError='';if(S.orgVerifyStep===0){const a=S.orgApp,domain=a.domain.trim().toLowerCase(),email=a.email.trim().toLowerCase();if(!a.name.trim()||!validHostUrl('https://'+domain)||domain.includes('/')||!email.includes('@')||email.split('@').length!==2||!email.split('@')[0]||email.split('@')[1]!==domain||!S.orgConsent){S.hostError='Add your organization name, a website domain, a matching work email, and confirm the guidelines.';rerender();break;}}S.orgVerifyStep=Math.min(4,S.orgVerifyStep+1);if(S.orgVerifyStep===4){calById(ORG.cal).name=S.orgApp.name.trim();ORG.email=S.orgApp.email.trim();}rerender();break;}
      case "orgreset": S.orgVerifyStep=0;S.orgConsent=false;S.hostError="";rerender();break;
      // mentor
      case "mopen": S.open = v; rerender(); setTimeout(() => { const t = $("#ans"); if (t) t.focus(); }, 0); break;
      case "mclose": S.open = null; rerender(); break;
      case "mskip": S.queue = S.queue.filter((q) => q.id !== v); S.queue.push(MENTOR_QUEUE.find((q) => q.id === v)); rerender(); break;
      case "manswer": { if (S.role!=="mentor" || S.mentorVerifyStep!==4 || S.trainingDone.size!==4) { toast("Verified mentor status is required to answer"); break; } const t = $("#ans").value.trim(); if (!t) { toast("Write an answer first"); break; } const question=S.queue.find(q=>q.id===v); S.pending.unshift({q:t,question:question.q,questionId:v,opinion:$("#answerOpinion").checked,status:"review",kind:"answer"}); S.queue=S.queue.filter(q=>q.id!==v); S.open=null; toast("Answer awaiting human review before publication"); rerender(); break; }
      case "mv": S.mentorVerifyStep = Math.min(2, S.mentorVerifyStep + 1); toast("Step complete"); rerender(); break;
      case "mod": S.trainingDone.add(+v); toast("Module passed"); rerender(); break;
      case "mvdone": S.mentorVerifyStep = 4; toast("You're an active mentor"); rerender(); break;
      case "mreset": S.mentorVerifyStep = 0; S.trainingDone = new Set(); rerender(); break;
    }
  });

  if (new URLSearchParams(location.search).has("notes")) document.body.classList.add("notes");
  if (new URLSearchParams(location.search).has("demo")) document.body.classList.add("demo");
  render();
})();
