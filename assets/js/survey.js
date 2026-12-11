/* Rare Coin + Common Cents: shared survey engine */
(function () {
  "use strict";
  const DEG = window.DEG, $ = DEG.$, esc = DEG.esc;
  const CFG = window.SURVEY, RARE = CFG.game === "rare";
  const PROMPTS = window.DEG_PROMPTS;
  const ROUND = 7, SECONDS = 25, RING = 2 * Math.PI * 20;
  const byId = {}; PROMPTS.forEach((p) => (byId[p.id] = p));

  /* ---------------- tiers ---------------- */
  const RARE_TIERS = [
    { key: "penny", max: 10, name: "PENNY", pts: 5, label: "1¢", line: "Everyone said that one." },
    { key: "nickel", max: 25, name: "NICKEL", pts: 15, label: "5¢", line: "A few people beat you to it." },
    { key: "dime", max: 45, name: "DIME", pts: 30, label: "10¢", line: "Decent, but not rare." },
    { key: "quarter", max: 65, name: "QUARTER", pts: 50, label: "25¢", line: "Now we’re getting somewhere." },
    { key: "loonie", max: 85, name: "LOONIE", pts: 75, label: "$1", line: "Rare find!" },
    { key: "toonie", max: 101, name: "TOONIE", pts: 100, label: "$2", line: "Mint condition. Almost nobody gets that." }
  ];
  const COMMON_TIERS = [
    { key: "ceo", maxRank: 1, name: "CEO", floor: 6, pts: 100, color: "#D99A21", short: "CEO", rankText: "#1", line: "The #1 answer. Corner office!" },
    { key: "vp", maxRank: 4, name: "VP", floor: 5, pts: 60, color: "#1F4FA8", short: "VP", rankText: "#2–4", line: "A top-four answer. Big title." },
    { key: "manager", maxRank: 9, name: "MANAGER", floor: 4, pts: 35, color: "#2F6FDE", short: "MGR", rankText: "#5–9", line: "Solidly popular." },
    { key: "supervisor", maxRank: 15, name: "SUPERVISOR", floor: 3, pts: 18, color: "#4E8BD9", short: "SUP", rankText: "#10–15", line: "On the board, middle of the pack." },
    { key: "associate", maxRank: 22, name: "ASSOCIATE", floor: 2, pts: 8, color: "#7397C4", short: "ASC", rankText: "#16–22", line: "A bit niche for this game." },
    { key: "intern", maxRank: 9999, name: "INTERN", floor: 1, pts: 3, color: "#93A1B3", short: "INT", rankText: "#23+", line: "Correct, but hardly anyone says that." }
  ];
  const TITLES = RARE
    ? [[600, "The Mint"], [450, "Bank Vault"], [300, "Savings Account"], [150, "Coin Jar"], [0, "Piggy Bank"]]
    : [[560, "CEO"], [420, "Vice President"], [300, "Manager"], [200, "Supervisor"], [100, "Associate"], [0, "Intern"]];
  const tierByKey = (k) => (RARE ? RARE_TIERS : COMMON_TIERS).find((t) => t.key === k);
  const rareTier = (points) => RARE_TIERS.find((t) => points <= t.max);
  const commonRank = (p, a) => 1 + p.a.filter((x) => x[1] < a[1]).length;
  const commonTier = (rank) => COMMON_TIERS.find((t) => rank <= t.maxRank);
  function scoreFor(p, a) {
    if (RARE) { const t = rareTier(a[1]); return { tier: t.key, pts: t.pts }; }
    const rank = commonRank(p, a), t = commonTier(rank);
    return { tier: t.key, pts: t.pts, rank };
  }

  /* ---------------- graphics ---------------- */
  const COIN = {
    penny: { fill: "#B8693D", rim: "#8A4523", hi: "#E09A6A", ink: "#FFE9DA", size: 0.8 },
    nickel: { fill: "#BCC3CA", rim: "#868E97", hi: "#E6EAEE", ink: "#2A3037", size: 0.84 },
    dime: { fill: "#D3D9DF", rim: "#9AA2AB", hi: "#F3F5F7", ink: "#2A3037", size: 0.74 },
    quarter: { fill: "#C3CAD1", rim: "#8A929B", hi: "#E7EBEF", ink: "#2A3037", size: 0.9 },
    loonie: { fill: "#D8B14A", rim: "#9F7D24", hi: "#F4D982", ink: "#3A2904", size: 0.96 },
    toonie: { fill: "#D8B14A", ring: "#C9CFD5", rim: "#8A929B", hi: "#F4D982", ink: "#3A2904", size: 1 }
  };
  function coinSVG(key, px) {
    const c = COIN[key], t = tierByKey(key) || RARE_TIERS[0], s = px * c.size;
    const face = c.ring
      ? `<circle cx="50" cy="50" r="44" fill="${c.ring}"/><circle cx="50" cy="50" r="29" fill="${c.fill}"/><circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`
      : `<circle cx="50" cy="50" r="44" fill="${c.fill}"/><circle cx="50" cy="50" r="36" fill="none" stroke="${c.hi}" stroke-opacity=".7" stroke-width="3"/>`;
    return `<svg width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50) scale(${(s / px).toFixed(3)}) translate(-50 -50)"><circle cx="50" cy="52" r="48" fill="${c.rim}"/>${face}<text x="50" y="${t.label.length > 2 ? 60 : 61}" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-weight="850" font-size="${t.label.length > 2 ? 26 : 30}" fill="${c.ink}">${t.label}</text></g></svg>`;
  }
  function coinFlat(key, w) {
    const c = COIN[key];
    const inner = c.ring
      ? `<ellipse cx="50" cy="20" rx="48" ry="19" fill="${c.ring}"/><ellipse cx="50" cy="20" rx="30" ry="11.5" fill="${c.fill}"/>`
      : `<ellipse cx="50" cy="20" rx="48" ry="19" fill="${c.fill}"/><ellipse cx="50" cy="20" rx="37" ry="13.5" fill="none" stroke="${c.hi}" stroke-opacity=".65" stroke-width="3"/>`;
    return `<svg width="${w}" height="${(w * 0.45).toFixed(1)}" viewBox="0 0 100 45" aria-hidden="true"><ellipse cx="50" cy="25" rx="48" ry="19" fill="${c.rim}"/>${inner}</svg>`;
  }
  function floorBadge(t, px) {
    return `<svg width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="26" fill="${t.color}"/><text x="50" y="40" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-weight="800" font-size="13" letter-spacing="2" fill="#fff" fill-opacity=".8">FLOOR</text><text x="50" y="80" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-weight="850" font-size="44" fill="#fff">${t.floor}</text></svg>`;
  }
  function noneBadge(px, kind) {
    const ink = "currentColor";
    return kind === "pass"
      ? `<svg width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="5" stroke-dasharray="6 8"/><path d="M38 50h24M54 40l10 10-10 10" stroke="${ink}" stroke-opacity=".7" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      : `<svg width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="38" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="6"/><path d="M50 32v20l12 8" stroke="${ink}" stroke-opacity=".8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M40 8h20" stroke="${ink}" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/></svg>`;
  }
  const badgeFor = (r, px) => (r.tier ? (RARE ? coinSVG(r.tier, px) : floorBadge(tierByKey(r.tier), px)) : noneBadge(px, r.kind));
  const EMBLEM = RARE
    ? `<svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true"><circle cx="60" cy="63" r="50" fill="#8A929B"/><circle cx="60" cy="60" r="48" fill="#C9CFD5"/><circle cx="60" cy="60" r="32" fill="#D8B14A"/><circle cx="60" cy="60" r="40" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.5"/><path d="M60 44l4.6 9.6 10.4 1.2-7.7 7.1 2.1 10.4L60 67.2l-9.4 5.1 2.1-10.4-7.7-7.1 10.4-1.2z" fill="#FFF3CF"/><path d="M102 14l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4z" fill="#F4D982"/><path d="M16 92l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#F4D982" opacity=".8"/></svg>`
    : `<svg viewBox="0 0 120 120" width="112" height="112" aria-hidden="true"><rect x="10" y="62" width="22" height="54" rx="3" fill="#A6BFE0"/><rect x="88" y="50" width="24" height="66" rx="3" fill="#A6BFE0"/><rect x="38" y="18" width="44" height="98" rx="5" fill="#1F3A63"/><path d="M60 4v14" stroke="#1F3A63" stroke-width="3"/><g fill="#FFD66B">${[0, 1, 2, 3, 4, 5].map((r) => `<rect x="46" y="${26 + r * 14}" width="10" height="8" rx="1.5" opacity="${r === 0 ? 1 : 0.45}"/><rect x="64" y="${26 + r * 14}" width="10" height="8" rx="1.5" opacity="${r === 0 ? 1 : r % 2 ? 0.8 : 0.45}"/>`).join("")}</g></svg>`;

  /* ---------------- answer matching ---------------- */
  function norm(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ").replace(/[’'`]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
      .replace(/^(a|an|the|my|your|some)\s+(?=\S{2,})/, "");
  }
  function singular(w) {
    if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
    if (w.length > 4 && /(sses|xes|ches|shes|zes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
    return w;
  }
  const keyOf = (s) => norm(s).split(" ").map(singular).join("");
  // Second reading: only drop a plain trailing "s" (loonies → loonie, not loony)
  const keyOf2 = (s) => norm(s).split(" ").map((w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w)).join("");
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function prep(p) {
    if (p._k) return;
    const keys = (names) => [...new Set(names.flatMap((n) => [keyOf(n), keyOf2(n)]))];
    p._k = p.a.map((a) => keys([a[0]].concat(a.slice(2))));
    p._w = (p.wrong || []).map((w) => keys([w[0]].concat(w.slice(2))));
  }
  function match(p, input) {
    prep(p);
    const ks = [...new Set([keyOf(input), keyOf2(input)])].filter(Boolean);
    if (!ks.length) return null;
    const has = (list, i) => ks.some((k) => list[i].includes(k));
    for (let i = 0; i < p._k.length; i++) if (has(p._k, i)) return { kind: "answer", a: p.a[i] };
    for (let i = 0; i < p._w.length; i++) if (has(p._w, i)) return { kind: "wrong", w: p.wrong[i] };
    const fuzzy = (lists, make) => {
      let best = null, bd = 99;
      ks.forEach((k) => {
        if (k.length < 5) return;
        lists.forEach((kl, i) => kl.forEach((kk) => {
          if (kk.length < 5) return;
          const lim = Math.max(k.length, kk.length) >= 9 ? 2 : 1, d = lev(k, kk, lim);
          if (d <= lim && d < bd) { bd = d; best = make(i); }
        }));
      });
      return best;
    };
    return fuzzy(p._k, (i) => ({ kind: "answer", a: p.a[i] })) || fuzzy(p._w, (i) => ({ kind: "wrong", w: p.wrong[i] }));
  }

  /* ---------------- state ---------------- */
  const S = { mode: "daily", ids: [], results: [], score: 0, done: false, open: -1, locked: true, pile: 0 };
  const dailyKey = () => CFG.game + ":daily:" + DEG.dateKey();
  const cur = () => byId[S.ids[S.results.length]];
  function save() {
    if (S.mode !== "daily") return;
    DEG.store.set(dailyKey(), { ids: S.ids, results: S.results, score: S.score, done: S.done, open: S.open });
  }
  function dailyIds() { return DEG.dailyPick(CFG.game + "-v1", PROMPTS.length, ROUND).map((i) => PROMPTS[i].id); }

  /* ---------------- build DOM ---------------- */
  const app = $("#app");
  const SOUND_BTN = '<button class="icon-btn" data-sound-toggle></button>';
  const BACK = '<a class="back-link" href="../"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Games</a>';
  const legend = RARE
    ? RARE_TIERS.map((t) => `<div>${coinSVG(t.key, 30)}<span><b>${t.name[0] + t.name.slice(1).toLowerCase()}</b>${t.pts} pts</span></div>`).join("")
    : COMMON_TIERS.map((t) => `<div>${floorBadge(t, 30)}<span><b>${t.name === "CEO" || t.name === "VP" ? t.name : t.name[0] + t.name.slice(1).toLowerCase()}</b>${t.rankText} · ${t.pts}</span></div>`).join("");

  app.innerHTML = `
  <section class="screen intro" id="intro">
    <div class="s-top">${BACK}${SOUND_BTN}</div>
    <div class="intro-scroll"><div class="intro-inner">
      <div class="emblem" id="emblem">${EMBLEM}</div>
      <h1 class="display">${esc(CFG.name)}</h1>
      <p class="tagline">${esc(CFG.tagline)}</p>
      <div class="seg" id="modeSeg"><span class="seg-thumb"></span><button data-value="daily">Daily</button><button data-value="unlimited">Unlimited ∞</button></div>
      <button class="btn btn-accent btn-lg btn-start" id="startBtn">Start</button>
      <div class="intro-meta" id="introMeta"></div>
      <div class="intro-card">
        <div class="eyebrow">How to play</div>
        <ul class="howto">${CFG.howto.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
        <div class="legend">${legend}</div>
      </div>
    </div></div>
  </section>
  <section class="screen play" id="play" hidden>
    <div class="scene" id="scene"></div>
    <div class="hud">
      <button class="icon-btn" id="quitBtn" aria-label="Leave round"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="hud-score"><span class="eyebrow">Score</span><b class="num" id="score">0</b></div>
      <div class="pips" id="pips" aria-hidden="true"></div>
      ${SOUND_BTN}
    </div>
    <div class="stage" id="stage"></div>
    <form class="answer-bar away" id="bar" autocomplete="off">
      <div class="answer-inner">
        <div class="timer" id="timer" role="timer" aria-label="Seconds left"><svg viewBox="0 0 48 48"><circle class="track" cx="24" cy="24" r="20"/><circle class="prog" id="ring" cx="24" cy="24" r="20" stroke-dasharray="${RING}" stroke-dashoffset="0"/></svg><span class="num" id="secs">${SECONDS}</span></div>
        <input class="answer-input" id="answer" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="60" placeholder="Type one answer…" aria-label="Your answer">
        <button class="btn btn-accent" type="submit" id="goBtn">Go</button>
        <button class="btn btn-ghost" type="button" id="passBtn">Pass</button>
      </div>
    </form>
  </section>
  <section class="screen done" id="done" hidden>
    <div class="s-top">${BACK}${SOUND_BTN}</div>
    <div class="done-scroll"><div class="done-inner" id="doneInner"></div></div>
  </section>`;

  const intro = $("#intro"), play = $("#play"), done = $("#done"), stage = $("#stage"), bar = $("#bar"), input = $("#answer");
  const scene = $("#scene"), pipsEl = $("#pips"), scoreEl = $("#score");

  /* ---------------- scene ---------------- */
  function buildScene() {
    if (RARE) {
      scene.innerHTML = `<div class="vault-glow"></div>
        <div class="meter" id="meter">${RARE_TIERS.slice().reverse().map((t) => `<div class="meter-row" data-tier="${t.key}">${coinSVG(t.key, 28)}<span>${t.label}</span></div>`).join("")}
        <svg class="meter-marker" id="marker" viewBox="0 0 12 16"><path d="M1 1l10 7-10 7z" fill="#E5B53F"/></svg></div>
        <div class="jar" id="jar"></div>`;
    } else {
      scene.innerHTML = `<div class="sun"></div><div class="skyline"></div>
        <div class="tower" id="tower"><div class="car" id="car"></div>${COMMON_TIERS.map((t) => `<div class="floor" data-tier="${t.key}"><span>${t.short}</span></div>`).join("")}</div>`;
    }
    S.pile = 0;
    S.markerSpring = null;
  }
  function sceneHit(tierKey, instant) {
    DEG.$$(".meter-row, .floor", scene).forEach((n) => n.classList.toggle("hit", n.dataset.tier === tierKey));
    if (RARE) {
      const row = $(`.meter-row[data-tier="${tierKey}"]`, scene), marker = $("#marker");
      if (!row || !marker) return;
      const y = row.offsetTop + row.offsetHeight / 2 - 8;
      if (!S.markerSpring) S.markerSpring = new DEG.Spring({ value: 0, response: 0.5, damping: 0.78, restDelta: 0.3, onUpdate: (v) => (marker.style.transform = `translateY(${v}px)`) });
      marker.classList.add("on");
      if (instant) S.markerSpring.jump(y); else S.markerSpring.set(y, { velocity: 600 });
    } else {
      const fl = $(`.floor[data-tier="${tierKey}"]`, scene), car = $("#car");
      if (!fl || !car) return;
      car.style.height = fl.offsetHeight + "px";
      if (!S.markerSpring) S.markerSpring = new DEG.Spring({ value: $(".floor:last-child", scene).offsetTop, response: 0.7, damping: 1, restDelta: 0.3, onUpdate: (v) => (car.style.transform = `translateY(${v}px)`) });
      car.classList.add("on");
      if (instant) S.markerSpring.jump(fl.offsetTop); else S.markerSpring.set(fl.offsetTop);
    }
  }
  function dropCoin(key, instant) {
    const jar = $("#jar");
    if (!jar || !jar.offsetParent) return;
    const w = Math.round(40 * COIN[key].size + 6), fh = w * 0.45;
    const x = 8 + Math.random() * Math.max(0, jar.clientWidth - w - 16);
    const land = Math.max(4, jar.clientHeight - fh - 4 - S.pile);
    S.pile = Math.min(S.pile + fh * 0.5, jar.clientHeight * 0.7);
    const coin = DEG.el(`<div class="jar-coin">${coinFlat(key, w)}</div>`);
    jar.appendChild(coin);
    const put = (v) => (coin.style.transform = `translate3d(${x.toFixed(1)}px,${v.toFixed(1)}px,0)`);
    if (instant) { put(land); return; }
    const sp = new DEG.Spring({ value: -fh - 30, response: 0.5, damping: 0.5, restDelta: 0.4, onUpdate: put });
    put(-fh - 30);
    sp.set(land, { velocity: 700 });
  }

  /* ---------------- HUD ---------------- */
  const scoreSpring = new DEG.Spring({ value: 0, response: 0.7, damping: 1, restDelta: 0.3, onUpdate: (v) => (scoreEl.textContent = Math.round(v)) });
  function renderPips() {
    let html = "";
    for (let i = 0; i < ROUND; i++) {
      const r = S.results[i];
      let style = "", cls = "pip";
      if (r) {
        if (r.tier) style = RARE ? `background:${COIN[r.tier].fill}` : `background:${tierByKey(r.tier).color}`;
        else cls += " miss";
      } else if (i === S.results.length && !S.locked) cls += " now";
      html += `<span class="${cls}" style="${style}"></span>`;
    }
    pipsEl.innerHTML = html;
  }

  /* ---------------- timer ---------------- */
  let tEnd = 0, tRaf = 0, lastSec = SECONDS;
  const ring = $("#ring"), secsEl = $("#secs"), timerEl = $("#timer");
  function startTimer() {
    tEnd = performance.now() + SECONDS * 1000; lastSec = SECONDS + 1;
    timerEl.classList.remove("urgent");
    cancelAnimationFrame(tRaf);
    const loop = (now) => {
      const rem = Math.max(0, tEnd - now);
      ring.style.strokeDashoffset = String(RING * (1 - rem / (SECONDS * 1000)));
      const sec = Math.ceil(rem / 1000);
      if (sec !== lastSec) {
        lastSec = sec; secsEl.textContent = sec;
        if (sec <= 5 && sec > 0) { timerEl.classList.add("urgent"); DEG.sound.play("tick"); }
      }
      if (rem <= 0) { finish({ kind: "timeout" }); return; }
      tRaf = requestAnimationFrame(loop);
    };
    tRaf = requestAnimationFrame(loop);
  }
  const stopTimer = () => cancelAnimationFrame(tRaf);

  /* ---------------- card motion ---------------- */
  function cardIn(node, from) {
    from = from || 16;
    const sp = new DEG.Spring({
      value: 0, response: 0.48, damping: 1, restDelta: 0.002,
      onUpdate: (p) => { node.style.opacity = String(Math.min(1, p * 1.4)); node.style.transform = `translateY(${((1 - p) * from).toFixed(2)}px) scale(${(0.97 + 0.03 * p).toFixed(4)})`; }
    });
    sp.onUpdate(0); sp.set(1);
  }
  function cardOut(node) {
    if (!node) return;
    const sp = new DEG.Spring({
      value: 1, response: 0.3, damping: 1, restDelta: 0.01,
      onUpdate: (p) => { node.style.opacity = String(Math.max(0, p)); node.style.transform = `scale(${(0.96 + 0.04 * p).toFixed(4)})`; }
    });
    sp.set(0);
  }

  /* ---------------- flow ---------------- */
  function showScreen(s) { [intro, play, done].forEach((x) => (x.hidden = x !== s)); }

  function loadPrompt() {
    const p = cur();
    S.locked = false;
    S.open = S.results.length; save();
    stage.innerHTML = `<div class="card prompt-card"><div class="eyebrow">Prompt ${S.results.length + 1} of ${ROUND}</div><div class="prompt-text">${esc(p.q)}</div><div class="hint">${esc(CFG.hint)}</div></div>`;
    stage.scrollTop = 0;
    cardIn(stage.firstElementChild);
    input.value = ""; input.disabled = false;
    bar.classList.remove("away");
    input.focus({ preventScroll: true });
    renderPips();
    startTimer();
  }

  function reject(msg) {
    DEG.sound.play("bad"); DEG.haptic(30);
    input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    DEG.toast(msg, { duration: 2600 });
    input.select();
  }

  bar.addEventListener("submit", (e) => {
    e.preventDefault();
    if (S.locked) return;
    const val = input.value.trim();
    if (!val) { input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake"); return; }
    const m = match(cur(), val);
    if (!m) return reject("Not on the board. Try another!");
    if (m.kind === "wrong") return reject("Nope: " + m.w[1]);
    finish(m);
  });
  $("#passBtn").addEventListener("click", () => { if (!S.locked) finish({ kind: "pass" }); });

  function finish(res) {
    if (S.locked) return;
    S.locked = true;
    stopTimer();
    const typed = input.value.trim();
    input.disabled = true; input.blur();
    bar.classList.add("away");
    const p = cur();
    let r;
    if (res.kind === "answer") { const sc = scoreFor(p, res.a); r = { id: p.id, name: res.a[0], typed, pts: sc.pts, tier: sc.tier, rank: sc.rank || null }; }
    else r = { id: p.id, name: null, pts: 0, tier: null, kind: res.kind };
    S.results.push(r);
    S.score += r.pts;
    S.open = -1;
    if (S.results.length >= ROUND) S.done = true;
    save();
    renderPips();
    cardOut(stage.firstElementChild);

    if (r.tier) {
      sceneHit(r.tier);
      if (RARE) {
        dropCoin(r.tier);
        setTimeout(() => { const big = r.pts >= 75; DEG.sound.play(big ? "bigcoin" : "coin"); DEG.haptic(big ? [12, 40, 12] : 12); }, 180);
      } else {
        DEG.sound.play("rise");
        setTimeout(() => { DEG.sound.play(r.tier === "ceo" ? "win" : "good"); DEG.haptic(r.tier === "ceo" ? [12, 40, 12] : 12); }, 420);
      }
    } else {
      DEG.sound.play("bad"); DEG.haptic(30);
    }
    setTimeout(() => showReveal(p, r), r.tier ? 720 : 260);
  }

  function boardHTML(p, r) {
    if (RARE) {
      const sorted = p.a.slice().sort((x, y) => y[1] - x[1]);
      const rarest = sorted.slice(0, 3), common = sorted.slice(-3).reverse();
      return `<div class="board"><h3 class="eyebrow">Rarest on the board</h3><ol>${rarest.map((a) => {
        const t = rareTier(a[1]);
        return `<li class="${a[0] === r.name ? "me" : ""}"><span>${coinSVG(t.key, 32)}</span><span>${esc(a[0])}${p.why[a[0]] ? `<small>${esc(p.why[a[0]])}</small>` : ""}</span><span class="p">+${t.pts}</span></li>`;
      }).join("")}</ol><p class="also">Most people say: ${common.map((a) => esc(a[0])).join(", ")}</p></div>`;
    }
    const ranked = p.a.map((a) => ({ a, rank: commonRank(p, a) })).sort((x, y) => x.rank - y.rank).slice(0, 5);
    const rare = p.a.slice().sort((x, y) => y[1] - x[1]).slice(0, 2);
    return `<div class="board"><h3 class="eyebrow">Top answers</h3><ol>${ranked.map(({ a, rank }) => {
      const t = commonTier(rank);
      return `<li class="${a[0] === r.name ? "me" : ""}"><span class="rk">#${rank}</span><span>${esc(a[0])}</span><span class="p">+${t.pts}</span></li>`;
    }).join("")}</ol><p class="also">Rare but correct: ${rare.map((a) => esc(a[0])).join(", ")}</p></div>`;
  }

  function showReveal(p, r) {
    let name, flavor;
    if (r.tier) {
      const t = tierByKey(r.tier);
      name = t.name;
      flavor = t.line + (!RARE && r.rank ? ` It ranks #${r.rank} on the board.` : "");
    } else {
      name = r.kind === "pass" ? "PASSED" : "OUT OF TIME";
      flavor = "No answer, no pay.";
    }
    const last = S.results.length >= ROUND;
    const why = r.name && p.why[r.name] ? `<p class="why"><b>Why it counts:</b> ${esc(p.why[r.name])}</p>` : "";
    const color = r.tier ? (RARE ? COIN[r.tier].hi : tierByKey(r.tier).color) : "var(--s-ink-2)";
    stage.innerHTML = `<div class="card reveal" role="status">
      <div class="eyebrow">Prompt ${S.results.length} of ${ROUND}</div>
      <div class="badge" id="badge">${badgeFor(r, 96)}</div>
      <h2 class="tier-name" style="color:${color}">${name}</h2>
      ${r.name ? `<p class="your-answer">“${esc(r.name)}”</p>` : ""}
      <div class="gain">+${r.pts} pts</div>
      <p class="flavor">${esc(flavor)}</p>
      ${why}
      ${boardHTML(p, r)}
      <button class="btn btn-accent btn-lg btn-block btn-next" id="nextBtn">${last ? "See results" : "Next prompt"}</button>
    </div>`;
    stage.scrollTop = 0;
    const card = stage.firstElementChild;
    cardIn(card, 24);
    const badge = $("#badge");
    if (r.tier) {
      const sp = new DEG.Spring({ value: 0.4, response: 0.5, damping: 0.6, restDelta: 0.002, onUpdate: (v) => (badge.style.transform = `scale(${v.toFixed(4)}) rotate(${((1 - v) * -40).toFixed(2)}deg)`) });
      sp.onUpdate(0.4); sp.set(1);
    }
    scoreSpring.set(S.score);
    $("#nextBtn").addEventListener("click", next);
  }

  function next() {
    if (!S.locked) return;
    if (S.results.length >= ROUND) { finishRound(); return; }
    loadPrompt();
  }
  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.repeat && !play.hidden && S.locked && $("#nextBtn") && document.activeElement !== $("#nextBtn")) { e.preventDefault(); next(); }
  });

  function finishRound() {
    if (S.mode === "unlimited") {
      const best = DEG.store.get(CFG.game + ":best", 0);
      if (S.score > best) DEG.store.set(CFG.game + ":best", S.score);
      DEG.store.set(CFG.game + ":rounds", DEG.store.get(CFG.game + ":rounds", 0) + 1);
    }
    showDone();
  }

  function titleFor(score) { return TITLES.find((t) => score >= t[0])[1]; }

  function shareText() {
    const label = S.mode === "daily" ? `Daily #${DEG.dayNumber()}` : "Unlimited";
    const marks = S.results.map((r) => (r.tier ? (RARE ? tierByKey(r.tier).label : tierByKey(r.tier).short) : "—")).join(" ");
    return `${CFG.name} · ${label}\n${S.score}/${ROUND * 100} pts · ${titleFor(S.score)}\n${marks}\n${DEG.siteUrl()}`;
  }

  function showDone() {
    showScreen(done);
    const daily = S.mode === "daily";
    const best = DEG.store.get(CFG.game + ":best", 0);
    $("#doneInner").innerHTML = `
      <div class="done-head">
        <div class="eyebrow">${daily ? `Daily #${DEG.dayNumber()} complete` : "Unlimited round"}</div>
        <div class="big num" id="bigScore">0<small>pts</small></div>
        <div class="rank">${esc(titleFor(S.score))}</div>
      </div>
      <div class="card"><ol class="result-list">${S.results.map((r) => {
        const p = byId[r.id];
        return `<li><span>${badgeFor(r, 40)}</span><div><div class="q">${esc(p.q)}</div><div class="a">${r.name ? esc(r.name) : r.kind === "pass" ? "Passed" : "Out of time"}</div></div><div class="pts">+${r.pts}</div></li>`;
      }).join("")}</ol></div>
      <div class="done-actions">
        <button class="btn btn-accent btn-lg btn-block" id="shareBtn">Share result</button>
        <div class="row">
          <button class="btn" id="againBtn">${daily ? "Play Unlimited" : "Play again"}</button>
          <a class="btn" href="../">All games</a>
        </div>
      </div>
      ${daily ? `<p class="next-daily">Next daily in <span class="countdown" data-countdown>--:--:--</span></p>` : `<p class="next-daily">Best Unlimited round: <b class="num">${Math.max(best, S.score)}</b> pts</p>`}`;
    DEG.startCountdowns();
    const big = $("#bigScore");
    const sp = new DEG.Spring({ value: 0, response: 0.9, damping: 1, restDelta: 0.3, onUpdate: (v) => (big.firstChild.nodeValue = String(Math.round(v))) });
    sp.set(S.score);
    if (S.score >= 450) DEG.sound.play("win");
    $("#shareBtn").addEventListener("click", () => DEG.share(shareText()));
    $("#againBtn").addEventListener("click", () => { seg.select("unlimited", false); S.pendingMode = "unlimited"; start("unlimited"); });
  }

  function start(mode) {
    S.mode = mode;
    if (mode === "daily") {
      const ids = dailyIds();
      const st = DEG.store.get(dailyKey(), null);
      if (st && st.ids && st.ids.join() === ids.join()) {
        S.ids = st.ids; S.results = st.results || []; S.score = st.score || 0; S.done = !!st.done; S.open = st.open == null ? -1 : st.open;
        // Leaving or reloading mid-prompt counts that prompt as a pass (no peeking).
        if (!S.done && S.open === S.results.length && S.open >= 0) {
          S.results.push({ id: S.ids[S.open], name: null, pts: 0, tier: null, kind: "pass" });
          S.open = -1;
          if (S.results.length >= ROUND) S.done = true;
          save();
        }
      } else {
        S.ids = ids; S.results = []; S.score = 0; S.done = false; S.open = -1; save();
      }
      if (S.done) { S.locked = true; showDone(); return; }
    } else {
      S.ids = DEG.poolPick(CFG.game, PROMPTS.length, ROUND).map((i) => PROMPTS[i].id);
      S.results = []; S.score = 0; S.done = false; S.open = -1;
    }
    showScreen(play);
    buildScene();
    S.results.forEach((r) => { if (r.tier) { if (RARE) dropCoin(r.tier, true); } });
    const lastHit = S.results.slice().reverse().find((r) => r.tier);
    if (lastHit) sceneHit(lastHit.tier, true);
    scoreSpring.jump(S.score);
    loadPrompt();
  }

  /* Quit */
  $("#quitBtn").addEventListener("click", () => {
    const wasOpen = !S.locked;
    const node = DEG.el(`<div><h2 class="title-2">Leave this round?</h2><p class="caption" style="font-size:.95rem">${S.mode === "daily"
      ? (wasOpen ? "Your daily progress is saved, but leaving now counts this prompt as a pass." : "Your daily progress is saved. Pick up where you left off.")
      : "This Unlimited round won’t be saved."}</p><div style="display:grid;gap:10px;margin-top:16px"><button class="btn btn-primary btn-lg" data-stay>Keep playing</button><button class="btn btn-lg" data-leave>Leave</button></div></div>`);
    const sh = DEG.sheet({ content: node, label: "Leave round" });
    $("[data-stay]", node).addEventListener("click", () => sh.close());
    $("[data-leave]", node).addEventListener("click", () => {
      stopTimer(); sh.close();
      if (S.mode === "daily" && wasOpen) {
        S.results.push({ id: cur().id, name: null, pts: 0, tier: null, kind: "pass" });
        S.score += 0; S.open = -1;
        if (S.results.length >= ROUND) S.done = true;
        save();
      }
      S.locked = true;
      bar.classList.add("away");
      refreshIntro();
      showScreen(intro);
    });
  });

  /* ---------------- intro ---------------- */
  const startBtn = $("#startBtn"), introMeta = $("#introMeta");
  const params = new URLSearchParams(location.search);
  S.pendingMode = params.get("mode") === "unlimited" ? "unlimited" : "daily";
  const seg = DEG.segmented($("#modeSeg"), S.pendingMode, (v) => { S.pendingMode = v; refreshIntro(); history.replaceState(null, "", "?mode=" + v); });
  function refreshIntro() {
    const n = DEG.dayNumber();
    if (S.pendingMode === "daily") {
      const st = DEG.store.get(dailyKey(), null);
      const sameDay = st && st.ids && st.ids.join() === dailyIds().join();
      if (sameDay && st.done) { startBtn.textContent = "See today’s results"; introMeta.innerHTML = `Daily #${n} done · ${st.score} pts · next in <span class="countdown" data-countdown></span>`; }
      else if (sameDay && st.results && st.results.length) { startBtn.textContent = "Resume daily"; introMeta.textContent = `Daily #${n} · prompt ${Math.min(ROUND, st.results.length + 1)} of ${ROUND}`; }
      else { startBtn.textContent = "Start daily"; introMeta.textContent = `Daily #${n} · ${ROUND} prompts · ${SECONDS} seconds each · one try`; }
    } else {
      const best = DEG.store.get(CFG.game + ":best", 0);
      startBtn.textContent = "Start Unlimited";
      introMeta.textContent = `${PROMPTS.length} prompts in the pool · ${ROUND} per round` + (best ? ` · best ${best}` : "");
    }
    DEG.startCountdowns();
  }
  startBtn.addEventListener("click", () => start(S.pendingMode));
  refreshIntro();

  // Emblem arrives with a little spring
  const em = $("#emblem");
  const esp = new DEG.Spring({ value: 0.6, response: 0.6, damping: 0.62, restDelta: 0.002, onUpdate: (v) => (em.style.transform = `scale(${v.toFixed(4)}) rotate(${((1 - v) * 30).toFixed(2)}deg)`) });
  esp.onUpdate(0.6); requestAnimationFrame(() => esp.set(1));

  DEG.trackViewport();
  // Expose for testing in the console
  window.__survey = { match: (id, s) => match(byId[id], s), S };
})();
