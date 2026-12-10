/* Commons faces: the two "o" faces from the logo, as a small SVG system.
   window.CommonsFace({ color, expr, hat, mate, size, tilt, label, grain }) returns an SVG string.
   window.faceAvatar(person, size) returns an avatar span (used by avatar() in app.js).
   Plain functions, no globals besides these two; safe to load before or after app.js. */
(function () {
  "use strict";
  const INK = "#2E3F3E";
  const FILL = { citron: "#D1C406", mist: "#B2C2CF", pine: "#A9B6B3", cream: "#F2EFC8" };
  const EXPR = {
    glance: { dots: "M-14 -14h.01M17 -8h.01", lines: "" },
    happy: { dots: "", lines: "M-30 -10q6-9 12 0M-10 -14q6-9 12 0" },
    o: { dots: "M-2 -10h.01M14 -14h.01", lines: "M4 4a4.5 6 0 1 0 .01 0" },
    wink: { dots: "M12 -12h.01", lines: "M-24 -12q6-8 12 0M-8 12q10 9 22 -2" },
    smirk: { dots: "M6 -14h.01M24 -10h.01", lines: "M8 10q9 5 18 -4" }
  };
  const HATS = {
    none: ["", []],
    cap: ["rotate(-8 0 -40)", [["M-30 -44L2 -58L34 -44L2 -30Z", "#8A9CAB"], ["M-16 -38v10q18 8 36 0v-10Z", "#7C8E9C"], ["M34 -44v16", "none", "#344847", 2.5], ["M34 -26h.01", "none", "#344847", 7]]],
    beanie: ["rotate(10 0 -36)", [["M-26 -34C-26 -52 -14 -58 0 -58S26 -52 26 -34Z", "#344847"], ["M-24 -38h48a5 5 0 0 1 0 10h-48a5 5 0 0 1 0-10Z", "#506261"], ["M0 -60h.01", "none", "#D1C406", 14]]],
    beret: ["rotate(-14 0 -36)", [["M-38 -38a34 11 0 1 0 68 0a34 11 0 1 0-68 0Z", "#B2C2CF"], ["M-4 -49v-7", "none", "#344847", 3]]],
    party: ["rotate(16 4 -40)", [["M-14 -34L6 -76L24 -34Z", "#B2C2CF"], ["M-8 -46L18 -46M-2 -60L13 -60", "none", "#F5F4EE", 3], ["M6 -78h.01", "none", "#D1C406", 10]]],
    bucket: ["rotate(-6 0 -36)", [["M-20 -36L-14 -58Q0 -64 14 -58L20 -36Z", "#D1C406"], ["M-34 -35a34 7 0 1 0 68 0a34 7 0 1 0-68 0Z", "#C2B605"]]]
  };
  // Companion shapes: simple geometry only (no semicircles).
  const MATE_BACK = { tri: [["M46 26L64 58L28 58Z", "#344847"]], dot: [["M62 -30a10 10 0 1 0 .01 0", "#344847"]] };
  const MATE_FRONT = { ring: '<circle cx="18" cy="8" r="40" fill="none" stroke="#3F4A49" stroke-width="4" stroke-dasharray="9 11" opacity=".85"/>' };
  let uid = 0;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const part = ([d, fill, stroke, sw], filter) => `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"` : ""}${filter && fill !== "none" ? ` filter="${filter}"` : ""}/>`;

  function CommonsFace(o) {
    o = o || {};
    const color = FILL[o.color] ? o.color : "citron", e = EXPR[o.expr] || EXPR.glance, h = HATS[o.hat] || HATS.none;
    const size = o.size || 96, tilt = o.tilt || 0, label = o.label;
    const id = "cmf" + (++uid), filt = o.grain === false ? "" : `url(#${id})`;
    const grain = filt ? `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .16 0 0 0 0 .2 0 0 0 0 .12 2.6 0 0 0 -1.05" result="d"/><feComposite in="d" in2="SourceGraphic" operator="in" result="dc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dc"/></feMerge></filter>` : "";
    const back = (MATE_BACK[o.mate] || []).map((p) => part(p, filt)).join("");
    const front = MATE_FRONT[o.mate] || "";
    const a11y = label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
    return `<svg class="cm-face" viewBox="-60 -90 150 160" width="${size}" height="${Math.round(size * 160 / 150)}" ${a11y} style="overflow:visible;width:${size}px;height:${Math.round(size * 160 / 150)}px">${grain}${back}<g transform="rotate(${tilt})"><circle r="40" fill="${FILL[color]}"${filt ? ` filter="${filt}"` : ""}/><g class="cm-eyes">${e.dots ? `<path d="${e.dots}" stroke="${INK}" stroke-width="11" stroke-linecap="round" fill="none"/>` : ""}${e.lines ? `<path d="${e.lines}" stroke="${INK}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : ""}</g><g class="cm-hat" transform="${h[0] || "translate(0 0)"}">${h[1].map((p) => part(p, filt)).join("")}</g></g>${front}</svg>`;
  }

  // Avatar placeholder: a face cropped to the circle, tinted and posed by a hash of the person.
  const COLORS = ["citron", "mist", "pine"], EXPRS = ["glance", "happy", "o", "smirk", "glance"];
  function hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function faceAvatar(m, size) {
    m = m || {}; size = size || 30;
    const h = hash(m.id || m.name || "guest"), color = COLORS[h % COLORS.length], e = EXPR[EXPRS[(h >>> 3) % EXPRS.length]];
    const shift = ((h >>> 6) % 7) - 3;
    return `<span class="avatar avatar-face" role="img" aria-label="${esc(m.name || "Avatar")}" style="width:${size}px;height:${size}px"><svg viewBox="-44 -44 88 88" aria-hidden="true"><circle r="44" fill="${FILL[color]}"/><g transform="translate(${shift} 4)">${e.dots ? `<path d="${e.dots}" stroke="${INK}" stroke-width="10" stroke-linecap="round" fill="none"/>` : ""}${e.lines ? `<path d="${e.lines}" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` : ""}</g></svg></span>`;
  }

  window.CommonsFace = CommonsFace;
  window.faceAvatar = faceAvatar;
})();
