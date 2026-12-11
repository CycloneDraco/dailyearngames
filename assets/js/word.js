/* Fiver: guess the five-letter money word in six tries. */
(function () {
  "use strict";
  var $ = DEG.$, $$ = DEG.$$, esc = DEG.esc;
  var WORDS = window.DEG_WORDS;
  var ROWS = 6, LEN = 5;
  var TITLES = ["Jackpot!", "Big earner!", "Payday!", "Steady income", "Made rent", "Just cleared it!"];
  var RANK = { absent: 1, present: 2, correct: 3 };

  /* ---------- valid guesses: dictionary + simple inflections + every answer ---------- */
  var VALID = (function () {
    var set = new Set(), D = window.DEG_DICT || {};
    function each(str, n, fn) { for (var i = 0; i + n <= str.length; i += n) fn(str.substr(i, n)); }
    each(D.d5 || "", 5, function (w) { set.add(w); });
    each(D.d4 || "", 4, function (w) {
      set.add(w + "s");                                   // loan → loans
      if (w[3] === "e") { set.add(w + "d"); set.add(w + "r"); } // save → saved, saver
    });
    each(D.d3 || "", 3, function (w) { set.add(w + "es"); set.add(w + "ed"); set.add(w + "er"); }); // tax → taxes, taxed; own → owner
    WORDS.forEach(function (x) { set.add(x[0].toLowerCase()); });
    return set;
  })();

  var board = $("#board"), wrap = $("#wrap"), kb = $("#kb"), end = $("#end"), nextBtn = $("#nextBtn");
  var S = {};
  var dailyKey = function () { return "word:daily:" + DEG.dateKey(); };
  var hc = DEG.store.get("word:hc", false);
  document.body.classList.toggle("hc", hc);

  /* ---------- scoring ---------- */
  function evaluate(guess, answer) {
    var res = new Array(LEN).fill("absent"), left = {};
    for (var i = 0; i < LEN; i++) {
      if (guess[i] === answer[i]) res[i] = "correct";
      else left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
    for (var j = 0; j < LEN; j++) {
      if (res[j] === "correct") continue;
      if (left[guess[j]]) { res[j] = "present"; left[guess[j]]--; }
    }
    return res;
  }

  /* ---------- state ---------- */
  function load(mode) {
    var st;
    S = { mode: mode, cur: "", busy: false };
    if (mode === "daily") {
      S.idx = DEG.dailyPick("word-v1", WORDS.length, 1)[0];
      st = DEG.store.get(dailyKey(), null);
      if (st && st.idx !== S.idx) st = null;
    } else {
      st = DEG.store.get("word:unl", null);
      if (!st || st.done || !WORDS[st.idx]) st = { idx: DEG.poolPick("word", WORDS.length, 1)[0], rows: [] };
      S.idx = st.idx;
    }
    S.answer = WORDS[S.idx][0];
    S.meaning = WORDS[S.idx][1];
    S.rows = (st && st.rows) || [];
    S.won = S.rows.indexOf(S.answer) >= 0;
    S.done = S.won || S.rows.length >= ROWS;
    save();
    render();
  }
  function save() {
    DEG.store.set(S.mode === "daily" ? dailyKey() : "word:unl", { idx: S.idx, rows: S.rows, done: S.done, won: S.won });
  }
  function label() { return S.mode === "daily" ? "Fiver #" + DEG.dayNumber() : "Unlimited · " + WORDS.length + " words in the pool"; }

  /* ---------- rendering ---------- */
  function buildBoard() {
    board.innerHTML = "";
    for (var r = 0; r < ROWS; r++) {
      var row = DEG.el('<div class="fv-row" role="row"></div>');
      for (var c = 0; c < LEN; c++) row.appendChild(DEG.el('<div class="cell" role="gridcell"></div>'));
      board.appendChild(row);
    }
  }
  function cell(r, c) { return board.children[r].children[c]; }
  function render() {
    $("#label").textContent = label();
    buildBoard();
    S.rows.forEach(function (g, r) {
      var st = evaluate(g, S.answer);
      for (var c = 0; c < LEN; c++) { var n = cell(r, c); n.textContent = g[c]; n.dataset.state = st[c]; }
    });
    labelRows();
    paintKeys();
    renderEnd();
    fit();
  }
  function labelRows() {
    Array.prototype.forEach.call(board.children, function (row, r) {
      var g = S.rows[r];
      if (!g) { row.setAttribute("aria-label", "Row " + (r + 1) + ", empty"); return; }
      var st = evaluate(g, S.answer);
      row.setAttribute("aria-label", "Row " + (r + 1) + ": " + g.split("").map(function (ch, i) { return ch + " " + st[i]; }).join(", "));
    });
  }
  function renderEnd() {
    end.hidden = !S.done;
    kb.hidden = S.done;
    $("#endWord").textContent = S.answer;
    $("#endMeaning").textContent = S.meaning;
    nextBtn.textContent = S.mode === "daily" ? "Play Unlimited ∞" : "Next word";
  }
  /* Size tiles to whatever height is left between the header and the keyboard. */
  function fit() {
    var gap = 6;
    var w = wrap.clientWidth - 28, h = wrap.clientHeight - 20;
    var ts = Math.floor(Math.min((w - gap * (LEN - 1)) / LEN, (h - gap * (ROWS - 1)) / ROWS, 64));
    ts = Math.max(ts, 30);
    board.style.width = ts * LEN + gap * (LEN - 1) + "px";
    board.style.height = ts * ROWS + gap * (ROWS - 1) + "px";
    board.style.setProperty("--ts", ts + "px");
  }
  var rq = 0;
  window.addEventListener("resize", function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(fit); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(fit); });

  /* ---------- keyboard ---------- */
  var BACK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11a1 1 0 011 1v12a1 1 0 01-1 1H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
  function buildKeyboard() {
    var rows = ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"];
    kb.innerHTML = rows.map(function (r, ri) {
      var keys = r.split("").map(function (k) {
        if (k === "+") return '<button class="key wide" data-k="ENTER" tabindex="-1">Enter</button>';
        if (k === "-") return '<button class="key wide" data-k="BACK" tabindex="-1" aria-label="Delete">' + BACK_SVG + "</button>";
        return '<button class="key" data-k="' + k + '" tabindex="-1">' + k + "</button>";
      }).join("");
      return '<div class="kb-row">' + (ri === 1 ? '<span class="kb-spacer"></span>' : "") + keys + (ri === 1 ? '<span class="kb-spacer"></span>' : "") + "</div>";
    }).join("");
  }
  function paintKeys() {
    var best = {};
    S.rows.forEach(function (g) {
      var st = evaluate(g, S.answer);
      for (var i = 0; i < LEN; i++) if (!best[g[i]] || RANK[st[i]] > RANK[best[g[i]]]) best[g[i]] = st[i];
    });
    $$(".key", kb).forEach(function (k) {
      var s = best[k.dataset.k];
      if (s) k.dataset.state = s; else delete k.dataset.state;
    });
  }
  // Input lands on pointer-down so fast typing never drops a tap; the key highlights in the same frame.
  kb.addEventListener("pointerdown", function (e) {
    var k = e.target.closest(".key"); if (!k) return;
    e.preventDefault();
    k.classList.add("down");
    press(k.dataset.k);
  });
  function lift() { $$(".key.down", kb).forEach(function (k) { k.classList.remove("down"); }); }
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { kb.addEventListener(t, lift); });
  kb.addEventListener("click", function (e) { // keyboard/assistive activation only
    if (e.detail !== 0) return;
    var k = e.target.closest(".key"); if (k) press(k.dataset.k);
  });
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector(".sheet")) return;
    if (e.key === "Enter") { if (e.target.closest && e.target.closest("button, a, input")) return; e.preventDefault(); press("ENTER"); }
    else if (e.key === "Backspace") { e.preventDefault(); press("BACK"); }
    else if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
  });

  function press(k) {
    if (S.done || S.busy) return;
    var r = S.rows.length;
    if (k === "ENTER") return enter();
    if (k === "BACK") {
      if (!S.cur.length) return;
      S.cur = S.cur.slice(0, -1);
      var n = cell(r, S.cur.length);
      n.textContent = ""; n.classList.remove("filled", "pop");
      DEG.sound.play("key");
      return;
    }
    if (S.cur.length >= LEN) return;
    var c = cell(r, S.cur.length);
    S.cur += k;
    c.textContent = k; c.classList.add("filled");
    c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");
    DEG.sound.play("key"); DEG.haptic(6);
  }
  function reject(msg) {
    var row = board.children[S.rows.length];
    row.classList.remove("jiggle"); void row.offsetWidth; row.classList.add("jiggle");
    DEG.toast(msg); DEG.sound.play("bad"); DEG.haptic(30);
  }
  function enter() {
    if (S.cur.length < LEN) return reject("Not enough letters");
    if (!VALID.has(S.cur.toLowerCase())) return reject("Not in word list");
    var guess = S.cur, r = S.rows.length;
    S.cur = ""; S.busy = true;
    S.rows.push(guess);
    S.won = guess === S.answer;
    S.done = S.won || S.rows.length >= ROWS;
    save();
    reveal(r, evaluate(guess, S.answer), function () {
      S.busy = false;
      paintKeys(); labelRows();
      if (S.done) finish();
    });
  }
  /* Each tile flips on its X axis; the colour lands at the half-way point, edge-on. */
  function reveal(r, states, cb) {
    var step = DEG.reducedMotion ? 0 : 260, half = DEG.reducedMotion ? 0 : 170;
    states.forEach(function (st, i) {
      var n = cell(r, i);
      setTimeout(function () {
        n.classList.remove("pop");
        if (half) n.classList.add("flip-in");
        setTimeout(function () {
          n.dataset.state = st;
          n.classList.remove("flip-in");
          if (half) n.classList.add("flip-out");
          DEG.sound.play("flip");
          setTimeout(function () { n.classList.remove("flip-out"); }, half);
        }, half);
      }, i * step);
    });
    setTimeout(cb, (LEN - 1) * step + half * 2 + 30);
  }

  function finish() {
    recordStats();
    if (S.won) {
      var r = S.rows.length - 1;
      for (var i = 0; i < LEN; i++) (function (n, d) {
        setTimeout(function () { n.classList.remove("hop"); void n.offsetWidth; n.classList.add("hop"); }, d);
      })(cell(r, i), DEG.reducedMotion ? 0 : i * 90);
      DEG.toast(TITLES[r]); DEG.sound.play("win"); DEG.haptic([12, 50, 12, 50, 20]);
    } else {
      DEG.toast(S.answer, { duration: 3200 }); DEG.sound.play("bad");
    }
    setTimeout(function () { renderEnd(); fit(); }, 900);
    setTimeout(showResults, DEG.reducedMotion ? 400 : 1700);
  }

  /* ---------- stats ---------- */
  function stats() { return DEG.store.get("word:stats", { played: 0, won: 0, streak: 0, max: 0, lastWin: 0, dist: [0, 0, 0, 0, 0, 0] }); }
  function recordStats() {
    var s = stats();
    s.played++;
    if (S.won) { s.won++; s.dist[S.rows.length - 1]++; }
    if (S.mode === "daily") {
      var dn = DEG.dayNumber();
      if (S.won) { s.streak = s.lastWin === dn - 1 ? s.streak + 1 : (s.lastWin === dn ? s.streak : 1); s.lastWin = dn; }
      else s.streak = 0;
      s.max = Math.max(s.max, s.streak);
    }
    DEG.store.set("word:stats", s);
  }

  /* ---------- sheets ---------- */
  function shareText() {
    var E = hc ? { correct: "🟧", present: "🟦", absent: "⬛" } : { correct: "🟩", present: "🟨", absent: "⬛" };
    var head = (S.mode === "daily" ? "Fiver #" + DEG.dayNumber() : "Fiver ∞") + " " + (S.won ? S.rows.length : "X") + "/6";
    var grid = S.rows.map(function (g) { return evaluate(g, S.answer).map(function (s) { return E[s]; }).join(""); }).join("\n");
    return head + "\n" + grid + "\n" + DEG.siteUrl();
  }
  function showResults() {
    var s = stats();
    var pct = s.played ? Math.round((s.won / s.played) * 100) : 0;
    var top = Math.max.apply(null, s.dist.concat([1]));
    var title = !S.done ? "Your stats" : S.won ? TITLES[S.rows.length - 1] : "Next time!";
    var sub = !S.done ? "Finish today’s word to see how you did." : S.won ? "Solved in " + S.rows.length + "/6." : "Out of guesses.";
    var dist = s.dist.map(function (n, i) {
      var me = S.done && S.won && S.rows.length === i + 1;
      return '<div class="' + (me ? "me" : "") + '"><span>' + (i + 1) + '</span><i class="num" style="--w:' + Math.max(8, Math.round((n / top) * 100)) + '%">' + n + "</i></div>";
    }).join("");
    var html = '<div class="res">' +
      '<div class="eyebrow">' + esc(label()) + "</div>" +
      '<h2 class="title-1">' + esc(title) + "</h2>" +
      '<p class="caption">' + sub + "</p>" +
      (S.done ? '<div class="res-word"><b>' + esc(S.answer) + "</b><span>" + esc(S.meaning) + "</span></div>" : "") +
      '<div class="stat-row"><div><b class="num">' + s.played + '</b><span>Played</span></div><div><b class="num">' + pct + '</b><span>Win %</span></div><div><b class="num">' + s.streak + '</b><span>Daily streak</span></div><div><b class="num">' + s.max + "</b><span>Best streak</span></div></div>" +
      '<div class="eyebrow" style="text-align:left">Guess distribution</div><div class="dist">' + dist + "</div>" +
      '<div class="res-actions">' +
      (S.done ? '<button class="btn btn-accent btn-lg btn-block" data-act="share">Share result</button>' : "") +
      (S.mode === "daily" ? '<p class="res-next">Next daily in <span class="countdown" data-countdown>--:--:--</span></p>' : "") +
      (S.done ? '<button class="btn btn-block" data-act="next">' + (S.mode === "daily" ? "Play Unlimited ∞" : "Next word") + "</button>" : "") +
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
  function exRow(word, idx, state) {
    return '<div class="ex-row">' + word.split("").map(function (ch, i) {
      return '<div class="cell' + (i === idx ? "" : " filled") + '"' + (i === idx ? ' data-state="' + state + '"' : "") + ">" + ch + "</div>";
    }).join("") + "</div>";
  }
  function showHelp() {
    var html = '<div class="help"><h2 class="title-1">How to play</h2>' +
      '<ul class="howto">' +
      "<li>Guess the five-letter money word in six tries.</li>" +
      "<li>Each guess must be a real five-letter word. Hit Enter to check it.</li>" +
      "<li>Tiles change colour to show how close you were.</li>" +
      "</ul>" +
      '<div class="eyebrow">Examples</div>' +
      '<div class="ex">' + exRow("WAGES", 0, "correct") + "<p><b>W</b> is in the word and in the right spot.</p></div>" +
      '<div class="ex">' + exRow("TAXES", 1, "present") + "<p><b>A</b> is in the word but in the wrong spot.</p></div>" +
      '<div class="ex">' + exRow("BONUS", 3, "absent") + "<p><b>U</b> is not in the word at all.</p></div>" +
      '<p class="caption">Every answer is about earning, spending or saving, and you’ll see what it means when you finish. Daily is the same word for everyone; Unlimited deals from ' + WORDS.length + " words.</p></div>";
    DEG.sheet({ content: html, label: "How to play" });
  }
  function showSettings() {
    var html = '<div class="help"><h2 class="title-1">Settings</h2>' +
      '<label class="switch-row"><span>High-contrast colours<small>Orange and blue tiles instead of green and gold.</small></span><input type="checkbox" class="switch" role="switch" id="hcSwitch"' + (hc ? " checked" : "") + "></label>" +
      '<label class="switch-row"><span>Sound effects<small>Clicks, flips and a little fanfare.</small></span><input type="checkbox" class="switch" role="switch" id="sndSwitch"' + (DEG.sound.muted ? "" : " checked") + "></label>" +
      "</div>";
    var sh = DEG.sheet({ content: html, label: "Settings" });
    $("#hcSwitch", sh.body).addEventListener("change", function (e) {
      hc = e.target.checked; DEG.store.set("word:hc", hc); document.body.classList.toggle("hc", hc); DEG.haptic(8);
    });
    $("#sndSwitch", sh.body).addEventListener("change", function (e) {
      if (e.target.checked === DEG.sound.muted) DEG.sound.toggle();
    });
  }
  $("#helpBtn").addEventListener("click", showHelp);
  $("#statsBtn").addEventListener("click", showResults);
  $("#settingsBtn").addEventListener("click", showSettings);
  $("#resultsBtn").addEventListener("click", showResults);
  nextBtn.addEventListener("click", goNext);

  function goNext() {
    if (S.mode === "daily") { setMode("unlimited", true); return; }
    DEG.store.set("word:unl", null);
    swap(function () { load("unlimited"); });
  }
  function swap(fn) {
    if (DEG.reducedMotion) { fn(); return; }
    board.style.transition = "opacity .14s ease"; board.style.opacity = "0";
    setTimeout(function () { fn(); board.style.opacity = "1"; }, 140);
  }

  /* ---------- mode ---------- */
  var seg = DEG.segmented($("#modeSeg"), "daily", function (v) { setMode(v, false); });
  function setMode(mode, syncSeg) {
    if (syncSeg) seg.select(mode, true);
    var u = new URL(location.href); u.searchParams.set("mode", mode);
    history.replaceState(null, "", u);
    swap(function () { load(mode); });
    $$(".seg button").forEach(function (b) { b.blur(); });
  }

  DEG.trackViewport();
  buildKeyboard();
  var initial = new URLSearchParams(location.search).get("mode") === "unlimited" ? "unlimited" : "daily";
  seg.select(initial, false);
  load(initial);
  if (!DEG.store.get("word:help", false)) { DEG.store.set("word:help", true); setTimeout(showHelp, 350); }

  window.__word = { S: function () { return S; }, valid: function (w) { return VALID.has(w.toLowerCase()); }, evaluate: evaluate, size: VALID.size };
})();
