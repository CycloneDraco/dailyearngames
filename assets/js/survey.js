/* Earnillion survey engine (also has a "most popular answer wins" mode, currently unused) */
(function () {
  "use strict";
  const DEG = window.DEG, $ = DEG.$, esc = DEG.esc;
  const CFG = window.SURVEY, RARE = CFG.game === "rare";
  const PROMPTS = window.DEG_PROMPTS;
  const ROUND = 7, SECONDS = 25;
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
    { key: "ceo", maxRank: 1, name: "CEO", floor: 6, pts: 100, color: "#F6C453", short: "CEO", rankText: "#1", line: "The #1 answer. Corner office!" },
    { key: "vp", maxRank: 4, name: "VP", floor: 5, pts: 60, color: "#F59A5B", short: "VP", rankText: "#2–4", line: "A top-four answer. Big title." },
    { key: "manager", maxRank: 9, name: "MANAGER", floor: 4, pts: 35, color: "#5EE08C", short: "MGR", rankText: "#5–9", line: "Solidly popular." },
    { key: "supervisor", maxRank: 15, name: "SUPERVISOR", floor: 3, pts: 18, color: "#79B8F0", short: "SUP", rankText: "#10–15", line: "On the board, middle of the pack." },
    { key: "associate", maxRank: 22, name: "ASSOCIATE", floor: 2, pts: 8, color: "#A58DE0", short: "ASC", rankText: "#16–22", line: "A bit niche for this game." },
    { key: "intern", maxRank: 9999, name: "INTERN", floor: 1, pts: 3, color: "#8A7CB0", short: "INT", rankText: "#23+", line: "Correct, but hardly anyone says that." }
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
  // Pip / accent colour per coin, and the lighter ink used for its name
  const COIN_COLOR = { penny: "#C8723F", nickel: "#B7C0CA", dime: "#C4CCD5", quarter: "#BAC2CB", loonie: "#E4B33C", toonie: "#E4B33C" };
  const COIN_INK = { penny: "#F3AE7C", nickel: "#EEF2F6", dime: "#EEF2F6", quarter: "#EEF2F6", loonie: "#FFE38A", toonie: "#FFE38A" };
  const coinSVG = (key, px) => DEG.coinSVG(key, px);
  function floorBadge(t, px) {
    return `<span class="fbadge" style="--fc:${t.color};--s:${px}px" aria-hidden="true"><small>FL</small><b>${t.floor}</b></span>`;
  }
  function noneBadge(px, kind) {
    return `<span class="nbadge" style="--s:${px}px" aria-hidden="true">${DEG.icon(kind === "pass" ? "skip" : "clock", Math.round(px * 0.5))}</span>`;
  }
  const badgeFor = (r, px) => (r.tier ? (RARE ? coinSVG(r.tier, px) : floorBadge(tierByKey(r.tier), px)) : noneBadge(px, r.kind));
  const tierColor = (k) => (RARE ? COIN_COLOR[k] : tierByKey(k).color);
  // Roof: a parapet, a water tank and an antenna
  const ROOF = [[1, 3, 24, 2, "#0D0819"], [2, 2, 22, 1, "#3A2E60"], [17, 0, 5, 2, "#2A1E48"], [17, 0, 5, 1, "#3A2E60"], [5, 0, 1, 2, "#0D0819"]];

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
    const near = fuzzy(p._k, (i) => ({ kind: "answer", a: p.a[i] })) || fuzzy(p._w, (i) => ({ kind: "wrong", w: p.wrong[i] }));
    if (near) return near;

    // Accept short, natural paraphrases after precise spelling checks. Broad words
    // such as "pay" or "job" never match by themselves; a specific topic must remain.
    const FILLER = new Set((
      "a an and as at by can could did do does for from get gets getting give gives got have had he her hers him his i if in is it its like me my of off on one or our out per she so some than that the their them then there they this to us was we were what when where which who why with would you your " +
      "anything something someone somebody anyone anything thing things stuff kind sort type name tell say called like besides other also the government governments take takes took taken taking deduct deducted deducted payroll employer government"
    ).split(/\s+/).filter(Boolean));
    const GENERIC = new Set(("money pay job work plan account card fee cost bill company people time thing stuff file").split(/\s+/));
    const SYNONYM = { hourly: "wage", wages: "wage", withheld: "deduct", withholding: "deduct", withhold: "deduct" };
    const stem = (word) => {
      let w = singular(word);
      const suffixes = ["ations", "ation", "ments", "ment", "ings", "ing", "ions", "ion", "ers", "er", "ed"];
      for (const suffix of suffixes) {
        if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
          w = w.slice(0, -suffix.length);
          if (/(.)\1$/.test(w)) w = w.slice(0, -1);
          break;
        }
      }
      return w;
    };
    const tokens = (s) => norm(s).split(" ").filter((w) => w && !FILLER.has(w)).map(stem).map((w) => SYNONYM[w] || w).filter((w) => w.length > 1);
    const useful = (ts) => ts.filter((t) => !GENERIC.has(t));
    const inputTokens = useful(tokens(input));
    if (!inputTokens.length) return null;

    const general = (lists, make, score) => {
      const found = [];
      lists.forEach((aliases, i) => aliases.forEach((alias) => {
        const phrase = useful(tokens(alias));
        if (!phrase.length) return;
        const inputSet = new Set(inputTokens), phraseSet = new Set(phrase);
        const phraseInsideInput = phrase.every((t) => inputSet.has(t));
        const inputInsidePhrase = inputTokens.every((t) => phraseSet.has(t));
        if (phraseInsideInput || inputInsidePhrase) found.push({ i, length: phrase.length, rank: score(i), c1: phraseInsideInput });
      }));
      if (!found.length) return null;
      // A full listed phrase inside the player's wording wins; otherwise the
      // broadest partial answer earns the commonest (lowest rarity) match.
      const contained = found.filter((m) => m.c1).sort((a, b) => b.length - a.length || a.i - b.i);
      const pick = contained[0] || found.sort((a, b) => a.rank - b.rank || a.length - b.length || a.i - b.i)[0];
      return { result: make(pick.i), length: pick.length, rank: pick.rank, contained: pick.c1 };
    };
    const answerPhrases = p.a.map((a) => [a[0]].concat(a.slice(2)));
    const wrongPhrases = (p.wrong || []).map((w) => [w[0]].concat(w.slice(2)));
    const ans = general(answerPhrases, (i) => ({ kind: "answer", a: p.a[i] }), (i) => Number(p.a[i][1]) || 0);
    const wrong = general(wrongPhrases, (i) => ({ kind: "wrong", w: p.wrong[i] }), () => 0);
    // A specific listed wrong phrase beats a broader answer that only shares
    // one token (e.g. property tax should not become income tax).
    if (wrong && wrong.contained && (!ans || !ans.contained || wrong.length > ans.length)) return wrong.result;
    if (ans) return ans.result;
    return wrong ? wrong.result : null;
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
  const BACK = `<a class="back-link" href="../">${DEG.icon("back", 18)}Games</a>`;
  const legend = RARE
    ? RARE_TIERS.map((t) => `<div>${coinSVG(t.key, 32)}<span><b>${t.name[0] + t.name.slice(1).toLowerCase()}</b>${t.pts} pts</span></div>`).join("")
    : COMMON_TIERS.map((t) => `<div>${floorBadge(t, 32)}<span><b>${t.name === "CEO" || t.name === "VP" ? t.name : t.name[0] + t.name.slice(1).toLowerCase()}</b>${t.rankText} / ${t.pts}</span></div>`).join("");
  const CTA_ICON = RARE ? coinSVG("loonie", 28) : DEG.icon("up", 22);

  app.innerHTML = `
  <section class="screen intro" id="intro">
    <div class="s-top">${BACK}${SOUND_BTN}</div>
    <div class="intro-scroll">
      <div class="intro-sky">
        <h1 class="sign intro-title">${esc(CFG.name)}</h1>
        <p class="intro-tag outlined">${esc(CFG.tagline)}</p>
        <p class="intro-hint outlined">${esc(CFG.hint)}</p>
      </div>
      <div class="intro-ground">
        <div class="seg" id="modeSeg"><span class="seg-thumb"></span><button data-value="daily">Daily</button><button data-value="unlimited">Unlimited <span data-icon="infinity" data-size="16"></span></button></div>
        <button class="btn btn-hero btn-start" id="startBtn">${CTA_ICON}<span id="startLabel">Start</span></button>
        <p class="intro-meta" id="introMeta"></p>
        <details class="howto-box">
          <summary>${DEG.icon("play", 16)}How to play</summary>
          <ul class="howto">${CFG.howto.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
          <div class="legend">${legend}</div>
        </details>
      </div>
    </div>
  </section>
  <section class="screen play" id="play" hidden>
    <div class="hud">
      <button class="icon-btn" id="quitBtn" aria-label="Leave round">${DEG.icon("close", 20)}</button>
      <div class="hud-score"><b class="num" id="score">0</b><span>pts</span></div>
      <div class="pips" id="pips" aria-hidden="true"></div>
      ${SOUND_BTN}
    </div>
    <div class="upper-sky" id="upperSky" aria-hidden="true"><canvas id="upperCanvas"></canvas><div class="space-edge" id="spaceEdge"><span>Edge of space</span></div></div>
    <div class="build" id="build" aria-hidden="true">
      <div class="build-top"><div class="build-pop" id="buildPop"></div><div class="build-roof" id="buildRoof"></div></div>
      <div class="build-clip" id="buildClip"><canvas id="buildCanvas"></canvas></div>
    </div>
    <div class="stage" id="stage"></div>
    <form class="answer-bar away" id="bar" autocomplete="off">
      <div class="answer-inner">
        <div class="timebar" id="timer" role="timer" aria-label="Seconds left"><span class="secs num" id="secs">${SECONDS}</span><span class="cells" id="cells">${"<i></i>".repeat(SECONDS)}</span></div>
        <div class="answer-row">
          <input class="answer-input" id="answer" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" maxlength="60" placeholder="Type one answer" aria-label="Your answer">
          <button class="btn btn-primary" type="submit" id="goBtn">Go</button>
          <button class="btn btn-ghost" type="button" id="passBtn">Pass</button>
        </div>
      </div>
    </form>
  </section>
  <section class="screen done" id="done" hidden>
    <div class="s-top">${BACK}${SOUND_BTN}</div>
    <div class="done-scroll"><div class="done-inner" id="doneInner"></div></div>
  </section>`;

  DEG.fillIcons(app);
  const intro = $("#intro"), play = $("#play"), done = $("#done"), stage = $("#stage"), bar = $("#bar"), input = $("#answer");
  const scene = $("#scene"), pipsEl = $("#pips"), scoreEl = $("#score");

  /* ---------------- scene: your tower grows with every answer ---------------- */
  // Floors per coin, each coin double the one below it. Seven toonies reach the edge of space.
  const FLOORS = { penny: 1, nickel: 3, dime: 6, quarter: 12, loonie: 24, toonie: 48 };
  const MAX_FLOORS = ROUND * FLOORS.toonie;
  const MAT = {
    penny: { face: "#9A5530", trim: "#D98A52", lit: "#FFD9A8", off: "#6B3A22" },
    nickel: { face: "#6F7886", trim: "#AEB6C1", lit: "#F4F8FF", off: "#4C5361" },
    dime: { face: "#7E8896", trim: "#C4CCD5", lit: "#F4F8FF", off: "#565E6C" },
    quarter: { face: "#8F99A7", trim: "#D6DCE3", lit: "#FFFFFF", off: "#5F6876" },
    loonie: { face: "#B9831B", trim: "#F6C453", lit: "#FFF4DC", off: "#7A520E" },
    toonie: { face: "#B9831B", trim: "#F6C453", lit: "#FFF4DC", off: "#7A520E", side: "#AEB6C1" }
  };
  const BW = 26, LOBBY = 7, FU = 4, ROOF_U = 5; // tower width, lobby, floor and roof heights, in city pixels
  const B = { floors: [], shown: 0, px: 3, street: 0, top: 0 };
  const build = $("#build"), clip = $("#buildClip"), bcv = $("#buildCanvas"), popEl = $("#buildPop");
  const upper = $("#upperSky"), ucv = $("#upperCanvas"), edge = $("#spaceEdge");
  const floorsOf = (results) => results.flatMap((r, i) => (r.tier ? Array.from({ length: FLOORS[r.tier] || 0 }, () => ({ t: r.tier, s: i })) : []));
  const level = (k) => (LOBBY + k * FU) * B.px;
  // Camera: once the roof would rise past the HUD, the city slides down to keep the roof in view
  const camFor = (k) => Math.max(0, level(k) + ROOF_U * B.px - (B.street - B.top));

  // Match the city canvas: same pixel size and the same street line (data-horizon)
  function layoutTower() {
    const r = app.getBoundingClientRect();
    const px = r.width < 640 ? 3 : 4;
    B.px = px;
    B.street = Math.round(Math.ceil(r.height / px) * (+app.dataset.horizon || 0.6)) * px;
    B.top = $(".hud").getBoundingClientRect().bottom - r.top + 48; // room for the "+N floors" sign
    build.style.setProperty("--street", B.street + "px");
    build.style.width = BW * px + "px";
    $("#buildRoof").innerHTML = DEG.pxSVG(26, 5, ROOF, BW * px);
    play.style.setProperty("--bar-h", bar.offsetHeight + "px");
    drawTower();
    drawUpperSky(r.width, r.height);
  }
  function drawTower() {
    const n = B.floors.length, H = LOBBY + n * FU;
    bcv.width = BW; bcv.height = H;
    bcv.style.width = BW * B.px + "px"; bcv.style.height = H * B.px + "px";
    const c = bcv.getContext("2d");
    const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    for (let i = 0; i < n; i++) {
      const f = B.floors[i], m = MAT[f.t], y = H - LOBBY - (i + 1) * FU;
      rect(0, y, BW, FU, m.face);
      if (m.side) { rect(1, y, 3, FU, m.side); rect(BW - 4, y, 3, FU, m.side); }
      rect(1, y + FU - 1, BW - 2, 1, m.off);
      for (let k = 0; k < 6; k++) rect(5 + k * 3, y + 1, 2, 2, DEG.hash(i + "w" + k) % 100 < 72 ? m.lit : m.off);
      // A bright cornice caps each answer's block of floors
      if (i === n - 1 || B.floors[i + 1].s !== f.s) rect(0, y, BW, 1, m.trim);
    }
    const y0 = H - LOBBY;
    rect(0, y0, BW, LOBBY, "#2A1E48");
    rect(0, y0, BW, 1, "#F6C453"); rect(0, y0 + 1, BW, 1, "#B8741A");
    rect(3, y0 + 3, 5, 2, "#FFD36B"); rect(18, y0 + 3, 5, 2, "#FFD36B");
    rect(10, y0 + 2, 6, 5, "#0D0819"); rect(11, y0 + 3, 2, 4, "#FFE7A3"); rect(13, y0 + 3, 2, 4, "#FFE7A3");
    rect(0, 0, 1, H, "#0D0819"); rect(BW - 1, 0, 1, H, "#0D0819");
  }

  // The sky above the city: dithered bands darkening to black, stars thickening with height
  const SPACE = ["#2B2357", "#241D4C", "#1D1841", "#171335", "#110E2A", "#0B0920", "#070616", "#04030D"].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let upperKey = "";
  function drawUpperSky(width, height) {
    const px = B.px, W = Math.ceil(width / px), H = Math.ceil((camFor(MAX_FLOORS) + height * 0.7) / px);
    upper.style.height = H * px + "px";
    edge.style.bottom = level(MAX_FLOORS) + ROOF_U * px - B.street + "px";
    const key = W + "x" + H + "@" + px;
    if (key === upperKey) return;
    upperKey = key;
    ucv.width = W; ucv.height = H;
    ucv.style.width = W * px + "px"; ucv.style.height = H * px + "px";
    const c = ucv.getContext("2d"), img = c.createImageData(W, H), d = img.data, last = SPACE.length - 1;
    for (let y = 0; y < H; y++) {
      const f = (1 - y / H) * last, i0 = Math.floor(f), fr = f - i0;
      for (let x = 0; x < W; x++) {
        const col = SPACE[Math.min(last, i0 + (fr * 16 > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))], o = (y * W + x) * 4;
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    const rand = DEG.rng(DEG.hash("space:" + W));
    for (let y = 0; y < H; y++) {
      const t = 1 - y / H, p = t < 0.2 ? 0 : (t - 0.2) * 0.03;
      for (let x = 0; x < W; x++) if (rand() < p) { c.fillStyle = rand() < 0.15 ? "#9FE0FF" : rand() < 0.3 ? "#FFE38A" : "#FFF4DC"; c.fillRect(x, y, 1, 1); }
    }
  }

  const cityCanvas = () => app.querySelector(".city-canvas");
  function applyCam(v) {
    const y = Math.round(v), cc = cityCanvas();
    if (cc) cc.style.transform = y ? `translateY(${y}px)` : "";
    upper.style.transform = `translateY(calc(-100% + ${y}px))`;
    build.style.transform = `translate(-50%, calc(-100% + ${y}px))`;
  }
  // The camera follows the roof floor by floor, so the climb and the world move together
  const setCam = (v) => applyCam(v);

  // Every climb takes about the same time: slow off the ground, fast through the middle,
  // slow into the top floor. Bigger blocks run a touch longer so the height still reads.
  const climbTime = (add) => 900 + add * 14; // penny 0.9 s, toonie 1.6 s
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let climbRaf = 0, climbWait = 0;
  const stopClimb = () => { cancelAnimationFrame(climbRaf); clearTimeout(climbWait); };
  const showHeight = () => (clip.style.height = level(B.shown) + "px");
  function resetTower() {
    stopClimb();
    B.floors = floorsOf(S.results);
    B.shown = B.floors.length;
    layoutTower(); showHeight();
    setCam(camFor(B.shown));
  }
  function grow(r, done) {
    stopClimb();
    if (!r.tier) return;
    const from = B.floors.length; // finish any climb still running
    const add = FLOORS[r.tier], T = climbTime(add);
    B.floors = floorsOf(S.results);
    B.shown = from;
    layoutTower(); showHeight(); setCam(camFor(from));
    const topOut = () => {
      popEl.innerHTML = `+${add}<small>${add === 1 ? "floor" : "floors"}</small>`;
      popEl.classList.remove("go"); void popEl.offsetWidth; popEl.classList.add("go");
      if (done) done();
      if (B.floors.length >= MAX_FLOORS) { DEG.sound.play("win"); DEG.toast("You reached the edge of space!", { duration: 3200 }); }
    };
    if (DEG.reducedMotion) { B.shown = B.floors.length; showHeight(); setCam(camFor(B.shown)); topOut(); return; }
    let t0 = 0, lastClick = 0, lastBuzz = 0;
    const frame = (now) => {
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / T);
      const k = from + Math.round(easeInOut(t) * add);
      if (k !== B.shown) {
        B.shown = k; showHeight(); setCam(camFor(k));
        // One click per floor when slow; when floors fly past, click at most every 45 ms
        if (now - lastClick > 45) { DEG.sound.play("pop"); lastClick = now; }
        if (now - lastBuzz > 140) { DEG.haptic(4); lastBuzz = now; }
      }
      if (t < 1) climbRaf = requestAnimationFrame(frame);
      else topOut();
    };
    climbWait = setTimeout(() => (climbRaf = requestAnimationFrame(frame)), 180);
  }
  // Keyboard opening or closing resizes the city; keep the climb where it is
  if (window.ResizeObserver) new ResizeObserver(() => { if (!play.hidden) { layoutTower(); showHeight(); setCam(camFor(B.shown)); } }).observe(app);

  /* ---------------- HUD ---------------- */
  const scoreSpring = new DEG.Spring({ value: 0, response: 0.7, damping: 1, restDelta: 0.3, onUpdate: (v) => (scoreEl.textContent = Math.round(v)) });
  function renderPips() {
    let html = "";
    for (let i = 0; i < ROUND; i++) {
      const r = S.results[i];
      let style = "", cls = "pip";
      if (r) {
        if (r.tier) style = `background:${tierColor(r.tier)}`;
        else cls += " miss";
      } else if (i === S.results.length && !S.locked) cls += " now";
      html += `<span class="${cls}" style="${style}"></span>`;
    }
    pipsEl.innerHTML = html;
  }

  /* ---------------- timer: one pixel cell per second ---------------- */
  let tEnd = 0, tRaf = 0, lastSec = SECONDS;
  const secsEl = $("#secs"), timerEl = $("#timer"), cells = DEG.$$("#cells i");
  function paintCells(sec) { cells.forEach((c, i) => c.classList.toggle("on", i < sec)); }
  function startTimer() {
    tEnd = performance.now() + SECONDS * 1000; lastSec = SECONDS + 1;
    timerEl.classList.remove("urgent");
    paintCells(SECONDS);
    cancelAnimationFrame(tRaf);
    const loop = (now) => {
      const rem = Math.max(0, tEnd - now);
      const sec = Math.ceil(rem / 1000);
      if (sec !== lastSec) {
        lastSec = sec; secsEl.textContent = sec; paintCells(sec);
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
  function showScreen(s) {
    [intro, play, done].forEach((x) => (x.hidden = x !== s));
    if (s !== play) { stopClimb(); setCam(0); }
  }

  function loadPrompt() {
    const p = cur();
    S.locked = false;
    S.open = S.results.length; save();
    play.classList.remove("revealing");
    stage.innerHTML = `<div class="card prompt-card"><span class="sr-only">Prompt ${S.results.length + 1} of ${ROUND}.</span><p class="prompt-text">${esc(p.q)}</p><p class="hint">${DEG.icon("up", 14)}${esc(CFG.hint)}</p></div>`;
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
    play.classList.add("revealing");

    if (r.tier) {
      if (RARE) {
        grow(r, () => { const big = r.pts >= 75; DEG.sound.play(big ? "bigcoin" : "coin"); DEG.haptic(big ? [12, 40, 12] : 12); });
      } else {
        grow(r);
        DEG.sound.play("rise");
        setTimeout(() => { DEG.sound.play(r.tier === "ceo" ? "win" : "good"); DEG.haptic(r.tier === "ceo" ? [12, 40, 12] : 12); }, 420);
      }
    } else {
      DEG.sound.play("bad"); DEG.haptic(30);
    }
    setTimeout(() => showReveal(p, r), r.tier && FLOORS[r.tier] ? 180 + climbTime(FLOORS[r.tier]) + 150 : 300);
  }

  function showReveal(p, r) {
    let name, flavor;
    if (r.tier) {
      const t = tierByKey(r.tier);
      name = t.name;
      flavor = t.line + (RARE ? ` Your tower grows ${FLOORS[r.tier]} ${FLOORS[r.tier] === 1 ? "floor" : "floors"}.` : "");
    } else {
      name = r.kind === "pass" ? "PASSED" : "OUT OF TIME";
      flavor = "No answer, no new floors.";
    }
    const last = S.results.length >= ROUND;
    const color = r.tier ? (RARE ? COIN_INK[r.tier] : tierByKey(r.tier).color) : "var(--ink-2)";
    stage.innerHTML = `<div class="card reveal${r.tier ? "" : " miss"}" role="status">
      <div class="rv-head">
        <div class="badge" id="badge">${badgeFor(r, 64)}</div>
        <div class="rv-text">
          <h2 class="tier-name sign" style="color:${color}">${name}</h2>
          ${r.name ? `<p class="your-answer">“${esc(r.name)}”</p>` : ""}
        </div>
        <div class="gain num">+${r.pts}</div>
      </div>
      <p class="flavor">${esc(flavor)}</p>
      <button class="btn btn-primary btn-lg btn-block btn-next" id="nextBtn">${last ? "See results" : "Next prompt"}${DEG.icon("play", 16)}</button>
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
    const label = S.mode === "daily" ? "Daily" : "Unlimited";
    const marks = S.results.map((r) => (r.tier ? (RARE ? tierByKey(r.tier).label : tierByKey(r.tier).short) : "—")).join(" ");
    return `${CFG.name} ${label}\n${S.score}/${ROUND * 100} points, ${titleFor(S.score)}\n${marks}\n${DEG.siteUrl()}`;
  }

  function showDone() {
    showScreen(done);
    const daily = S.mode === "daily";
    $("#doneInner").innerHTML = `
      <div class="done-head">
        <h1 class="sr-only">${esc(CFG.name)} results</h1>
        <div class="big sign num" id="bigScore">0</div>
        <p class="big-unit outlined">points for ${daily ? "Daily" : "Unlimited"}</p>
        <p class="rank">${esc(titleFor(S.score))}</p>
        <p class="tower-note outlined">${floorsOf(S.results).length >= MAX_FLOORS ? "Your tower reached the edge of space" : "Your tower"}: <b class="num">${floorsOf(S.results).length}</b> floors</p>
      </div>
      <div class="card results-card"><ol class="result-list">${S.results.map((r) => {
        const p = byId[r.id];
        return `<li><span>${badgeFor(r, 40)}</span><div><div class="q">${esc(p.q)}</div><div class="a">${r.name ? esc(r.name) : r.kind === "pass" ? "Passed" : "Out of time"}</div></div><div class="pts${r.pts ? "" : " zero"}">+${r.pts}</div></li>`;
      }).join("")}</ol></div>
      <div class="done-actions">
        <button class="btn btn-primary btn-lg btn-block" id="shareBtn">Share result</button>
        <div class="row">
          <button class="btn" id="againBtn">${daily ? "Play Unlimited" : "Play again"}</button>
          <a class="btn" href="../">All games</a>
        </div>
      </div>
`;
    const big = $("#bigScore");
    const sp = new DEG.Spring({ value: 0, response: 0.9, damping: 1, restDelta: 0.3, onUpdate: (v) => (big.textContent = String(Math.round(v))) });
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
    play.classList.remove("revealing");
    resetTower();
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
  const startBtn = $("#startBtn"), startLabel = $("#startLabel"), introMeta = $("#introMeta");
  const params = new URLSearchParams(location.search);
  S.pendingMode = params.get("mode") === "unlimited" ? "unlimited" : "daily";
  const seg = DEG.segmented($("#modeSeg"), S.pendingMode, (v) => { S.pendingMode = v; refreshIntro(); history.replaceState(null, "", "?mode=" + v); });
  function refreshIntro() {
    if (S.pendingMode === "daily") {
      const st = DEG.store.get(dailyKey(), null);
      const sameDay = st && st.ids && st.ids.join() === dailyIds().join();
      if (sameDay && st.done) { startLabel.textContent = "See today’s results"; introMeta.textContent = `Done today: ${st.score} points`; }
      else if (sameDay && st.results && st.results.length) { startLabel.textContent = "Resume daily"; introMeta.textContent = `Prompt ${Math.min(ROUND, st.results.length + 1)} of ${ROUND}`; }
      else { startLabel.textContent = "Start daily"; introMeta.textContent = `One try, ${SECONDS} seconds per prompt`; }
    } else {
      startLabel.textContent = "Start Unlimited";
      introMeta.textContent = "";
    }
  }
  startBtn.addEventListener("click", () => start(S.pendingMode));
  refreshIntro();

  // The sign drops into the sky on a spring
  const sign = $(".intro-title");
  if (!DEG.reducedMotion) {
    const tsp = new DEG.Spring({ value: -40, response: 0.7, damping: 0.72, restDelta: 0.05, onUpdate: (v) => (sign.style.transform = `translateY(${v.toFixed(2)}px)`) });
    tsp.onUpdate(-40); requestAnimationFrame(() => tsp.set(0));
  }

  DEG.trackViewport();
  // Expose for testing in the console
  window.__survey = { match: (id, s) => match(byId[id], s), S };
})();
