/* Commons theme: motion moments (visual-design).
   window.celebrate(kind, arg) is the only API. app.js calls it with optional chaining
   (window.celebrate?.("rsvp")), so removing this file never breaks a feature.
     "onboard"  full-screen "Get ready to begin" splash, ~2s, tap / any key to skip
     "rsvp"     quick "You're going." splash, then ring pulse + glow behind the registration box (call after re-render)
     "next"     arg = the clicked next-step link; icon morphs to a check, a line draws along the card
   Everything renders outside #app or on elements a re-render replaces, so nothing replays. */
(function () {
  "use strict";
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  // The round-1 face: citron with a fine dot texture, arc eyes and a smile.
  const SIMPLE_FACE = '<svg viewBox="-40 -40 80 80" aria-hidden="true"><defs><pattern id="cmSplashDots" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#D1C406"/><circle cx="1.5" cy="1.5" r=".9" fill="#A89D05"/></pattern></defs><circle r="26" fill="url(#cmSplashDots)"/><path d="M-14 -4q4-5 8 0M6 -4q4-5 8 0M-9 8q9 9 18 0" stroke="#344847" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>';

  function splashLines(W, H) {
    // Hairlines in screen pixels, anchored on the face so circles and crossings line up.
    const cx = W / 2, cy = H / 2 - 52, line = (d, op, delay, dur) => `<path pathLength="1" d="${d}" stroke="#344847" stroke-opacity="${op}" stroke-width="1.25" style="animation-delay:${delay}ms;animation-duration:${dur || 800}ms"/>`;
    const through = (m) => `M0 ${(cy - m * cx).toFixed(1)}L${W} ${(cy + m * (W - cx)).toFixed(1)}`;
    return `<svg class="cm-lines" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" aria-hidden="true">` +
      line(`M0 ${cy}H${W}`, .38, 100) + line(through(.36), .24, 220, 900) + line(through(-.43), .24, 300, 900) +
      line(`M${cx} 0V${cy - 78}`, .3, 380, 500) +
      `<circle pathLength="1" cx="${cx}" cy="${cy}" r="78" stroke="#344847" stroke-opacity=".38" stroke-width="1.25" style="animation-delay:250ms;animation-duration:1000ms"/>` +
      `<circle pathLength="1" cx="${cx}" cy="${cy}" r="132" stroke="#344847" stroke-opacity=".18" stroke-width="1.25" style="animation-delay:350ms;animation-duration:1100ms"/>` +
      `<circle class="cm-dot" cx="${cx - 78}" cy="${cy}" r="3.5" fill="#344847" fill-opacity=".7"/><circle class="cm-dot" cx="${cx + 78}" cy="${cy}" r="3.5" fill="#344847" fill-opacity=".7"/>` +
      `<circle class="cm-dot" cx="${cx}" cy="${cy - 78}" r="3.5" fill="#D1C406" stroke="#344847"/></svg>`;
  }

  function onboard() {
    document.querySelectorAll(".cm-splash").forEach((n) => n.remove());
    const topics = (window.STUDENT && window.STUDENT.topics || []).map((t) => window.TOPICS && window.TOPICS[t] && window.TOPICS[t].short).filter(Boolean).slice(0, 3);
    const el = document.createElement("div");
    el.className = "cm-splash";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.innerHTML = `<div class="cm-splash-bg"></div><div class="cm-splash-grain"></div>${splashLines(innerWidth, innerHeight)}<div class="cm-splash-face">${SIMPLE_FACE}</div><div class="cm-splash-center"><h2>Get ready to begin.</h2>${topics.length ? `<div class="cm-splash-tags">${topics.map((t, i) => `<span style="animation-delay:${720 + i * 60}ms">${esc(t)}</span>`).join("")}</div>` : ""}<span class="cm-splash-skip">Tap to continue</span></div>`;
    document.body.appendChild(el);
    let done = false;
    const close = () => {
      if (done) return; done = true;
      el.classList.add("out");
      document.removeEventListener("keydown", close, true);
      setTimeout(() => el.remove(), 360);
    };
    el.addEventListener("click", close);
    document.addEventListener("keydown", close, true);
    setTimeout(close, reduced() ? 1600 : 2200);
  }

  // RSVP: a quick (~1.4s) splash in the same language as onboarding, then the ring pulse on the box.
  function rsvp() {
    document.querySelectorAll(".cm-splash").forEach((n) => n.remove());
    const title = (document.querySelector("#app .ed h1") || {}).textContent || "";
    const el = document.createElement("div");
    el.className = "cm-splash cm-splash-quick";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2 - 52;
    el.innerHTML = `<div class="cm-splash-bg"></div><div class="cm-splash-grain"></div>` +
      `<svg class="cm-lines" viewBox="0 0 ${W} ${H}" fill="none" stroke-linecap="round" aria-hidden="true"><path pathLength="1" d="M0 ${cy}H${W}" stroke="#344847" stroke-opacity=".34" stroke-width="1.25" style="animation-duration:700ms"/>` +
      `<circle class="cm-pulse" cx="${cx}" cy="${cy}" r="78" stroke="#344847" stroke-opacity=".45" stroke-width="1.25"/><circle class="cm-pulse cm-pulse-2" cx="${cx}" cy="${cy}" r="78" stroke="#344847" stroke-opacity=".3" stroke-width="1.25"/></svg>` +
      `<div class="cm-splash-face">${SIMPLE_FACE}</div><div class="cm-splash-center"><h2>You're going.</h2>${title ? `<p class="cm-splash-sub">${esc(title)}</p>` : ""}</div>`;
    document.body.appendChild(el);
    let done = false;
    const close = () => {
      if (done) return; done = true;
      el.classList.add("out");
      document.removeEventListener("keydown", close, true);
      setTimeout(() => { el.remove(); ringPulse(); }, 340);
    };
    el.addEventListener("click", close);
    document.addEventListener("keydown", close, true);
    setTimeout(close, reduced() ? 1100 : 1400);
  }

  function ringPulse() {
    const reg = document.querySelector("#app .reg");
    if (!reg) return;
    reg.classList.add("cm-confirmed");
    const r = reg.getBoundingClientRect(), fx = document.createElement("div");
    fx.className = "cm-rsvp-fx";
    fx.style.cssText = `left:${r.left + scrollX}px;top:${r.top + scrollY}px;width:${r.width}px;height:${r.height}px`;
    const d = Math.max(r.width, r.height);
    fx.innerHTML = `<div class="cm-rsvp-glow"></div><div class="cm-rsvp-ring" style="width:${d}px;height:${d}px;margin:${-d / 2}px 0 0 ${-d / 2}px"></div>`;
    document.body.appendChild(fx);
    const clear = () => { fx.classList.add("out"); setTimeout(() => fx.remove(), 420); window.removeEventListener("hashchange", clear); };
    window.addEventListener("hashchange", clear);
    setTimeout(clear, 2600);
  }

  function next(link) {
    const card = link && link.closest && link.closest(".next-step");
    if (!card || card.classList.contains("cm-step-done")) return;
    card.classList.add("cm-step-done");
    const icon = link.querySelector("svg");
    if (icon) { const s = document.createElement("span"); s.className = "cm-swap"; s.innerHTML = CHECK; icon.replaceWith(s); }
    const line = document.createElement("i");
    line.className = "cm-step-line";
    line.setAttribute("aria-hidden", "true");
    card.appendChild(line);
  }

  window.celebrate = function (kind, arg) {
    try {
      if (kind === "onboard") onboard();
      else if (kind === "rsvp") rsvp(arg);
      else if (kind === "next") next(arg);
    } catch (e) { /* a celebration must never break a feature */ }
  };

  // Route change: a one-shot entrance on the new page only (not on in-page re-renders).
  window.addEventListener("hashchange", () => requestAnimationFrame(() => {
    const main = document.querySelector("#app > main");
    if (main) main.classList.add("cm-enter");
  }));
})();
