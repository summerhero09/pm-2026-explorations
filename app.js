/* Commons MVP app. Data comes from Supabase via api.js; startCommons() runs after API.load(). */
window.startCommons = function () {
  "use strict";

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TODAY = new Date();
  const TZ = (() => { try { return new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName").value; } catch (e) { return ""; } })();
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const QUESTION_MIN = 3;
  const QUESTION_MAX = 500;
  const questionLength = (text) => [...text.trim()].length;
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
  const endTime = (e) => new Date((e.startsAt ? Date.parse(e.startsAt) : evDate(e).getTime()) + e.mins * 60000);

  const calById = (id) => CALENDARS.find((c) => c.id === id) || { id, name: "Organization", kind: "", tone: "ink", verify: "", blurb: "", followers: 0 };
  const evById = (id) => EVENTS.find((e) => e.id === id);

  const TAG_WHY = {
    fgli: "you're first-gen",
    income: "it matches your aid profile",
    junior: "you're a junior",
    senior: "you're a senior",
    rural: "you're a rural student"
  };
  const TONES = { green: ["#E0E7EC", "#344847", "#B2C2CF"], red: ["#F5F4D8", "#344847", "#D1C406"], blue: ["#B2C2CF", "#344847", "#E0E7EC"], yellow: ["#F5F4D8", "#344847", "#D1C406"], plum: ["#E0E7EC", "#344847", "#B2C2CF"], ink: ["#344847", "#F5F4D8", "#647171"] };

  const ICONS = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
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
  const ORG_DETAILS = new Proxy({}, { get: (_, id) => { const c = CALENDARS.find((x) => x.id === id); return c ? { type: c.type, photo: c.photo } : undefined; } });

  function matchingOrganizations(organizations, search, type) {
    const query = search.toLowerCase();
    return organizations.filter((c) =>
      (type === "all" || c.type === type) && `${c.name} ${c.kind} ${c.blurb}`.toLowerCase().includes(query));
  }

  function organizationFilterControls({ search, type, searchId, filterKey, types = Object.entries(ORG_TYPES) }) {
    return `<div class="search-box">${ic("search")}<input id="${searchId}" aria-label="Search organizations" placeholder="Search organizations or programs" value="${esc(search)}"></div>
      <label class="compact-select"><span class="sr-only">Organization type</span><select data-filter="${filterKey}"><option value="all">All organization types</option>${types.map(([key, label]) => `<option value="${key}" ${type === key ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></label>`;
  }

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
    if (window.faceAvatar) return window.faceAvatar(m, size); // theme: face placeholders (theme/faces.js)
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
    registered: new Set(API.rsvps ? API.rsvps.keys() : []),
    saved: new Set(["s1"]),
    following: new Set(STUDENT.following),
    checks: { s1: new Set(["e0", "d0"]) },
    orgType: "all", orgSearch: "", search: "", verifyMethod: "email", verifyStage: "start", pending: [], topic: "all", forYou: false, fmt: "all", src: "all", loc: "all", decisions: "all", identities: "all", interests: "all", stage: "all", etype: "all", host: "all", moreFilters: false, pickDay: null,
    calMonth: [2027, 2],
    
    ob: {
      step: 1, grade: STUDENT.grade || "Other", state: STUDENT.state || "",
      fg: STUDENT.fg || null, fw: STUDENT.fw || null, topics: new Set(STUDENT.topics),
      follow: new Set(STUDENT.following), communities: new Set(STUDENT.communities || []),
      academicInterests: new Set(STUDENT.academicInterests || []), orgSearch: "", orgType: "all"
    },
    hostStep: 1, hostError: "", orgConsent: false, orgApp: { name: "", domain: (API.user && API.user.email || "").split("@")[1] || "", website: "", type: "nonprofit", kind: "" },
    auth: { mode: "signup", role: "student", method: "email", error: "", busy: false, sent: false, f: {} },
    stats: {}, hostQs: {}, adminQ: null, adminSugg: null, adminSuggPage: 0,
    myQs: [], questionDrafts: new Map(), mySugg: null, mySuggPage: 0,
    personalized: Boolean(STUDENT.topics.length || STUDENT.grade || STUDENT.communities?.length || STUDENT.academicInterests?.length),
    draft: null, plan: null, report: null, partnerNote: "", uploads: {}, reminders: { day: true, hour: true, deadlines: true }
  };

  // ---------- recommendation ----------
  const EXPLORATION_DECISIONS = new Map([
    ["aid", ["aid"]],
    ["apps", ["essays", "edrd"]],
    ["choosing", ["list"]]
  ]);

  function preferenceReasons(e) {
    const reasons = [], identities = e.identities || [], communities = STUDENT.communities || [];
    const matches = (e.tags || []).filter((tag) => STUDENT.tags.includes(tag) && Object.hasOwn(TAG_WHY, tag));
    if (STUDENT.state && (e.regions || []).includes(STUDENT.state)) {
      reasons.push({ points: 3, text: `you're in ${STUDENT.state}` });
    }
    const community = Object.keys(STUDENT_COMMUNITIES)
      .find((tag) => communities.includes(tag) && identities.includes(tag));
    if (community) reasons.push({ points: 3, text: `you picked ${STUDENT_COMMUNITIES[community]} as an event preference` });
    if (STUDENT.topics.includes(e.topic)) {
      reasons.push({ points: 3, text: `you picked ${TOPICS[e.topic].short.toLowerCase()}` });
    }
    if (S.following.has(e.cal)) reasons.push({ points: 2, text: `you follow ${calById(e.cal).name}` });
    const academic = Object.entries(STUDENT_ACADEMIC_INTERESTS).find(([key, { eventTags }]) =>
      STUDENT.academicInterests?.includes(key) && eventTags.some((tag) => e.interests?.includes(tag)));
    if (academic) {
      const [key, { label }] = academic;
      reasons.push({ points: 2, text: key === "undecided" ? "you want to explore majors" : `you picked ${label}` });
    }
    const stage = matches.find((tag) => Object.hasOwn(STAGES, tag));
    if (stage) reasons.push({ points: 1, text: TAG_WHY[stage] });
    const firstGen = STUDENT.tags.includes("fgli");
    const background = matches.find((tag) => !Object.hasOwn(STAGES, tag));
    let backgroundReason = background ? TAG_WHY[background] : "";
    if (identities.includes("firstgen") && firstGen) {
      backgroundReason = "it's for first-gen students like you";
    } else if (identities.includes("fgli") && (firstGen || STUDENT.tags.includes("income"))) {
      backgroundReason = "it's for first-gen and lower-income students";
    } else if (firstGen && (e.speakers || []).some((m) => (m.tags || []).includes("first-gen"))) {
      backgroundReason = "a speaker is first-gen like you";
    }
    if (backgroundReason) reasons.push({ points: 1, text: backgroundReason });
    return reasons;
  }

  function explorationMatch(event) {
    for (const topic of STUDENT.topics) {
      const decision = EXPLORATION_DECISIONS.get(topic)?.find((tag) => event.decisions?.includes(tag));
      if (decision) return { topic, decision };
    }
    return null;
  }

  function discoverLists(events, now) {
    const main = [], exploration = [];
    if (!S.forYou) return { main: events.map((event) => ({ event })), exploration };
    const pastTopics = new Set(EVENTS.filter((event) =>
      S.registered.has(event.id) && event.status === "published" && endTime(event) <= now
    ).map((event) => event.topic));
    // State and academic choices can satisfy the match gate without activating it by themselves.
    const requirePreferenceMatch = STUDENT.tags.length || STUDENT.topics.length || STUDENT.communities?.length || S.following.size;
    const stage = STUDENT.tags.find((tag) => Object.hasOwn(STAGES, tag));
    for (const event of events) {
      const audience = event.tags || [];
      if (stage && !audience.includes(stage) && audience.some((tag) => Object.hasOwn(STAGES, tag))) continue;
      const reasons = preferenceReasons(event);
      if (requirePreferenceMatch && !reasons.length) {
        if (exploration.length < 2) {
          const match = explorationMatch(event);
          if (match) {
            const topic = TOPICS[match.topic].label;
            const decision = EVENT_TAGS.decisions.options[match.decision];
            exploration.push({ event, reason: `You picked ${topic}, and this event is tagged ${decision}.` });
          }
        }
        continue;
      }
      if (pastTopics.has(event.topic)) {
        reasons.push({ points: 1, text: `you RSVP’d to a past event about ${TOPICS[event.topic].short.toLowerCase()}` });
      }
      main.push({
        event,
        score: reasons.reduce((sum, reason) => sum + reason.points, 0),
        reason: reasons.length ? `Because ${reasons.slice(0, 2).map((reason) => reason.text).join(" and ")}` : ""
      });
    }
    // The input is already chronological, and stable sorting preserves that order for tied scores.
    main.sort((a, b) => b.score - a.score);
    return { main, exploration };
  }

  // ---------- chrome ----------
  const isReviewer = () => API.profile?.is_admin === true;
  const isHostAccount = () => API.profile?.role === "host";
  // Students suggest hosts; verified hosts refer other hosts (the invite names their org). Reviewers do neither.
  const referrerOrg = () => (API.profile?.role === "host" && ORG.cal ? calById(ORG.cal) : null);
  const canSuggestHost = () => !isReviewer() && (API.profile?.role !== "host" || referrerOrg()?.status === "verified");
  const canManageOwnSuggestions = () => Boolean(API.user && API.profile?.role === "student" && !isReviewer());
  const REVIEWER_BLOCKED_HOST_ROUTES = new Set(["/host/create", "/host/verify", "/host/plan"]);
  const NAV = {
    student: [["#/discover", "compass", "Discover"], ["#/calendars", "grid", "Organizations"], ["#/my", "cal", "My Events"]],
    org: [["#/host", "home", "Dashboard"], ["#/host/create", "plus", "Create event"], ["#/host/verify", "shield", "Verification"], ["#/host/plan", "chart", "Plan & insights"]]
  };
  const HOME = { student: "#/discover", org: "#/host" };
  const WHO = {
    student: { name: STUDENT.fullName || "Guest", id: API.user ? API.user.id : "guest" },
    org: { name: STUDENT.fullName || "Host", id: API.user ? API.user.id : "host" }
  };

  function topbar(path) {
    const reviewer = isReviewer();
    const hostAccount = !reviewer && isHostAccount();
    const hostView = S.role === "org";
    const navigation = reviewer && hostView ? NAV.org.slice(0, 1) : NAV[hostAccount ? "org" : S.role];
    const viewLabel = hostView ? "Student view" : reviewer ? "Host preview" : "For hosts";
    const viewSwitch = hostAccount ? "" : `<a class="btn ghost sm" href="${hostView ? HOME.student : HOME.org}">${viewLabel}</a>`;
    return `<header class="topbar"><div class="topbar-in"><a class="brand" href="${hostAccount ? HOME.org : HOME.student}"><img src="Logo.png?v=380x70" width="380" height="70" alt="Commons"></a><nav class="nav" aria-label="Main navigation">${navigation.map(([h,i,t]) => `<a href="${h}" title="${t}" aria-label="${t}" ${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'aria-current="page"':''} class="${(path===h.slice(1)||(h==="#/discover"&&path==="/"))?'on':''}">${ic(i)}<span>${t}</span></a>`).join('')}</nav>${reviewer?`<a class="btn ghost sm" href="#/admin">${ic('check')} Review</a>`:''}${viewSwitch}<a class="icon-btn" href="#/account" title="${API.user?'Your account':'Sign in'}" aria-label="${API.user?'Your account':'Sign in'}">${API.user?avatar(WHO[S.role],32):ic('user')}</a></div></header><div class="prototype-bar"><span class="prototype-label">Pilot · events from fictional sample organizations are marked “Sample”</span></div>`;
  }

  function logoMark() { return `<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 19V11a7 7 0 0 1 14 0v8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="11" r="2.4" fill="#fff"/></svg>`; }

  // ---------- routing ----------
  const routes = [
    [/^\/$/, discover],
    [/^\/onboarding$/, onboarding],
    [/^\/verify$/, verification],
    [/^\/sign-in$/, signInPage],
    [/^\/reset-request$/, passwordResetRequest],
    [/^\/account$/, verification],
    [/^\/admin$/, adminPage],
    [/^\/discover$/, discover],
    [/^\/event\/([\w-]+)$/, eventPage],
    [/^\/calendars$/, calendars],
    [/^\/calendars\/my-suggestions$/, myHostSuggestions],
    [/^\/calendar\/([\w-]+)$/, calendarPage],
    [/^\/my$/, myEvents],
    [/^\/host$/, hostDash],
    [/^\/host\/create$/, () => createEvent("org")],
    [/^\/host\/event\/([\w-]+)$/, hostInsights],
    [/^\/host\/verify$/, orgVerify],
    [/^\/host\/plan$/, hostPlan],
    [/^\/host\/report$/, hostReport]
  ];
  const ROLE_OF = (p) => p.startsWith("/host") ? "org" : null;

  // FEAT-016: one public contact address for students, hosts and partners (also the Zelle recipient and invite sender).
  const TEAM_EMAIL = "commons.team.mail@gmail.com";
  const siteFoot = () => `<footer class="site-foot"><span>Commons · a student pilot built at Yale</span><span>Questions, partnerships or a host to recommend: <a class="link" href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a></span></footer>`;
  function render() {
    const path = (location.hash || "#/").slice(1).split("?")[0] || "/";
    if (path === "/" && !API.user && window.CommonsLanding) { $("#app").innerHTML = window.CommonsLanding() + siteFoot(); window.scrollTo(0, 0); return; } // theme: signed-out landing (theme/landing.js)
    const forced = ROLE_OF(path); if (forced) S.role = forced;
    else if (isReviewer() || (S.role !== "student" && !/^\/(event|calendar)\//.test(path) && path !== "/")) S.role = "student";
    let html = `<div class="empty">Page not found. <a class="link" href="${HOME[S.role]}">Go home</a></div>`;
    if (isReviewer() && REVIEWER_BLOCKED_HOST_ROUTES.has(path)) {
      html = '<div class="empty"><h2>Host preview is read-only</h2><p>Use a separate host account to manage events and verification.</p><a class="link" href="#/host">Back to host preview</a></div>';
    } else {
      for (const [re, fn] of routes) { const m = path.match(re); if (m) { html = fn(...m.slice(1)); break; } }
    }
    $("#app").innerHTML = topbar(path) + `<main>${html}</main>` + siteFoot();
    document.querySelectorAll(".icon-btn[title]").forEach(el=>el.dataset.tooltip=el.title);
    const info = $(".exploration-info");
    if (info) {
      const button = $("button", info);
      const tooltip = $("#exploration-tooltip", info);
      const show = (open) => { tooltip.hidden = !open; };
      info.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") show(true);
      });
      info.addEventListener("pointerleave", () => {
        if (!button.matches(":focus-visible")) show(false);
      });
      button.addEventListener("focus", () => {
        if (button.matches(":focus-visible")) show(true);
      });
      button.addEventListener("blur", () => show(false));
      button.addEventListener("click", () => show(tooltip.hidden));
      button.addEventListener("keydown", (event) => {
        if (event.key === "Escape") show(false);
      });
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  window.addEventListener("scroll", () => { const t = $(".topbar"); if (t) t.classList.toggle("scrolled", scrollY > 4); });
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };
  const rerender = () => { const y = scrollY; render(); window.scrollTo(0, y); };

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2400); }
  function modal(html) { closeModal(); const d = document.createElement("div"); d.className = "modal-bg"; d.id = "modal"; d.innerHTML = `<div class="modal" role="dialog">${html}</div>`; d.addEventListener("click", (e) => { if (e.target === d) closeModal(); }); document.body.appendChild(d); }
  function closeModal() { const m = $("#modal"); if (m) m.remove(); }

  // ---------- ONBOARDING ----------
  const onboardingOrganizations = () => CALENDARS.filter((c) => c.id !== "commons" && c.status === "verified");

  function onboardingOrganizationRows(organizations) {
    if (!organizations.length) return '<div class="empty"><h3>No organizations found</h3><p>Try a different type or search.</p></div>';
    return organizations.map((c) => {
      const following = S.ob.follow.has(c.id);
      return `<div class="card flat row between"><div class="org">${logo(c)}<div><b>${esc(c.name)}</b><p class="small muted">${esc(c.kind)}</p></div></div><button class="btn sm" aria-label="${following ? "Unfollow" : "Follow"} ${esc(c.name)}" aria-pressed="${following}" data-act="obfollow" data-v="${c.id}">${following ? ic("check") + " Following" : "Follow"}</button></div>`;
    }).join("");
  }

  function updateOnboardingOrganizationResults() {
    const { orgSearch, orgType } = S.ob;
    const list = matchingOrganizations(onboardingOrganizations(), orgSearch, orgType);
    $("#onboardingOrgResults").innerHTML = onboardingOrganizationRows(list);
    $("#onboardingOrgStatus").textContent = `${list.length} organization${list.length === 1 ? "" : "s"} found`;
    $("#onboardingOrgReset").hidden = !orgSearch && orgType === "all";
  }

  function onboarding() {
    const o=S.ob;
    const next=(step,label='Continue')=>`<button class="btn primary" data-act="ob" data-v="${step}">${label} ${ic('chevR')}</button>`;
    const choice=(key,value,title,desc)=>`<button class="opt ${o[key]===value?'on':''}" data-act="obset" data-k="${key}" data-v="${value}" aria-pressed="${o[key]===value}"><span><b>${title}</b><small>${desc}</small></span>${o[key]===value?ic('check'):''}</button>`;
    const background=(key,label)=>`<fieldset class="background-choice"><legend>${label}</legend><div class="chips">${[['yes','Yes'],['no','No'],['','Prefer not to say']].map(([value,text])=>`<button class="chip ${(o[key]||'')===value?'on':''}" aria-pressed="${(o[key]||'')===value}" data-act="obset" data-k="${key}" data-v="${value}">${text}</button>`).join('')}</div></fieldset>`;
    let body='';
    if(o.step===1) {
      const locations = ["", ...US_STATES, "Outside the U.S."];
      if (o.state === "Other U.S. state") locations.push(o.state);
      const locationOptions = locations.map(state =>
        `<option value="${state}" ${o.state === state ? "selected" : ""}>${state || "Prefer not to say"}</option>`
      ).join("");
      body=`<h1>Start where you are.</h1><p class="muted">A few choices to find the people and events that fit you.</p><div class="stack"><label class="field">Your application stage</label>${choice('grade','Junior','Junior · building my list','Explore colleges, costs, and stories from current students.')}${choice('grade','Senior','Senior · getting ready to apply','Find application help, financial aid guidance, and visits.')}${choice('grade','Other','Still exploring','Browse without choosing a stage.')}<label class="field">Location <span class="small muted">Optional</span><select class="input" data-bind="ob.state">${locationOptions}</select></label></div>`;
    }
    if (o.step === 2) {
      const now = new Date();
      const availableCommunities = new Set(EVENTS
        .filter((event) => event.status === "published" && endTime(event) > now)
        .flatMap((event) => event.identities || []));
      const communities = Object.entries(STUDENT_COMMUNITIES).filter(([key]) =>
        key === "lgbtq" || key === "affinity" || o.communities.has(key) || availableCommunities.has(key));
      const academic = Object.entries(STUDENT_ACADEMIC_INTERESTS).map(([key, { label }]) => [key, label]);
      const chips = (options, selected, action) => options.map(([key, label]) =>
        `<button type="button" class="chip ${selected.has(key) ? "on" : ""}" aria-pressed="${selected.has(key)}" data-act="${action}" data-v="${key}">${esc(label)}</button>`
      ).join("");
      body = `<h1>What would help you most?</h1><p class="muted">Pick any topics. You can change these later.</p>
        <div class="onboarding-topics">${Object.entries(TOPICS).map(([key, t]) => `<button class="opt ${o.topics.has(key) ? "on" : ""}" data-act="obtopic" data-v="${key}" aria-pressed="${o.topics.has(key)}"><span>${t.label}</span>${o.topics.has(key) ? ic("check") : ic("plus")}</button>`).join("")}</div>
        <section class="card stack">
          <h3>A little more context · optional</h3><p class="small muted">These choices personalize your feed and stay private from hosts.</p>
          ${background("fg", "First in your family to go to college?")}
          ${background("fw", "Interested in support for students with financial need?")}
          <fieldset class="background-choice"><legend>Communities you'd like events for</legend>
            <div class="chips">${chips(communities, o.communities, "obcomm")}</div>
          </fieldset>
          <fieldset class="background-choice"><legend>Academic interests</legend>
            <div class="chips">${chips(academic, o.academicInterests, "obacademic")}</div>
            <p class="small muted">Pick subjects you want to explore, or choose “I'm not sure yet” for events about deciding what to study.</p>
          </fieldset>
        </section>`;
    }
    if (o.step === 3) {
      const available = onboardingOrganizations();
      const list = matchingOrganizations(available, o.orgSearch, o.orgType);
      const types = Object.entries(ORG_TYPES).filter(([key]) => available.some((c) => c.type === key));
      body = `<h1>Find your people.</h1><p class="muted">Follow colleges and organizations to see their events. Choose any—or none.</p>
        <div><div class="org-filters onboarding-org-filters">${organizationFilterControls({ search: o.orgSearch, type: o.orgType, searchId: "onboardingOrgSearch", filterKey: "onboardingOrgType", types })}
          <button id="onboardingOrgReset" class="btn ghost" type="button" data-act="obclearorg" ${!o.orgSearch && o.orgType === "all" ? "hidden" : ""}>Reset filters</button>
        </div><p id="onboardingOrgStatus" class="sr-only" role="status"></p><div id="onboardingOrgResults" class="stack-s">${onboardingOrganizationRows(list)}</div></div>
        <div class="card mist-card"><h3>Your feed, your way</h3><p class="small">${o.grade==='Other'?'Exploring college':esc(o.grade)+' year'} · ${o.topics.size} topics · ${o.follow.size} organizations</p><p class="small muted">You can browse now. Sign in to RSVP or send a question.</p></div>`;
    }
    return `<div class="ob onboarding-flow"><div class="row between"><p class="eyebrow">MAKE COMMONS YOURS · ${o.step} OF 3</p><a class="text-link small" href="#/discover">Skip for now</a></div><div class="steps" aria-label="Step ${o.step} of 3">${[1,2,3].map(i=>`<i class="${i<=o.step?'on':''}"></i>`).join('')}</div>${body}<div class="row between"><div>${o.step>1?`<button class="btn ghost" data-act="ob" data-v="${o.step-1}">${ic('chevL')} Back</button>`:''}</div>${o.step<3?next(o.step+1):'<button class="btn primary" data-act="obdone">Show my feed '+ic('chevR')+'</button>'}</div></div>`;
  }

  // ---------- DISCOVER ----------
  function filteredEvents(now) {
    let list = EVENTS.filter((e) => e.status === "published" && !e.cancelled && endTime(e) > now);
    if (S.search) list = list.filter(e => [e.title, TOPICS[e.topic].label, calById(e.cal).name, e.type, ...tagLabels(e, "decisions"), ...tagLabels(e, "identities"), ...tagLabels(e, "interests")].join(" ").toLowerCase().includes(S.search.toLowerCase()));
    ["decisions", "identities", "interests"].forEach((cat) => { if (S[cat] !== "all") list = list.filter((e) => (e[cat] || []).includes(S[cat])); });
    if (S.stage !== "all") list = list.filter((e) => (e.tags || []).includes(S.stage));
    if (S.etype !== "all") list = list.filter((e) => e.type === S.etype);
    if (S.host !== "all") list = list.filter((e) => hostTypeOfEvent(e) === S.host);
    if (S.topic !== "all") list = list.filter((e) => e.topic === S.topic);
    if (S.fmt === "recorded") list = list.filter((e) => e.recorded);
    if (S.fmt === "live") list = list.filter((e) => !e.recorded);
    if (S.src !== "all") list = list.filter((e) => (S.src === "external" ? e.source === "external" : e.source !== "external"));
    if (S.loc === "mine" && STUDENT.state) list = list.filter((e) => (e.regions || []).includes(STUDENT.state));
    if (S.pickDay) list = list.filter((e) => sameDay(evDate(e), S.pickDay));
    return list.sort((a, b) => evDate(a) - evDate(b));
  }
  function evCard(e, { showDate, reason } = {}) {
    const c = calById(e.cal), d = evDate(e);
    return `<a class="ev" href="#/event/${e.id}"><div><div class="time">${showDate ? fmtDay(d)+' · ' : ''}${fmtTime(d)} ${TZ} <span> / ${e.mins} MIN</span></div><h3>${esc(e.title)}</h3><div class="meta event-org">${logo(c,20)}<span class="org-name">${esc(c.name)}</span>${c.status === "verified" ? `<span title="Verified organization">${ic("shield")}</span>` : ""}</div><div class="event-foot">${typeTag(e.type)}<span class="row">${e.source==='external'?`<span title="Hosted externally">${ic('ext')}</span>`:''}${e.recorded?`<span title="Recording included">${ic('video')}</span>`:''}${S.registered.has(e.id)?badge('Going','check','success'):''}${e.demo?badge('Sample','flag','neutral'):''}${e.sponsored?badge('Sponsored','spark','warning'):''}</span></div>${reason?`<p class="small recommendation-reason">${ic("spark")} ${esc(reason)}</p>`:""}</div>${evCover(e)}</a>`;
  }

  function miniCal() {
    const [y, m] = S.calMonth; const first = new Date(y, m, 1); const start = first.getDay(); const days = new Date(y, m + 1, 0).getDate();
    const evDays = new Set(EVENTS.filter((e) => e.status === "published" && !e.cancelled && !e.past && e.start[0] === y && e.start[1] === m).map((e) => e.start[2]));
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
    const now = new Date();
    const { main, exploration } = discoverLists(filteredEvents(now), now);
    const renderCards = (entries) => entries.map(({ event, reason }) => evCard(event, { showDate: true, reason })).join("");
    const feed = exploration.length
      ? `${renderCards(main.slice(0, 2))}<section class="exploration-feed" aria-labelledby="exploration-title">
          <div class="exploration-heading">
            <h3 id="exploration-title">Worth a look</h3>
            <span class="exploration-info">
              <button class="icon-btn" type="button" aria-label="About Worth a look" aria-describedby="exploration-tooltip">${ic("info")}</button>
              <span id="exploration-tooltip" class="exploration-tooltip" role="tooltip" hidden>Explore up to two events that connect a topic you picked to a college decision you might want to learn more about.</span>
            </span>
          </div>${renderCards(exploration)}
        </section><hr>${renderCards(main.slice(2))}`
      : renderCards(main);
    const select = (key,label,options) => `<label class="compact-select"><span class="sr-only">${label}</span><select data-filter="${key}">${options.map(([v,l])=>`<option value="${v}" ${S[key]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
    const extra = ['stage','etype','fmt','host','src','loc'].filter(k=>S[k]!=='all').length;
    const active = S.topic!=='all'||S.decisions!=='all'||S.identities!=='all'||S.interests!=='all'||extra||S.pickDay||S.search||S.forYou;
    const tagSelect = (cat) => select(cat, EVENT_TAGS[cat].label, [['all', EVENT_TAGS[cat].any], ...Object.entries(EVENT_TAGS[cat].options)]);
    const myState = US_STATES.includes(STUDENT.state) ? STUDENT.state : '';
    const picks = [
      ...STUDENT.topics.map((key) => TOPICS[key]?.short),
      ...(STUDENT.academicInterests || []).map((key) => STUDENT_ACADEMIC_INTERESTS[key]?.label)
    ].filter(Boolean).map(esc).join(" · ");
    return `<section class="feed-heading"><div><p class="eyebrow">YOUR NEXT CHAPTER</p><h1>A little guidance.<br>A world of possibility.</h1><p class="muted">Find your people, your answers, and your next step.</p></div><div class="heading-art" aria-hidden="true"><div></div><i></i><b>GROW, TOGETHER.</b></div></section>
    <div class="personalization-bar"><span>${S.personalized ? `${ic("spark")} ${picks ? "Your picks: " + picks : "Your personalized feed"}` : "A feed that starts with you."}</span><a class="text-link" href="#/onboarding">${S.personalized?"Edit preferences":"Personalize my feed"} ${ic("chevR")}</a></div>
    <div class="grid2"><section><div class="feed-toolbar"><h2 class="feed-title">${S.forYou?'Events for you':'All events'}</h2><button class="icon-btn ${S.forYou?'selected':''}" data-act="foryou" aria-pressed="${S.forYou}" aria-label="Recommended for you" title="Recommended for you">${ic('spark')}</button></div>
    <div class="search-box">${ic('search')}<input id="feedSearch" aria-label="Search events or opportunities" placeholder="Search events, topics, or organizations" value="${esc(S.search)}"></div>
    <div class="filterbar">${select('topic','Topic',[['all','All topics'],...Object.entries(TOPICS).map(([k,t])=>[k,t.short])])+tagSelect('decisions')+tagSelect('identities')+tagSelect('interests')}<button class="btn ghost sm" data-act="morefilters" aria-expanded="${S.moreFilters}">${S.moreFilters?'Fewer filters':'More filters'}${extra?` (${extra})`:''}</button>${active?'<button class="btn ghost sm" data-act="clearf">Reset</button>':''}</div>
    ${S.moreFilters?`<div class="filterbar">${select('stage','Grade',[['all','Any grade'],...Object.entries(STAGES)])+select('etype','Format',[['all','Any format'],...EVENT_TYPES.map(t=>[t,t])])+select('fmt','Recording',[['all','Live or recorded'],['recorded','Recorded'],['live','Live only']])+select('host','Host type',[['all','Any host'],...Object.entries(HOST_TYPES)])+select('src','Where it is hosted',[['all','Any host site'],['commons','On Commons'],['external','External site']])+(myState?select('loc','State',[['all','Any state'],['mine','For '+esc(myState)]]):'')}</div>`:''}
    <div class="results-meta"><span>${main.length + exploration.length} events${S.pickDay?' · '+fmtDay(S.pickDay):''}</span><span>${S.forYou?'FOR YOU':'EXPLORE ALL'}</span></div>
    ${feed || '<div class="empty"><h3>No matches yet.</h3><p>Try another search or reset your filters.</p><button class="btn" data-act="clearf">Reset filters</button></div>'}</section>
    <aside class="stack">${!API.user?`<a href="#/verify" class="verify-banner">${ic('user')}<div><b>Sign in</b><p>RSVP and send questions to hosts.</p></div>${ic('chevR')}</a>`:''}${miniCal()}<div class="host-sidebar"><div class="row between"><h3>Following</h3><a class="icon-btn" href="#/calendars" title="Explore organizations" aria-label="Explore organizations">${ic('plus')}</a></div>${[...S.following].filter(id=>CALENDARS.some(c=>c.id===id)).map(calById).map(c=>`<a class="org host-mini" href="#/calendar/${c.id}">${logo(c,36)}<div><b>${esc(c.name)}</b><div class="sub">${EVENTS.filter(e=>e.cal===c.id&&!e.past&&e.status==='published').length} upcoming events</div></div></a>`).join('')}<a class="text-link" href="#/calendars">Explore organizations ${ic('chevR')}</a></div></aside></div>`;
  }

  // ---------- EVENT TAGS ----------
  const tagLabels = (e, cat) => (e[cat] || []).map((k) => EVENT_TAGS[cat].options[k]).filter(Boolean);
  const hostTypeOfEvent = (e) => hostTypeOf(calById(e.cal).type);
  function tagPills(e) {
    const labels = [...tagLabels(e, "decisions"), ...tagLabels(e, "identities"), ...tagLabels(e, "interests")];
    return labels.map((l) => `<span class="pill outline">${esc(l)}</span>`).join("");
  }
  function tagPicker(D, cat) {
    const t = EVENT_TAGS[cat], on = D[cat] || [];
    return `<div class="field">${t.label} <span class="small muted">Optional</span><div class="chips" style="margin:6px 0" role="group" aria-label="${t.label}">${Object.entries(t.options).map(([k, l]) => `<button type="button" class="chip ${on.includes(k) ? "on" : ""}" data-act="dtag" data-k="${cat}" data-v="${k}" aria-pressed="${on.includes(k)}">${esc(l)}</button>`).join("")}</div><span class="small muted">${t.hint}</span></div>`;
  }

  // ---------- REGIONS ----------
  // Events list the U.S. states they are most relevant to; an empty list means students anywhere.
  function regionLabel(list) {
    if (!list || !list.length) return "Students anywhere";
    return list.length <= 3 ? list.join(", ") : `${list.slice(0, 2).join(", ")} + ${list.length - 2} more states`;
  }
  function regionPill(e) {
    return (e.regions || []).length ? `<span class="pill outline" title="Most relevant to students in ${esc(e.regions.join(", "))}">${ic("pin")} For students in ${esc(regionLabel(e.regions))}</span>` : "";
  }
  function regionPicker(D) {
    const chosen = D.regions || [];
    return `<div class="field">Most relevant to students in<div class="chips" style="margin:6px 0">${chosen.length ? chosen.map((st) => `<button class="chip on" data-act="rmregion" data-v="${esc(st)}" aria-label="Remove ${esc(st)}">${esc(st)} ×</button>`).join("") : '<span class="small muted">Everywhere (default)</span>'}</div><select class="input" id="regionAdd" aria-label="Add a state"><option value="">Add a state…</option>${US_STATES.filter((st) => !chosen.includes(st)).map((st) => `<option value="${esc(st)}">${esc(st)}</option>`).join("")}</select><span class="small muted">Leave empty for events useful to students anywhere. Pick states only when the event is mainly for students there, like state aid, in-state admissions, or a local program.</span></div>`;
  }

  // ---------- NEXT STEP ----------
  // Every event points to one concrete action on an official site (Roadmap Theme 1, Project 2).
  function nextStepFor(e) {
    return e.nextStep || null;
  }
  function nextStepCard(e) {
    const n = nextStepFor(e); if (!n) return "";
    return `<section class="card stack next-step"><p class="eyebrow">YOUR NEXT STEP</p><h3>${esc(n.title)}</h3>${n.about ? `<p class="small muted">${esc(n.about)}</p>` : ""}${n.deadline ? `<p class="small"><b>Deadline:</b> ${esc(new Date(n.deadline + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }))}</p>` : ""}<div class="row"><a class="btn primary" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer" data-act="nextstep" data-v="${e.id}">${esc(n.label)} ${ic("ext")}</a></div><p class="xs muted">Opens the official site.</p></section>`;
  }

  // ---------- EVENT PAGE ----------
  const canAskQuestion = (event) => event?.status === "published" && !event.past
    && event.source !== "external" && !isReviewer() && !isHostAccount();

  function questionForm(eventId) {
    if (!S.questionDrafts.has(eventId)) {
      const key = "commons-preq-" + eventId;
      const text = sessionStorage.getItem(key) || "";
      sessionStorage.removeItem(key);
      S.questionDrafts.set(eventId, { text, error: "", invalid: false, sending: false });
    }
    const draft = S.questionDrafts.get(eventId);
    const length = questionLength(draft.text);
    return `<form id="event-question" data-event-id="${esc(eventId)}" class="card flat stack-s">
      <h3><label for="preq">Send a question ahead of time</label></h3>
      <p class="small muted">The host picks questions to answer live. Questions are reviewed before sharing.</p>
      <textarea class="input" id="preq" placeholder="e.g. Does applying for aid hurt my chances?" aria-describedby="preq-limit preq-count preq-error" aria-invalid="${draft.invalid}" ${draft.sending ? "readonly" : ""}>
${esc(draft.text)}</textarea>
      <div>
        <div class="row between small">
          <span class="muted" id="preq-limit">Up to ${QUESTION_MAX} characters</span>
          <span class="${length > QUESTION_MAX ? "error-text" : "muted"}" id="preq-count">${length} / ${QUESTION_MAX}</span>
        </div>
        <p class="question-error" id="preq-error" role="alert">${esc(draft.error)}</p>
      </div>
      <div><button class="btn" type="submit" ${draft.sending ? "disabled" : ""}>Submit</button></div>
    </form>`;
  }

  function updateQuestionForm(eventId, draft) {
    const form = $("#event-question");
    if (!form || form.dataset.eventId !== eventId) return;
    const input = $("#preq", form);
    const count = $("#preq-count", form);
    const length = questionLength(draft.text);
    count.textContent = `${length} / ${QUESTION_MAX}`;
    count.className = length > QUESTION_MAX ? "error-text" : "muted";
    $("#preq-error", form).textContent = draft.error;
    input.setAttribute("aria-invalid", String(draft.invalid));
    input.readOnly = draft.sending;
    $('button[type="submit"]', form).disabled = draft.sending;
  }

  async function submitQuestion(eventId, text) {
    if (!canAskQuestion(evById(eventId))) return;
    const draft = S.questionDrafts.get(eventId);
    if (!draft || draft.sending) return;
    draft.text = text;
    const body = text.trim();
    const length = questionLength(body);
    const excess = length - QUESTION_MAX;
    if (excess > 0) {
      draft.error = `Shorten your question by ${excess} ${excess === 1 ? "character" : "characters"}`;
    } else if (length < QUESTION_MIN) {
      draft.error = length ? `Enter at least ${QUESTION_MIN} characters.` : "Write a question first.";
    } else {
      draft.error = "";
    }
    draft.invalid = Boolean(draft.error);
    if (draft.invalid) {
      updateQuestionForm(eventId, draft);
      $("#preq").focus();
      return;
    }
    if (!API.user) {
      sessionStorage.setItem("commons-preq-" + eventId, text);
      verifyModal(eventId);
      return;
    }
    draft.sending = true;
    updateQuestionForm(eventId, draft);
    try {
      await API.askQuestion(eventId, body);
    } catch {
      draft.error = "Couldn't send your question. Try again.";
      draft.sending = false;
      updateQuestionForm(eventId, draft);
      return;
    }
    S.myQs.unshift({ event_id: eventId, body, status: "pending" });
    S.questionDrafts.delete(eventId);
    toast("Question sent for review · only you can see it until approved");
    if ($("#event-question")?.dataset.eventId === eventId) rerender();
  }

  function eventPage(id) {
    const e = evById(id); if (!e) return `<div class="empty">Event not found.</div>`;
    const unpublished = e.status !== "published";
    if (unpublished && (!isHostAccount() || e.cal !== ORG.cal)) return `<div class="empty">This event isn't published. <a href="#/discover">Browse events</a></div>`;
    const d = evDate(e); const cal = calById(e.cal); const speakers = e.speakers || [];
    const going = S.registered.has(e.id); const isHost = S.role !== "student";
    const hasSummary = e.past && Boolean(e.summary?.length);
    let reg;
    if (e.cancelled) {
      reg = `<div class="reg"><div class="reg-head" style="background:var(--amber-bg, #fff4e0);color:var(--amber, #8a5a00)">${ic("flag")} Cancelled by the host</div><div class="reg-body stack-s"><p class="small ink2">${e.cancelNote ? esc(e.cancelNote) : "This session won't happen as planned."}</p><p class="small muted">${going ? "Your RSVP is kept so you can see updates here." : "It no longer takes RSVPs."} <a class="link" href="#/discover">Find another event</a></p></div></div>`;
    } else if (e.past) {
      const heading = e.recordingUrl ? "Recording available" : hasSummary ? "Summary available" : "Past event";
      const recording = e.recordingUrl
        ? `<a class="btn primary block" href="${esc(e.recordingUrl)}" target="_blank" rel="noopener noreferrer">${ic("play")}Watch recording ${ic("ext")}</a>`
        : `<p class="small muted">${e.noRecordingYet ? "Recording pending." : "Recording unavailable."}</p>`;
      reg = `<div class="reg"><div class="reg-head">${heading}</div><div class="reg-body stack-s"><p class="small ink2">This event happened on ${fmtDay(d)}.</p>${recording}</div></div>`;
    } else if (going) reg = `<div class="reg"><div class="reg-head" style="background:var(--green-bg);color:var(--green)">${ic("check")} You're registered</div><div class="reg-body stack-s">
        <p class="small ink2">${e.joinUrl ? "Join from this page when it starts." : "The host adds the join link here before the event."}${e.recorded ? " Can't make it? The summary will be here afterward." : ""}</p>
        ${e.joinUrl ? `<a class="btn primary block" href="${esc(e.joinUrl)}" target="_blank" rel="noopener noreferrer">${ic("video")}Join link ${ic("ext")}</a>` : ""}
        <div class="row"><button class="btn sm" data-act="ics" data-v="${e.id}">${ic("cal")}Add to calendar</button><button class="btn sm" data-act="invite" data-v="${e.id}">${ic("link")}Copy event link</button><button class="btn sm ghost" data-act="unreg" data-v="${e.id}">Cancel RSVP</button></div></div></div>`;
    else if (e.source === "external") reg = `<div class="reg"><div class="reg-head">Registration on the host's site</div><div class="reg-body"><p class="small ink2">${esc(cal.name)} runs this event on their own site.</p><button class="btn primary block" style="margin-top:12px" data-act="extreg" data-v="${e.id}">Register on ${esc((e.externalUrl || "").replace(/^https?:\/\//, "").split("/")[0])} ${ic("ext")}</button><button class="btn block" style="margin-top:8px" data-act="ics" data-v="${e.id}">${ic("cal")}Add to calendar</button></div></div>`;
    else reg = `<div class="reg"><div class="reg-head">Registration</div><div class="reg-body"><p class="small ink2">Free. Join online from any device.${e.recorded ? " Recorded for anyone who can't attend live." : ""}</p><button class="btn primary block" style="margin-top:12px" data-act="reg" data-v="${e.id}">RSVP</button><p class="xs muted" style="margin-top:8px">${e.going} students going${API.user ? "" : " · free account needed to RSVP"}</p></div></div>`;

    const rec = hasSummary ? `<div id="rec" class="card"><h3>Summary</h3><p class="xs muted" style="margin:2px 0 10px">Written by the host${e.views ? ` · ${e.views.toLocaleString()} views` : ""}</p><ul class="prose" style="margin:0;padding-left:18px">${e.summary.map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}</ul></div>` : "";

    const [verification, ...verificationDetails] = cal.verify.split(/\s+·\s+/);
    const verificationNote = verificationDetails.length ? `${verification} (${verificationDetails.join(", ")})` : verification;
    const verifyBox = `<details class="trust">
      <summary>${ic("shield")}<span>Trust details</span></summary>
      <ul>
        ${cal.status === "verified" ? `<li>Organization verified by Commons${verificationNote ? `. ${esc(verificationNote)}` : ""}</li>` : ""}
        <li>${e.sponsored ? `Sponsored by ${esc(e.sponsor)} — sponsor segment is last and labeled` : "No sponsor"}</li>
        <li>Group event (no private messaging with attendees)</li>
      </ul>
    </details>`;

    return `<div class="ed">
      <div class="ed-left stack">${evCover(e)}
        <div><p class="section-title">Presented by</p><a class="org" href="#/calendar/${cal.id}">${logo(cal)}<div><div class="nm">${esc(cal.name)}</div><div class="sub">${esc(cal.kind)}</div></div></a>
          ${!isHost ? `<button class="btn sm block" style="margin-top:10px" data-act="follow" data-v="${cal.id}">${S.following.has(cal.id) ? "Following" : "Follow calendar"}</button>` : ""}</div>
        ${speakers.length ? `<div><p class="section-title">Speakers</p><div class="people">${speakers.map((m) => `<div class="org">${avatar(m, 32)}<div><div class="nm">${esc(m.name)}</div><div class="sub">${esc([m.school, m.year].filter(Boolean).join(" · "))}</div>${(m.tags || []).length ? `<div class="row" style="gap:4px;margin-top:4px">${m.tags.map((t) => `<span class="pill outline" style="font-size:11px">${esc(t)}</span>`).join("")}</div>` : ""}</div></div>`).join("")}</div></div>` : ""}
        <div class="small muted">${ic("users")} ${e.going} going${e.views ? ` · ${e.views.toLocaleString()} recording views` : ""}</div>
      </div>
      <div class="stack" style="gap:20px">
        ${e.rejected ? `<div>${badge("Rejected", "flag", "warning")}</div>` : ""}
        <div class="row" style="gap:6px">${e.demo ? badge("Sample event", "flag", "neutral") : ""}${regionPill(e)}${topicPill(e.topic)}${tagPills(e)}${typeTag(e.type)}${sourcePill(e)}${e.sponsored ? `${badge("Sponsored · "+e.sponsor,"spark","warning")}` : ""}</div>
        <h1>${esc(e.title)}</h1>
        <div class="stack-s" style="gap:12px">
          <div class="fact"><span class="ic date"><small>${MON[d.getMonth()]}</small><b>${d.getDate()}</b></span><div><b>${fmtLongDay(d)}</b><div class="small muted">${fmtTime(d)} – ${fmtTime(endTime(e))} ${TZ}</div></div></div>
          <div class="fact"><span class="ic">${ic("video")}</span><div><b>${e.source === "external" ? "Online · on host's site" : "Online on Commons"}</b><div class="small muted">${e.recorded || e.recordingUrl ? "Live + recorded" : "Live only — not recorded"}</div></div></div>
        </div>
        ${unpublished ? "" : reg}${rec}
        ${verifyBox}
        <div><h3>About this event</h3><div class="prose" style="margin-top:8px"><p>${esc(e.about)}</p></div></div>
        ${nextStepCard(e)}
        ${canAskQuestion(e) ? questionForm(id) : ""}
        ${S.myQs.filter(q=>q.event_id===e.id).map(q=>`<div class="card"><p>${esc(q.body)}</p><span class="small muted">${q.status==="approved"?ic("check")+" Sent to the host":q.status==="rejected"?"Not shared · please keep personal details out":ic("clock")+" Awaiting review · only visible to you"}</span></div>`).join("")}
      </div></div>`;
  }

  // ---------- CALENDARS ----------
  function calendars() {
    const list = matchingOrganizations(CALENDARS.filter((c) => c.status === "verified"), S.orgSearch, S.orgType);
    return `<div class="page-head"><div><p class="eyebrow">GOOD PEOPLE. OPEN DOORS.</p><h1>Partner organizations</h1><p class="muted">Find the people and programs that can help you move forward.</p></div>${canSuggestHost() ? `<div class="row"><button class="btn" data-act="suggesthost">${ic("plus")}${referrerOrg() ? "Refer a host" : "Suggest a host"}</button>${canManageOwnSuggestions() ? '<a class="btn ghost" href="#/calendars/my-suggestions">My host suggestions</a>' : ""}</div>` : ""}</div>
    <div class="org-filters">${organizationFilterControls({ search: S.orgSearch, type: S.orgType, searchId: "orgSearch", filterKey: "orgType" })}${S.orgType!=="all"||S.orgSearch?'<button class="btn ghost" data-act="clearorg">Reset</button>':''}</div>
    <p class="results-meta" role="status">${list.length} organization${list.length===1?'':'s'}</p><div class="host-board">${list.map(c=>`<article class="host-card"><a href="#/calendar/${c.id}"><div class="org-cover">${ORG_DETAILS[c.id]?.photo?stockPhoto(ORG_DETAILS[c.id].photo):cover(c.id,c.tone,c.kind)}</div><div class="org-card-body"><div class="row between">${logo(c,44)}<span class="org-verified" title="${esc(c.verify)}">${badge('Verified','shield','success')}</span></div><p class="eyebrow">${esc(c.kind)}</p><h2>${esc(c.name)}</h2><p class="muted small">${esc(c.blurb)}</p><div class="host-counts"><span>${EVENTS.filter(e=>e.cal===c.id&&!e.past&&e.status==='published').length} events</span>${ic('chevR')}</div></div></a><div class="org-card-footer"><button class="btn block ${S.following.has(c.id)?'':'primary'}" data-act="follow" data-v="${c.id}">${ic(S.following.has(c.id)?'check':'plus')}${S.following.has(c.id)?'Following':'Follow organization'}</button></div></article>`).join('')}</div>${!list.length?'<div class="empty"><h3>No organizations found</h3><p>Try a different type or search.</p><button class="btn" data-act="clearorg">Reset filters</button></div>':''}`;
  }

  const SUGGESTION_PAGE_SIZE = 20;
  const canWithdrawSuggestion = (status) => status === "queued" || status === "failed";
  const SUGGESTION_STATUS = {
    queued: "Waiting to send", sending: "Invite in progress", emailed: "Invite sent",
    duplicate: "Already suggested", skipped: "Skipped", failed: "Invite failed", withdrawn: "Withdrawn"
  };
  function myHostSuggestions() {
    if (!canManageOwnSuggestions()) return '<div class="empty">Sign in with a student account to see your host suggestions.</div>';
    if (!S.mySugg) {
      const request = S.mySugg = {};
      API.myHostSuggestions(S.mySuggPage, SUGGESTION_PAGE_SIZE)
        .then(rows => { request.rows = rows; }).catch(error => { request.error = error.message; })
        .finally(() => { if (S.mySugg === request) rerender(); });
    }
    const { rows, error } = S.mySugg;
    const header = '<a class="text-link" href="#/calendars">Back to Organizations</a><div class="page-head"><h1>My host suggestions</h1><button class="btn" data-act="mysuggrefresh">Refresh</button></div>';
    if (error) return `${header}<p class="host-error" role="alert">${esc(error)}</p>`;
    if (!rows) return `${header}<p role="status">Loading suggestions…</p>`;
    const list = rows.slice(0, SUGGESTION_PAGE_SIZE).map(row => `<article class="card stack-s"><div class="row between"><h2>${esc(row.org_name)}</h2>${badge(SUGGESTION_STATUS[row.status] || row.status, "clock", "neutral")}</div><p class="small muted">Submitted ${esc(new Date(row.created_at).toLocaleDateString())}</p>${canWithdrawSuggestion(row.status) ? `<div><button class="btn sm" data-act="sgwithdraw" data-v="${esc(row.id)}">Withdraw</button></div>` : ""}</article>`).join("");
    const previous = S.mySuggPage ? '<button class="btn" data-act="mysuggpage" data-v="-1">Previous</button>' : "";
    const next = rows.length > SUGGESTION_PAGE_SIZE ? '<button class="btn" data-act="mysuggpage" data-v="1">Next</button>' : "";
    return `${header}<div class="stack">${list || '<p class="empty">No suggestions on this page.</p>'}${previous || next ? `<nav class="row" aria-label="Suggestion pages">${previous}${next}</nav>` : ""}</div>`;
  }

  function calendarPage(id) {
    const c = calById(id); if (!c) return `<div class="empty">Not found.</div>`;
    const [bg, fg, ac] = TONES[c.tone] || TONES.ink;
    const up = EVENTS.filter((e) => e.cal === id && !e.past && !e.cancelled && e.status === "published").sort((a, b) => evDate(a) - evDate(b));
    const past = EVENTS.filter((e) => e.cal === id && e.past && !e.cancelled && e.status === "published");
    const own = !isReviewer() && S.role === "org" && id === ORG.cal && calById(id).status === "verified";
    return `<div class="partner-banner">${ORG_DETAILS[c.id]?.photo?stockPhoto(ORG_DETAILS[c.id].photo):cover(c.id,c.tone,c.kind)}</div>
      <div class="partner-identity"><div class="partner-avatar">${logo(c,72)}</div><div>${own ? `<a class="btn" href="#/host/create">${ic("plus")}Create event</a>` : S.role === "student" ? `<button class="btn ${S.following.has(id)?'':'primary'}" data-act="follow" data-v="${id}">${ic(S.following.has(id)?'check':'plus')}${S.following.has(id)?'Following':'Follow organization'}</button>` : ''}</div></div>
      <div class="grid2"><div class="stack" style="gap:20px"><div><h1>${esc(c.name)}</h1><p class="ink2" style="margin-top:6px">${esc(c.blurb)}</p><div class="row" style="margin-top:10px">${c.status === "verified" ? verifiedMark("Organization verified") : ""}<span class="small muted">· ${c.followers.toLocaleString()} followers</span></div></div>
        <div><p class="section-title">Upcoming</p>${up.length ? up.map((e) => evCard(e, { showDate: true, why: false })).join("") : `<div class="empty">No upcoming events.</div>`}</div>
        ${past.length ? `<div><p class="section-title">Past events</p><div class="cols2">${past.map(pastEventCard).join("")}</div></div>` : ""}
      </div><div class="stack sticky">
        <div class="card flat"><p class="section-title">About this organization</p><p class="small ink2">${esc(c.kind)}</p>${c.status === "verified" && c.verify ? `<p class="small muted" style="margin-top:6px">${esc(c.verify)}</p>` : ""}</div></div></div>`;
  }

  // ---------- MY EVENTS ----------
  function myEvents() {
    const regs = [...S.registered].map(evById).filter(Boolean).sort((a, b) => evDate(a) - evDate(b));
    return `<div class="page-head"><div><h1>My Events</h1><p class="muted">Events you've RSVP'd to.</p></div>${regs.length ? `<button class="btn" data-act="icsall">${ic("cal")}Add all to your calendar</button>` : ""}</div>
    <div class="grid2"><div class="stack" style="gap:24px">
      <div><p class="section-title">Registered · ${regs.length}</p>${regs.length ? regs.map((e) => evCard(e, { showDate: true, why: false })).join("") : `<div class="empty">${API.user ? "You haven't RSVP'd to anything yet." : "Sign in to see your RSVPs."} <a class="link" href="#/discover">Find an event</a></div>`}</div>
    </div>
    <div class="stack sticky"><div class="card flat"><p class="small ink2"><b>Can't attend live?</b> If the host records an event, the recording and summary appear on its event page.</p></div>
    </div></div>`;
  }
  // ---------- VERIFICATION ----------
  const RESET_EMAIL_GUIDANCE = "Reset emails come from commons.team.mail@gmail.com and can take up to 5 minutes. Check your spam folder if you don’t see the email.";

  function signInPage() {
    S.auth.mode = "signin";
    history.replaceState(null, "", "#/verify");
    return verification();
  }

  function passwordResetRequest() {
    return `<div class="verification-page"><section class="verification-card stack">
      <h1>Reset your password</h1>
      <p class="muted">Enter the email you use to sign in to Commons.</p>
      <form id="password-reset-request" class="stack">
        <label class="field">Email<input class="input" name="email" type="email" autocomplete="email" required value="${esc(S.auth.f.authEmail || "")}"></label>
        <button class="btn primary block" type="submit">Send reset link</button>
      </form>
      <div class="card flat"><p id="reset-request-status" class="small muted" role="status">${RESET_EMAIL_GUIDANCE}</p></div>
      <a class="text-link" href="#/sign-in">Back to sign in</a>
    </section></div>`;
  }

  async function requestPasswordReset(form) {
    const button = $('button[type="submit"]', form);
    if (button.disabled) return;
    const status = $("#reset-request-status");
    button.disabled = true;
    status.textContent = "Sending…";
    let timer;
    try {
      const email = form.elements.email.value.trim().toLowerCase();
      const deadline = new Promise((resolve) => { timer = setTimeout(resolve, 15000); });
      await Promise.race([API.requestPasswordReset(email), deadline]);
    } catch {
      // The same response covers unknown accounts, rate limits, and delivery errors.
    } finally {
      clearTimeout(timer);
      status.textContent = `If a Commons account exists for that email, look for a reset link. ${RESET_EMAIL_GUIDANCE}`;
      button.disabled = false;
    }
  }

  function verification() {
    const A = S.auth;
    if (API.user) {
      const p = API.profile || {};
      const status = p.verification === "verified" ? badge("Student status verified", "shield", "success")
        : p.verification === "rejected" ? badge("Student status could not be verified", "flag", "warning")
        : p.verification === "pending" ? badge("Student verification pending", "clock", "warning") : "";
      const hostLine = isReviewer() ? `<p class="muted">Commons Reviewer</p><a class="btn" href="#/admin">Open Review</a><a class="btn ghost" href="#/host">Open host preview</a>` : p.role === "host" ? `<p class="muted">Host account${ORG.cal ? " · " + esc(calById(ORG.cal).name) : ""}</p><a class="btn" href="#/host">Go to host workspace</a>` : `${status ? `<div>${status}</div>` : ""}<p class="small muted">You can RSVP and send questions to hosts.${p.verification === "pending" ? (/^counselor:/i.test(p.verify_method || "") ? " We emailed your counselor to confirm you're a student, usually within two school days. You can keep using Commons meanwhile." : " The Commons team reviews student status manually, usually within a day.") + ` Questions: <a class="link" href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a>` : ""}</p><a class="btn" href="#/onboarding">Edit your preferences</a>`;
      return `<div class="verification-page"><section class="verification-card stack"><div class="verification-icon">${ic("user")}</div><p class="eyebrow">YOUR ACCOUNT</p><h1>${esc(p.full_name || "Welcome")}</h1><p class="muted">${esc(API.user.email)}</p>${hostLine}${S.verifyAfter ? `<button class="btn primary block" data-act="verifyfinish">Continue to your event</button>` : ""}<button class="btn ghost" data-act="signout">Sign out</button></section></div>`;
    }
    const host = A.role === "host", signup = A.mode === "signup";
    if (A.sent) return `<div class="verification-page"><section class="verification-card stack"><div class="verification-icon">${ic("inbox")}</div><p class="eyebrow">ONE LAST STEP</p><h1>Check your inbox.</h1><p class="muted">We sent a confirmation link to your email. Open it on this device, then sign in.</p><button class="btn" data-act="authmode" data-v="signin">I've confirmed · sign in</button></section></div>`;
    const field = (id, label, type, ph, extra = "") => `<label class="field">${label}<input class="input" id="${id}" type="${type}" placeholder="${ph}" value="${type === "password" ? "" : esc(A.f[id] || "")}" ${extra}></label>`;
    const studentFields = signup && !host ? `${field("authName", "Your name", "text", "First and last name", 'autocomplete="name"')}${field("authSchool", "High school", "text", "e.g. Lincoln High School")}<div class="verification-options"><button class="opt ${A.method === "email" ? "on" : ""}" data-act="authmethod" data-v="email">${ic("inbox")}<span><b>School email</b><small>Sign up with your school address</small></span></button><button class="opt ${A.method === "counselor" ? "on" : ""}" data-act="authmethod" data-v="counselor">${ic("users")}<span><b>Counselor confirmation</b><small>Provide a counselor contact for manual review</small></span></button></div>${A.method === "counselor" ? field("authCounselor", "Counselor's email", "email", "counselor@school.org") : ""}` : "";
    const hostFields = signup && host ? `${field("authName", "Your name", "text", "First and last name", 'autocomplete="name"')}<p class="small muted">Use your work email on your organization's domain. You'll verify the organization next.</p>` : "";
    return `<div class="verification-page"><section class="verification-card stack"><div class="verification-icon">${ic(host ? "cal" : "shield")}</div><p class="eyebrow">${host ? "FOR HOSTS" : "A COMMUNITY BUILT ON TRUST"}</p><h1>${signup ? (host ? "Create a host account." : "Join Commons. It's free.") : "Welcome back."}</h1><p class="muted">${host ? "Colleges, campus groups, and access nonprofits host free events for students." : "Browse without an account. Sign up to RSVP and send questions to hosts."}</p>
      <div class="tabs" role="tablist"><button class="${signup ? "on" : ""}" data-act="authmode" data-v="signup">Create account</button><button class="${!signup ? "on" : ""}" data-act="authmode" data-v="signin">Sign in</button></div>
      ${studentFields}${hostFields}${field("authEmail", signup && !host && A.method === "email" ? "School email" : signup && host ? "Work email" : "Email", "email", host ? "you@organization.org" : signup && A.method === "email" ? "you@school.org" : "you@example.com", 'autocomplete="email"')}${field("authPassword", "Password", "password", signup ? "At least 8 characters" : "", `autocomplete="${signup ? "new-password" : "current-password"}"`)}
      <p id="authError" class="error-text" role="alert">${esc(A.error)}</p>
      <button class="btn primary block" data-act="authsubmit" ${A.busy ? "disabled" : ""}>${A.busy ? "One moment…" : signup ? "Create account" : "Sign in"} ${ic("chevR")}</button>
      ${signup ? "" : '<a class="text-link" href="#/reset-request">Forgot password?</a>'}
      <button class="btn ghost" data-act="authrole" data-v="${host ? "student" : "host"}">${host ? "I'm a student" : "I host events for students"}</button>
      ${!host ? `<p class="small muted">${ic("lock")} Commons reviews student status separately from email confirmation. You can RSVP and send questions after signing in. Background questions are optional and never shared with hosts individually.</p>` : ""}</section></div>`;
  }
  function pastEventCard(e) {
    const cal = calById(e.cal);
    const recording = e.recordingUrl ? badge("Recording available", "play", "success")
      : e.noRecordingYet ? badge("Recording pending", "clock", "warning")
        : badge("Recording unavailable", "video", "neutral");
    return `<a class="card stack-s" href="#/event/${e.id}" style="padding:12px">${evCover(e).replace('class="cover"', 'class="cover" style="aspect-ratio:16/9"')}<div class="row" style="gap:6px">${topicPill(e.topic)}${recording}</div><b>${esc(e.title)}</b><span class="xs muted">${esc(cal.name)} · ${fmtDay(evDate(e))} · ${e.mins} min${e.views ? ` · ${e.views.toLocaleString()} views` : ""}</span></a>`;
  }

  // ---------- ORG HOST: DASHBOARD ----------
  // ---------- PARTNER PLAN ----------
  // Plan status lives in org_plans (private to the org and the Commons team), never on student-facing pages.
  const PARTNER_PRICE = "$2,000 / year";
  // FEAT-012: the paid spring pilot. Paid by Zelle to the team inbox; the team records it on the Review page.
  const PILOT = { price: "$25", amount: 25, until: "2027-06-30", untilLabel: "June 30, 2027",
    includes: ["The full Partner report through June 30, 2027: every event side by side, trends, audience interests and unmet needs, with CSV export", "Hands-on setup: we help you draft, tag and publish your first session", "Hosting stays free, with the same review and verification as every host"] };
  function planFor(orgId) {
    if (!orgId) return null;
    if (!S.plan || S.plan.org_id !== orgId) {
      if (S.plan?.loading !== orgId) { S.plan = { org_id: orgId, loading: orgId }; API.orgPlan(orgId).then((p) => { S.plan = p; rerender(); }).catch((err) => { S.plan = { org_id: orgId, plan: "community", error: err.message }; rerender(); }); }
      return null;
    }
    return S.plan.loading ? null : S.plan;
  }
  const isPartner = (p) => p && p.plan === "partner" && (!p.active_until || p.active_until >= new Date().toISOString().slice(0, 10));
  const fmtDate = (d) => new Date(d + (d.length === 10 ? "T12:00:00" : "")).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  function hostPlanLabel() { const p = planFor(ORG.cal); return isPartner(p) ? (p.offer === "pilot" ? "Partner pilot (spring)" : "Partner (annual)") : "Community (free)"; }
  const previewOrganization = () => CALENDARS.find((c) => c.id === "demo-host" && c.demo && c.status === "verified");
  const previewUnavailable = () => '<div class="empty"><h2>Host preview is unavailable</h2><p>The verified Commons Demo College is missing.</p><a class="link" href="#/discover">Back to student view</a></div>';

  function hostGate() {
    if (!API.user) { S.auth.role = "host"; return verification(); }
    if (isReviewer()) return previewOrganization() ? null : previewUnavailable(); // Commons team: read-only host preview
    if (API.profile && API.profile.role === "student") return studentCannotHost();
    if (!ORG.cal) return orgVerify();
    if (calById(ORG.cal).status !== "verified") return orgVerify();
    return null;
  }
  function hostDash() {
    const preview = isReviewer();
    const gate = preview ? null : hostGate();
    if (gate) return gate;
    const cal = preview ? previewOrganization() : calById(ORG.cal);
    if (!cal) return previewUnavailable();
    const mine = EVENTS.filter((e) => e.cal === cal.id);
    const state=e=>e.cancelled?['Cancelled','flag','warning']:e.pending?['In review','clock','warning']:e.rejected?['Rejected','flag','warning']:e.past?['View reach','chart','neutral']:['Published','check','neutral'];
    const rows=list=>list.map(e=>`<a class="workspace-event" href="#/host/event/${e.id}"><span class="workspace-thumb">${evCover(e)}</span><div><h3>${esc(e.title)}</h3><p class="small muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ${TZ} · ${e.going} RSVPs</p></div>${badge(...state(e))}${ic('chevR')}</a>`).join('')||'<p class="muted">No events yet.</p>';
    const upcoming = mine.filter((e) => !e.past);
    return `<div class="page-head">
      <div><p class="eyebrow">${preview ? "COMMONS REVIEWER" : "HOST WORKSPACE"}</p>
        <h1>${preview ? "Host preview" : "Good guidance starts here."}</h1>
        <p class="muted">${esc(cal.name)}${preview ? " · Read-only preview" : ""}</p>
      </div>
      ${preview ? "" : `<div class="row">${canSuggestHost() ? `<button class="btn" data-act="suggesthost">${ic("plus")}Refer a host</button>` : ""}<a class="btn primary" href="#/host/create">${ic("plus")}${S.draft ? "Continue draft" : "Create event"}</a></div>`}
    </div>
    ${preview ? "" : `<div class="flow-strip"><span>${ic("check")} 1. Organization verified</span><span>2. Create an event with a next step</span><span>3. Commons reviews it</span><span>4. See who you reached</span></div>`}
    <div class="grid2"><div class="stack">
      <section class="card stack"><div class="row between"><h2>Upcoming & in review</h2><span class="small muted">${upcoming.length} event${upcoming.length === 1 ? "" : "s"}</span></div>${rows(upcoming)}</section>
      <section class="card stack"><h2>Past events</h2>${rows(mine.filter((e) => e.past))}</section>
    </div><aside class="stack">
      <section class="card stack"><div class="row between"><h3>${preview ? "Demo organization" : "Your organization"}</h3>${ic("shield")}</div>
        ${badge("Organization verified", "shield", "success")}<p class="small muted">${cal.verify ? `${esc(cal.verify)}. ` : ""}Every event is still reviewed before students see it.</p>
      </section>
      ${preview ? `<section class="card stack"><p class="eyebrow">PARTNER REPORT</p><p class="small muted">Commons Demo College is on the Partner plan.</p><a class="text-link" href="#/host/report">Open Partner report ${ic("chevR")}</a></section>` : `<section class="card stack"><p class="eyebrow">YOUR PLAN</p><h3>${hostPlanLabel()}</h3>${isPartner(planFor(ORG.cal)) ? `<p class="small muted">Cross-event reporting is on.</p><a class="text-link" href="#/host/report">Open Partner report ${ic("chevR")}</a>` : `<p class="small muted">Hosting and per-event reach are free.</p>`}<a class="text-link" href="#/host/plan">Plan & insights ${ic("chevR")}</a></section>`}
      <a class="text-link" href="#/calendar/${cal.id}">View public organization page ${ic("chevR")}</a>
    </aside></div>`;
  }
  function newDraft(mode) {
    return {mode,title:'Finding your essay story',type:'Workshop',topic:'apps',date:'2027-04-08',time:'18:00',mins:60,recorded:true,source:'hosted',url:'',joinUrl:'',about:'',sponsored:false,sponsor:'',cover:'library-group',audience:'Juniors and seniors',regions:[],decisions:[],identities:[],interests:[],resourceTitle:'',resourceKind:'Guidance program',resourceUrl:'',resourceAbout:'',resourceAction:'Learn more',policy:false};
  }
  function hostDraftErrors(D) {
    const errors=[];
    if(!D.title.trim()) errors.push('Add an event name.');
    if(!D.about.trim()) errors.push('Describe what students will learn.');
    if(!D.date || !D.time || !Number.isFinite(new Date(...dtArr(D)).getTime()) || new Date(...dtArr(D))<=TODAY) errors.push('Choose a future date and time.');
    if(!Number.isFinite(+D.mins)||+D.mins<15||+D.mins>240) errors.push('Use a duration between 15 and 240 minutes.');
    if(D.sponsored&&!D.sponsor.trim()) errors.push('Name the sponsor.');
    if(D._step>=2) {
      if(!D.resourceTitle.trim()) errors.push('Add a next step for students.');
      if(!validHostUrl(D.resourceUrl)) errors.push('Use a complete https:// link for the next step.');
    }
    if(D.joinUrl&&D.joinUrl.trim()&&!validHostUrl(D.joinUrl.trim())) errors.push('Use a complete https:// join link, or leave it blank.');
    return errors;
  }
  function validHostUrl(value) {try {const u=new URL(value);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password;}catch{return false;}}
  function createEvent(mode) {
    const gate = hostGate(); if (gate) return gate;
    if(!S.draft||S.draft.mode!==mode){S.draft=newDraft(mode);S.hostStep=1;S.hostError='';}
    const D=S.draft, step=S.hostStep;
    const field=(key,label,type='text')=>`<label class="field">${label}<input class="input" type="${type}" data-bind="draft.${key}" value="${esc(D[key])}" ${key==='mins'?'min="15" max="240"':''}></label>`;
    const select=(key,label,values)=>`<label class="field">${label}<select class="input" data-bind="draft.${key}">${values.map(([v,l])=>`<option value="${esc(v)}" ${D[key]===v?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
    let body='';
    if(step===1) body=`<section class="card stack"><h2>What are you bringing to students?</h2>${field('title','Event name')}<div class="cols2">${select('type','Format',EVENT_TYPES.map(t=>[t,t]))}${select('topic','Topic',Object.entries(TOPICS).map(([k,t])=>[k,t.short]))}</div><div class="cols3">${field('date','Date','date')}${field('time','Start time (your time zone)','time')}${field('mins','Duration (minutes)','number')}</div>${select('audience','Who is this for?',[['Juniors and seniors','Juniors and seniors'],['Juniors','Juniors'],['Seniors','Seniors']])}<div class="field">Host type<div class="small" style="margin-top:6px"><b>${esc(HOST_TYPES[hostTypeOf(calById(ORG.cal).type)])}</b> <span class="muted">· from your verified organization</span></div></div>${tagPicker(D,'decisions')}${tagPicker(D,'identities')}${tagPicker(D,'interests')}${regionPicker(D)}<label class="field">What will students learn?<textarea class="input" data-bind="draft.about" placeholder="Give students a clear reason to join.">${esc(D.about)}</textarea></label>${field('joinUrl','Join link (Zoom, Meet, etc.) · optional, shown only to students who RSVP','url')}<p class="small muted">Online · moderated group session</p></section>`;
    if(step===2) body=`<section class="card stack"><h2>Give your event a face.</h2><p class="small muted">Choose a cover from the demo photo library.</p><div class="cover-choices">${[['library-group','Community'],['study-group','Workshop'],['campus-group','Campus']].map(([img,label])=>`<button class="cover-choice ${D.cover===img?'selected':''}" aria-pressed="${D.cover===img}" data-act="dset" data-k="cover" data-v="${img}">${stockPhoto(img)}<span>${label} ${D.cover===img?ic('check'):''}</span></button>`).join('')}</div></section><section class="card stack"><h2>The next step for students</h2><p class="small muted">Required. One concrete action students can take right after the session, on an official site.</p>${select('resourceKind','Resource type',['Guidance program','Cultural center','Scholarship','Guide'].map(t=>[t,t]))}${field('resourceTitle','Resource title')}${field('resourceUrl','Official link (https://)','url')}<label class="field">Short description<textarea class="input" data-bind="draft.resourceAbout" placeholder="What will students find here?">${esc(D.resourceAbout)}</textarea></label>${select('resourceAction','Link label',[['Learn more','Learn more'],['Apply on official site','Apply on official site'],['Explore the center','Explore the center']])}</section><section class="card stack"><h3>Recording & disclosure</h3><label class="row"><input type="checkbox" data-act="dtog" data-k="recorded" ${D.recorded?'checked':''}> Make a recording available afterward</label><label class="row"><input type="checkbox" data-act="dtog" data-k="sponsored" ${D.sponsored?'checked':''}> Includes a sponsored segment</label>${D.sponsored?field('sponsor','Sponsor name')+'<p class="small muted">Students see a Sponsored label. The sponsor segment must come last.</p>':''}</section>`;
    if(step===3) body=`<section class="card stack"><p class="eyebrow">READY FOR REVIEW</p><h2>${esc(D.title)}</h2><p>${esc(D.about)}</p><div class="flow-strip"><span>${esc(D.date)} · ${esc(D.time)} ${TZ}</span><span>${esc(D.mins)} minutes</span><span>${esc(D.audience)}</span><span>${esc(regionLabel(D.regions))}</span>${['decisions','identities','interests'].flatMap(c=>(D[c]||[]).map(k=>`<span>${esc(EVENT_TAGS[c].options[k])}</span>`)).join('')}</div><p class="small">${D.recorded?'Recording planned':'Live session only'} · ${D.sponsored?'Sponsored by '+esc(D.sponsor):'No sponsored segment'}</p>${D.resourceTitle?`<div class="card sunk stack-s"><p class="eyebrow">HOST RESOURCE · ${esc(D.resourceKind)}</p><h3>${esc(D.resourceTitle)}</h3><p class="small muted">${esc(D.resourceAbout)}</p><p class="small host-url">${esc(D.resourceUrl)}</p><span class="small">Button: ${esc(D.resourceAction)}</span></div>`:''}</section><section class="card stack"><h3>Student access comes first</h3><label class="row policy-check"><input type="checkbox" data-act="dtog" data-k="policy" ${D.policy?'checked':''}><span>I confirm this is a moderated group event, core guidance is available without buying a product, and any sponsor segment is labeled and comes last.</span></label><p class="small muted">Submission sends this event to Commons review. It will not appear in the student feed yet.</p></section>`;
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE · STEP ${step} OF 3</p><h1>Create an event</h1><p class="muted">${['Details first. A clear invitation goes a long way.','Add an image and a useful next step.','Check the student experience before submitting.'][step-1]}</p></div><span class="pill outline">${hostPlanLabel()}. Hosting included.</span></div><div class="flow-strip">${['Event details','Cover & resources','Preview & submit'].map((t,i)=>`<span ${step===i+1?'aria-current="step" class="strong"':''}>${i+1}. ${t}</span>`).join('')}</div><div class="grid2"><div class="stack">${body}${S.hostError?`<p class="host-error" role="alert">${esc(S.hostError)}</p>`:''}<div class="row between"><a class="btn ghost" href="#/host">Save draft & exit</a><div class="row">${step>1?`<button class="btn" data-act="hoststep" data-v="${step-1}">Back</button>`:''}${step<3?`<button class="btn primary" data-act="hoststep" data-v="${step+1}">Continue ${ic('chevR')}</button>`:'<button class="btn primary" data-act="publish">Submit for review</button>'}</div></div><p class="small muted">Drafts stay while this tab is open; reloading clears them.</p></div><aside class="stack"><section class="card host-preview"><div class="host-preview-cover">${stockPhoto(D.cover)}</div><div class="stack"><p class="eyebrow">STUDENT PREVIEW</p>${typeTag(D.type)}<h2>${esc(D.title)||'Your event title'}</h2><p class="small muted">${esc(D.date)} · ${esc(D.time)} ${TZ}</p><p>${esc(D.about)||'Your session description appears here.'}</p>${D.sponsored?badge('Sponsored · '+D.sponsor,'flag','warning'):badge('Verified organization','shield','success')}</div></section><section class="card stack"><h3>No hosting charge</h3><p class="small muted">Your plan affects reporting tools, not permission to host. Review standards are the same for every organization.</p></section></aside></div>`;
  }
  function dtArr(D) { const [y, m, d] = (D.date || "2027-04-08").split("-").map(Number); const [h, mi] = (D.time || "18:00").split(":").map(Number); return [y, m - 1, d, h, mi]; }
  function dateArr(s) { const [y, m, d] = (s || "2027-04-14").split("-").map(Number); return [y, m - 1, d]; }

  async function publish() {
    if (isReviewer()) return;
    const D=S.draft;if(!D||S.publishing)return;
    D._step=3;const errors=hostDraftErrors(D);
    if(!D.policy)errors.push('Confirm the student-access guidelines.');
    if(errors.length){S.hostError=errors.join(' ');rerender();return;}
    S.publishing=true;
    try {
      const ev = await API.submitEvent({org_id:ORG.cal,title:D.title.trim(),event_type:D.type,topic:D.topic,about:D.about.trim(),starts_at:new Date(...dtArr(D)).toISOString(),mins:+D.mins,recorded:D.recorded,source:'hosted',join_url:(D.joinUrl||'').trim()||null,audience:D.audience==='Juniors'?['junior']:D.audience==='Seniors'?['senior']:['junior','senior'],sponsored:D.sponsored,sponsor:D.sponsored?D.sponsor.trim():null,regions:D.regions||[],decisions:D.decisions||[],identities:D.identities||[],interests:D.interests||[],cover:D.cover,next_step_title:D.resourceTitle.trim(),next_step_about:D.resourceAbout.trim()||null,next_step_url:D.resourceUrl.trim(),next_step_label:D.resourceAction});
      EVENTS.push(ev);
      S.draft=null;S.hostStep=1;S.hostError='';toast('Submitted for review · hidden from students until approved');go('#/host/event/'+ev.id);
    } catch(err) { S.hostError='Could not submit: '+err.message; rerender(); }
    finally { S.publishing=false; }
  }

  // ---------- ORG HOST: INSIGHTS ----------
  function hostInsights(id) {
    const preview = isReviewer();
    const gate = preview ? null : hostGate();
    if (gate) return gate;
    const organization = preview ? previewOrganization()?.id : ORG.cal;
    if (preview && !organization) return previewUnavailable();
    const e=evById(id);if(!e||e.cal!==organization)return '<div class="empty">Event not found.</div>';
    const previewLinkLabel = e.status === "published" ? "View student event page"
      : e.rejected && !preview ? "Preview rejected event" : "";
    if(!S.stats[id]) { S.stats[id]='loading'; Promise.all([API.eventStats(id),API.hostQuestions(id)]).then(([st,qs])=>{S.stats[id]=st||{};S.hostQs[id]=qs||[];rerender();}).catch(err=>{S.stats[id]={error:err.message};rerender();}); }
    const st=S.stats[id]==='loading'?null:S.stats[id], qs=S.hostQs[id]||[];
    const pct=(a,b)=>b?Math.round(a*100/b)+'%':'—';
    const statusBlock = preview ? "" : e.pending?`<section class="card stack"><h2>Submitted. We’ll take it from here.</h2><p class="muted">Hidden from students while Commons reviews the event, its next step, and any sponsor disclosure.</p><div class="status">${[['Submitted','Your event and next step are saved.'],['In review','Commons checks the student experience.'],['Published','Appears in the feed after approval.']].map(([t,d],i)=>`<div class="st ${i===0?'done':i===1?'now':''}"><span class="n">${i===0?ic('check'):''}</span><div><b>${t}</b><p class="small muted">${d}</p></div></div>`).join('')}</div></section>`:e.rejected?`<section class="card"><h2>Rejected</h2><p class="muted">Commons couldn't publish this event. Check the guidelines and submit a new version.</p></section>`:'';
    const reach = !st?'<p class="muted">Loading…</p>':st.error?`<p class="host-error">${esc(st.error)}</p>`:`<div class="cols3">${[['RSVPs',e.demo?e.going:st.rsvps],['New to you',pct(st.new_to_host,st.answered_heard)],['Next-step clicks',st.next_step_clicks]].map(([t,n])=>`<div class="stat"><span class="label">${t}</span><b>${n}</b></div>`).join('')}</div><p class="small muted">“New to you” = students who answered “No” when asked at RSVP whether they had heard of your organization before (${st.answered_heard} answered). Totals only — never individual students.</p>${preview || isPartner(planFor(ORG.cal)) ? `<a class="text-link" href="#/host/report">Compare all your events in the Partner report ${ic("chevR")}</a>` : `<a class="text-link" href="#/host/plan">Compare across events with the Partner plan ${ic("chevR")}</a>`}`;
    const qList = `<section class="card stack"><h3>Questions sent ahead</h3>${qs.length?qs.map(q=>`<div class="card flat"><p>${esc(q.body)}</p><span class="xs muted">${q.status==='approved'?'Reviewed':'Awaiting Commons review'}</span></div>`).join(''):'<p class="small muted">No questions yet.</p>'}</section>`;
    return `<a class="text-link" href="#/host">${ic('chevL')} ${preview ? "Back to host preview" : "Your events"}</a><div class="page-head"><div><p class="eyebrow">${preview ? "HOST PREVIEW · READ-ONLY" : "EVENT OVERVIEW"}</p><h1>${esc(e.title)}</h1><p class="muted">${fmtDay(evDate(e))} · ${fmtTime(evDate(e))} ${TZ}</p></div>${badge(e.cancelled?'Cancelled':e.pending?'In review':e.rejected?'Rejected':e.past?'Completed':'Published',e.pending?'clock':e.rejected||e.cancelled?'flag':'check',e.pending||e.rejected||e.cancelled?'warning':'success')}</div><div class="grid2"><div class="stack">${statusBlock}${preview ? '' : manageEventCard(e)}<section class="card stack"><h2>${preview ? "Event reach" : "Your event's reach"}</h2>${reach}${previewLinkLabel?`<a class="text-link" href="#/event/${e.id}">${previewLinkLabel} ${ic('chevR')}</a>`:''}</section>${qList}</div><aside class="stack"><section class="card stack"><p class="eyebrow">NEXT STEP FOR STUDENTS</p>${e.nextStep?`<h3>${esc(e.nextStep.title)}</h3><p class="small host-url">${esc(e.nextStep.url)}</p>`:'<p class="small muted">None</p>'}</section>${preview ? "" : `<section class="card stack"><p class="eyebrow">YOUR PLAN</p><h3>${hostPlanLabel()}</h3><p class="small muted">Per-event reach is free. Partner adds reporting across events.</p><a class="text-link" href="#/host/plan">View plan ${ic('chevR')}</a></section>`}</aside></div>`;
  }

  // FEAT-006: host edits logistics (no re-review) and cancels. Title, description, speakers, next step and sponsor go through the team.
  function manageEventCard(e) {
    if (e.rejected) return "";
    if (e.cancelled) return `<section class="card stack"><p class="eyebrow">CANCELLED</p><p class="small">${e.cancelNote ? esc(e.cancelNote) : "You cancelled this event."}</p><p class="small muted">Students who RSVP'd see a cancelled notice on the event page. It's out of the feed and takes no new RSVPs. To run it again, create a new event.</p></section>`;
    const join = e.past ? "" : `<li>${e.joinUrl ? `Join link: <span class="host-url">${esc(e.joinUrl)}</span>` : "<b>No join link yet.</b> Students see “the host adds the join link here before the event.”"}</li>`;
    const after = e.past ? `<li>${e.recordingUrl ? `Recording: <span class="host-url">${esc(e.recordingUrl)}</span>` : "No recording link yet."}</li><li>${e.summary?.length ? `Summary: ${e.summary.length} point${e.summary.length === 1 ? "" : "s"}` : "No summary yet."}</li>` : "";
    return `<section class="card stack"><div class="row between"><h2>Manage event</h2><div class="row"><button class="btn sm" data-act="evedit" data-v="${esc(e.id)}">${ic("edit")}Edit details</button>${e.past ? "" : `<button class="btn sm ghost" data-act="evcancel" data-v="${esc(e.id)}">Cancel event</button>`}</div></div><ul class="small stack-s" style="margin:0;padding-left:18px">${join}${after}</ul><p class="xs muted">Time, length, links, recap and tags update right away. To change the title, description, speakers or next step, email <a class="link" href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a> so we can review it.</p></section>`;
  }
  function eventEditModal(e) {
    const d = evDate(e), pad = (n) => String(n).padStart(2, "0");
    const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const checks = (name, options, on) => `<div class="chips" style="flex-wrap:wrap">${Object.entries(options).map(([k, l]) => `<label class="chip ${on.includes(k) ? "on" : ""}" style="cursor:pointer"><input type="checkbox" name="${name}" value="${esc(k)}" ${on.includes(k) ? "checked" : ""} style="margin-right:6px">${esc(l)}</label>`).join("")}</div>`;
    modal(`<form class="stack" id="evEditForm" data-id="${esc(e.id)}" novalidate><div class="row between"><p class="eyebrow">EDIT EVENT</p><button type="button" class="modal-x" data-act="closemodal" aria-label="Close">${ic("x")}</button></div><h2>${esc(e.title)}</h2>
      <div class="cols2"><label class="field"><span>Starts (${TZ})</span><input class="input" id="eeStart" type="datetime-local" value="${local}"></label><label class="field"><span>Length (minutes)</span><input class="input" id="eeMins" type="number" min="15" max="480" step="5" value="${e.mins}"></label></div>
      <label class="field"><span>Join link <span class="muted">· shown to students who RSVP'd</span></span><input class="input" id="eeJoin" type="url" placeholder="https://zoom.us/j/…" value="${esc(e.joinUrl || "")}"></label>
      <label class="field"><span>Recording link <span class="muted">· after the event</span></span><input class="input" id="eeRec" type="url" placeholder="https://…" value="${esc(e.recordingUrl || "")}"></label>
      <label class="field"><span>Summary <span class="muted">· one takeaway per line, up to 5</span></span><textarea class="input" id="eeSummary" rows="4" placeholder="What should students who missed it know?">${esc((e.summary || []).join("\n"))}</textarea></label>
      <div class="field"><span>Audience</span>${checks("eeAud", STAGES, e.audience?.length ? e.audience : ["junior", "senior"])}</div>
      ${["decisions", "identities", "interests"].map((cat) => `<div class="field"><span>${EVENT_TAGS[cat].label} <span class="muted">· ${esc(EVENT_TAGS[cat].hint)}</span></span>${checks("ee_" + cat, EVENT_TAGS[cat].options, e[cat] || [])}</div>`).join("")}
      <p class="error-text" id="eeErr" role="alert"></p>
      <div class="row"><button class="btn primary" type="submit" id="eeSave">Save changes</button><button class="btn ghost" type="button" data-act="closemodal">Close</button></div></form>`);
  }
  async function saveEventEdit(form) {
    const e = evById(form.dataset.id), err = $("#eeErr"), btn = $("#eeSave");
    const val = (id) => ($("#" + id)?.value || "").trim();
    const picked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);
    const start = val("eeStart"), mins = Number(val("eeMins")), joinUrl = val("eeJoin"), recordingUrl = val("eeRec");
    const summary = val("eeSummary").split("\n").map((s) => s.trim()).filter(Boolean);
    const audience = picked("eeAud");
    err.textContent = "";
    if (!start || isNaN(new Date(start))) { err.textContent = "Pick a date and time."; return; }
    if (!(mins >= 15 && mins <= 480)) { err.textContent = "Length must be 15 to 480 minutes."; return; }
    if (joinUrl && !/^https:\/\//i.test(joinUrl)) { err.textContent = "Join link must start with https://"; return; }
    if (recordingUrl && !/^https:\/\//i.test(recordingUrl)) { err.textContent = "Recording link must start with https://"; return; }
    if (summary.length > 5 || summary.some((s) => s.length > 300)) { err.textContent = "Summary: up to 5 lines of 300 characters."; return; }
    if (!audience.length) { err.textContent = "Pick at least one audience."; return; }
    btn.disabled = true; btn.textContent = "Saving…";
    try {
      await API.updateEvent(e.id, { startsAt: new Date(start).toISOString(), mins, joinUrl, recordingUrl, summary, audience,
        decisions: picked("ee_decisions"), identities: picked("ee_identities"), interests: picked("ee_interests"), regions: e.regions || [] });
      closeModal(); toast("Event updated"); rerender();
    } catch (x) { err.textContent = x.message || "Couldn't save."; btn.disabled = false; btn.textContent = "Save changes"; }
  }
  function cancelEventModal(e) {
    modal(`<form class="stack" id="evCancelForm" data-id="${esc(e.id)}" novalidate><div class="row between"><p class="eyebrow">CANCEL EVENT</p><button type="button" class="modal-x" data-act="closemodal" aria-label="Close">${ic("x")}</button></div><h2>Cancel “${esc(e.title)}”?</h2>
      <p class="small muted">${e.going} student${e.going === 1 ? "" : "s"} RSVP'd. They'll see a cancelled notice on the event page; it leaves the feed and takes no new RSVPs. This can't be undone.</p>
      <label class="field"><span>Note to students <span class="muted">· optional</span></span><input class="input" id="ecNote" maxlength="300" placeholder="e.g. Our speaker is sick. We'll repost a new date soon."></label>
      <p class="error-text" id="ecErr" role="alert"></p>
      <div class="row"><button class="btn primary" type="submit" id="ecSave">Cancel event</button><button class="btn ghost" type="button" data-act="closemodal">Keep it</button></div></form>`);
  }
  async function saveEventCancel(form) {
    const btn = $("#ecSave"); btn.disabled = true; btn.textContent = "Cancelling…";
    try { await API.cancelEvent(form.dataset.id, ($("#ecNote")?.value || "").trim()); closeModal(); toast("Event cancelled"); rerender(); }
    catch (x) { $("#ecErr").textContent = x.message || "Couldn't cancel."; btn.disabled = false; btn.textContent = "Cancel event"; }
  }

  // FEAT-008: counselor confirmation is handled by whoever is on review duty from the team inbox.
  // The email asks the counselor to confirm enrollment only; nothing about the student's background is shared.
  function counselorLink(s) {
    const m = /^counselor:\s*(\S+@\S+)$/i.exec(s.method || "");
    if (!m) return "";
    const who = s.name || "a student", school = s.school ? ` at ${s.school}` : "";
    const subject = `Quick enrollment check for ${who}`;
    const body = `Hi,\n\n${who} signed up for Commons, a free college-guidance events feed for high-school juniors and seniors built by a team of Yale students, and listed you as their school counselor.\n\nCould you reply to confirm they're currently a student${school}? A one-line "yes" is plenty. We don't need any other information.\n\nThank you,\nThe Commons team\n${TEAM_EMAIL}`;
    return `<div class="row"><a class="btn sm" href="mailto:${encodeURIComponent(m[1])}?cc=${encodeURIComponent(TEAM_EMAIL)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">${ic("inbox")}Email counselor</a><span class="xs muted">Approve once they reply from a school address.</span></div>`;
  }

  // ---------- ADMIN (Commons team review) ----------
  function adminPage() {
    if (!API.profile || !API.profile.is_admin) return '<div class="empty">Commons team only.</div>';
    if (!S.adminQ) { S.adminQ = 'loading'; API.adminQueue().then(q => { S.adminQ = q; rerender(); }).catch(err => { S.adminQ = { error: err.message }; rerender(); }); }
    const Q = S.adminQ === 'loading' ? null : S.adminQ;
    if (!Q) return '<div class="empty">Loading review queue…</div>';
    if (Q.error) return `<div class="empty">${esc(Q.error)}</div>`;
    const btns = (kind, id, yes, no) => `<div class="row"><button class="btn sm primary" data-act="review" data-k="${kind}" data-v="${esc(id)}" data-d="${yes}">Approve</button><button class="btn sm ghost" data-act="review" data-k="${kind}" data-v="${esc(id)}" data-d="${no}">Reject</button></div>`;
    const sec = (title, list, row) => `<section class="card stack"><h2>${title} · ${list.length}</h2>${list.length ? list.map(row).join('') : '<p class="small muted">Nothing waiting.</p>'}</section>`;
    return `<div class="page-head"><div><p class="eyebrow">COMMONS TEAM</p><h1>Review queue</h1><p class="muted">Approve organizations, events, students, and advance questions.</p></div><button class="btn" data-act="adminreload">Refresh</button></div><div class="stack">
      ${sec('Organizations', Q.orgs, o => `<div class="card flat stack-s"><b>${esc(o.name)}</b><span class="small muted">${esc(o.kind || '')} · domain ${esc(o.domain)} · applied as ${esc(o.email || '')}${o.website ? ' · ' + esc(o.website) : ''}</span>${btns('org', o.id, 'verified', 'rejected')}</div>`)}
      ${sec('Events', Q.events, e => `<div class="card flat stack-s"><b>${esc(e.title)}</b><span class="small muted">${esc(e.org)} · ${new Date(e.starts_at).toLocaleString()} · next step ${esc(e.next_step_url || 'none')}${e.sponsored ? ' · sponsored by ' + esc(e.sponsor) : ''}</span>${btns('event', e.id, 'published', 'rejected')}</div>`)}
      ${sec('Students', Q.students, s => `<div class="card flat stack-s"><b>${esc(s.name || s.email)}</b><span class="small muted">${esc(s.email)}${s.school ? ' · ' + esc(s.school) : ''}${s.method ? ' · ' + esc(s.method) : ''}</span>${counselorLink(s)}${btns('student', s.id, 'verified', 'rejected')}</div>`)}
      ${sec('Partner plan requests', Q.plans || [], r => `<div class="card flat stack-s"><div class="row between"><b>${esc(r.org)}</b><span class="xs muted">${esc(new Date(r.requested_at).toLocaleDateString())}</span></div><span class="small muted">${esc(r.kind || r.type || "")} · ${r.offer === "pilot" ? `Spring pilot · ${PILOT.price} by Zelle` : `${PARTNER_PRICE} · invoice outside the app`}${r.email ? ` · ${esc(r.email)}` : ""}</span>${r.note && r.note !== "Spring pilot" ? `<p class="small">“${esc(r.note)}”</p>` : ""}<div class="row">${r.offer === "pilot" ? `<button class="btn sm primary" data-act="paymodal" data-v="${esc(r.org_id)}" data-d="${esc(r.org)}">Record Zelle payment</button>` : `<button class="btn sm primary" data-act="setplan" data-v="${esc(r.org_id)}" data-d="partner">Activate for 1 year</button>`}<button class="btn sm ghost" data-act="setplan" data-v="${esc(r.org_id)}" data-d="community">Decline</button></div></div>`)}
      ${paymentsSection()}
      ${sec('Questions', Q.questions, q => `<div class="card flat stack-s"><p>${esc(q.body)}</p><span class="small muted">${esc(q.event)}</span>${btns('question', q.id, 'approved', 'rejected')}</div>`)}
      ${suggestionsSection()}
    </div>`;
  }
  // ---------- PAYMENTS (FEAT-012) ----------
  function paymentsSection() {
    if (!S.payments) { S.payments = "loading"; API.payments().then((r) => { S.payments = r; rerender(); }).catch((err) => { S.payments = { error: err.message }; rerender(); }); }
    const L = S.payments;
    if (L === "loading") return '<section class="card stack"><h2>Payments</h2><p class="small muted">Loading…</p></section>';
    if (L.error) return `<section class="card stack"><h2>Payments</h2><p class="small muted">${esc(L.error)}</p></section>`;
    const total = L.reduce((t, x) => t + Number(x.amount), 0);
    const goal = 100, pct = Math.min(100, Math.round((total * 100) / goal));
    return `<section class="card stack"><div class="row between"><h2>Payments · $${total.toFixed(2).replace(/\.00$/, "")} received</h2><div class="row"><button class="btn sm" data-act="paycsv">${ic("download")}CSV</button><button class="btn sm primary" data-act="paymodal">Record a payment</button></div></div>
      <p class="small muted">Zelle to ${TEAM_EMAIL}. Course goal: $${goal} from real hosts by Dec 21 (not teammates, friends or family).</p>
      <div class="hbar" title="$${total} of $${goal}"><span class="hbar-label">Toward $${goal}</span><span class="hbar-track"><span class="hbar-fill" style="width:${Math.max(2, pct)}%"></span></span><span class="hbar-n">${pct}%</span></div>
      ${L.length ? `<div class="report-table-wrap"><table class="report-table"><thead><tr><th scope="col">Received</th><th scope="col">Payer</th><th scope="col">Organization</th><th scope="col" class="num">Amount</th><th scope="col"></th></tr></thead><tbody>${L.map((x) => `<tr><td>${esc(fmtDate(x.received_on))}</td><th scope="row">${esc(x.payer_name)}${x.note ? `<span class="xs muted"> · ${esc(x.note)}</span>` : ""}</th><td>${esc((x.org_id && CALENDARS.find((c) => c.id === x.org_id)?.name) || x.payer_org || "—")}</td><td class="num">$${Number(x.amount).toFixed(2)}</td><td class="num"><button class="btn sm ghost" data-act="paydelete" data-v="${x.id}">Remove</button></td></tr>`).join("")}</tbody></table></div>` : '<p class="small muted">No payments recorded yet.</p>'}</section>`;
  }
  function confirmDelete(el) { if (el.dataset.confirm) return true; el.dataset.confirm = "1"; el.textContent = "Click again to remove"; return false; }
  function paymentModal(orgId, orgName) {
    const orgs = CALENDARS.filter((c) => c.id !== "commons").sort((a, b) => a.name.localeCompare(b.name));
    modal(`<form class="stack" id="payForm" novalidate><div class="row between"><p class="eyebrow">RECORD A PAYMENT</p><button type="button" class="modal-x" data-act="closemodal" aria-label="Close">${ic("x")}</button></div><h2>${orgName ? esc(orgName) : "Zelle payment received"}</h2>
      <p class="small muted">Record only money that has arrived. Payments must come from real hosts, not teammates, friends or family.</p>
      ${orgId ? `<input type="hidden" id="payOrg" value="${esc(orgId)}">` : `<label class="field"><span>Organization on Commons <span class="muted">· optional</span></span><select class="input" id="payOrg"><option value="">Not on Commons yet</option>${orgs.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select></label><label class="field"><span>Organization name if not listed</span><input class="input" id="payPayerOrg" maxlength="160" placeholder="e.g. Yale Y-IEEE"></label>`}
      <label class="field"><span>Who paid (name on the Zelle payment)</span><input class="input" id="payName" maxlength="120" autocomplete="off"></label>
      <div class="cols2"><label class="field"><span>Amount ($)</span><input class="input" id="payAmount" type="number" min="1" step="0.01" value="${PILOT.amount}"></label><label class="field"><span>Received on</span><input class="input" id="payDate" type="date" value="${new Date().toLocaleDateString("en-CA")}"></label></div>
      <label class="field"><span>Note <span class="muted">· optional</span></span><input class="input" id="payNote" maxlength="500" placeholder="e.g. Zelle memo, what they said about the offer"></label>
      <label class="small" style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="payActivate" ${orgId ? "checked" : ""} style="flex:none;margin-top:2px"> <span>Turn on the spring pilot for this organization (Partner report through ${PILOT.untilLabel})</span></label>
      <p class="error-text" id="payErr" role="alert"></p>
      <div class="row"><button class="btn primary" type="submit" id="paySend">Save payment</button><button class="btn ghost" type="button" data-act="closemodal">Cancel</button></div></form>`);
    $("#payName").focus();
  }
  async function savePayment() {
    const v = (id) => ($("#" + id)?.value || "").trim(), err = $("#payErr"), btn = $("#paySend");
    const p = { org: v("payOrg"), payerOrg: v("payPayerOrg"), payer: v("payName"), amount: Number(v("payAmount")), date: v("payDate"), note: v("payNote"), activate: $("#payActivate")?.checked };
    err.textContent = "";
    if (p.payer.length < 2) { err.textContent = "Add the payer's name."; return; }
    if (!(p.amount > 0)) { err.textContent = "Add the amount received."; return; }
    if (!p.org && !p.payerOrg) { err.textContent = "Pick the organization or type its name."; return; }
    if (p.activate && !p.org) { err.textContent = "Pick the organization on Commons to turn the pilot on."; return; }
    btn.disabled = true; btn.textContent = "Saving…";
    try { await API.recordPayment(p); closeModal(); S.payments = null; S.adminQ = null; toast(p.activate ? "Payment saved and pilot turned on" : "Payment saved"); rerender(); }
    catch (e) { err.textContent = e.message || "Couldn't save."; btn.disabled = false; btn.textContent = "Save payment"; }
  }

  function suggestionsSection() {
    if (!S.adminSugg) {
      const request = S.adminSugg = {};
      API.hostSuggestions(S.adminSuggPage, SUGGESTION_PAGE_SIZE)
        .then(rows => { request.rows = rows; }).catch(error => { request.error = error.message; })
        .finally(() => { if (S.adminSugg === request) rerender(); });
    }
    const { rows, error } = S.adminSugg;
    if (error) return `<section class="card stack"><h2>Host suggestions</h2><p class="small muted">${esc(error)}</p></section>`;
    if (!rows) return '<section class="card stack"><h2>Host suggestions</h2><p class="small muted">Loading…</p></section>';
    const L = rows.slice(0, SUGGESTION_PAGE_SIZE);
    const tone = { queued: "warning", failed: "warning", emailed: "success" };
    const open = L.filter(x => canWithdrawSuggestion(x.status)).length;
    const row = (x) => {
      const referrer = x.referrer_role === "host" ? (calById(x.referrer_org)?.name || "A host on Commons") : null;
      const mail = `mailto:${encodeURIComponent(x.contact_email)}?cc=${encodeURIComponent(TEAM_EMAIL)}&subject=${encodeURIComponent(inviteSubject(x.org_name, referrer))}&body=${encodeURIComponent(inviteText(x.org_name, x.contact_name, referrer))}`;
      const claim = x.manual_claim;
      const action = (label, value, claimId) => `<button class="btn sm" data-act="sgmanage" data-v="${esc(x.id)}" data-d="${value}"${claimId ? ` data-claim="${esc(claimId)}"` : ""}>${label}</button>`;
      let actions = "";
      if (canWithdrawSuggestion(x.status)) {
        actions = `<div class="row"><button class="btn sm primary" data-act="sgsend" data-v="${esc(x.id)}">Send invite</button>${action("Email it myself", "claim")}${action("Skip", "skip")}</div>`;
      } else if (x.status === "skipped") {
        actions = `<div>${action("Reopen", "reopen")}</div>`;
      } else if (x.status === "sending" && claim) {
        actions = `<p class="small muted">Manual email claimed by ${esc(claim.reviewer_name)} on ${esc(new Date(claim.claimed_at).toLocaleString())}.</p><div class="row">${claim.claimed_by === API.user?.id ? `<a class="btn sm" href="${esc(mail)}">Open email draft</a>` : ""}${action("Mark emailed", "emailed", claim.claim_id)}${action("Release claim", "release", claim.claim_id)}</div>`;
      }
      return `<div class="card flat stack-s"><div class="row between"><b>${esc(x.org_name)}</b>${badge(SUGGESTION_STATUS[x.status] || x.status, x.status === "emailed" ? "check" : "clock", tone[x.status] || "neutral")}</div><span class="small muted">${referrer ? "Referred by " + esc(referrer) : "Student suggestion"} · ${x.contact_name ? esc(x.contact_name) + " · " : ""}${esc(x.contact_email)}${x.website ? " · " + esc(x.website) : ""} · ${new Date(x.created_at).toLocaleDateString()}${x.emailed_at ? " · emailed " + new Date(x.emailed_at).toLocaleDateString() : ""}</span>${x.note ? `<p class="small">“${esc(x.note)}”</p>` : ""}${x.error ? `<p class="small error-text">${esc(x.error)}</p>` : ""}${actions}</div>`;
    };
    const previous = S.adminSuggPage ? '<button class="btn" data-act="adminsuggpage" data-v="-1">Previous</button>' : "";
    const next = rows.length > SUGGESTION_PAGE_SIZE ? '<button class="btn" data-act="adminsuggpage" data-v="1">Next</button>' : "";
    return `<section class="card stack"><h2>Host suggestions</h2><p class="small muted">${open} waiting to send on this page. Student names stay private.</p>${L.length ? L.map(row).join("") : '<p class="small muted">No suggestions on this page.</p>'}${previous || next ? `<nav class="row" aria-label="Review suggestion pages">${previous}${next}</nav>` : ""}</section>`;
  }
  function hostPlan() {
    const gate = hostGate(); if (gate) return gate;
    const p = planFor(ORG.cal);
    if (!p) return '<div class="empty">Loading your plan…</div>';
    const partner = isPartner(p), requested = !partner && p.requested_at;
    const pilotActive = partner && p.offer === "pilot", pilotRequested = requested && p.offer === "pilot";
    const orgName = calById(ORG.cal)?.name || "your organization";
    const zelle = `<div class="pay-box stack-s"><b>Pay ${PILOT.price} by Zelle</b><ol class="small" style="margin:0;padding-left:18px"><li>In your bank's app, open Zelle and send <b>${PILOT.price}</b> to <b>${TEAM_EMAIL}</b>.</li><li>In the memo, write <b>${esc(orgName)} spring pilot</b>.</li><li>We turn the pilot on once it arrives, usually within a day, and email you a receipt.</li></ol><p class="xs muted">Questions? Email <a class="link" href="mailto:${TEAM_EMAIL}">${TEAM_EMAIL}</a>.</p></div>`;
    const pilotAction = pilotActive
      ? `${badge("Pilot active", "check", "success")}<p class="small muted">Through ${esc(fmtDate(p.active_until))}.</p><a class="btn primary" href="#/host/report">${ic("chart")}Open Partner report</a>`
      : partner ? `<p class="small muted">Included in your Partner plan.</p>`
      : pilotRequested ? `${badge("Pilot requested", "clock", "warning")}${zelle}`
      : `<button class="btn primary" data-act="pilotreq">Join the spring pilot · ${PILOT.price}</button><p class="xs muted">You'll see how to pay by Zelle next. Nothing is charged in the app.</p>`;
    const pilotCard = `<section class="card stack" style="margin-top:24px"><p class="eyebrow">SPRING PILOT · ${PILOT.price} · THROUGH ${PILOT.untilLabel.toUpperCase()}</p><h2>Try Partner for the spring.</h2><p>For organizations joining our first student pilot. One payment, no renewal.</p><ul class="plan-features">${PILOT.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${pilotAction}</section>`;
    const partnerAction = pilotActive ? `<p class="small muted">Your spring pilot includes the Partner report. The annual plan starts after the pilot.</p>` : partner
      ? `${badge("Current plan", "check", "success")}<p class="small muted">Active until ${esc(fmtDate(p.active_until))}.</p><a class="btn primary" href="#/host/report">${ic("chart")}Open Partner report</a>`
      : requested
        ? (pilotRequested ? `<p class="small muted">You asked for the spring pilot below.</p>` : `${badge("Request received", "clock", "warning")}<p class="small muted">Sent ${esc(fmtDate(p.requested_at))}. The Commons team will email you from ${TEAM_EMAIL} to set up payment and turn the plan on. Nothing is charged in the app.</p>`)
        : `<label class="field"><span>Anything we should know? <span class="muted">· optional</span></span><textarea class="input" id="partnerNote" rows="2" maxlength="500" placeholder="e.g. We run 6 info sessions a year and want to compare them">${esc(S.partnerNote)}</textarea></label><button class="btn primary" data-act="partnerreq">Request Partner plan</button><p class="small muted">No payment in the app. We confirm pricing and send an invoice before anything changes.</p>`;
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>A plan for your organization.</h1><p class="muted">Host freely. Pay for deeper reporting when you need it.</p></div><span class="pill outline">${hostPlanLabel()}</span></div>
    <div class="cols2"><section class="card stack"><p class="eyebrow">COMMUNITY · FREE</p><h2>Free hosting</h2><p>For verified colleges, nonprofits, and community organizations.</p><ul class="plan-features"><li>Unlimited event listings and next steps</li><li>Per-event reach: RSVPs, new-to-you rate, next-step clicks, questions</li><li>Recordings and summaries for students</li><li>The same verification and event review</li></ul>${partner ? "" : badge("Current plan", "check", "success")}</section>
    <section class="card stack"><p class="eyebrow">PARTNER · ${PARTNER_PRICE.toUpperCase()}</p><h2>Understand your impact.</h2><p>For organizations running an ongoing college-access program. One organization, billed yearly.</p><ul class="plan-features"><li>Everything in Community</li><li><b>Outreach effectiveness:</b> every event side by side, with reach, new-to-you rate and next-step click-through</li><li><b>Engagement trends:</b> RSVPs by month and returning students</li><li><b>Audience interests:</b> application stage, region, topics and academic interests of your attendees</li><li><b>Unmet needs:</b> what students on Commons want vs. what's scheduled</li><li>CSV export of your event comparison</li></ul><p class="small muted">Totals only, never individual students. Groups under 5 are hidden, and students' identity answers (first-gen, financial need, communities) are never included.</p>${partnerAction}</section></div>
    ${pilotCard}
    <section class="card stack" style="margin-top:24px"><h2>Sponsorship is separate.</h2><p>Optional, clearly labeled placements are purchased per campaign. They do not change recommendation ranking or buy faster review.</p><p class="small muted">The Partner plan is never shown to students and is not a trust badge. Every event is reviewed the same way on either plan.</p></section>`;
  }

  function hostReport() {
    const preview = isReviewer();
    const gate = preview ? null : hostGate(); if (gate) return gate;
    const orgId = preview ? previewOrganization()?.id : ORG.cal;
    if (!orgId) return previewUnavailable();
    const org = calById(orgId);
    if (!preview) {
      const p = planFor(orgId);
      if (!p) return '<div class="empty">Loading…</div>';
      if (!isPartner(p)) return `<a class="text-link" href="#/host">${ic("chevL")} Dashboard</a><div class="empty"><h2>The Partner report is part of the Partner plan.</h2><p>Per-event reach stays free on each event's page. Partner adds the cross-event view.</p><a class="btn primary" href="#/host/plan">See the Partner plan</a></div>`;
    }
    if (!S.report || S.report.org !== orgId) {
      S.report = { org: orgId, loading: true };
      API.partnerReport(orgId).then((r) => { S.report = { org: orgId, data: r }; rerender(); }).catch((err) => { S.report = { org: orgId, error: err.message }; rerender(); });
    }
    const back = `<a class="text-link" href="#/host">${ic("chevL")} ${preview ? "Back to host preview" : "Dashboard"}</a>`;
    if (S.report.loading) return back + '<div class="empty">Building your report…</div>';
    if (S.report.error) return back + `<div class="empty"><p class="host-error">${esc(S.report.error)}</p></div>`;
    const R = S.report.data, sm = R.summary || {};
    const pct = (a, b) => (b ? Math.round((a * 100) / b) + "%" : "—");
    const evs = R.events || [];

    // Takeaways: plain sentences a host can act on.
    const tk = [];
    const withNew = evs.filter((e) => e.answered_heard >= 5);
    if (withNew.length) { const b = withNew.reduce((x, y) => (y.new_to_host / y.answered_heard > x.new_to_host / x.answered_heard ? y : x)); tk.push(`<b>${esc(b.title)}</b> reached the most new students: ${b.new_to_host} of ${b.answered_heard} hadn't heard of you before.`); }
    const withClicks = evs.filter((e) => e.rsvps >= 5);
    if (withClicks.length) { const b = withClicks.reduce((x, y) => (y.next_step_clicks / y.rsvps > x.next_step_clicks / x.rsvps ? y : x)); if (b.next_step_clicks) tk.push(`<b>${esc(b.title)}</b> turned the most attendees into action: ${pct(b.next_step_clicks, b.rsvps)} clicked its next step.`); }
    if (sm.students >= (R.min_group || 5) && sm.repeat_students) tk.push(`${sm.repeat_students} of ${sm.students} students (${pct(sm.repeat_students, sm.students)}) came to more than one of your events.`);
    const gaps = (R.needs || []).filter((n) => TOPICS[n.key]).map((n) => ({ ...n, ratio: n.students / Math.max(n.upcoming_events, 1) })).sort((a, b) => b.ratio - a.ratio);
    if (gaps[0]) tk.push(`Across Commons, <b>${esc(TOPICS[gaps[0].key].short)}</b> has the most students per upcoming event (${gaps[0].students} students, ${gaps[0].upcoming_events} events) — a strong topic for your next session.`);

    const stat = (label, value, note) => `<div class="stat"><span class="label">${label}</span><b>${value}</b>${note ? `<span class="xs muted">${note}</span>` : ""}</div>`;
    const stats = `<div class="cols4">${stat("Students reached", sm.students ?? 0, `${sm.rsvps ?? 0} RSVP${sm.rsvps === 1 ? "" : "s"} across ${sm.events ?? 0} event${sm.events === 1 ? "" : "s"}`)}${stat("New to you", pct(sm.new_to_host, sm.answered_heard), `${sm.new_to_host ?? 0} of ${sm.answered_heard ?? 0} who answered`)}${stat("Next-step click-through", pct(sm.next_step_clicks, sm.rsvps), `${sm.next_step_clicks ?? 0} click${sm.next_step_clicks === 1 ? "" : "s"}`)}${stat("Returning students", pct(sm.repeat_students, sm.students), `${sm.repeat_students ?? 0} came to 2+ events`)}</div>`;

    const table = `<div class="report-table-wrap"><table class="report-table"><thead><tr><th scope="col">Event</th><th scope="col">Date</th><th scope="col" class="num">RSVPs</th><th scope="col" class="num">New to you</th><th scope="col" class="num">Next-step clicks</th><th scope="col" class="num">Questions</th></tr></thead><tbody>${evs.map((e) => `<tr><th scope="row"><a class="link" href="#/host/event/${esc(e.id)}">${esc(e.title)}</a><span class="xs muted"> · ${esc(e.type)}</span></th><td>${esc(fmtDate(e.starts_at))}</td><td class="num">${e.rsvps}</td><td class="num">${pct(e.new_to_host, e.answered_heard)}</td><td class="num">${e.next_step_clicks} <span class="xs muted">(${pct(e.next_step_clicks, e.rsvps)})</span></td><td class="num">${e.questions}</td></tr>`).join("") || '<tr><td colspan="6" class="muted">No published events yet.</td></tr>'}</tbody></table></div>`;

    // Single-series bars: one hue, value in text ink, hover title for exact numbers.
    const bars = (rows, unit) => { const max = Math.max(1, ...rows.map((r) => r.n)); return `<div class="hbars">${rows.map((r) => `<div class="hbar" title="${esc(r.label)}: ${r.n} ${unit}"><span class="hbar-label">${esc(r.label)}</span><span class="hbar-track"><span class="hbar-fill" style="width:${Math.max(4, (r.n * 100) / max)}%"></span></span><span class="hbar-n">${r.n}</span></div>`).join("")}</div>`; };
    const months = R.months || [];
    const monthLabel = (m) => new Date(m + "-15T12:00:00").toLocaleDateString(undefined, { month: "short", year: "2-digit" });
    const trend = months.length ? bars(months.map((m) => ({ label: monthLabel(m.month), n: m.rsvps })), "RSVPs") : '<p class="small muted">No RSVPs yet.</p>';

    const A = R.audience;
    const audience = !A ? `<p class="small muted">Audience details appear once ${R.min_group} or more students have RSVP'd to your events.</p>` : `<div class="report-split">
      <div><h4>Application stage</h4>${bars(A.stage.map((x) => ({ label: x.label, n: x.n })), "students")}</div>
      <div><h4>Where they live</h4>${A.states.length ? bars(A.states.map((x) => ({ label: x.label, n: x.n })), "students") : '<p class="small muted">Not enough students in any one state yet.</p>'}</div>
      <div><h4>Topics they follow</h4>${A.topics.length ? bars(A.topics.map((x) => ({ label: TOPICS[x.key]?.short || x.key, n: x.n })), "students") : '<p class="small muted">Not enough answers yet.</p>'}</div>
      <div><h4>Academic interests</h4>${A.academic.length ? bars(A.academic.map((x) => ({ label: STUDENT_ACADEMIC_INTERESTS[x.key]?.label || x.key, n: x.n })), "students") : '<p class="small muted">Not enough answers yet.</p>'}</div></div>`;

    const needs = gaps.length ? `<div class="report-table-wrap"><table class="report-table"><thead><tr><th scope="col">Topic</th><th scope="col" class="num">Students interested</th><th scope="col" class="num">Upcoming events</th><th scope="col" class="num">Students per event</th></tr></thead><tbody>${gaps.map((n, i) => `<tr><th scope="row">${esc(TOPICS[n.key].short)}${i === 0 ? ` ${badge("Biggest gap", "flag", "warning")}` : ""}</th><td class="num">${n.students}</td><td class="num">${n.upcoming_events}</td><td class="num">${n.ratio.toFixed(1)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="small muted">Not enough student answers yet.</p>';

    return `${back}<div class="page-head"><div><p class="eyebrow">${preview ? "HOST PREVIEW · PARTNER REPORT" : "PARTNER REPORT"}</p><h1>How your outreach is landing.</h1><p class="muted">${esc(org.name)} · ${sm.events ?? 0} published event${sm.events === 1 ? "" : "s"} · updated ${esc(new Date(R.generated_at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</p></div><button class="btn" data-act="reportcsv">${ic("download")}Download CSV</button></div>
    ${stats}
    ${tk.length ? `<section class="card stack" style="margin-top:24px"><h2>What stands out</h2><ul class="report-takeaways">${tk.map((t) => `<li>${t}</li>`).join("")}</ul></section>` : ""}
    <section class="card stack" style="margin-top:24px"><h2>Outreach effectiveness</h2><p class="small muted">Every published event side by side. “New to you” comes from the RSVP question “Had you heard of ${esc(org.name)} before?”.</p>${table}</section>
    <div class="cols2" style="margin-top:24px"><section class="card stack"><h2>Engagement trend</h2><p class="small muted">RSVPs by the month students signed up.</p>${trend}</section>
    <section class="card stack"><h2>Unmet needs on Commons</h2><p class="small muted">All students on Commons who picked each topic, against upcoming events on it. Topics with fewer than ${R.min_group} students are hidden.</p>${needs}</section></div>
    <section class="card stack" style="margin-top:24px"><h2>Who you're reaching</h2><p class="small muted">Totals for the ${A ? A.students : "—"} students who RSVP'd to your events. Groups under ${R.min_group} (or 3 per state, topic and interest) are hidden; identity answers like first-gen, financial need and communities are never included.</p>${audience}</section>`;
  }


  // Student accounts can't host. Hosts sign up separately with a work email.
  function studentCannotHost() {
    return `<div class="verification-page"><section class="verification-card stack"><div class="verification-icon">${ic("lock")}</div><p class="eyebrow">HOST WORKSPACE</p><h1>This is a student account.</h1><p class="muted">Student accounts can't host events or verify an organization. To host, sign out and create a separate host account with your work email.</p><a class="btn primary block" href="#/discover">Back to events</a><button class="btn ghost" data-act="signout">Sign out</button></section></div>`;
  }

  // ---------- ORG VERIFY ----------
  function orgVerify() {
    if (!API.user) { S.auth.role = "host"; return verification(); }
    if (API.profile && API.profile.role === "student") return studentCannotHost();
    const cal = ORG.cal && calById(ORG.cal), app = S.orgApp, email = API.user.email;
    if (cal && cal.status === "pending") return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>Thanks — we're reviewing ${esc(cal.name)}.</h1><p class="muted">Your work email (${esc(email)}) matched ${esc(cal.domain || "your domain")}. The Commons team checks every organization by hand, usually within one business day. You can create events once it's verified.</p></div></div><section class="card stack"><div class="status">${[['Account created',1],['Work email matches the organization’s domain',1],['Commons reviews the organization',0],['Create your first event',0]].map(([t,d],i)=>`<div class="st ${d?'done':i===2?'now':''}"><span class="n">${d?ic('check'):''}</span><div><b>${t}</b></div></div>`).join('')}</div></section>`;
    if (cal && cal.status === "rejected") return `<div class="empty"><h3>We couldn't verify ${esc(cal.name)}.</h3><p>Reply to the Commons team email or write to us so we can take another look.</p></div>`;
    if (cal && cal.status === "verified") return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>${esc(cal.name)} is verified.</h1><p class="muted">${esc(cal.verify)}</p></div><a class="btn primary" href="#/host">Go to workspace</a></div>`;
    const types = [["university","College admissions or aid office"],["network","Campus group or cultural center"],["nonprofit","College-access nonprofit"],["foundation","Scholarship program"],["community","Community program"]];
    return `<div class="page-head"><div><p class="eyebrow">HOST WORKSPACE</p><h1>Trust starts with who you are.</h1><p class="muted">Verify your organization once. It's free and separate from any paid plan.</p></div></div><div class="grid2"><section class="card stack"><h2>Your organization</h2>
      <label class="field">Organization name<input class="input" data-bind="orgApp.name" value="${esc(app.name)}" placeholder="e.g. Lincoln College Office of Admissions"></label>
      <label class="field">Type<select class="input" data-bind="orgApp.type">${types.map(([v,l])=>`<option value="${v}" ${app.type===v?'selected':''}>${l}</option>`).join('')}</select></label>
      <label class="field">Email domain<input class="input" data-bind="orgApp.domain" value="${esc(app.domain)}" placeholder="lincoln.edu"></label>
      <label class="field">Website<input class="input" data-bind="orgApp.website" value="${esc(app.website)}" placeholder="https://lincoln.edu/admissions"></label>
      <p class="small muted">You're signed in as <b>${esc(email)}</b>. That address must be on the domain above.</p>
      <label class="row policy-check"><input type="checkbox" data-act="orgconsent" ${S.orgConsent?'checked':''}><span>I represent this organization and agree to moderated group events, clear sponsorship labels, and student access without a product purchase.</span></label>
      <button class="btn primary" data-act="orgv">Submit for review</button>${S.hostError?`<p class="host-error" role="alert">${esc(S.hostError)}</p>`:''}</section>
      <aside class="card stack"><h2>How verification works</h2><div class="status">${[['Work email on your organization’s domain','Checked automatically when you submit.'],['Commons reviews the organization','A person on our team confirms it, usually within one business day.'],['Every event is reviewed too','Verification confirms who you are, not each event.']].map(([t,d])=>`<div class="st"><span class="n"></span><div><b>${t}</b><p class="small muted">${d}</p></div></div>`).join('')}</div></aside></div>`;
  }
  // ---------- account + RSVP helpers ----------
  // ---------- SUGGEST A HOST ----------
  const inviteSubject = (org, referrer) => referrer ? `${referrer} invited ${org} to host on Commons` : `A student suggested ${org} for Commons`;
  function inviteText(org, contact, referrer) {
    return `${contact ? "Hi " + contact + "," : "Hi there,"}\n\n${referrer ? referrer + ", which hosts sessions for students on Commons, recommended" : "A high school student using Commons suggested"} that ${org} host a live session for students there.\n\nCommons is a free, verified events feed that helps high-school juniors and seniors, especially first-generation and lower-income students, find college guidance. It's a pilot built by a team of Yale students.\n\nHosting is free: verify your organization with a work email, post a live Q&A, panel or info session, and point students to one clear next step.\n\nApply to host: ${location.origin}${location.pathname}#/host\n\nYou're getting this one email because ${referrer ? "another organization referred" : "a student suggested"} you. If you'd rather not hear from us, just reply and let us know.\n\nThe Commons team`;
  }
  function suggestModal() {
    const ref = referrerOrg();
    const f = (id, label, attrs = "") => `<label class="field"><span>${label}</span><input class="input" id="${id}" ${attrs}></label>`;
    modal(`<form class="stack" id="suggestForm" novalidate><div class="row between"><p class="eyebrow">${ref ? "REFER A HOST" : "SUGGEST A HOST"}</p><button type="button" class="modal-x" data-act="closemodal" aria-label="Close">${ic("x")}</button></div><h2>${ref ? "Refer another host" : "Who should host on Commons?"}</h2><p class="small muted">${ref ? `Know a college office, nonprofit, scholarship program or student group that should run sessions here? We'll email them once with a link to apply and mention that ${esc(ref.name)} referred them.` : "Know a college office, nonprofit, scholarship program or student group that should run sessions here? We'll email them once with a link to apply. We never share your name."}</p>
      ${f("sgOrg", "Organization name", 'maxlength="120" placeholder="e.g. Lincoln College Admissions" autocomplete="organization"')}
      ${f("sgName", "Contact name <span class=\"muted\">· optional</span>", 'maxlength="120" placeholder="Who should we address it to?"')}
      ${f("sgEmail", "Contact email", 'type="email" maxlength="254" placeholder="admissions@lincoln.edu"')}
      ${f("sgSite", "Website <span class=\"muted\">· optional</span>", 'maxlength="300" placeholder="lincoln.edu"')}
      <label class="field"><span>Why they'd be great <span class="muted">· optional, only the Commons team sees this</span></span><textarea class="input" id="sgNote" rows="2" maxlength="500"></textarea></label>
      <label class="small" style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="sgOk" style="flex:none;margin-top:2px"> <span>This is a public or work contact for the organization, and it's OK for Commons to email them once about hosting.</span></label>
      <p class="error-text" id="sgErr" role="alert"></p>
      <div class="row"><button class="btn primary" type="submit" id="sgSend">${ref ? "Send referral" : "Send suggestion"}</button><button class="btn ghost" type="button" data-act="closemodal">Cancel</button></div></form>`);
    $("#sgOrg").focus();
  }
  async function sendSuggestion() {
    if (isReviewer()) return;
    const v = (id) => ($("#" + id).value || "").trim(), err = $("#sgErr"), btn = $("#sgSend");
    const fields = { org: v("sgOrg"), name: v("sgName"), email: v("sgEmail"), website: v("sgSite"), note: v("sgNote") };
    err.textContent = "";
    if (fields.org.length < 2) { err.textContent = "Add the organization's name."; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email)) { err.textContent = "Add a valid contact email."; return; }
    if (!$("#sgOk").checked) { err.textContent = "Confirm it's OK for us to email this contact once."; return; }
    btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await API.suggestHost(fields);
      S.mySugg = null;
      S.mySuggPage = 0;
      closeModal();
      toast(r.status === "duplicate" ? "Thanks! This host has already been suggested." : r.sent ? `Thanks! We emailed ${fields.org} an invite to host.` : `Thanks! We saved your suggestion for ${fields.org}.`);
    } catch (e) { err.textContent = e.message || "Couldn't send. Try again."; btn.disabled = false; btn.textContent = referrerOrg() ? "Send referral" : "Send suggestion"; }
  }

  async function manageSuggestion(button, action, claim) {
    const studentAction = action === "withdraw";
    const confirmation = {
      withdraw: "Withdraw this suggestion? Commons will stop trying to send the invitation.",
      emailed: "Confirm that the invitation was sent before marking it emailed.",
      release: "Confirm that the invitation was not sent and the email draft was discarded before releasing this claim."
    }[action];
    if (confirmation && !window.confirm(confirmation)) return;
    button.disabled = true;
    try {
      await API.manageHostSuggestion(button.dataset.v, action, claim);
      const message = { withdraw: "Suggestion withdrawn", claim: "Claim saved. Select Open email draft to continue.", release: "Claim released", emailed: "Invite marked emailed", skip: "Suggestion skipped", reopen: "Suggestion reopened and queued" };
      toast(message[action]);
    } catch (error) {
      toast(error.message || "Could not update the suggestion.");
    } finally {
      if (studentAction) S.mySugg = null;
      else S.adminSugg = null;
      rerender();
    }
  }

  function heardModal(id) {
    const e = evById(id), c = calById(e.cal);
    modal(`<div class="stack"><p class="eyebrow">ONE QUICK QUESTION</p><h2>Had you heard of ${esc(c.name)} before Commons?</h2><p class="small muted">This helps hosts see whether they're reaching new students. They only ever see totals.</p><div class="row"><button class="btn primary" data-act="heard" data-e="${esc(id)}" data-v="no">No, new to me</button><button class="btn" data-act="heard" data-e="${esc(id)}" data-v="yes">Yes, I had</button><button class="btn ghost" data-act="heard" data-e="${esc(id)}" data-v="skip">Skip</button></div></div>`);
  }
  async function authSubmit() {
    const A = S.auth, val = (id) => ($("#" + id) ? $("#" + id).value.trim() : "");
    const email = val("authEmail").toLowerCase(), password = $("#authPassword") ? $("#authPassword").value : "";
    A.error = "";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { A.error = "Enter a valid email address."; return rerender(); }
    if (password.length < 8) { A.error = "Use a password with at least 8 characters."; return rerender(); }
    if (A.mode === "signup" && A.role === "student" && A.method === "counselor" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("authCounselor"))) { A.error = "Enter a valid counselor email for manual review."; return rerender(); }
    A.busy = true; rerender();
    try {
      if (A.mode === "signup") {
        const r = await API.signUp({ email, password, fullName: val("authName"), school: val("authSchool"), role: A.role,
          verifyMethod: A.role === "host" ? "work email" : A.method === "counselor" ? "counselor: " + val("authCounselor") : "school email" });
        if (r.needsConfirm) { A.busy = false; A.sent = true; return rerender(); }
      } else {
        await API.signIn(email, password);
      }
      sessionStorage.setItem("commons-after-auth", S.verifyAfter ? "#/event/" + S.verifyAfter : A.role === "host" ? "#/host" : A.mode === "signup" ? "#/onboarding" : location.hash);
      location.reload();
    } catch (err) {
      A.busy = false;
      A.error = /already registered/i.test(err.message) ? "That email already has an account. Sign in instead." : /invalid login/i.test(err.message) ? "Email or password is incorrect." : err.message;
      rerender();
    }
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

  document.addEventListener("change", ev => {
    const k = ev.target.dataset.filter;
    if (k === "onboardingOrgType") {
      S.ob.orgType = ev.target.value;
      updateOnboardingOrganizationResults();
      return;
    }
    if (k) { S[k] = ev.target.value; rerender(); return; }
    if (ev.target.id === "regionAdd" && ev.target.value && S.draft) { const st = ev.target.value; if (US_STATES.includes(st) && !(S.draft.regions || []).includes(st)) S.draft.regions = [...(S.draft.regions || []), st]; rerender(); }
  });
  document.addEventListener("input", (ev) => {
    const el = ev.target;
    if (el.id === "onboardingOrgSearch") {
      S.ob.orgSearch = el.value;
      updateOnboardingOrganizationResults();
      return;
    }
    if (el.id === "preq") {
      const eventId = el.form.dataset.eventId;
      const draft = S.questionDrafts.get(eventId);
      draft.text = el.value;
      draft.error = "";
      draft.invalid = false;
      updateQuestionForm(eventId, draft);
      return;
    }
    const b = el.dataset && el.dataset.bind;
    if (b) {
      const [root, ...rest] = b.split("."); const target = root === "draft" ? S.draft : root === "orgApp" ? S.orgApp : S.ob;
      setPath(target, rest.join("."), el.value);
      if (root === "orgApp") S.hostError = "";
      if (root === "draft") { S.hostError=""; clearTimeout(S._pv); S._pv = setTimeout(() => { const a = document.activeElement; const sel = a && a.dataset && a.dataset.bind; const pos = a && a.selectionStart; rerender(); if (sel) { const n = document.querySelector(`[data-bind="${sel}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } } }, 450); }
    }
    if (el.id && el.id.startsWith("auth") && el.type !== "password") S.auth.f[el.id] = el.value;
    if (el.id === "orgSearch") { S.orgSearch=el.value; clearTimeout(S._os); S._os=setTimeout(()=>{ const pos=el.selectionStart; rerender(); const n=$("#orgSearch"); if(n) { n.focus(); n.setSelectionRange(pos,pos); } },200); }
    if (el.id === "feedSearch") { S.search=el.value; clearTimeout(S._fs); S._fs=setTimeout(()=>{ const pos=el.selectionStart; rerender(); const n=$("#feedSearch"); n.focus(); n.setSelectionRange(pos,pos); },200); }
  });

  document.addEventListener("submit", (ev) => {
    const form = ev.target;
    if (form.id === "suggestForm") { ev.preventDefault(); sendSuggestion(); return; }
    if (form.id === "payForm") { ev.preventDefault(); savePayment(); return; }
    if (form.id === "evEditForm") { ev.preventDefault(); saveEventEdit(form); return; }
    if (form.id === "evCancelForm") { ev.preventDefault(); saveEventCancel(form); return; }
    if (form.id === "password-reset-request") {
      ev.preventDefault();
      return requestPasswordReset(form);
    }
    if (form.id !== "event-question") return;
    ev.preventDefault();
    return submitQuestion(form.dataset.eventId, $("#preq", form).value);
  });

  document.addEventListener("click", (ev) => {
    const goEl = ev.target.closest("[data-go]"); if (goEl) { go(goEl.dataset.go); return; }
    const el = ev.target.closest("[data-act]"); if (!el) return;
    const a = el.dataset.act, v = el.dataset.v;
    const stop = () => { ev.preventDefault(); ev.stopPropagation(); };
    switch (a) {
      case "clearorg": S.orgType="all"; S.orgSearch=""; rerender(); break;
      case "verifyfinish": { const dest=S.verifyAfter; S.verifyAfter=null; go(dest ? "#/event/"+dest : "#/discover"); break; }
      case "authmode": S.auth.mode=v; S.auth.error=""; S.auth.sent=false; rerender(); break;
      case "authrole": S.auth.role=v; S.auth.error=""; rerender(); break;
      case "authmethod": S.auth.method=v; rerender(); break;
      case "authsubmit": authSubmit(); break;
      case "signout": API.signOut().then(()=>location.replace(location.pathname)); break;
      case "review": { el.disabled=true; API.adminReview(el.dataset.k, v, el.dataset.d).then(()=>{ toast("Saved"); S.adminQ=null; rerender(); }).catch(err=>{ toast(err.message); el.disabled=false; }); break; }
      case "adminreload": S.adminQ=null; S.adminSugg=null; S.payments=null; rerender(); break;
      case "suggesthost": if (!canSuggestHost()) break; if (!API.user) { toast("Sign in to suggest a host"); go("#/verify"); break; } suggestModal(); break;
      case "closemodal": closeModal(); break;
      case "mysuggrefresh": S.mySugg = null; rerender(); break;
      case "mysuggpage": S.mySuggPage = Math.max(0, S.mySuggPage + Number(v)); S.mySugg = null; rerender(); break;
      case "adminsuggpage": S.adminSuggPage = Math.max(0, S.adminSuggPage + Number(v)); S.adminSugg = null; rerender(); break;
      case "sgwithdraw": if (canManageOwnSuggestions()) manageSuggestion(el, "withdraw"); break;
      case "sgmanage": if (isReviewer()) manageSuggestion(el, el.dataset.d, el.dataset.claim); break;
      case "sgsend": {
        el.disabled = true;
        API.sendInvite(v).then(r => {
          toast(r.sent ? "Invite sent" : r.reason === "email_not_configured" ? "Automatic email isn't set up yet. Use “Email it myself”." : r.status === "sending" ? "Delivery is unconfirmed. Check the provider before sending again." : SUGGESTION_STATUS[r.status] || "The suggestion has already been handled.");
        }).catch(err => toast("Couldn't confirm the send: " + err.message)).finally(() => { S.adminSugg = null; rerender(); });
        break;
      }

      case "close": closeModal(); break;
      case "topic": S.topic = v; rerender(); break;
      case "fmt": S.fmt = v; rerender(); break;
      case "src": S.src = v; rerender(); break;
      case "foryou": stop(); S.forYou = !S.forYou; rerender(); break;
      case "clearf": S.search = ""; S.topic = "all"; S.fmt = "all"; S.src = "all"; S.loc = "all"; S.decisions = S.identities = S.interests = S.stage = S.etype = S.host = "all"; S.forYou = false; S.pickDay = null; rerender(); break;
      case "pickday": stop(); if (!v) S.pickDay = null; else { const [y, m, d] = v.split("-").map(Number); S.pickDay = S.pickDay && sameDay(S.pickDay, new Date(y, m, d)) ? null : new Date(y, m, d); } rerender(); break;
      case "calm": { let [y, m] = S.calMonth; m += +v; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } S.calMonth = [y, m]; rerender(); break; }
      case "verify": verifyModal(); break;

      case "reg": stop(); if (!API.user) { verifyModal(v); break; } if (API.profile && API.profile.role === "host") { toast("RSVPs are for student accounts"); break; } heardModal(v); break;
      case "heard": { const id=el.dataset.e, heard=v==="yes"?true:v==="no"?false:null; closeModal(); API.rsvp(id, heard).then(()=>{ if(!S.registered.has(id)){ S.registered.add(id); const e=evById(id); if(e) e.going++; } toast("You're going · add it to your calendar"); rerender(); window.celebrate?.("rsvp"); }).catch(err=>toast("Couldn't RSVP: "+err.message)); break; }
      case "unreg": API.cancelRsvp(v).then(()=>{ S.registered.delete(v); const e=evById(v); if(e) e.going=Math.max(0,e.going-1); toast("RSVP cancelled"); rerender(); }).catch(err=>toast(err.message)); break;
      case "extreg": API.logClick(v); window.open(evById(v).externalUrl, "_blank", "noopener,noreferrer"); break;
      case "ics": downloadIcs([evById(v)]); break;
      case "icsall": downloadIcs([...S.registered].map(evById).filter((e) => e && !e.past)); break;
      case "invite": { const url = location.origin + location.pathname + "#/event/" + v; try { navigator.clipboard.writeText(url); } catch (e) { } toast("Event link copied"); break; }
      case "follow": stop(); S.following.has(v) ? S.following.delete(v) : S.following.add(v); STUDENT.following=[...S.following]; if (API.user) API.saveProfile({ following: [...S.following] }).catch(()=>{}); toast(S.following.has(v) ? `Following ${calById(v).name}` : "Unfollowed"); rerender(); break;
      case "report": toast("Reported to Commons moderators"); break;
      case "nextstep": API.logClick(v); window.celebrate?.("next", el); break;
      // onboarding
      case "ob": S.ob.step = +v; rerender(); break;
      case "obset": S.ob[el.dataset.k] = v; rerender(); break;
      case "obtog": stop(); S.ob[el.dataset.k] = !S.ob[el.dataset.k]; rerender(); break;
      case "obcomm": if (Object.hasOwn(STUDENT_COMMUNITIES, v)) { S.ob.communities.has(v) ? S.ob.communities.delete(v) : S.ob.communities.add(v); rerender(); } break;
      case "obacademic": {
        if (!Object.hasOwn(STUDENT_ACADEMIC_INTERESTS, v)) break;
        const selected = S.ob.academicInterests;
        if (!selected.delete(v)) {
          if (v === "undecided") selected.clear();
          else selected.delete("undecided");
          selected.add(v);
        }
        rerender();
        break;
      }
      case "obtopic": S.ob.topics.has(v) ? S.ob.topics.delete(v) : S.ob.topics.add(v); rerender(); break;
      case "obfollow": S.ob.follow.has(v) ? S.ob.follow.delete(v) : S.ob.follow.add(v); rerender(); break;
      case "obclearorg": {
        S.ob.orgSearch = "";
        S.ob.orgType = "all";
        const search = $("#onboardingOrgSearch");
        search.value = "";
        $('[data-filter="onboardingOrgType"]').value = "all";
        updateOnboardingOrganizationResults();
        search.focus();
        break;
      }
      case "obdone": S.following = new Set(S.ob.follow); STUDENT.following=[...S.following]; STUDENT.topics = [...S.ob.topics]; STUDENT.grade = S.ob.grade; STUDENT.state=S.ob.state; STUDENT.fg=S.ob.fg; STUDENT.fw=S.ob.fw; STUDENT.communities=[...S.ob.communities];
        STUDENT.academicInterests = [...S.ob.academicInterests];
        STUDENT.tags = studentTags(STUDENT);
        window.celebrate?.("onboard"); // theme: "Get ready to begin" splash (theme/motion.js)
        if (API.user) API.saveProfile({ stage: S.ob.grade, state: S.ob.state || null, topics: [...S.ob.topics], first_gen: S.ob.fg || null, need: S.ob.fw || null, communities: [...S.ob.communities], academic_interests: STUDENT.academicInterests, following: [...S.ob.follow] }).catch(err=>toast("Couldn't save preferences: "+err.message));
        S.ob.orgSearch = "";
        S.ob.orgType = "all";
        S.personalized=true; S.forYou=true; S.search=''; S.topic='all'; S.fmt='all'; S.src='all'; S.loc='all'; S.decisions=S.identities=S.interests=S.stage=S.etype=S.host='all'; S.pickDay=null; S.ob.step=1; go("#/discover"); break;
      // host
      case "dset": S.draft[el.dataset.k] = v; rerender(); break;
      case "dtag": { const cat = el.dataset.k; if (!EVENT_TAGS[cat] || !EVENT_TAGS[cat].options[v]) break; const cur = S.draft[cat] || []; S.draft[cat] = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]; rerender(); break; }
      case "morefilters": S.moreFilters = !S.moreFilters; rerender(); break;
      case "rmregion": S.draft.regions = (S.draft.regions || []).filter((st) => st !== v); rerender(); break;
      case "dtog": stop(); S.draft[el.dataset.k] = !S.draft[el.dataset.k]; rerender(); break;
      case "hoststep": {const next=+v;S.hostError='';if(next>S.hostStep){S.draft._step=S.hostStep;const errors=hostDraftErrors(S.draft);if(errors.length){S.hostError=errors.join(' ');rerender();break;}} S.hostStep=next;render();break;}
      case "pilotreq": { el.disabled = true; API.requestPartner("Spring pilot", "pilot").then((p) => { S.plan = p; toast("Pilot requested. Pay by Zelle to finish."); rerender(); }).catch((err) => { toast(err.message); el.disabled = false; }); break; }
      case "evedit": { const e = evById(v); if (e) eventEditModal(e); break; }
      case "evcancel": { const e = evById(v); if (e) cancelEventModal(e); break; }
      case "paymodal": paymentModal(el.dataset.v || "", el.dataset.d || ""); break;
      case "paydelete": if (!confirmDelete(el)) break; API.deletePayment(v).then(() => { S.payments = null; rerender(); toast("Payment removed"); }).catch((err) => toast(err.message)); break;
      case "paycsv": { const L = Array.isArray(S.payments) ? S.payments : []; const q = (x) => `"${String(x ?? "").replace(/"/g, '""')}"`; const rows = [["Received", "Payer", "Payer organization", "Commons organization", "Amount", "Method", "Note"], ...L.map((x) => [x.received_on, x.payer_name, x.payer_org, (x.org_id && CALENDARS.find((c) => c.id === x.org_id)?.name) || "", x.amount, x.method, x.note])]; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = "commons-payments.csv"; a.click(); break; }
      case "partnerreq": { const note = ($("#partnerNote")?.value || "").trim(); S.partnerNote = note; el.disabled = true; API.requestPartner(note).then((p) => { S.plan = p; S.partnerNote = ""; toast("Request sent. We'll follow up by email."); rerender(); }).catch((err) => { toast(err.message); el.disabled = false; }); break; }
      case "reportcsv": { const R = S.report?.data; if (!R) break; const q = (x) => `"${String(x ?? "").replace(/"/g, '""')}"`; const rows = [["Event", "Date", "Type", "RSVPs", "Answered heard-of question", "New to you", "Next-step clicks", "Questions"], ...(R.events || []).map((e) => [e.title, e.starts_at.slice(0, 10), e.type, e.rsvps, e.answered_heard, e.new_to_host, e.next_step_clicks, e.questions])]; const blob = new Blob([rows.map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `commons-partner-report-${(calById(S.report.org)?.name || "org").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); break; }
      case "setplan": { el.disabled = true; API.adminSetPlan(v, el.dataset.d).then(() => { toast(el.dataset.d === "partner" ? "Partner plan active for one year" : "Request declined"); S.adminQ = null; rerender(); }).catch((err) => { toast(err.message); el.disabled = false; }); break; }
      case "publish": publish(); break;
      case "upgrade": go('#/host/plan');break;
      case "orgconsent": S.orgConsent=!S.orgConsent;break;
      case "orgv": { if (isReviewer()) break; S.hostError=''; const a=S.orgApp; if(!a.name.trim()||!a.domain.trim()||!S.orgConsent){ S.hostError='Add your organization name and email domain, and confirm the guidelines.'; rerender(); break; } const kind={university:'College admissions or aid office',network:'Campus group or cultural center',nonprofit:'College-access nonprofit',foundation:'Scholarship program',community:'Community program'}[a.type]; API.applyOrg({name:a.name.trim(),domain:a.domain.trim(),website:a.website.trim(),kind,type:a.type}).then(o=>{ CALENDARS.push(API.mapOrg(o)); ORG.cal=o.id; API.profile.org_id=o.id; API.profile.role='host'; rerender(); }).catch(err=>{ S.hostError=err.message; rerender(); }); break; }
    }
  });

  const afterAuth = sessionStorage.getItem("commons-after-auth");
  if (afterAuth) { sessionStorage.removeItem("commons-after-auth"); if (afterAuth !== location.hash) location.hash = afterAuth; }
  if (API.user) API.myQuestions().then((qs) => { S.myQs = qs; }).catch(() => {});
  if (new URLSearchParams(location.search).has("notes")) document.body.classList.add("notes");
  if (new URLSearchParams(location.search).has("demo")) document.body.classList.add("demo");
  render();
};
