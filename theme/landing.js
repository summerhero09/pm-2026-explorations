/* Commons landing (signed-out visitors at #/). window.CommonsLanding() returns the page HTML.
   render() in app.js calls it only when there is no signed-in user and the path is "/".
   Entry points reuse existing routes: students go to #/verify (sign-up), hosts go to #/host
   (hostGate handles sign-in and verification), and browsing goes to #/discover.

   The orbit is an ellipse, wider than it is tall, sized from the viewport so no circle ever
   crosses the headline. A small requestAnimationFrame loop moves the circles and recomputes
   every construction line each frame, so lines always run from one component to another.
   It stops when the page leaves, pauses with the tab, and draws one still frame for reduced motion. */
(function () {
  "use strict";
  const PERIOD = 180000; // one lap in ms
  // t: angle in degrees; ring: 1 inner (photos), 2 outer (simple circles; no semicircles)
  const SATS = [
    { k: "p0", t: -150, ring: 1, d: 150, photo: "library-group" },
    { k: "cit", t: -85, ring: 2, d: 56, shape: "citron" },
    { k: "p1", t: -20, ring: 1, d: 128, photo: "campus-group" },
    { k: "out", t: 45, ring: 2, d: 84, shape: "outline" },
    { k: "p2", t: 105, ring: 1, d: 140, photo: "study-group" },
    { k: "mist", t: 165, ring: 2, d: 60, shape: "mist" }
  ];
  // Base geometry at scale 1 (px from the centre). Inner ellipse clears a 480 x 340 text block.
  const BASE = { rx1: 540, ry1: 330, rx2: 660, ry2: 400 };
  const BELTS = [["p0", "cit", "#8E8604", .5], ["out", "p2", "#344847", .4]];
  const CHORDS = [["cit", "p1", .32, ""], ["p1", "out", .32, "3 6"], ["p2", "mist", .3, ""], ["mist", "p0", .24, "3 6"]];

  function sat(s) {
    const inner = s.photo ? `<img src="assets/${s.photo}.jpg" alt="" width="${s.d}" height="${s.d}" loading="lazy">` : "";
    return `<div class="ld-sat ld-${s.photo ? "photo" : s.shape}" data-k="${s.k}">${inner}</div>`;
  }

  window.CommonsLanding = function () {
    requestAnimationFrame(start);
    return `<div class="ld">
<div class="ld-bg" aria-hidden="true"></div><div class="ld-grain" aria-hidden="true"></div>
<div class="ld-stage" aria-hidden="true"><svg class="ld-lines" fill="none" stroke-linecap="round"></svg>${SATS.map(sat).join("")}</div>
<header class="ld-head"><a class="ld-brand" href="#/discover"><img src="Logo.png?v=380x70" width="380" height="70" alt="Commons"></a><nav class="ld-nav"><a class="ld-link" href="#/discover">Browse events</a><a class="ld-signin" href="#/account">Sign in</a></nav></header>
<section class="ld-hero">
<p class="ld-eyebrow">Your next chapter</p>
<h1>A little guidance. A world of possibility.</h1>
<p class="ld-lede">Verified organizations, free events, and people who've been where you're going.</p>
<div class="ld-ctas"><a class="ld-cta ld-cta-primary" href="#/verify">I'm a student <span aria-hidden="true">→</span></a><a class="ld-cta" href="#/host">I host events <span aria-hidden="true">→</span></a></div>
<a class="ld-browse" href="#/discover">Just browsing? See events</a>
</section>
</div>`;
  };

  function start() {
    const root = document.querySelector(".ld");
    if (!root || root.dataset.live) return;
    root.dataset.live = "1";
    const stage = root.querySelector(".ld-stage"), svg = root.querySelector(".ld-lines");
    const els = {}; stage.querySelectorAll(".ld-sat").forEach((n) => { els[n.dataset.k] = n; });
    const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, s = 1, rings = "", t0 = performance.now();

    function measure() {
      const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
      // Scale so the outer ring (plus its largest circle) fits, and never above 1.
      s = Math.min(1, (W / 2 - 16) / (BASE.rx2 + 42), (H / 2 - 8) / (BASE.ry2 + 42));
      const f = (n) => n.toFixed(1);
      rings = `<ellipse cx="${f(W / 2)}" cy="${f(H / 2)}" rx="${f(BASE.rx1 * s)}" ry="${f(BASE.ry1 * s)}" stroke="#344847" stroke-opacity=".22" stroke-width="1.25" stroke-dasharray="4 9" class="ld-dash"/>` +
        `<ellipse cx="${f(W / 2)}" cy="${f(H / 2)}" rx="${f(BASE.rx2 * s)}" ry="${f(BASE.ry2 * s)}" stroke="#344847" stroke-opacity=".14" stroke-width="1.25"/>`;
      SATS.forEach((x) => { const d = x.d * Math.max(s, .55); els[x.k].style.width = els[x.k].style.height = d + "px"; els[x.k].style.margin = `${-d / 2}px 0 0 ${-d / 2}px`; x.r = d / 2; });
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    }

    function frame(now) {
      if (!document.body.contains(root)) { removeEventListener("resize", onResize); return; }
      const turn = reduced ? 0 : ((now - t0) / PERIOD) * 360, P = {};
      SATS.forEach((x) => {
        const a = (x.t + turn) * Math.PI / 180, rx = (x.ring === 1 ? BASE.rx1 : BASE.rx2) * s, ry = (x.ring === 1 ? BASE.ry1 : BASE.ry2) * s;
        const px = W / 2 + rx * Math.cos(a), py = H / 2 + ry * Math.sin(a);
        P[x.k] = [px, py, x.r];
        els[x.k].style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
      });
      let out = rings;
      BELTS.forEach(([a, b, color, op]) => {
        const [x1, y1, r1] = P[a], [x2, y2, r2] = P[b], ang = Math.atan2(y2 - y1, x2 - x1), off = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / Math.hypot(x2 - x1, y2 - y1))));
        [1, -1].forEach((sg) => { const q = ang + sg * off; out += `<line x1="${(x1 + r1 * Math.cos(q)).toFixed(1)}" y1="${(y1 + r1 * Math.sin(q)).toFixed(1)}" x2="${(x2 + r2 * Math.cos(q)).toFixed(1)}" y2="${(y2 + r2 * Math.sin(q)).toFixed(1)}" stroke="${color}" stroke-opacity="${op}" stroke-width="1.25"/>`; });
      });
      CHORDS.forEach(([a, b, op, dash], i) => {
        const [x1, y1, r1] = P[a], [x2, y2, r2] = P[b], n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n, g = 6;
        const ax = x1 + ux * (r1 + g), ay = y1 + uy * (r1 + g), bx = x2 - ux * (r2 + g), by = y2 - uy * (r2 + g);
        out += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#344847" stroke-opacity="${op}" stroke-width="1"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
        if (i === 0) out += `<circle cx="${((ax + bx) / 2).toFixed(1)}" cy="${((ay + by) / 2).toFixed(1)}" r="3.5" fill="#D1C406" stroke="#344847"/>`;
        if (i === 2) out += `<circle cx="${((ax + bx) / 2).toFixed(1)}" cy="${((ay + by) / 2).toFixed(1)}" r="2.5" fill="#344847" fill-opacity=".7"/>`;
      });
      svg.innerHTML = out;
      if (!reduced) requestAnimationFrame(frame);
    }

    const onResize = () => { measure(); if (reduced) requestAnimationFrame(frame); };
    measure();
    addEventListener("resize", onResize);
    requestAnimationFrame(frame);
  }
})();
