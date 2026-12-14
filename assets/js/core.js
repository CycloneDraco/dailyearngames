/* Where did my $20 go?: shared core (springs, sheets, toasts, sound, storage, daily seeding) */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var DEG = (window.DEG = window.DEG || {});

  /* ---------- tiny DOM helpers ---------- */
  DEG.$ = function (sel, root) { return (root || document).querySelector(sel); };
  DEG.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  DEG.el = function (html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  DEG.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  DEG.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ---------- pixel art: icons, coins, little scenes (all crisp SVG rects) ---------- */
  // rects: [[x, y, w, h, color], ...] on a w×h grid
  DEG.pxSVG = function (gw, gh, rects, px, cls) {
    var body = rects.map(function (r) { return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + r[4] + '"/>'; }).join("");
    return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 ' + gw + " " + gh + '" width="' + px + '" height="' + Math.round((px * gh) / gw) + '" shape-rendering="crispEdges" aria-hidden="true">' + body + "</svg>";
  };
  // Grid strings → horizontal runs of currentColor
  function gridRects(rows) {
    var out = [];
    rows.forEach(function (row, y) {
      var x = 0;
      while (x < row.length) {
        if (row[x] !== "#") { x++; continue; }
        var s = x; while (x < row.length && row[x] === "#") x++;
        out.push([s, y, x - s, 1, "currentColor"]);
      }
    });
    return out;
  }
  var ICONS = {
    back: ["............", "......##....", ".....##.....", "....##......", "...##.......", "..##........", "..##........", "...##.......", "....##......", ".....##.....", "......##....", "............"],
    close: ["............", ".##......##.", ".###....###.", "..###..###..", "...######...", "....####....", "....####....", "...######...", "..###..###..", ".###....###.", ".##......##.", "............"],
    soundOn: ["............", "....#.......", "...##...#...", "..###....#..", "#####..#..#.", "#####...#.#.", "#####...#.#.", "#####..#..#.", "..###....#..", "...##...#...", "....#.......", "............"],
    soundOff: ["............", "....#.......", "...##.......", "..###.......", "#####.#...#.", "#####..#.#..", "#####...#...", "#####..#.#..", "..###.#...#.", "...##.......", "....#.......", "............"],
    help: ["............", "...######...", "..##....##..", "..##....##..", "........##..", "......###...", ".....##.....", ".....##.....", "............", ".....##.....", ".....##.....", "............"],
    stats: ["............", ".........##.", ".........##.", ".........##.", ".....##..##.", ".....##..##.", ".....##..##.", ".##..##..##.", ".##..##..##.", ".##..##..##.", "############", "............"],
    settings: ["............", "............", "........##..", "############", "........##..", "............", "............", "...##.......", "############", "...##.......", "............", "............"],
    infinity: ["............", "............", "............", ".###....###.", "#...#..#...#", "#....##....#", "#....##....#", "#...#..#...#", ".###....###.", "............", "............", "............"],
    play: ["............", "....#.......", "....##......", "....###.....", "....####....", "....#####...", "....#####...", "....####....", "....###.....", "....##......", "....#.......", "............"],
    up: ["............", ".....##.....", "....####....", "...######...", "..########..", ".....##.....", ".....##.....", ".....##.....", ".....##.....", ".....##.....", "............", "............"],
    del: ["............", "............", "...#########", "..##.......#", ".##..#...#.#", "##....#.#..#", "##.....#...#", "##....#.#..#", ".##..#...#.#", "..##.......#", "...#########", "............"],
    clock: ["............", "...######...", "..#......#..", ".#...##...#.", ".#...##...#.", ".#...####.#.", ".#........#.", ".#........#.", "..#......#..", "...######...", "............", "............"],
    skip: ["............", "............", ".#....#.....", ".##...##....", ".###..###...", ".####.####..", ".####.####..", ".###..###...", ".##...##....", ".#....#.....", "............", "............"]
  };
  DEG.icon = function (name, px) { return DEG.pxSVG(12, 12, gridRects(ICONS[name] || ICONS.help), px || 24, "pxi"); };
  DEG.fillIcons = function (root) {
    DEG.$$("[data-icon]", root).forEach(function (n) { if (!n.firstElementChild) n.insertAdjacentHTML("afterbegin", DEG.icon(n.dataset.icon, +n.dataset.size || 24)); });
  };

  // Canadian coins on a 16×16 grid: raised rim, engraved ring, top-left shine
  var COINPAL = {
    penny: { r: 6.1, face: "#C8723F", rim: "#6E3318", edge: "#9C5028", hi: "#F3AE7C" },
    nickel: { r: 6.7, face: "#B7C0CA", rim: "#545C67", edge: "#868F9A", hi: "#F1F4F7" },
    dime: { r: 5.3, face: "#C4CCD5", rim: "#59616C", edge: "#8C95A0", hi: "#F6F8FA" },
    quarter: { r: 7.2, face: "#BAC2CB", rim: "#545C67", edge: "#868F9A", hi: "#F1F4F7" },
    loonie: { r: 7.6, face: "#E4B33C", rim: "#6F4B0E", edge: "#B5841F", hi: "#FFE68E" },
    toonie: { r: 7.6, face: "#C0C8D1", rim: "#545C67", edge: "#868F9A", hi: "#F1F4F7", core: "#E4B33C", coreEdge: "#B5841F", coreHi: "#FFE68E" }
  };
  DEG.coinSVG = function (key, px) {
    var c = COINPAL[key] || COINPAL.penny, rects = [];
    for (var y = 0; y < 16; y++) {
      for (var x = 0; x < 16; x++) {
        var dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.sqrt(dx * dx + dy * dy), col = null;
        if (d > c.r) continue;
        var tl = dx + dy < -1.2;
        if (d > c.r - 1.05) col = tl ? c.edge : c.rim;
        else if (c.core && d < 4.4) {
          col = d > 3.4 ? (tl ? c.coreHi : c.coreEdge) : c.core;
          if (d <= 3.4 && dx + dy < -2.6) col = c.coreHi;
        } else if (Math.abs(d - (c.r - 2.1)) < 0.5) col = tl ? c.hi : c.edge;
        else col = c.face;
        if (!c.core && d < c.r - 2.6 && dx + dy < -c.r * 0.55 && d > c.r * 0.3) col = c.hi;
        rects.push([x, y, 1, 1, col]);
      }
    }
    // merge runs of the same colour on each row
    var merged = [];
    rects.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && last[1] === r[1] && last[0] + last[2] === r[0] && last[4] === r[4]) last[2]++;
      else merged.push(r.slice());
    });
    return DEG.pxSVG(16, 16, merged, px || 32, "pxcoin");
  };

  // Tiny golden-hour windows used as game icons
  var SKYBANDS = [[0, 5, "#53306F"], [5, 4, "#94457D"], [9, 3, "#D8667A"], [12, 4, "#F7A067"]];
  function skyRects() { return SKYBANDS.map(function (b) { return [0, b[0], 16, b[1], b[2]]; }); }
  DEG.gameArt = function (game, px) {
    var r = skyRects();
    if (game === "rare") {
      return '<span class="art-stack">' + DEG.pxSVG(16, 16, r, px) + DEG.coinSVG("toonie", px) + "</span>";
    }
    if (game === "groups") {
      [[1, 1, "#7EDC8E", "#3E9A5C"], [9, 1, "#79B8F0", "#3D78B8"], [1, 9, "#F59A5B", "#B35E2A"], [9, 9, "#F6C453", "#B8841A"]].forEach(function (b) {
        r.push([b[0], b[1], 6, 6, b[2]], [b[0], b[1] + 5, 6, 1, b[3]], [b[0], b[1], 6, 1, "rgba(255,255,255,.35)"]);
      });
      return DEG.pxSVG(16, 16, r, px);
    }
    // Earndle: a pixel five-dollar bill
    r.push([1, 4, 14, 9, "#1F3E73"], [1, 4, 14, 1, "#3E7FC9"], [2, 5, 12, 7, "#4A8FD9"], [3, 6, 10, 5, "#7DB6EE"],
      [4, 7, 3, 1, "#1F3E73"], [4, 8, 1, 1, "#1F3E73"], [4, 9, 3, 1, "#1F3E73"], [6, 10, 1, 1, "#1F3E73"], [4, 11, 3, 1, "#1F3E73"],
      [9, 7, 3, 3, "#4A8FD9"], [10, 8, 1, 1, "#DCEBFA"], [12, 11, 1, 1, "#F6C453"]);
    return DEG.pxSVG(16, 16, r, px);
  };

  /* ---------- storage ---------- */
  DEG.store = {
    get: function (k, fallback) {
      try { var v = localStorage.getItem("deg:" + k); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set: function (k, v) { try { localStorage.setItem("deg:" + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };

  /* ---------- dates & daily numbering (local midnight) ---------- */
  var EPOCH = Date.UTC(2026, 11, 11); // Daily #1 = Dec 11, 2026
  DEG.dateKey = function (d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  DEG.dayNumber = function (d) {
    d = d || new Date();
    return Math.max(1, Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 86400000) + 1);
  };
  DEG.msToMidnight = function () {
    var n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
    return m - n;
  };
  DEG.formatHMS = function (ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60), se = s % 60;
    return String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0") + ":" + String(se).padStart(2, "0");
  };
  /* ---------- sources for the facts in the games ---------- */
  var escHTML = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  DEG.sourcesHTML = function (game) {
    var list = (window.DEG_SOURCES || []).filter(function (s) { return s[2].indexOf(game) >= 0; });
    if (!list.length) return "";
    return '<h3 class="sub-h">Sources</h3><ul class="sources">' + list.map(function (s) {
      return '<li><a href="' + s[1] + '" target="_blank" rel="noopener">' + escHTML(s[0]) + "</a></li>";
    }).join("") + "</ul>";
  };

  /* ---------- seeded randomness ---------- */
  DEG.hash = function (str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  DEG.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  DEG.shuffle = function (arr, rand) {
    rand = rand || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  /* Daily: walk a fixed shuffled order so consecutive days don't repeat until the pool runs out. */
  DEG.dailyPick = function (salt, poolSize, n, day) {
    day = day || DEG.dayNumber();
    var idx = []; for (var i = 0; i < poolSize; i++) idx.push(i);
    var perm = DEG.shuffle(idx, DEG.rng(DEG.hash(salt)));
    var start = ((day - 1) * n) % poolSize, out = [];
    for (var k = 0; k < n; k++) out.push(perm[(start + k) % poolSize]);
    return out;
  };
  /* Unlimited: draw without repeats until everything has been seen, then reshuffle. */
  DEG.poolPick = function (key, poolSize, n) {
    var seen = DEG.store.get("seen:" + key, []);
    var unseen = [];
    for (var i = 0; i < poolSize; i++) if (seen.indexOf(i) < 0) unseen.push(i);
    if (unseen.length < n) { seen = []; unseen = []; for (var j = 0; j < poolSize; j++) unseen.push(j); }
    var picks = DEG.shuffle(unseen).slice(0, n);
    DEG.store.set("seen:" + key, seen.concat(picks));
    return picks;
  };

  /* ---------- motion preferences ---------- */
  var rmq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  DEG.reducedMotion = !!(rmq && rmq.matches);
  if (rmq && rmq.addEventListener) rmq.addEventListener("change", function (e) { DEG.reducedMotion = e.matches; });

  /* ---------- Spring ----------
     Apple-style parameters: damping ratio (1 = no overshoot) and response (seconds).
     Interruptible: set() re-targets from the current value and keeps velocity. */
  function Spring(opts) {
    this.value = opts.value || 0;
    this.target = this.value;
    this.velocity = 0;
    this.response = opts.response || 0.4;
    this.damping = opts.damping == null ? 1 : opts.damping;
    this.restDelta = opts.restDelta || 0.01;
    this.onUpdate = opts.onUpdate || function () {};
    this._raf = 0;
    this._onRest = null;
    this._tick = this._tick.bind(this);
  }
  Spring.prototype.set = function (target, o) {
    o = o || {};
    if (o.response) this.response = o.response;
    if (o.damping != null) this.damping = o.damping;
    if (o.velocity != null) this.velocity = o.velocity;
    this.target = target;
    this._onRest = o.onRest || null;
    if (DEG.reducedMotion) { this.jump(target); var cb = this._onRest; this._onRest = null; if (cb) cb(); return this; }
    if (!this._raf) { this._last = performance.now(); this._raf = requestAnimationFrame(this._tick); }
    return this;
  };
  Spring.prototype.jump = function (v) {
    this.stop(); this.value = v; this.target = v; this.velocity = 0; this.onUpdate(v); return this;
  };
  Spring.prototype.stop = function () { if (this._raf) cancelAnimationFrame(this._raf); this._raf = 0; return this; };
  Spring.prototype._tick = function (now) {
    var dt = Math.min((now - this._last) / 1000, 0.1); // substeps keep big frames stable
    this._last = now;
    var k = Math.pow((2 * Math.PI) / this.response, 2);
    var c = (4 * Math.PI * this.damping) / this.response;
    var steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
    for (var i = 0; i < steps; i++) {
      var a = -k * (this.value - this.target) - c * this.velocity;
      this.velocity += a * h;
      this.value += this.velocity * h;
    }
    if (Math.abs(this.velocity) < this.restDelta * 10 && Math.abs(this.value - this.target) < this.restDelta) {
      this.value = this.target; this.velocity = 0; this._raf = 0;
      this.onUpdate(this.value);
      var cb = this._onRest; this._onRest = null; if (cb) cb();
      return;
    }
    this.onUpdate(this.value);
    this._raf = requestAnimationFrame(this._tick);
  };
  DEG.Spring = Spring;

  /* Momentum projection (from Designing Fluid Interfaces) and rubber-banding */
  DEG.project = function (v, d) { d = d || 0.998; return ((v / 1000) * d) / (1 - d); };
  DEG.rubberband = function (over, dim, c) { c = c || 0.55; return (over * dim * c) / (dim + c * Math.abs(over)); };

  /* FLIP with independent X/Y springs. Measures live (on-screen) positions, so it is interruptible. */
  DEG.flip = function (nodes, mutate, o) {
    o = o || {};
    var first = new Map();
    nodes.forEach(function (n) { first.set(n, n.getBoundingClientRect()); });
    mutate();
    nodes.forEach(function (n) {
      if (!n.isConnected) return;
      var sx = n.__sx, sy = n.__sy;
      n.style.transform = "";
      var last = n.getBoundingClientRect(), f = first.get(n);
      var dx = f.left - last.left, dy = f.top - last.top;
      if (!sx) {
        var apply = function () { n.style.transform = "translate3d(" + n.__sx.value + "px," + n.__sy.value + "px,0)"; };
        sx = n.__sx = new Spring({ response: o.response || 0.42, damping: o.damping || 1, restDelta: 0.3, onUpdate: function () { apply(); } });
        sy = n.__sy = new Spring({ response: o.response || 0.42, damping: o.damping || 1, restDelta: 0.3, onUpdate: function () { apply(); } });
      }
      sx.stop(); sy.stop();
      sx.value = dx; sy.value = dy;
      n.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
      sx.set(0); sy.set(0);
    });
  };

  /* ---------- toasts ---------- */
  DEG.toast = function (msg, o) {
    o = o || {};
    var layer = DEG.$(".toast-layer");
    if (!layer) { layer = DEG.el('<div class="toast-layer" role="status" aria-live="polite"></div>'); document.body.appendChild(layer); }
    var t = DEG.el('<div class="toast"></div>');
    t.textContent = msg;
    layer.prepend(t);
    while (layer.children.length > 3) layer.lastElementChild.remove();
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add("in"); }); });
    setTimeout(function () {
      t.classList.remove("in"); t.classList.add("out");
      setTimeout(function () { t.remove(); }, 260);
    }, o.duration || 1900);
    return t;
  };

  /* ---------- sheets (drag down to dismiss, with velocity projection + rubber band) ---------- */
  DEG.sheet = function (o) {
    var prevFocus = document.activeElement;
    var scrim = DEG.el('<div class="sheet-scrim"></div>');
    var sheet = DEG.el(
      '<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">' +
        '<div class="sheet-grabber" aria-hidden="true"></div>' +
        '<button class="icon-btn sheet-close" aria-label="Close">' + DEG.icon("close", 20) + '</button>' +
        '<div class="sheet-body"></div>' +
      "</div>"
    );
    if (o.label) sheet.setAttribute("aria-label", o.label);
    var body = DEG.$(".sheet-body", sheet);
    if (typeof o.content === "string") body.innerHTML = o.content; else body.appendChild(o.content);
    document.body.appendChild(scrim);
    document.body.appendChild(sheet);
    document.documentElement.style.overflow = "hidden";

    var closed = false;
    function H() { return sheet.offsetHeight + 40; }
    var y = new Spring({
      value: H(), response: 0.42, damping: 1, restDelta: 0.5,
      onUpdate: function (v) {
        sheet.style.transform = "translate3d(-50%," + v + "px,0)";
        scrim.style.opacity = String(DEG.clamp(1 - v / H(), 0, 1));
      }
    });
    y.onUpdate(H());
    requestAnimationFrame(function () { y.set(0); sheet.focus({ preventScroll: true }); });

    function close(vel) {
      if (closed) return; closed = true;
      document.removeEventListener("keydown", onKey);
      y.set(H(), {
        velocity: vel || 0, damping: 1, response: 0.36,
        onRest: function () {
          scrim.remove(); sheet.remove();
          document.documentElement.style.overflow = "";
          if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
          if (o.onClose) o.onClose();
        }
      });
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    scrim.addEventListener("click", function () { close(); });
    DEG.$(".sheet-close", sheet).addEventListener("click", function () { close(); });

    var drag = null;
    sheet.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || closed) return;
      if (e.target.closest("button, a, input, textarea, select, [data-no-drag]")) return;
      if (body.contains(e.target) && body.scrollTop > 0) return;
      drag = { id: e.pointerId, y0: e.clientY, v0: y.value, hist: [{ t: performance.now(), y: e.clientY }], on: false };
    });
    sheet.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y0;
      if (!drag.on) {
        if (Math.abs(dy) < 8) return;
        if (dy < 0 && body.scrollHeight > body.clientHeight) { drag = null; return; }
        drag.on = true; sheet.setPointerCapture(drag.id); y.stop();
      }
      var v = drag.v0 + dy;
      if (v < 0) v = -DEG.rubberband(-v, H());
      y.jump(v);
      drag.hist.push({ t: performance.now(), y: e.clientY });
      if (drag.hist.length > 6) drag.hist.shift();
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.on) return;
      var a = d.hist[0], b = d.hist[d.hist.length - 1];
      var vel = b.t > a.t ? ((b.y - a.y) / (b.t - a.t)) * 1000 : 0;
      var projected = y.value + DEG.project(vel);
      if (projected > H() * 0.45) close(vel);
      else y.set(0, { velocity: vel, damping: 0.86, response: 0.36 });
    }
    sheet.addEventListener("pointerup", end);
    sheet.addEventListener("pointercancel", end);

    return { el: sheet, body: body, close: close };
  };

  /* ---------- segmented control ---------- */
  DEG.segmented = function (root, value, onChange) {
    var thumb = DEG.$(".seg-thumb", root);
    var btns = DEG.$$("button", root);
    var x = new Spring({ response: 0.34, damping: 1, restDelta: 0.3, onUpdate: function (v) { thumb.style.transform = "translateX(" + v + "px)"; } });
    function place(btn, animate) {
      thumb.style.width = btn.offsetWidth + "px";
      if (animate) x.set(btn.offsetLeft, { damping: 0.9 }); else x.jump(btn.offsetLeft);
    }
    function select(val, animate) {
      btns.forEach(function (b) { var on = b.dataset.value === val; b.setAttribute("aria-selected", String(on)); if (on) place(b, animate); });
    }
    btns.forEach(function (b) {
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () { select(b.dataset.value, true); DEG.sound.play("pop"); onChange(b.dataset.value); });
    });
    root.setAttribute("role", "tablist");
    select(value, false);
    // Re-measure once icons and web fonts have settled so the thumb fits its label
    var remeasure = function () { var s = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]; if (s) place(s, false); };
    requestAnimationFrame(remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    window.addEventListener("resize", function () { var s = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]; if (s) place(s, false); });
    return { select: select };
  };

  /* ---------- sound (synthesized, no files) ---------- */
  DEG.sound = (function () {
    var ctx = null, muted = DEG.store.get("muted", false);
    function ac() {
      if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function tone(c, f, at, dur, o) {
      o = o || {};
      var t0 = c.currentTime + at, osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(f, t0);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, f + o.slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(o.gain || 0.1, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    }
    var recipes = {
      coin: function (c) { tone(c, 1975, 0, 0.12, { gain: 0.06 }); tone(c, 2637, 0.06, 0.4, { gain: 0.06 }); },
      bigcoin: function (c) { tone(c, 1568, 0, 0.12, { gain: 0.06 }); tone(c, 2093, 0.07, 0.14, { gain: 0.06 }); tone(c, 2637, 0.14, 0.5, { gain: 0.07 }); },
      good: function (c) { tone(c, 660, 0, 0.12, { gain: 0.08 }); tone(c, 990, 0.08, 0.24, { gain: 0.08 }); },
      win: function (c) { [523, 659, 784, 1047].forEach(function (f, i) { tone(c, f, i * 0.08, 0.3, { gain: 0.07 }); }); },
      bad: function (c) { tone(c, 180, 0, 0.2, { type: "triangle", gain: 0.12, slide: -60 }); },
      tick: function (c) { tone(c, 1400, 0, 0.035, { type: "square", gain: 0.025 }); },
      pop: function (c) { tone(c, 620, 0, 0.05, { gain: 0.04 }); },
      key: function (c) { tone(c, 420, 0, 0.03, { type: "triangle", gain: 0.03 }); },
      flip: function (c) { tone(c, 880, 0, 0.05, { gain: 0.025 }); },
      rise: function (c) { tone(c, 300, 0, 0.5, { type: "triangle", gain: 0.05, slide: 500 }); }
    };
    function unlock() { if (!muted) ac(); }
    document.addEventListener("pointerdown", unlock, { once: true, capture: true });
    document.addEventListener("keydown", unlock, { once: true, capture: true });
    return {
      play: function (name) { if (muted) return; var c = ac(); if (c && recipes[name]) try { recipes[name](c); } catch (e) { /* ignore */ } },
      get muted() { return muted; },
      toggle: function () { muted = !muted; DEG.store.set("muted", muted); if (!muted) { ac(); this.play("pop"); } document.dispatchEvent(new Event("deg:sound")); return muted; }
    };
  })();
  DEG.haptic = function (p) {
    var ua = navigator.userActivation;
    if (!navigator.vibrate || (ua && !ua.hasBeenActive)) return; // browsers only allow it after a real tap
    try { navigator.vibrate(p || 10); } catch (e) { /* noop */ }
  };

  /* Sound toggle buttons */
  var ICON_ON = function () { return DEG.icon("soundOn", 22); };
  var ICON_OFF = function () { return DEG.icon("soundOff", 22); };
  DEG.wireSoundButtons = function () {
    DEG.$$("[data-sound-toggle]").forEach(function (b) {
      function paint() { b.innerHTML = DEG.sound.muted ? ICON_OFF() : ICON_ON(); b.setAttribute("aria-label", DEG.sound.muted ? "Turn sound on" : "Turn sound off"); }
      paint();
      b.addEventListener("click", function () { DEG.sound.toggle(); });
      document.addEventListener("deg:sound", paint);
    });
  };

  /* ---------- share ---------- */
  DEG.share = function (text) {
    var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
    var done = function () { DEG.toast("Copied to clipboard"); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { DEG.toast("Couldn’t copy"); }
      ta.remove();
    }
  };
  DEG.siteUrl = function (path) {
    var base = location.href.split(/[?#]/)[0].replace(/(index\.html)?$/, "");
    if (path === "hub") base = base.replace(/(rare|groups|word)\/$/, "");
    return base;
  };

  /* ---------- viewport (keeps full-screen games glued to the visible area when the keyboard opens) ---------- */
  DEG.trackViewport = function () {
    var vv = window.visualViewport, root = document.documentElement;
    function apply() {
      var h = vv ? vv.height : window.innerHeight;
      root.style.setProperty("--app-h", h + "px");
      root.style.setProperty("--vv-top", (vv ? vv.offsetTop : 0) + "px");
    }
    apply();
    if (vv) { vv.addEventListener("resize", apply); vv.addEventListener("scroll", apply); }
    window.addEventListener("resize", apply);
  };

  /* ---------- top bar scroll-edge ---------- */
  DEG.wireTopbar = function () {
    var bar = DEG.$(".topbar"); if (!bar) return;
    function f() { bar.classList.toggle("scrolled", window.scrollY > 4); }
    window.addEventListener("scroll", f, { passive: true }); f();
  };

  /* Fit text inside a box by stepping the font size down */
  DEG.fitText = function (node, max, min) {
    var s = max; node.style.fontSize = s + "px";
    while (s > min && (node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight)) { s -= 1; node.style.fontSize = s + "px"; }
  };

  /* iOS: makes :active fire on touch so press feedback is instant */
  document.addEventListener("touchstart", function () {}, { passive: true });
  document.addEventListener("DOMContentLoaded", function () { DEG.fillIcons(); DEG.wireSoundButtons(); DEG.wireTopbar(); });
})();
