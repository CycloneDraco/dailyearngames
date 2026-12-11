/* Four Figures: find four groups of four among 16 money words. */
(function () {
  "use strict";
  var $ = DEG.$, $$ = DEG.$$, esc = DEG.esc;
  var PUZ = window.DEG_GROUPS;
  var MAX_MISTAKES = 4;
  var LEVEL = {
    1: { e: "🟩", tag: "$", name: "Easy" },
    2: { e: "🟦", tag: "$$", name: "Medium" },
    3: { e: "🟧", tag: "$$$", name: "Tricky" },
    4: { e: "🟨", tag: "$$$$", name: "Toughest" }
  };

  var body = document.body;
  var solvedEl = $("#solved"), grid = $("#grid"), coinsEl = $("#coins");
  var submitBtn = $("#submitBtn"), deselBtn = $("#deselBtn"), shuffleBtn = $("#shuffleBtn");
  var playControls = $("#playControls"), endControls = $("#endControls"), nextBtn = $("#nextBtn");

  var S = {};
  var dailyKey = function () { return "groups:daily:" + DEG.dateKey(); };

  /* ---------- state ---------- */
  function load(mode) {
    var st;
    S = { mode: mode, sel: [], solved: [], revealed: [], mistakes: 0, done: false, won: false, busy: false };
    if (mode === "daily") {
      S.idx = DEG.dailyPick("groups-v1", PUZ.length, 1)[0];
      st = DEG.store.get(dailyKey(), null);
      if (st && st.idx !== S.idx) st = null;
    } else {
      st = DEG.store.get("groups:unl", null);
      if (!st || st.done || !PUZ[st.idx]) st = { idx: DEG.poolPick("groups", PUZ.length, 1)[0], guesses: [] };
      S.idx = st.idx;
    }
    S.puz = PUZ[S.idx];
    S.groupOf = {};
    S.puz.groups.forEach(function (g, gi) { g.words.forEach(function (w) { S.groupOf[w] = gi; }); });
    S.guesses = (st && st.guesses) || [];
    S.guesses.forEach(function (gs) { var gi = sameGroup(gs); if (gi >= 0) S.solved.push(gi); else S.mistakes++; });
    S.won = S.solved.length === 4;
    S.done = S.won || S.mistakes >= MAX_MISTAKES;

    var words = [];
    S.puz.groups.forEach(function (g, gi) { if (S.solved.indexOf(gi) < 0) words = words.concat(g.words); });
    S.order = mode === "daily" ? DEG.shuffle(words, DEG.rng(DEG.hash("groups:" + DEG.dateKey()))) : DEG.shuffle(words);
    if (S.done && !S.won) {
      S.revealed = unsolvedByLevel();
      S.order = [];
    }
    save();
    render();
  }
  function save() {
    var data = { idx: S.idx, guesses: S.guesses, done: S.done, won: S.won };
    DEG.store.set(S.mode === "daily" ? dailyKey() : "groups:unl", data);
  }
  function sameGroup(words) {
    var gi = S.groupOf[words[0]];
    for (var i = 1; i < words.length; i++) if (S.groupOf[words[i]] !== gi) return -1;
    return gi;
  }
  function unsolvedByLevel() {
    return S.puz.groups.map(function (g, gi) { return gi; })
      .filter(function (gi) { return S.solved.indexOf(gi) < 0 && S.revealed.indexOf(gi) < 0; })
      .sort(function (a, b) { return S.puz.groups[a].level - S.puz.groups[b].level; });
  }
  function levelOfWord(w) { return S.puz.groups[S.groupOf[w]].level; }
  function label() {
    return S.mode === "daily" ? "Four Figures #" + DEG.dayNumber() : "Unlimited · Puzzle " + (S.idx + 1) + " of " + PUZ.length;
  }

  /* ---------- rendering ---------- */
  function barHTML(gi, revealed) {
    var g = S.puz.groups[gi];
    return '<div class="bar' + (revealed ? " revealed" : "") + '" style="--c:var(--l' + g.level + ')" role="group" aria-label="' + esc(g.name) + '">' +
      '<span class="tag" aria-hidden="true">' + LEVEL[g.level].tag + "</span>" +
      "<b>" + esc(g.name) + "</b><span>" + g.words.map(esc).join(", ") + "</span></div>";
  }
  function makeTile(w) {
    var t = DEG.el('<button class="tile" type="button" aria-pressed="false"><span class="face"><span class="t"></span></span></button>');
    t.dataset.w = w;
    $(".t", t).textContent = w;
    t.addEventListener("click", function () { toggle(t); });
    return t;
  }
  function render() {
    body.classList.toggle("done", S.done);
    $("#label").textContent = label();
    solvedEl.innerHTML = S.solved.map(function (gi) { return barHTML(gi, false); }).join("") +
      S.revealed.map(function (gi) { return barHTML(gi, true); }).join("");
    grid.innerHTML = "";
    S.order.forEach(function (w) { grid.appendChild(makeTile(w)); });
    renderCoins(false);
    renderControls();
    fitAll();
  }
  function tiles() { return $$(".tile", grid); }
  function paintSelection() {
    tiles().forEach(function (t) { t.setAttribute("aria-pressed", String(S.sel.indexOf(t.dataset.w) >= 0)); });
  }
  function renderCoins(animate) {
    var left = MAX_MISTAKES - S.mistakes;
    if (!animate || coinsEl.children.length !== MAX_MISTAKES) {
      coinsEl.innerHTML = "";
      for (var i = 0; i < MAX_MISTAKES; i++) coinsEl.appendChild(DEG.el('<span class="mcoin' + (i >= left ? " lost" : "") + '"></span>'));
    } else {
      Array.prototype.forEach.call(coinsEl.children, function (c, i) { c.classList.toggle("lost", i >= left); });
    }
    coinsEl.setAttribute("aria-label", left + " of " + MAX_MISTAKES + " mistakes left");
  }
  function renderControls() {
    playControls.hidden = S.done;
    endControls.hidden = !S.done;
    $("#mistakes").hidden = S.done;
    submitBtn.disabled = S.sel.length !== 4 || S.busy;
    deselBtn.disabled = !S.sel.length || S.busy;
    shuffleBtn.disabled = S.busy || S.order.length < 2;
    nextBtn.textContent = S.mode === "daily" ? "Play Unlimited ∞" : "Next puzzle";
  }
  function fitAll() {
    var t0 = grid.firstElementChild;
    if (!t0) return;
    var w = t0.getBoundingClientRect().width;
    var max = Math.round(DEG.clamp(w / 6.2, 13, 20));
    $$(".t", grid).forEach(function (n) { DEG.fitText(n, max, 9); });
  }
  var rq = 0;
  window.addEventListener("resize", function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(fitAll); });

  /* ---------- interaction ---------- */
  function toggle(t) {
    if (S.done) return;
    var w = t.dataset.w, i = S.sel.indexOf(w);
    if (i >= 0) S.sel.splice(i, 1);
    else {
      if (S.sel.length >= 4) { nudge(t); return; }
      S.sel.push(w);
    }
    t.setAttribute("aria-pressed", String(i < 0));
    DEG.sound.play("key"); DEG.haptic(8);
    renderControls();
  }
  function nudge(t) {
    var f = $(".face", t);
    f.classList.remove("jiggle"); void f.offsetWidth; f.classList.add("jiggle");
  }
  deselBtn.addEventListener("click", function () { S.sel = []; paintSelection(); renderControls(); DEG.sound.play("pop"); });
  shuffleBtn.addEventListener("click", function () {
    if (S.busy) return;
    S.order = DEG.shuffle(S.order);
    var ts = tiles(), byW = {};
    ts.forEach(function (t) { byW[t.dataset.w] = t; });
    DEG.flip(ts, function () { S.order.forEach(function (w) { grid.appendChild(byW[w]); }); }, { response: 0.5, damping: 0.86 });
    DEG.sound.play("flip"); DEG.haptic(10);
  });
  submitBtn.addEventListener("click", submit);

  function submit() {
    if (S.sel.length !== 4 || S.busy || S.done) return;
    var key = S.sel.slice().sort().join("|");
    var dup = S.guesses.some(function (g) { return g.slice().sort().join("|") === key; });
    if (dup) { DEG.toast("Already guessed!"); DEG.haptic(20); return; }
    S.busy = true; renderControls();
    var chosen = tiles().filter(function (t) { return S.sel.indexOf(t.dataset.w) >= 0; });
    var step = DEG.reducedMotion ? 0 : 95;
    chosen.forEach(function (t, i) {
      setTimeout(function () { var f = $(".face", t); f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); DEG.sound.play("tick"); }, i * step);
    });
    setTimeout(function () { evaluate(chosen); }, DEG.reducedMotion ? 60 : chosen.length * step + 340);
  }

  function evaluate(chosen) {
    var guess = chosen.map(function (t) { return t.dataset.w; });
    S.guesses.push(guess);
    var gi = sameGroup(guess);
    if (gi >= 0) {
      S.solved.push(gi);
      S.sel = [];
      if (S.solved.length === 4) { S.done = true; S.won = true; }
      save();
      DEG.sound.play("good"); DEG.haptic([10, 40, 14]);
      solveAnim(gi, false, function () {
        S.busy = false;
        if (S.done) finish(); else renderControls();
      });
      return;
    }
    S.mistakes++;
    var counts = {};
    guess.forEach(function (w) { var g = S.groupOf[w]; counts[g] = (counts[g] || 0) + 1; });
    var oneAway = Object.keys(counts).some(function (k) { return counts[k] === 3; });
    chosen.forEach(function (t) { nudge(t); });
    DEG.sound.play("bad"); DEG.haptic(35);
    if (oneAway && S.mistakes < MAX_MISTAKES) DEG.toast("One away…");
    renderCoins(true);
    if (S.mistakes >= MAX_MISTAKES) { S.done = true; S.won = false; }
    save();
    setTimeout(function () {
      S.busy = false;
      if (S.done) finish(); else renderControls();
    }, 460);
  }

  /* Move the group's tiles to the first open row with springs, then swap them for a solved bar. */
  function solveAnim(gi, revealed, cb) {
    var words = S.puz.groups[gi].words;
    var ts = tiles();
    var mine = ts.filter(function (t) { return words.indexOf(t.dataset.w) >= 0; });
    var rest = ts.filter(function (t) { return words.indexOf(t.dataset.w) < 0; });
    S.order = rest.map(function (t) { return t.dataset.w; });
    DEG.flip(ts, function () { mine.concat(rest).forEach(function (t) { grid.appendChild(t); }); }, { response: 0.42, damping: 0.9 });
    setTimeout(function () {
      mine.forEach(function (t) { if (t.__sx) { t.__sx.stop(); t.__sy.stop(); } t.remove(); });
      var bar = DEG.el(barHTML(gi, revealed));
      solvedEl.appendChild(bar);
      materialize(bar);
      if (cb) cb();
    }, DEG.reducedMotion ? 0 : 470);
  }
  function materialize(bar) {
    if (DEG.reducedMotion) return;
    bar.style.opacity = "0";
    bar.style.transition = "opacity .16s ease";
    var sp = new DEG.Spring({ value: 0.9, response: 0.42, damping: 0.68, restDelta: 0.002, onUpdate: function (v) { bar.style.transform = "scale(" + v.toFixed(4) + ")"; } });
    sp.onUpdate(0.9);
    requestAnimationFrame(function () { bar.style.opacity = "1"; sp.set(1, { onRest: function () { bar.style.transform = ""; } }); });
  }

  function finish() {
    S.sel = []; paintSelection();
    body.classList.add("done");
    recordStats();
    if (S.won) {
      renderControls();
      DEG.sound.play("win"); DEG.haptic([12, 50, 12, 50, 20]);
      setTimeout(showResults, DEG.reducedMotion ? 200 : 900);
      return;
    }
    // Out of mistakes: reveal what's left, easiest first
    var left = unsolvedByLevel();
    (function next(i) {
      if (i >= left.length) { renderControls(); setTimeout(showResults, DEG.reducedMotion ? 200 : 700); return; }
      S.revealed.push(left[i]);
      solveAnim(left[i], true, function () { setTimeout(function () { next(i + 1); }, DEG.reducedMotion ? 0 : 260); });
    })(0);
  }

  /* ---------- stats ---------- */
  function stats() { return DEG.store.get("groups:stats", { played: 0, won: 0, streak: 0, max: 0, perfect: 0, lastWin: 0 }); }
  function recordStats() {
    var s = stats();
    s.played++;
    if (S.won) { s.won++; if (!S.mistakes) s.perfect++; }
    if (S.mode === "daily") {
      var dn = DEG.dayNumber();
      if (S.won) { s.streak = s.lastWin === dn - 1 ? s.streak + 1 : (s.lastWin === dn ? s.streak : 1); s.lastWin = dn; }
      else s.streak = 0;
      s.max = Math.max(s.max, s.streak);
    }
    DEG.store.set("groups:stats", s);
  }

  /* ---------- sheets ---------- */
  function shareText() {
    var rows = S.guesses.map(function (g) { return g.map(function (w) { return LEVEL[levelOfWord(w)].e; }).join(""); });
    return label() + "\n" + rows.join("\n") + "\n" + DEG.siteUrl();
  }
  function resultTitle() {
    if (!S.won) return "Next time!";
    return ["Perfect books!", "Balanced!", "Nicely sorted", "Close call!"][Math.min(S.mistakes, 3)];
  }
  function showResults() {
    var s = stats();
    var pct = s.played ? Math.round((s.won / s.played) * 100) : 0;
    var sub;
    if (!S.done) sub = "Finish the puzzle to see your results.";
    else if (S.won) sub = S.mistakes ? "Solved with " + S.mistakes + " mistake" + (S.mistakes > 1 ? "s" : "") + "." : "Solved with no mistakes.";
    else sub = "All four groups are shown above.";
    var egrid = S.done ? '<div class="egrid" aria-label="Your guesses">' + S.guesses.map(function (g) {
      return "<div>" + g.map(function (w) { return '<i style="--c:var(--l' + levelOfWord(w) + ')"></i>'; }).join("") + "</div>";
    }).join("") + "</div>" : "";
    var html = '<div class="res">' +
      '<div class="eyebrow">' + esc(label()) + "</div>" +
      '<h2 class="title-1">' + (S.done ? resultTitle() : "Your stats") + "</h2>" +
      '<p class="caption">' + sub + "</p>" + egrid +
      '<div class="stat-row"><div><b class="num">' + s.played + '</b><span>Played</span></div><div><b class="num">' + pct + '</b><span>Win %</span></div><div><b class="num">' + s.streak + '</b><span>Daily streak</span></div><div><b class="num">' + s.perfect + "</b><span>Perfect</span></div></div>" +
      '<div class="res-actions">' +
      (S.done ? '<button class="btn btn-accent btn-lg btn-block" data-act="share">Share result</button>' : "") +
      (S.mode === "daily" ? '<p class="res-next">Next daily in <span class="countdown" data-countdown>--:--:--</span></p>' : "") +
      (S.done ? '<button class="btn btn-block" data-act="next">' + (S.mode === "daily" ? "Play Unlimited ∞" : "Next puzzle") + "</button>" : "") +
      '<a class="btn btn-ghost btn-block" href="../">All games</a>' +
      "</div></div>";
    var sh = DEG.sheet({ content: html, label: "Results" });
    DEG.startCountdowns();
    sh.body.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      if (b.dataset.act === "share") DEG.share(shareText());
      if (b.dataset.act === "next") { sh.close(); goNext(); }
    });
  }
  function showHelp() {
    var ex = [
      { level: 1, name: "Taken off your paycheque", words: ["CPP", "EI", "INCOME TAX", "UNION DUES"] },
      { level: 4, name: "___ bank", words: ["PIGGY", "FOOD", "BLOOD", "RIVER"] }
    ];
    var bars = ex.map(function (g) {
      return '<div class="bar" style="--c:var(--l' + g.level + ')"><span class="tag" aria-hidden="true">' + LEVEL[g.level].tag + "</span><b>" + esc(g.name) + "</b><span>" + g.words.join(", ") + "</span></div>";
    }).join("");
    var lv = [1, 2, 3, 4].map(function (n) { return '<div style="--c:var(--l' + n + ')"><b>' + LEVEL[n].tag + "</b>" + LEVEL[n].name + "</div>"; }).join("");
    var html = '<div class="help"><h2 class="title-1">How to play</h2>' +
      '<ul class="howto">' +
      "<li>Find four groups of four words that share something.</li>" +
      "<li>Tap four words, then Submit. Shuffle any time to see the grid fresh.</li>" +
      "<li>Each wrong guess costs a coin. Lose all four and the puzzle ends.</li>" +
      "<li>Watch for red herrings: a word can look like it fits more than one group.</li>" +
      "</ul>" +
      '<div class="eyebrow">Examples</div><div class="help-ex">' + bars + "</div>" +
      '<div class="help-levels">' + lv + "</div>" +
      '<p class="caption">Groups run from $ (straightforward) to $$$$ (sneaky). Daily is the same puzzle for everyone; Unlimited deals from all ' + PUZ.length + " puzzles.</p></div>";
    DEG.sheet({ content: html, label: "How to play" });
  }
  $("#helpBtn").addEventListener("click", showHelp);
  $("#statsBtn").addEventListener("click", showResults);
  $("#resultsBtn").addEventListener("click", showResults);
  nextBtn.addEventListener("click", goNext);

  function goNext() {
    if (S.mode === "daily") { setMode("unlimited", true); return; }
    DEG.store.set("groups:unl", null);
    swapBoard(function () { load("unlimited"); });
  }
  /* Cross-fade the board when switching puzzles, so the change reads as one motion. */
  function swapBoard(fn) {
    var b = $("#board");
    if (DEG.reducedMotion) { fn(); return; }
    b.style.transition = "opacity .14s ease"; b.style.opacity = "0";
    setTimeout(function () { fn(); b.style.opacity = "1"; }, 140);
  }

  /* ---------- mode ---------- */
  var seg = DEG.segmented($("#modeSeg"), "daily", function (v) { setMode(v, false); });
  function setMode(mode, syncSeg) {
    if (syncSeg) seg.select(mode, true);
    var u = new URL(location.href); u.searchParams.set("mode", mode);
    history.replaceState(null, "", u);
    swapBoard(function () { load(mode); });
  }
  var initial = new URLSearchParams(location.search).get("mode") === "unlimited" ? "unlimited" : "daily";
  seg.select(initial, false);
  load(initial);
  if (!DEG.store.get("groups:help", false)) { DEG.store.set("groups:help", true); setTimeout(showHelp, 350); }

  window.__groups = { S: function () { return S; } };
})();
