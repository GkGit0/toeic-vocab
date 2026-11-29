(() => {
  const STATS_KEY = "toeic-vocab-stats-v1";
  const SETTINGS_KEY = "toeic-vocab-settings-v1";
  const LEVEL_LABEL = { 1: "600点", 2: "730点", 3: "860点+" };
  const RING_LEN = 2 * Math.PI * 52;
  const $ = (id) => document.getElementById(id);

  // ---------- 単語データ（重複を除いて結合） ----------
  const WORDS = (() => {
    const seen = new Set();
    const raw = WORDS_RAW.concat(typeof WORDS_RAW2 !== "undefined" ? WORDS_RAW2 : []);
    const list = [];
    for (const [word, pos, meaning, example, level, category] of raw) {
      const id = word.toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      list.push({ id, word, pos, meaning, example, level, category });
    }
    return list;
  })();
  window.WORDS = WORDS;

  // ---------- 保存データ ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  let stats = load(STATS_KEY, {});
  const settings = Object.assign(
    { level: "all", mode: "en2ja", count: "20", weakOnly: false, autoSpeak: true },
    load(SETTINGS_KEY, {})
  );
  const saveStats = () => localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  const record = (id, ok) => {
    const s = stats[id] || { ok: 0, ng: 0, streak: 0 };
    if (ok) { s.ok++; s.streak++; } else { s.ng++; s.streak = 0; }
    stats[id] = s;
    saveStats();
  };
  // 間違えたことがあり、まだ2回連続で正解していない単語 = 苦手
  const isWeak = (id) => { const s = stats[id]; return !!s && s.ng > 0 && s.streak < 2; };
  const isMastered = (id) => { const s = stats[id]; return !!s && s.streak >= 2; };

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
  let enVoice = null;
  const pickVoice = () => {
    const vs = speechSynthesis.getVoices();
    enVoice = vs.find((v) => v.lang === "en-US" && /Samantha|Google US|Aaron|Nicky/.test(v.name)) ||
              vs.find((v) => v.lang === "en-US") || vs.find((v) => v.lang.startsWith("en")) || null;
  };
  if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    if (enVoice) u.voice = enVoice;
    u.rate = 0.9;
    speechSynthesis.speak(u);
  };
  const setRing = (el, ratio) => {
    el.style.strokeDasharray = RING_LEN;
    el.style.strokeDashoffset = RING_LEN * (1 - Math.max(0, Math.min(1, ratio)));
    el.style.opacity = ratio > 0 ? 1 : 0;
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

  // セグメントコントロール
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
    (settings.level === "all" || String(w.level) === settings.level) &&
    (!settings.weakOnly || isWeak(w.id)));

  const renderHome = () => {
    const mastered = WORDS.filter((w) => isMastered(w.id)).length;
    const weak = WORDS.filter((w) => isWeak(w.id)).length;
    $("statMastered").textContent = mastered;
    $("statWeak").textContent = weak;
    $("statTotal").textContent = WORDS.length;
    $("masteredPct").textContent = `${Math.round((mastered / WORDS.length) * 100)}%`;
    requestAnimationFrame(() => setRing($("ringFg"), mastered / WORDS.length));
    const n = pool().length;
    const count = Number(settings.count);
    $("poolInfo").textContent = n
      ? `対象 ${n}語から ${count && count < n ? count : n}問`
      : settings.weakOnly ? "苦手な単語はまだありません" : "対象の単語がありません";
    $("startBtn").disabled = n === 0;
  };

  bindSeg("levelSeg", () => settings.level, (v) => { settings.level = v; saveSettings(); renderHome(); });
  bindSeg("modeSeg", () => settings.mode, (v) => { settings.mode = v; saveSettings(); });
  bindSeg("countSeg", () => settings.count, (v) => { settings.count = v; saveSettings(); renderHome(); });
  $("weakOnly").checked = settings.weakOnly;
  $("autoSpeak").checked = settings.autoSpeak;
  $("weakOnly").addEventListener("change", (e) => { settings.weakOnly = e.target.checked; saveSettings(); renderHome(); });
  $("autoSpeak").addEventListener("change", (e) => { settings.autoSpeak = e.target.checked; saveSettings(); });
  $("resetBtn").addEventListener("click", () => {
    if (!confirm("学習記録をすべて消去しますか？")) return;
    stats = {};
    saveStats();
    renderHome();
  });

  // ---------- クイズ ----------
  let quiz = null;

  const startQuiz = (words) => {
    const count = Number(settings.count);
    const list = shuffle(words);
    quiz = { mode: settings.mode, items: count > 0 ? list.slice(0, count) : list, index: 0, correct: 0, wrong: [], answered: false };
    showView("quiz");
    renderQuestion();
  };
  $("startBtn").addEventListener("click", () => startQuiz(pool()));

  const makeChoices = (target, key) => {
    // 同じ品詞・同じレベルの単語を優先して紛らわしい選択肢にする
    const others = WORDS.filter((w) => w.id !== target.id && w[key] !== target[key]);
    const tiers = [
      others.filter((w) => w.pos === target.pos && w.level === target.level),
      others.filter((w) => w.pos === target.pos),
      others,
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
    quiz.answered = false;
    $("sheet").className = "sheet";
    $("progressBar").style.width = `${(quiz.index / quiz.items.length) * 100}%`;
    $("qNum").textContent = `${quiz.index + 1}/${quiz.items.length}`;
    $("qMeta").textContent = `${LEVEL_LABEL[w.level]} · ${w.pos} · ${w.category}`;

    const q = $("question");
    const en = quiz.mode === "en2ja";
    q.className = en ? "question" : "question ja";
    q.textContent = en ? w.word : w.meaning;
    $("qSpeak").classList.toggle("hidden", !en);
    if (en && settings.autoSpeak) speak(w.word);

    const choices = $("choices");
    choices.innerHTML = "";
    const spell = quiz.mode === "spell";
    $("spellForm").classList.toggle("show", spell);
    choices.style.display = spell ? "none" : "";

    if (spell) {
      const input = $("spellInput");
      input.value = "";
      input.placeholder = `${w.word[0]}${"・".repeat(Math.max(0, Math.min(w.word.length - 1, 12)))}（${w.word.length}文字）`;
      setTimeout(() => input.focus(), 50);
    } else {
      const key = en ? "meaning" : "word";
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
  $("qSpeak").addEventListener("click", () => speak(quiz.items[quiz.index].word));

  const answer = (ok, clicked) => {
    if (quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    record(w.id, ok);
    if (ok) quiz.correct++; else quiz.wrong.push(w);

    $("choices").querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === w.id) b.classList.add("correct");
      else if (b === clicked) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    $("spellInput").blur();

    const yours = quiz.mode === "spell" ? $("spellInput").value.trim() : clicked ? clicked.textContent : "";
    $("verdict").textContent = ok ? "正解！" : yours ? `不正解　あなたの答え：${yours}` : "不正解";
    $("sWord").textContent = w.word;
    $("sMeaning").textContent = `［${w.pos}］${w.meaning}`;
    $("sExample").textContent = w.example;
    $("nextBtn").textContent = quiz.index + 1 < quiz.items.length ? "次へ" : "結果を見る";
    $("sheet").className = `sheet open ${ok ? "ok" : "ng"}`;
    if (quiz.mode !== "en2ja" && settings.autoSpeak) speak(w.word);
  };

  $("spellForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("spellInput").value.trim()) return;
    answer(normalize($("spellInput").value) === normalize(quiz.items[quiz.index].word));
  });
  $("giveUpBtn").addEventListener("click", () => { $("spellInput").value = ""; answer(false); });
  $("sSpeak").addEventListener("click", () => speak(quiz.items[quiz.index].word));

  const next = () => {
    if (!quiz.answered) return;
    quiz.index++;
    if (quiz.index < quiz.items.length) renderQuestion(); else showResult();
  };
  $("nextBtn").addEventListener("click", next);
  $("quitBtn").addEventListener("click", () => {
    const done = quiz.index + (quiz.answered ? 1 : 0);
    if (done === 0) { showView("home"); return; }
    quiz.items = quiz.items.slice(0, done);
    showResult();
  });

  // PC向けキーボード操作：1〜4で回答、Enterで次へ
  document.addEventListener("keydown", (e) => {
    if (!quiz || !$("quiz").classList.contains("active")) return;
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
    $("resultPct").textContent = `${Math.round(ratio * 100)}%`;
    $("resultScore").textContent = `${quiz.correct} / ${total} 問正解`;
    $("resultMsg").textContent = ratio === 1 ? "パーフェクト！" : ratio >= 0.8 ? "すばらしい！" : ratio >= 0.6 ? "いい調子です" : "復習して覚えよう";
    $("wrongLabel").style.display = quiz.wrong.length ? "" : "none";
    $("wrongList").innerHTML = quiz.wrong.map(wordItem).join("");
    $("retryWrongBtn").style.display = quiz.wrong.length ? "" : "none";
    showView("result");
    const ring = $("resultRing");
    setRing(ring, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => setRing(ring, ratio)));
  };
  $("retryWrongBtn").addEventListener("click", () => {
    const wrong = quiz.wrong;
    const saved = settings.count;
    settings.count = "0";
    startQuiz(wrong);
    settings.count = saved;
  });
  $("backBtn").addEventListener("click", () => showView("home"));

  // ---------- 単語帳 ----------
  let listLevel = "all";
  const wordItem = (w) => {
    const dot = isMastered(w.id) ? "ok" : isWeak(w.id) ? "ng" : "";
    return `<li>
      <span class="dot ${dot}"></span>
      <div class="wl-main">
        <div><span class="wl-word">${esc(w.word)}</span><span class="wl-pos">${esc(w.pos)} · ${LEVEL_LABEL[w.level]}</span></div>
        <div class="wl-mean">${esc(w.meaning)}</div>
        <div class="wl-ex">${esc(w.example)}</div>
      </div>
      <button class="wl-speak" data-say="${esc(w.word)}" aria-label="発音">🔊</button>
    </li>`;
  };
  const renderList = () => {
    const q = $("search").value.trim().toLowerCase();
    const list = WORDS.filter((w) =>
      (listLevel === "all" || (listLevel === "weak" ? isWeak(w.id) : String(w.level) === listLevel)) &&
      (!q || w.word.toLowerCase().includes(q) || w.meaning.includes(q)));
    $("listCount").textContent = `${list.length}語`;
    $("wordList").innerHTML = list.map(wordItem).join("");
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-say]");
    if (b) speak(b.dataset.say);
  });
  $("search").addEventListener("input", renderList);
  bindSeg("listLevelSeg", () => listLevel, (v) => { listLevel = v; renderList(); });

  // ---------- オフライン対応 ----------
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  showView("home");
})();
