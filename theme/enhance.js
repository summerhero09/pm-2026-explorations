/* Commons theme: presentation enhancer (visual-design).
   Watches #app and polishes what render() produced, without touching app.js:
     - onboarding: step-to-step transition, progress segment grows, long chip lists collapse
       (selected chips always stay visible), sticky Back / Continue bar is CSS
     - toggles (chips, options, follow): the clicked control animates into its new state
     - feeds and boards: cards below the fold fade up as you scroll; filtered results refresh softly
     - event page: one tag per category, the rest in a "+N" panel grouped by category
     - Discover: a Dawn banner with hairline art behind "A little guidance…"
     - first data render gets the page entrance
   Everything is idempotent and keyed off existing classes; if this file is removed the app is unchanged. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  if (!app || !window.MutationObserver) return;
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r) => Array.from((r || app).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pathOf = () => (location.hash || "#/").slice(1).split("?")[0] || "/";

  let lastPath = null, lastStep = null, lastResults = null, booted = false, pending = null, queued = false;
  const expanded = new Set();

  // ---------- remember which toggle was pressed, so its replacement can animate ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest && e.target.closest("[data-act]");
    if (!t || !app.contains(t)) return;
    if (t.matches(".chip,.opt,.cover-choice,[aria-pressed],[data-act=follow],[data-act=obfollow]")) {
      pending = { act: t.dataset.act, k: t.dataset.k || "", v: t.dataset.v || "" };
    }
  }, true);

  // Close an open tag panel on outside click or Escape (one listener for every panel).
  document.addEventListener("click", (e) => { $$(".cm-tag-more").forEach((w) => { if (!w.contains(e.target) && w.cmSet) w.cmSet(false); }); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".cm-tag-more").forEach((w) => { const p = w.querySelector(".cm-tag-panel"); if (p && !p.hidden && w.cmSet) { w.cmSet(false); w.firstElementChild.focus(); } });
  });

  // ---------- scroll reveal ----------
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("cm-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  const REVEAL = ".ev,.host-card,.workspace-event,.thread-card,.sch,.qa";

  function reveal() {
    if (!io || reduced()) return;
    const vh = innerHeight;
    $$(REVEAL).forEach((el) => {
      if (el.dataset.cmR) return;
      el.dataset.cmR = "1";
      if (el.getBoundingClientRect().top > vh) { el.classList.add("cm-reveal"); io.observe(el); }
    });
  }

  // ---------- toggles ----------
  function toggled() {
    if (!pending) return;
    const { act, k, v } = pending; pending = null;
    const sel = `[data-act="${CSS.escape(act)}"]` + (k ? `[data-k="${CSS.escape(k)}"]` : "") + `[data-v="${CSS.escape(v)}"]`;
    const el = app.querySelector(sel);
    if (!el) return;
    const on = el.classList.contains("on") || el.classList.contains("selected") || el.getAttribute("aria-pressed") === "true";
    el.classList.add("cm-toggled", on ? "cm-toggled-on" : "cm-toggled-off");
  }

  // ---------- onboarding ----------
  function onboarding(routeChanged) {
    const flow = app.querySelector(".onboarding-flow");
    if (!flow) { lastStep = null; return; }
    const m = /Step (\d+)/.exec((flow.querySelector(".steps") || {}).getAttribute?.("aria-label") || "");
    const step = m ? +m[1] : null;
    if (!routeChanged && lastStep && step && step !== lastStep) {
      flow.classList.add(step > lastStep ? "cm-step-fwd" : "cm-step-back");
      if (step > lastStep) { const seg = flow.querySelectorAll(".steps i")[step - 1]; if (seg) seg.classList.add("cm-seg-grow"); }
      window.scrollTo(0, 0);
    }
    lastStep = step;
    // Long chip groups: show the first 8 plus every selected chip, with a toggle.
    $$(".background-choice .chips", flow).forEach((box) => {
      const chips = box.querySelectorAll(".chip");
      if (chips.length <= 10 || box.dataset.cmClamp) return;
      box.dataset.cmClamp = "1";
      const key = (box.closest("fieldset")?.querySelector("legend")?.textContent || "").trim();
      const hidden = Array.from(chips).slice(8).filter((c) => !c.classList.contains("on")).length;
      if (!hidden) return;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "text-link cm-more";
      const set = (open) => {
        box.classList.toggle("cm-clamped", !open);
        btn.textContent = open ? "Show fewer" : `Show all ${chips.length}`;
        btn.setAttribute("aria-expanded", String(open));
      };
      btn.addEventListener("click", () => { const open = !expanded.has(key); open ? expanded.add(key) : expanded.delete(key); set(open); });
      set(expanded.has(key));
      box.after(btn);
    });
  }

  // ---------- filtered results refresh ----------
  function results(routeChanged) {
    const meta = app.querySelector(".results-meta");
    const text = meta ? meta.textContent : null;
    if (!routeChanged && meta && lastResults !== null && text !== lastResults && !reduced()) {
      let i = 0;
      $$(".ev").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) { el.classList.add("cm-refresh"); el.style.animationDelay = Math.min(i++, 6) * 35 + "ms"; }
      });
    }
    lastResults = text;
  }

  // ---------- event tags: one per category, the rest grouped in a panel ----------
  function tags() {
    const T = window.EVENT_TAGS;
    if (!T) return;
    const catOf = {};
    Object.entries(T).forEach(([cat, def]) => Object.values(def.options || {}).forEach((label) => { catOf[label] = cat; }));
    $$(".ed .row").forEach((row) => {
      if (row.dataset.cmTags) return;
      const pills = Array.from(row.querySelectorAll(":scope > .pill.outline")).filter((p) => catOf[p.textContent.trim()]);
      if (pills.length < 4) return;
      row.dataset.cmTags = "1";
      const groups = {}, shown = new Set();
      pills.forEach((p) => {
        const cat = catOf[p.textContent.trim()];
        (groups[cat] = groups[cat] || []).push(p.textContent.trim());
        p.dataset.cat = cat;
        if (shown.has(cat)) p.classList.add("cm-tag-extra"); else shown.add(cat);
      });
      const extra = pills.length - shown.size;
      if (!extra) return;
      const id = "cm-tags-" + Math.random().toString(36).slice(2, 8);
      const wrap = document.createElement("span");
      wrap.className = "cm-tag-more";
      wrap.innerHTML = `<button type="button" class="pill outline cm-tag-btn" aria-expanded="false" aria-controls="${id}">+${extra} more</button><span class="cm-tag-panel" id="${id}" role="region" aria-label="All tags" hidden>${Object.entries(groups).map(([cat, list]) => `<span class="cm-tag-group"><b>${esc(T[cat].label)}</b>${list.map((l) => `<span class="pill outline">${esc(l)}</span>`).join("")}</span>`).join("")}</span>`;
      pills[pills.length - 1].after(wrap);
      const btn = wrap.firstElementChild, panel = wrap.lastElementChild;
      const set = (open) => { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "Fewer tags" : `+${extra} more`; };
      wrap.cmSet = set;
      btn.addEventListener("click", () => set(panel.hidden));
    });
  }

  // ---------- Discover banner art (Dawn · Axis: lines, a dashed circle, one filled circle) ----------
  function banner(routeChanged) {
    const head = app.querySelector(".feed-heading");
    if (!head || head.querySelector(".cm-banner-art")) return;
    const animate = routeChanged && !reduced();
    head.classList.add("cm-banner");
    const d = (delay) => animate ? ` pathLength="1" class="cm-draw" style="animation-delay:${delay}ms"` : "";
    head.insertAdjacentHTML("beforeend", `<svg class="cm-banner-art${animate ? " cm-animate" : ""}" viewBox="0 0 600 300" preserveAspectRatio="xMaxYMid slice" fill="none" stroke-linecap="round" aria-hidden="true">
<path d="M0 206H600"${d(100)} stroke="#344847" stroke-opacity=".34" stroke-width="1.25"/>
<path d="M372 0V300"${d(220)} stroke="#344847" stroke-opacity=".2" stroke-width="1.25"/>
<path d="M150 300L600 22"${d(300)} stroke="#344847" stroke-opacity=".16" stroke-width="1.25"/>
<circle cx="372" cy="206" r="64" stroke="#344847" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 8" class="cm-flow"/>
<circle cx="492" cy="164" r="42" fill="#D1C406" class="cm-pop-in"/>
<circle cx="568" cy="206" r="4" fill="#344847"/>
</svg>`);
  }

  function flush() {
    queued = false;
    const path = pathOf(), routeChanged = path !== lastPath;
    lastPath = path;
    if (!booted && app.querySelector(":scope > main")) {
      booted = true;
      if (!reduced()) app.querySelector(":scope > main").classList.add("cm-enter");
    }
    toggled();
    onboarding(routeChanged);
    results(routeChanged);
    tags();
    banner(routeChanged);
    reveal();
  }

  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(flush); } }).observe(app, { childList: true, subtree: true });
})();
