(() => {
  const STATS_KEY = "toeic-vocab-stats-v1";
  const SETTINGS_KEY = "toeic-vocab-settings-v1";
  const DAILY_KEY = "toeic-vocab-daily-v1";
  const RESUME_KEY = "toeic-vocab-resume-v1";
  const KNOWN_KEY = "toeic-vocab-known-v1";
  const MODE_LABEL = { en2ja: "意味を選ぶ", ja2en: "英語を選ぶ", listen: "リスニング", cloze: "例文穴埋め", spell: "スペル", flash: "単語カード" };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const LEVEL_LABEL = { 1: "600点", 2: "730点", 3: "860点+" };
  const $ = (id) => document.getElementById(id);

  // ---------- 単語データ（重複を除いて結合） ----------
  const WORDS = (() => {
    const seen = new Set();
    // words.js〜words9.js の WORDS_RAW, WORDS_RAW2 … を順に結合
    const raw = [];
    const lists = [
      typeof WORDS_RAW !== "undefined" && WORDS_RAW,
      typeof WORDS_RAW2 !== "undefined" && WORDS_RAW2,
      typeof WORDS_RAW3 !== "undefined" && WORDS_RAW3,
      typeof WORDS_RAW4 !== "undefined" && WORDS_RAW4,
      typeof WORDS_RAW5 !== "undefined" && WORDS_RAW5,
      typeof WORDS_RAW6 !== "undefined" && WORDS_RAW6,
      typeof WORDS_RAW7 !== "undefined" && WORDS_RAW7,
      typeof WORDS_RAW8 !== "undefined" && WORDS_RAW8,
      typeof WORDS_RAW9 !== "undefined" && WORDS_RAW9,
      typeof WORDS_RAW10 !== "undefined" && WORDS_RAW10,
      typeof WORDS_RAW11 !== "undefined" && WORDS_RAW11,
      typeof WORDS_RAW12 !== "undefined" && WORDS_RAW12,
      typeof WORDS_RAW13 !== "undefined" && WORDS_RAW13,
    ];
    for (const l of lists) if (Array.isArray(l)) raw.push(...l);
    const ja = typeof EX_JA !== "undefined" ? EX_JA : {};
    const tsl = typeof TSL_RANK !== "undefined" ? TSL_RANK : {};
    const list = [];
    for (const [word, pos, meaning, example, level, category, exampleJa] of raw) {
      const id = word.toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      list.push({ id, word, pos, meaning, example, exampleJa: exampleJa || ja[id] || "", level, category, idiom: pos === "句", tsl: tsl[id] || 0 });
    }
    return list;
  })();
  window.WORDS = WORDS;

  // ---------- 保存データ ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  let stats = load(STATS_KEY, {});
  let daily = load(DAILY_KEY, {});
  let known = load(KNOWN_KEY, {}); // 自分で「覚えた」印をつけた単語（出題しない）
  const settings = Object.assign(
    { level: "all", mode: "en2ja", count: "20", kind: "all", target: "all", autoSpeak: true, weakFirst: false },
    load(SETTINGS_KEY, {})
  );
  if (settings.weakOnly) { settings.target = "weak"; delete settings.weakOnly; } // 旧設定からの移行
  const saveStats = () => localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  const saveKnown = () => localStorage.setItem(KNOWN_KEY, JSON.stringify(known));
  const isKnown = (id) => !!known[id];
  const toggleKnown = (id) => { if (known[id]) delete known[id]; else known[id] = Date.now(); saveKnown(); return !!known[id]; };
  const saveDaily = () => localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const record = (id, ok) => {
    const undo = { id, ok, prev: stats[id] ? { ...stats[id] } : null, day: dayKey() };
    const s = stats[id] ? { ...stats[id] } : { ok: 0, ng: 0, streak: 0 };
    if (ok) { s.ok++; s.streak++; } else { s.ng++; s.streak = 0; }
    s.last = Date.now();
    stats[id] = s;
    saveStats();
    const d = daily[dayKey()] || { n: 0, ok: 0 };
    d.n++; if (ok) d.ok++;
    daily[dayKey()] = d;
    saveDaily();
    return undo;
  };
  // 記録を1件取り消す（誤タップ用）
  const unrecord = (u) => {
    if (u.prev) stats[u.id] = u.prev; else delete stats[u.id];
    saveStats();
    const d = daily[u.day];
    if (d) { d.n = Math.max(0, d.n - 1); if (u.ok) d.ok = Math.max(0, d.ok - 1); if (!d.n) delete daily[u.day]; }
    saveDaily();
  };
  // 間違えたことがあり、まだ2回連続で正解していない = 苦手 / 2回連続正解 = 覚えた
  const isWeak = (id) => { const s = stats[id]; return !!s && s.ng > 0 && s.streak < 2; };
  const isMastered = (id) => { const s = stats[id]; return !!s && s.streak >= 2; };
  const streakDays = () => {
    const d = new Date();
    if (!daily[dayKey(d)]) d.setDate(d.getDate() - 1); // 今日まだなら昨日から数える
    let n = 0;
    while (daily[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };

  // ---------- ユーティリティ ----------
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/[’‘]/g, "'");
  const toast = (msg) => {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 2200);
  };

  let enVoice = null;
  const pickVoice = () => {
    const vs = speechSynthesis.getVoices();
    enVoice = vs.find((v) => v.lang === "en-US" && /Samantha|Google US|Aaron|Nicky/.test(v.name)) ||
              vs.find((v) => v.lang === "en-US") || vs.find((v) => v.lang.startsWith("en")) || null;
  };
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  const speak = (text, rate = 0.9) => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    if (enVoice) u.voice = enVoice;
    u.rate = rate;
    speechSynthesis.speak(u);
  };
  const setBar = (el, ratio) => { el.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`; };

  // ---------- 例文穴埋め：例文の中から見出し語（活用形を含む）を探す ----------
  const IRREGULAR = {
    be: "be|is|are|was|were|been|being|am", take: "take|takes|took|taken|taking", come: "come|comes|came|coming",
    go: "go|goes|went|gone|going", bring: "bring|brings|brought|bringing", draw: "draw|draws|drew|drawn|drawing",
    fall: "fall|falls|fell|fallen|falling", lead: "lead|leads|led|leading", lay: "lay|lays|laid|laying",
    pay: "pay|pays|paid|paying", send: "send|sends|sent|sending", hold: "hold|holds|held|holding",
    give: "give|gives|gave|given|giving", get: "get|gets|got|gotten|getting", make: "make|makes|made|making",
    keep: "keep|keeps|kept|keeping", see: "see|sees|saw|seen|seeing", find: "find|finds|found|finding",
    run: "run|runs|ran|running", hang: "hang|hangs|hung|hanging", sit: "sit|sits|sat|sitting",
    stand: "stand|stands|stood|standing", write: "write|writes|wrote|written|writing", leave: "leave|leaves|left|leaving",
    buy: "buy|buys|bought|buying", sell: "sell|sells|sold|selling", wear: "wear|wears|wore|worn|wearing",
    put: "put|puts|putting", cut: "cut|cuts|cutting", set: "set|sets|setting", hear: "hear|hears|heard|hearing",
    pick: "pick|picks|picked|picking", lose: "lose|loses|lost|losing", build: "build|builds|built|building",
    teach: "teach|teaches|taught|teaching", think: "think|thinks|thought|thinking", feel: "feel|feels|felt|feeling",
    meet: "meet|meets|met|meeting", tell: "tell|tells|told|telling", say: "say|says|said|saying",
    win: "win|wins|won|winning", begin: "begin|begins|began|begun|beginning", break: "break|breaks|broke|broken|breaking",
    rise: "rise|rises|rose|risen|rising", grow: "grow|grows|grew|grown|growing", show: "show|shows|showed|shown|showing",
    "one's": "my|your|his|her|its|our|their|one's",
  };
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const tokenRe = (t) => {
    const k = t.toLowerCase();
    if (IRREGULAR[k]) return `(?:${IRREGULAR[k]})`;
    if (/^[a-z]+$/.test(k) && k.length > 3) {
      if (k.endsWith("e")) return `${escRe(k.slice(0, -1))}[a-z]*`;
      if (k.endsWith("y")) return `${escRe(k.slice(0, -1))}(?:y|ie|i)[a-z]*`;
      return `${escRe(k)}[a-z]*`;
    }
    return `${escRe(k)}(?:s|es|d|ed)?`;
  };
  const clozeCache = new Map();
  const clozeOf = (w) => {
    if (clozeCache.has(w.id)) return clozeCache.get(w.id);
    const tokens = w.word.replace(/[(),]/g, " ").split(/[\s-]+/).filter(Boolean);
    const re = new RegExp(`(^|[^A-Za-z])(${tokens.map(tokenRe).join("[\\s-]+")})(?![A-Za-z])`, "i");
    const m = w.example.match(re);
    const res = m ? { before: w.example.slice(0, m.index + m[1].length), hit: m[2], after: w.example.slice(m.index + m[0].length) } : null;
    clozeCache.set(w.id, res);
    return res;
  };

  // ---------- 画面切り替え ----------
  const showView = (name) => {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === name));
    $("tabbar").classList.toggle("hidden", name === "quiz" || name === "result");
    document.querySelectorAll("#tabbar button").forEach((b) => b.classList.toggle("active", b.dataset.view === name));
    if (name === "home") renderHome();
    if (name === "list") renderList();
  };
  document.querySelectorAll("#tabbar button").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));

  const bindSeg = (id, getter, setter) => {
    const seg = $(id);
    const paint = () => seg.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.v === getter()));
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      setter(b.dataset.v);
      paint();
    });
    paint();
  };

  // ---------- ホーム ----------
  const pool = () => WORDS.filter((w) =>
    !known[w.id] &&
    (settings.level === "all" || String(w.level) === settings.level) &&
    (settings.kind === "all" || (settings.kind === "idiom") === w.idiom) &&
    (settings.target === "all" ||
      (settings.target === "new" && !stats[w.id]) ||
      (settings.target === "weak" && isWeak(w.id)) ||
      (settings.target === "review" && isMastered(w.id)) ||
      (settings.target === "freq" && w.tsl > 0)) &&
    (settings.mode !== "cloze" || clozeOf(w)));

  const renderHome = () => {
    const mastered = WORDS.filter((w) => isMastered(w.id) || isKnown(w.id)).length;
    const nKnown = WORDS.filter((w) => isKnown(w.id)).length;
    $("knownNote").textContent = nKnown ? ` ・ 印をつけた${nKnown}語は出題しません` : "";
    $("statMastered").textContent = mastered;
    $("statWeak").textContent = WORDS.filter((w) => isWeak(w.id)).length;
    $("statTotal").textContent = `${WORDS.length.toLocaleString()}語収録`;
    $("masteredPct").textContent = `${((mastered / WORDS.length) * 100).toFixed(1)}%`;
    setBar($("masteredBar"), mastered / WORDS.length);
    const r = loadResume();
    $("resumeBtn").hidden = !r;
    if (r) $("resumeInfo").textContent = `${MODE_LABEL[r.mode] || ""} ・ ${r.index + 1}問目から（全${r.ids.length}問）`;
    const t = daily[dayKey()];
    $("todayCount").textContent = t ? t.n : 0;
    $("todayRate").textContent = t && t.n ? `${Math.round((t.ok / t.n) * 100)}%` : "—";
    $("streakDays").textContent = `${streakDays()}日`;

    const n = pool().length;
    const count = Number(settings.count);
    const empty = { freq: "頻出語がありません", weak: "苦手な単語はまだありません", new: "未学習の単語はありません", review: "覚えた単語はまだありません" };
    $("poolInfo").textContent = n ? `対象 ${n}語から ${count && count < n ? count : n}問` : (empty[settings.target] || "対象の単語がありません");
    $("startBtn").disabled = n === 0;
  };

  bindSeg("modeSeg", () => settings.mode, (v) => { settings.mode = v; saveSettings(); renderHome(); });
  bindSeg("kindSeg", () => settings.kind, (v) => { settings.kind = v; saveSettings(); renderHome(); });
  bindSeg("levelSeg", () => settings.level, (v) => { settings.level = v; saveSettings(); renderHome(); });
  bindSeg("targetSeg", () => settings.target, (v) => { settings.target = v; saveSettings(); renderHome(); });
  bindSeg("countSeg", () => settings.count, (v) => { settings.count = v; saveSettings(); renderHome(); });
  for (const k of ["autoSpeak", "weakFirst"]) {
    $(k).checked = settings[k];
    $(k).addEventListener("change", (e) => { settings[k] = e.target.checked; saveSettings(); });
  }

  // 記録の引き継ぎ（PC ⇄ iPhone）
  $("exportBtn").addEventListener("click", async () => {
    const code = "TOEIC1:" + btoa(unescape(encodeURIComponent(JSON.stringify({ stats, daily, known }))));
    try {
      await navigator.clipboard.writeText(code);
      toast("記録をコピーしました。別の端末で「読み込む」に貼り付けてください");
    } catch {
      prompt("このコードをコピーして、別の端末で読み込んでください", code);
    }
  });
  $("importBtn").addEventListener("click", () => {
    const code = (prompt("コピーした学習記録を貼り付けてください") || "").trim();
    if (!code) return;
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(code.replace(/^TOEIC1:/, "")))));
      if (!data || typeof data.stats !== "object") throw new Error();
      // 同じ単語は回答数の多い方を残してマージ
      for (const [id, s] of Object.entries(data.stats)) {
        const cur = stats[id];
        if (!cur || (s.ok + s.ng) > (cur.ok + cur.ng)) stats[id] = s;
      }
      for (const [d, v] of Object.entries(data.daily || {})) {
        if (!daily[d] || v.n > daily[d].n) daily[d] = v;
      }
      for (const [id, t] of Object.entries(data.known || {})) if (!known[id]) known[id] = t;
      saveStats(); saveDaily(); saveKnown(); renderHome();
      toast("学習記録を読み込みました");
    } catch {
      alert("読み込めませんでした。コードが正しいか確認してください。");
    }
  });
  $("resetBtn").addEventListener("click", () => {
    if (!confirm("学習記録をすべて消去しますか？（元に戻せません）")) return;
    stats = {}; daily = {}; known = {};
    saveStats(); saveDaily(); saveKnown(); renderHome();
    toast("リセットしました");
  });

  // ---------- クイズ ----------
  let quiz = null;
  // 途中の出題を保存して「前回の続きから」で再開できるようにする
  const saveResume = (nextIndex) => {
    localStorage.setItem(RESUME_KEY, JSON.stringify({
      mode: quiz.mode, ids: quiz.items.map((w) => w.id), index: nextIndex,
      correct: quiz.correct, wrong: quiz.wrong.map((w) => w.id), t: Date.now(),
    }));
  };
  const clearResume = () => localStorage.removeItem(RESUME_KEY);
  const loadResume = () => {
    const r = load(RESUME_KEY, null);
    if (!r || !Array.isArray(r.ids) || !MODE_LABEL[r.mode] || r.index >= r.ids.length) return null;
    return r;
  };
  const byId = new Map(WORDS.map((w) => [w.id, w]));
  const resumeQuiz = () => {
    const r = loadResume();
    if (!r) { renderHome(); return; }
    const items = r.ids.map((id) => byId.get(id)).filter(Boolean);
    const done = r.ids.slice(0, r.index).filter((id) => byId.has(id)).length;
    if (done >= items.length) { clearResume(); renderHome(); return; }
    quiz = { mode: r.mode, items, index: done, correct: r.correct || 0, wrong: (r.wrong || []).map((id) => byId.get(id)).filter(Boolean), answered: false, history: [] };
    showView("quiz");
    renderQuestion();
  };
  const MODE_HINT = {
    en2ja: "", ja2en: "", spell: "英語で書いてください",
    listen: "音声を聞いて意味を選んでください", cloze: "空欄に入る語句を選んでください", flash: "意味を思い浮かべてからめくってください",
  };

  const startQuiz = (words, countOverride) => {
    const count = countOverride ?? Number(settings.count);
    let list = shuffle(words.filter((w) => !known[w.id]));
    if (!list.length) { toast("出題できる単語がありません（すべて印がついています）"); return; }
    if (settings.weakFirst) list.sort((a, b) => isWeak(b.id) - isWeak(a.id));
    quiz = { mode: settings.mode, items: count > 0 ? list.slice(0, count) : list, index: 0, correct: 0, wrong: [], answered: false, history: [] };
    saveResume(0);
    showView("quiz");
    renderQuestion();
  };
  $("startBtn").addEventListener("click", () => startQuiz(pool()));
  $("resumeBtn").addEventListener("click", resumeQuiz);

  const makeChoices = (target, key) => {
    // 熟語なら熟語、単語なら同じ品詞・同じレベルを優先して紛らわしい選択肢にする
    const others = WORDS.filter((w) => w.id !== target.id && w[key] !== target[key] && w.idiom === target.idiom);
    const tiers = [
      others.filter((w) => w.pos === target.pos && w.level === target.level),
      others.filter((w) => w.pos === target.pos),
      others,
      WORDS.filter((w) => w.id !== target.id),
    ];
    const picked = [];
    const used = new Set([target[key]]);
    for (const tier of tiers) {
      for (const w of shuffle(tier)) {
        if (picked.length >= 3) break;
        if (used.has(w[key])) continue;
        used.add(w[key]);
        picked.push(w);
      }
    }
    return shuffle([target, ...picked]);
  };

  const renderQuestion = () => {
    const w = quiz.items[quiz.index];
    const mode = quiz.mode;
    quiz.answered = false;
    quiz.flipped = false;
    $("sheet").className = "sheet";
    $("progressBar").style.width = `${(quiz.index / quiz.items.length) * 100}%`;
    $("qNum").textContent = `${quiz.index + 1}/${quiz.items.length}`;
    $("backBtn2").disabled = !quiz.history.length;
    paintKnow();
    $("qMeta").textContent = [LEVEL_LABEL[w.level], w.idiom ? "熟語" : w.pos, w.category === "熟語" ? "" : w.category].filter(Boolean).join(" · ");
    $("qHint").textContent = MODE_HINT[mode];
    $("flashBack").className = "flash-back";

    const q = $("question");
    const sp = $("qSpeak");
    sp.classList.remove("hidden", "huge");
    if (mode === "en2ja" || mode === "flash") {
      q.className = "question";
      q.textContent = w.word;
    } else if (mode === "listen") {
      q.className = "question listen";
      q.textContent = "";
      sp.classList.add("huge");
    } else if (mode === "cloze") {
      const c = clozeOf(w);
      q.className = "question cloze";
      q.innerHTML = `${esc(c.before)}<span class="blank">&nbsp;</span>${esc(c.after)}`;
      sp.classList.add("hidden");
    } else {
      q.className = "question ja";
      q.textContent = w.meaning;
      sp.classList.add("hidden");
    }
    if (mode === "listen" || ((mode === "en2ja" || mode === "flash") && settings.autoSpeak)) speak(w.word);

    const choices = $("choices");
    choices.innerHTML = "";
    const uses4 = ["en2ja", "ja2en", "listen", "cloze"].includes(mode);
    choices.style.display = uses4 ? "" : "none";
    $("spellForm").classList.toggle("show", mode === "spell");
    $("flashActions").classList.toggle("show", mode === "flash");
    $("flipBtn").style.display = "";
    $("judgeBtns").classList.remove("show");

    if (mode === "spell") {
      const input = $("spellInput");
      input.value = "";
      input.placeholder = `${w.word[0]}${"・".repeat(Math.max(0, Math.min(w.word.length - 1, 12)))}（${w.word.length}文字）`;
      setTimeout(() => input.focus(), 50);
    } else if (uses4) {
      const key = mode === "en2ja" || mode === "listen" ? "meaning" : "word";
      for (const c of makeChoices(w, key)) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = c[key];
        b.dataset.id = c.id;
        b.addEventListener("click", () => answer(c.id === w.id, b));
        choices.appendChild(b);
      }
    }
  };
  $("qSpeak").addEventListener("click", () => speak(quiz.items[quiz.index].word, quiz.mode === "listen" ? 0.8 : 0.9));

  const answer = (ok, clicked) => {
    if (quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    quiz.history.push({ index: quiz.index, undo: record(w.id, ok) });
    if (ok) quiz.correct++; else quiz.wrong.push(w);
    saveResume(quiz.index + 1);
    $("backBtn2").disabled = false;

    $("choices").querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === w.id) b.classList.add("correct");
      else if (b === clicked) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    $("spellInput").blur();
    if (quiz.mode === "cloze") {
      const c = clozeOf(w);
      $("question").innerHTML = `${esc(c.before)}<span class="fill">${esc(c.hit)}</span>${esc(c.after)}`;
    }

    const yours = quiz.mode === "spell" ? $("spellInput").value.trim() : clicked ? clicked.textContent : "";
    $("verdict").textContent = ok ? "正解" : yours ? `不正解　あなたの答え：${yours}` : "不正解";
    $("sWord").textContent = w.word;
    $("sMeaning").textContent = `［${w.idiom ? "熟語" : w.pos}］${w.meaning}`;
    $("sExample").textContent = w.example;
    $("sExampleJa").textContent = w.exampleJa;
    paintKnow();
    $("nextBtn").textContent = quiz.index + 1 < quiz.items.length ? "次へ" : "結果を見る";
    $("sheet").className = `sheet open ${ok ? "ok" : "ng"}`;
    if (quiz.mode !== "en2ja" && quiz.mode !== "listen" && settings.autoSpeak) speak(w.word);
  };

  $("spellForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("spellInput").value.trim()) return;
    answer(normalize($("spellInput").value) === normalize(quiz.items[quiz.index].word));
  });
  $("giveUpBtn").addEventListener("click", () => { $("spellInput").value = ""; answer(false); });
  $("sSpeak").addEventListener("click", () => speak(quiz.items[quiz.index].word));

  // 単語カード：めくって自己採点
  const flip = () => {
    if (quiz.flipped) return;
    quiz.flipped = true;
    const w = quiz.items[quiz.index];
    $("flashBack").innerHTML = `<div class="fb-main">${esc(w.meaning)}</div><div class="fb-sub">${esc(w.example)}</div><div class="fb-ja">${esc(w.exampleJa)}</div>`;
    $("flashBack").className = "flash-back show";
    $("flipBtn").style.display = "none";
    $("judgeBtns").classList.add("show");
  };
  const judge = (ok) => {
    if (!quiz.flipped || quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    quiz.history.push({ index: quiz.index, undo: record(w.id, ok) });
    if (ok) quiz.correct++; else quiz.wrong.push(w);
    saveResume(quiz.index + 1);
    $("backBtn2").disabled = false;
    next();
  };
  $("flipBtn").addEventListener("click", flip);
  $("question").addEventListener("click", () => { if (quiz && quiz.mode === "flash") flip(); });
  $("flashOk").addEventListener("click", () => judge(true));
  $("flashNg").addEventListener("click", () => judge(false));

  const next = () => {
    if (!quiz.answered) return;
    quiz.index++;
    if (quiz.index < quiz.items.length) renderQuestion(); else showResult();
  };
  $("nextBtn").addEventListener("click", next);

  // 「覚えた」印：つけた単語は今後出題しない
  const paintKnow = () => {
    const on = isKnown(quiz.items[quiz.index].id);
    for (const id of ["qKnow", "sKnow"]) {
      $(id).classList.toggle("on", on);
      $(id).textContent = on ? "✓ 印あり（タップで解除）" : "✓ もう覚えた（今後出さない）";
    }
  };
  const onKnow = () => {
    const w = quiz.items[quiz.index];
    const on = toggleKnown(w.id);
    if (on && !quiz.answered) {
      // 答える前に印をつけたら、この問題は飛ばして次へ
      quiz.items.splice(quiz.index, 1);
      saveResume(quiz.index);
      toast(`「${w.word}」に印をつけました。今後は出題しません`);
      if (quiz.index < quiz.items.length) renderQuestion(); else if (quiz.items.length) showResult(); else { clearResume(); showView("home"); }
      return;
    }
    paintKnow();
    toast(on ? `「${w.word}」に印をつけました。今後は出題しません` : "印を外しました");
  };
  $("qKnow").addEventListener("click", onKnow);
  $("sKnow").addEventListener("click", onKnow);

  // 1問戻る：直前の回答を取り消して、その問題をもう一度出す
  const goBack = () => {
    const h = quiz && quiz.history.pop();
    if (!h) return;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    unrecord(h.undo);
    if (h.undo.ok) quiz.correct = Math.max(0, quiz.correct - 1);
    else { const i = quiz.wrong.map((w) => w.id).lastIndexOf(h.undo.id); if (i >= 0) quiz.wrong.splice(i, 1); }
    quiz.index = h.index;
    saveResume(h.index);
    renderQuestion();
    toast("直前の回答を取り消しました");
  };
  $("backBtn2").addEventListener("click", goBack);
  $("redoBtn").addEventListener("click", goBack);
  $("quitBtn").addEventListener("click", () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    $("sheet").className = "sheet";
    const done = quiz.index + (quiz.answered ? 1 : 0);
    if (done === 0) clearResume();
    showView("home");
    if (done > 0 && done < quiz.items.length) toast("ホームの「前回の続きから」で再開できます");
    if (done >= quiz.items.length) showResult();
  });

  // PC向けキーボード操作
  document.addEventListener("keydown", (e) => {
    if (!quiz || !$("quiz").classList.contains("active")) return;
    if (quiz.mode === "flash" && e.target.tagName !== "INPUT") {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
      if (e.key === "ArrowRight") judge(true);
      if (e.key === "ArrowLeft") judge(false);
      return;
    }
    if (quiz.answered && e.key === "Enter") { e.preventDefault(); next(); return; }
    if (e.target.tagName === "INPUT") return;
    if (!quiz.answered && /^[1-4]$/.test(e.key)) {
      const b = $("choices").querySelectorAll("button")[Number(e.key) - 1];
      if (b) b.click();
    }
  });

  // ---------- 結果 ----------
  const showResult = () => {
    $("sheet").className = "sheet";
    const total = quiz.items.length;
    const ratio = total ? quiz.correct / total : 0;
    clearResume();
    $("resultCorrect").textContent = quiz.correct;
    $("resultTotal").textContent = ` / ${total}問`;
    $("resultMsg").textContent = `正答率 ${Math.round(ratio * 100)}%` + (quiz.wrong.length ? ` ・ 間違い ${quiz.wrong.length}語` : " ・ 全問正解");
    $("wrongLabel").style.display = quiz.wrong.length ? "" : "none";
    $("wrongList").innerHTML = quiz.wrong.map(wordItem).join("");
    $("retryWrongBtn").style.display = quiz.wrong.length ? "" : "none";
    showView("result");
    setBar($("resultBar"), ratio);
  };
  $("retryWrongBtn").addEventListener("click", () => startQuiz(quiz.wrong, 0));
  $("backBtn").addEventListener("click", () => showView("home"));

  // ---------- 単語帳 ----------
  let listLevel = "all";
  let listMark = "all";
  const wordItem = (w) => {
    const dot = isKnown(w.id) || isMastered(w.id) ? "ok" : isWeak(w.id) ? "ng" : "";
    return `<li class="${isKnown(w.id) ? "known" : ""}">
      <span class="dot ${dot}"></span>
      <div class="wl-main">
        <div><span class="wl-word">${esc(w.word)}</span><span class="wl-pos">${w.idiom ? "熟語" : esc(w.pos)} · ${LEVEL_LABEL[w.level]}</span>${w.tsl ? '<span class="wl-freq">頻出</span>' : ""}</div>
        <div class="wl-mean">${esc(w.meaning)}</div>
        <div class="wl-ex">${esc(w.example)}</div>
        <div class="wl-ja">${esc(w.exampleJa)}</div>
      </div>
      <div class="wl-btns">
        <button class="wl-speak" data-say="${esc(w.word)}" aria-label="発音">${SPK}</button>
        <button class="wl-know${isKnown(w.id) ? " on" : ""}" data-know="${esc(w.id)}" aria-label="覚えた印">✓</button>
      </div>
    </li>`;
  };
  const renderList = () => {
    const q = $("search").value.trim().toLowerCase();
    const list = WORDS.filter((w) =>
      (listLevel === "all" ||
        (listLevel === "weak" && isWeak(w.id)) ||
        (listLevel === "idiom" && w.idiom) ||
        (listLevel === "freq" && w.tsl > 0) ||
        String(w.level) === listLevel) &&
      (listMark === "all" || (listMark === "known") === isKnown(w.id)) &&
      (!q || w.word.toLowerCase().includes(q) || w.meaning.includes(q) || w.example.toLowerCase().includes(q)));
    $("listCount").textContent = `${list.length}語`;
    $("wordList").innerHTML = list.map(wordItem).join("");
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-say]");
    if (b) speak(b.dataset.say);
    const k = e.target.closest("[data-know]");
    if (k) {
      const on = toggleKnown(k.dataset.know);
      k.classList.toggle("on", on);
      k.closest("li").classList.toggle("known", on);
      toast(on ? "印をつけました。今後は出題しません" : "印を外しました");
    }
  });
  $("search").addEventListener("input", renderList);
  bindSeg("listLevelSeg", () => listLevel, (v) => { listLevel = v; renderList(); });
  bindSeg("listMarkSeg", () => listMark, (v) => { listMark = v; renderList(); });

  // ---------- オフライン対応 ----------
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  showView("home");
})();
