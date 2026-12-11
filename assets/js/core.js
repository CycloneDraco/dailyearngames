/* Daily Earn Games: shared core (springs, sheets, toasts, sound, storage, daily seeding) */
(function () {
  "use strict";
  var DEG = (window.DEG = window.DEG || {});

  /* ---------- tiny DOM helpers ---------- */
  DEG.$ = function (sel, root) { return (root || document).querySelector(sel); };
  DEG.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  DEG.el = function (html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  DEG.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  DEG.clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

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
  DEG.startCountdowns = function () {
    function tick() { DEG.$$("[data-countdown]").forEach(function (n) { n.textContent = DEG.formatHMS(DEG.msToMidnight()); }); }
    tick();
    if (!DEG._cd) DEG._cd = setInterval(tick, 1000);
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
        '<button class="icon-btn sheet-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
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
  var ICON_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';
  DEG.wireSoundButtons = function () {
    DEG.$$("[data-sound-toggle]").forEach(function (b) {
      function paint() { b.innerHTML = DEG.sound.muted ? ICON_OFF : ICON_ON; b.setAttribute("aria-label", DEG.sound.muted ? "Turn sound on" : "Turn sound off"); }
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
    if (path === "hub") base = base.replace(/(rare|common|groups|word)\/$/, "");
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
    while (s > min && (node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1)) { s -= 1; node.style.fontSize = s + "px"; }
  };

  /* iOS: makes :active fire on touch so press feedback is instant */
  document.addEventListener("touchstart", function () {}, { passive: true });
  document.addEventListener("DOMContentLoaded", function () { DEG.wireSoundButtons(); DEG.wireTopbar(); DEG.startCountdowns(); });
})();
