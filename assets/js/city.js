/* Where did my $20 go?: the golden-hour pixel city every screen is set in.
   Drawn into a low-resolution canvas and scaled up with crisp pixels.
   Static layers are pre-rendered; only clouds, blinkers, window lights and the bus move,
   on a 24 fps clock with pixel-snapped positions, and nothing moves with reduced motion. */
(function () {
  "use strict";
  var DEG = window.DEG;

  var SKY = ["#2B2357", "#382665", "#4F2E70", "#6B3878", "#8C437D", "#AE4F7E", "#CE617B", "#E77A72", "#F49867", "#F9B867", "#FCD27E"];
  var FAR = "#6A4279", FAR_WIN = "#93597F", FAR_TOP = "#7C4C80";
  var NEAR = "#211735", NEAR_TOP = "#3A2450", NEAR_RIM = "#5C3060", WIN_OFF = "#2C2044";
  var WIN_ON = ["#FFD36B", "#FFD36B", "#FFD36B", "#FFB65C", "#FFB65C", "#FFE7A3", "#FFD36B", "#9FE0FF"];
  var GROUND = "#15102A";
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16; });
  var bay = function (x, y) { return BAYER[(y & 3) * 4 + (x & 3)]; };
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  var SKYRGB = SKY.map(rgb);

  function layer(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

  DEG.city = function (canvas, o) {
    o = o || {};
    var wrap = canvas.parentNode, ctx = canvas.getContext("2d");
    var st = { W: 0, H: 0, px: 3, hz: 0 }, L = {}, clouds = [], blinkers = [], windows = [], bus = null;
    var raf = 0, last = 0, onScreen = true, built = false, nextBus = 0, nextFlicker = 0;
    var seedBase = o.seed || "deg-city";

    function build() {
      var r = wrap.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return;
      var px = o.px ? o.px(r.width, r.height) : (r.width < 640 ? 3 : 4);
      var W = Math.ceil(r.width / px), H = Math.ceil(r.height / px);
      var hz = o.horizon >= 1 ? H : Math.round(H * (o.horizon || 0.8));
      st = { W: W, H: H, px: px, hz: hz };
      canvas.width = W; canvas.height = H;
      canvas.style.width = W * px + "px"; canvas.style.height = H * px + "px";
      var rand = DEG.rng(DEG.hash(seedBase + ":" + W));

      /* --- sky, with a low sun and two dithered halos --- */
      var sky = layer(W, hz), sc = sky.getContext("2d"), img = sc.createImageData(W, hz), d = img.data;
      var R = Math.max(3, Math.round(Math.min(W * 0.5, hz) * (o.sunSize || 0.17)));
      var sx = Math.round(W * (o.sunX == null ? 0.74 : o.sunX)), sy = hz - Math.round(R * (o.sunLift == null ? 0.55 : o.sunLift));
      var n = SKYRGB.length - 1;
      for (var y = 0; y < hz; y++) {
        var t = (y / Math.max(1, hz - 1)) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
        var blend = Math.max(0, (f - 0.62) / 0.38);
        for (var x = 0; x < W; x++) {
          var b = bay(x, y), c = SKYRGB[blend > b ? i + 1 : i];
          var dx = x - sx, dy = (y - sy) * 1.05, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < R) c = dist > R - 1.2 && dy > 0 ? [255, 202, 110] : dist < R * 0.55 && dx + dy < -R * 0.2 ? [255, 246, 214] : [255, 226, 150];
          else if (dist < R * 1.4 && b < 0.5) c = [252, 214, 140];
          else if (dist < R * 2.1 && b < 0.22) c = [250, 196, 128];
          var k = (y * W + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
        }
      }
      sc.putImageData(img, 0, 0);
      L.sky = sky;

      /* --- clouds: flat bottoms, lit from below by the low sun --- */
      clouds = [];
      var nClouds = o.clouds == null ? Math.max(2, Math.round(W / 70)) : o.clouds;
      for (var ci = 0; ci < nClouds; ci++) {
        var cw = Math.round(14 + rand() * 30), ch = Math.round(5 + rand() * 6);
        var cl = layer(cw, ch), cc = cl.getContext("2d"), blobs = [];
        var nb = 3 + Math.floor(rand() * 3);
        for (var bi = 0; bi < nb; bi++) blobs.push({ x: cw * (0.15 + 0.7 * (bi / (nb - 1 || 1))) + (rand() - 0.5) * 4, y: ch - 1, rx: cw * (0.16 + rand() * 0.14), ry: ch * (0.55 + rand() * 0.45) });
        var inside = function (px_, py_) { return blobs.some(function (bl) { var ax = (px_ - bl.x) / bl.rx, ay = (py_ - bl.y) / bl.ry; return ax * ax + ay * ay <= 1; }); };
        for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) {
          if (!inside(xx + 0.5, yy + 0.5)) continue;
          var col = yy >= ch - 1 || !inside(xx + 0.5, yy + 1.5) ? "#FFC79A" : yy < ch * 0.45 ? (bay(xx, yy) < 0.5 ? "#9C5590" : "#B9618E") : "#D8728C";
          if (!inside(xx + 0.5, yy - 0.5) && yy < ch * 0.5) col = "#C96F94";
          cc.fillStyle = col; cc.fillRect(xx, yy, 1, 1);
        }
        clouds.push({ c: cl, x: rand() * (W + cw) - cw, y: Math.round(hz * (0.06 + rand() * 0.42)), v: 0.6 + rand() * 1.1 });
      }

      /* --- far skyline: hazy, tinted by the sky --- */
      var far = layer(W, hz), fc = far.getContext("2d"), tall = o.tall || 1;
      for (var fx = -4; fx < W;) {
        var fw = 5 + Math.floor(rand() * 10), fh = Math.round(hz * (0.12 + rand() * 0.2) * tall);
        fc.fillStyle = FAR; fc.fillRect(fx, hz - fh, fw, fh);
        fc.fillStyle = FAR_TOP; fc.fillRect(fx, hz - fh, fw, 1);
        if (rand() < 0.3) { fc.fillStyle = FAR; fc.fillRect(fx + Math.floor(fw / 2), hz - fh - 3, 1, 3); }
        fc.fillStyle = FAR_WIN;
        for (var wy = hz - fh + 3; wy < hz - 2; wy += 3) for (var wx = fx + 1; wx < fx + fw - 1; wx += 2) if (rand() < 0.12) fc.fillRect(wx, wy, 1, 1);
        fx += fw + Math.floor(rand() * 3) - 1;
      }
      L.far = far;

      /* --- near skyline: deep plum towers, warm window grids, rim light on the sun side --- */
      var near = layer(W, hz), nc = near.getContext("2d");
      blinkers = []; windows = [];
      var maxH = o.skyline || 0.5;
      for (var nx = -Math.floor(rand() * 6); nx < W;) {
        var nw = 9 + Math.floor(rand() * 15), big = rand() < 0.28;
        var nh = Math.round(hz * (big ? maxH * (0.8 + rand() * 0.2) : maxH * (0.3 + rand() * 0.45)) * tall);
        var top = hz - nh;
        nc.fillStyle = NEAR; nc.fillRect(nx, top, nw, nh);
        nc.fillStyle = NEAR_TOP; nc.fillRect(nx, top, nw, 1);
        nc.fillStyle = NEAR_RIM; nc.fillRect(nx + nw / 2 < sx ? nx + nw - 1 : nx, top, 1, nh);
        // rooftop: a stepped crown, an antenna with a blinker, or a water tower
        var roof = rand();
        if (big && roof < 0.5) {
          nc.fillStyle = NEAR; nc.fillRect(nx + 2, top - 2, nw - 4, 2); nc.fillRect(nx + 4, top - 4, Math.max(1, nw - 8), 2);
          nc.fillStyle = NEAR_TOP; nc.fillRect(nx + 2, top - 2, nw - 4, 1); nc.fillRect(nx + 4, top - 4, Math.max(1, nw - 8), 1);
          var ax = nx + Math.floor(nw / 2), ah = 4 + Math.floor(rand() * 5);
          nc.fillStyle = NEAR; nc.fillRect(ax, top - 4 - ah, 1, ah);
          blinkers.push({ x: ax, y: top - 5 - ah, p: rand() });
        } else if (roof < 0.75) {
          var axx = nx + 2 + Math.floor(rand() * Math.max(1, nw - 4)), ahh = 3 + Math.floor(rand() * 4);
          nc.fillStyle = NEAR; nc.fillRect(axx, top - ahh, 1, ahh);
          if (rand() < 0.6) blinkers.push({ x: axx, y: top - ahh - 1, p: rand() });
        } else if (nw > 10) {
          var tx = nx + 2 + Math.floor(rand() * (nw - 7));
          nc.fillStyle = NEAR; nc.fillRect(tx, top - 5, 4, 3); nc.fillRect(tx, top - 2, 1, 2); nc.fillRect(tx + 3, top - 2, 1, 2);
          nc.fillStyle = NEAR_TOP; nc.fillRect(tx, top - 6, 4, 1);
        }
        // window grid
        for (var gy = top + 2; gy < hz - 3; gy += 3) {
          for (var gx = nx + 2; gx < nx + nw - 2; gx += 3) {
            var lit = rand() < 0.3;
            var wcol = lit ? WIN_ON[Math.floor(rand() * WIN_ON.length)] : WIN_OFF;
            nc.fillStyle = wcol; nc.fillRect(gx, gy, 2, 1);
            if (gx >= 0 && gx < W) windows.push({ x: gx, y: gy, lit: lit, col: lit ? wcol : WIN_ON[0] });
          }
        }
        nx += nw + (rand() < 0.25 ? 2 + Math.floor(rand() * 4) : Math.floor(rand() * 2) - 1);
      }
      L.near = near;

      /* --- street + ground --- */
      var front = layer(W, H), gc = front.getContext("2d");
      if (hz < H) {
        gc.fillStyle = GROUND; gc.fillRect(0, hz, W, H - hz);
        gc.fillStyle = "#3E3060"; gc.fillRect(0, hz, W, 1);
        gc.fillStyle = "#1C1531"; gc.fillRect(0, hz + 1, W, 5);
        gc.fillStyle = "#8C7440";
        for (var lx = (Math.floor(rand() * 6)); lx < W; lx += 7) gc.fillRect(lx, hz + 3, 3, 1);
        gc.fillStyle = "#2B2248"; gc.fillRect(0, hz + 6, W, 1);
        // street lamps with a warm pool on the pavement
        var step = 34 + Math.floor(rand() * 10);
        for (var px_ = 8 + Math.floor(rand() * 20); px_ < W; px_ += step) {
          for (var gyy = -5; gyy <= 1; gyy++) for (var gxx = -5; gxx <= 5; gxx++) {
            var dd = Math.sqrt(gxx * gxx + gyy * gyy * 2.2);
            if (dd < 5.2 && bay(px_ + gxx, hz - 9 + gyy) < (1 - dd / 5.2) * 0.55) { gc.fillStyle = "#6E4A5E"; gc.fillRect(px_ + gxx, hz - 9 + gyy, 1, 1); }
          }
          gc.fillStyle = "#2F2650"; gc.fillRect(px_, hz - 8, 1, 8);
          gc.fillStyle = "#FFE7A3"; gc.fillRect(px_ - 1, hz - 9, 3, 1);
          gc.fillStyle = "#5A4470"; gc.fillRect(px_ - 2, hz, 5, 1);
        }
      }
      L.front = front;
      built = true;
      bus = null; nextBus = performance.now() + 2500 + rand() * 6000;
    }

    function drawBus(now) {
      if (st.hz >= st.H || st.H - st.hz < 8 || o.bus === false) return;
      if (!bus && now > nextBus) bus = { x: 0, dir: Math.random() < 0.5 ? 1 : -1, t0: now };
      if (!bus) return;
      var w = 22, speed = 9; // low-res px per second
      var dist = ((now - bus.t0) / 1000) * speed;
      var x = bus.dir > 0 ? -w + dist : st.W - dist;
      if (x > st.W + 2 || x < -w - 2) { bus = null; nextBus = now + 16000 + Math.random() * 18000; return; }
      x = Math.round(x);
      // Keep the whole bus in the foreground roadway. Starting it above the
      // horizon made half its body appear embedded in the skyline buildings.
      var y = st.hz + 1;
      ctx.fillStyle = "#EFE1B4"; ctx.fillRect(x, y, w, 6);
      ctx.fillStyle = "#3FAE7A"; ctx.fillRect(x, y + 4, w, 1);
      ctx.fillStyle = "#2A2146"; for (var i = 0; i < 5; i++) ctx.fillRect(x + 2 + i * 4, y + 1, 3, 2);
      ctx.fillStyle = "#9FE0FF"; ctx.fillRect(x + (bus.dir > 0 ? w - 3 : 1), y + 1, 2, 2);
      ctx.fillStyle = "#FFF4CF"; ctx.fillRect(x + (bus.dir > 0 ? w - 1 : 0), y + 4, 1, 1);
      ctx.fillStyle = "#0E0A1A"; ctx.fillRect(x + 3, y + 6, 3, 1); ctx.fillRect(x + w - 6, y + 6, 3, 1);
    }

    function draw(now) {
      if (!built) return;
      now = now || performance.now();
      var W = st.W, hz = st.hz, secs = now / 1000, still = DEG.reducedMotion;
      ctx.drawImage(L.sky, 0, 0);
      clouds.forEach(function (c) {
        var span = W + c.c.width + 8, x = still ? c.x : (((c.x + c.c.width + secs * c.v) % span) + span) % span - c.c.width;
        ctx.drawImage(c.c, Math.round(x), c.y);
      });
      ctx.drawImage(L.far, 0, 0);
      ctx.drawImage(L.near, 0, 0);
      blinkers.forEach(function (b) { ctx.fillStyle = still || ((secs + b.p * 2) % 2) < 1 ? "#FF5A5A" : "#5C2238"; ctx.fillRect(b.x, b.y, 1, 1); });
      ctx.drawImage(L.front, 0, 0);
      if (!still) drawBus(now);
    }

    function flicker(now) {
      if (now < nextFlicker || !windows.length) return;
      nextFlicker = now + 1400 + Math.random() * 2600;
      var w = windows[Math.floor(Math.random() * windows.length)], nc = L.near.getContext("2d");
      w.lit = !w.lit; nc.fillStyle = w.lit ? w.col : WIN_OFF; nc.fillRect(w.x, w.y, 2, 1);
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (now - last < 42) return; // 24 fps; draw coordinates still snap to whole pixels
      last = now;
      flicker(now);
      draw(now);
    }
    function play() {
      cancelAnimationFrame(raf); raf = 0;
      if (DEG.reducedMotion || document.hidden || !onScreen) { draw(); return; }
      raf = requestAnimationFrame(loop);
    }

    var rt = 0;
    function rebuild() { clearTimeout(rt); rt = setTimeout(function () { build(); draw(); play(); }, 60); }
    build(); draw(); play();
    if (window.ResizeObserver) new ResizeObserver(rebuild).observe(wrap); else window.addEventListener("resize", rebuild);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; play(); }).observe(wrap);
    document.addEventListener("visibilitychange", play);
    return { redraw: function () { build(); draw(); play(); }, get info() { return st; } };
  };

  // Every [data-city] box gets a scene; options come from data attributes.
  DEG.mountCities = function () {
    DEG.$$("[data-city]").forEach(function (box) {
      if (box.__city) return;
      var cv = document.createElement("canvas");
      cv.className = "city-canvas"; cv.setAttribute("aria-hidden", "true");
      box.prepend(cv);
      var ds = box.dataset;
      box.__city = DEG.city(cv, {
        horizon: ds.horizon ? +ds.horizon : 0.8,
        clouds: ds.clouds ? +ds.clouds : null,
        sunX: ds.sunX ? +ds.sunX : null,
        sunSize: ds.sunSize ? +ds.sunSize : null,
        sunLift: ds.sunLift ? +ds.sunLift : null,
        skyline: ds.skyline ? +ds.skyline : null,
        bus: ds.bus !== "off",
        seed: ds.city || "deg-city",
        px: ds.px ? function () { return +ds.px; } : null
      });
    });
  };
  document.addEventListener("DOMContentLoaded", DEG.mountCities);
})();
