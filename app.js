(() => {
  const STORAGE_KEY = "toeic-vocab-stats-v1";
  const LEVEL_LABEL = { 1: "600点", 2: "730点", 3: "860点+" };
  const $ = (id) => document.getElementById(id);

  // ---------- 学習記録（localStorage） ----------
  const loadStats = () => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  };
  let stats = loadStats();
  const saveStats = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  const record = (id, ok) => {
    const s = stats[id] || { ok: 0, ng: 0, streak: 0 };
    if (ok) { s.ok++; s.streak++; } else { s.ng++; s.streak = 0; }
    stats[id] = s;
    saveStats();
  };
  // 間違えたことがあり、直近で2回連続正解していない単語を「苦手」とする
  const isWeak = (id) => { const s = stats[id]; return s && s.ng > 0 && s.streak < 2; };

  // ---------- ユーティリティ ----------
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.9;
    speechSynthesis.speak(u);
  };
  const normalize = (s) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/[’]/g, "'");

  // ---------- 画面切り替え ----------
  const showView = (name) => {
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === name));
    document.querySelectorAll(".tab").forEach((t) =>
      t.classList.toggle("active", t.dataset.view === name || (name !== "list" && t.dataset.view === "setup")));
  };
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    if (t.dataset.view === "setup") renderSetup();
    if (t.dataset.view === "list") renderList();
    showView(t.dataset.view);
  }));

  // ---------- 設定画面 ----------
  const filterPool = () => {
    const level = $("level").value;
    let pool = WORDS.filter((w) => level === "all" || String(w.level) === level);
    if ($("weakOnly").checked) pool = pool.filter((w) => isWeak(w.id));
    return pool;
  };
  const renderSetup = () => {
    const n = filterPool().length;
    $("setupInfo").textContent = `出題対象：${n}語（全${WORDS.length}語）`;
    $("startBtn").disabled = n === 0;
    const learned = WORDS.filter((w) => stats[w.id]).length;
    const mastered = WORDS.filter((w) => stats[w.id] && stats[w.id].streak >= 2).length;
    const weak = WORDS.filter((w) => isWeak(w.id)).length;
    $("stats").innerHTML = `<div class="stats-grid">
      <div><b>${learned}</b>出題済み</div>
      <div><b>${mastered}</b>覚えた</div>
      <div><b>${weak}</b>苦手</div></div>`;
  };
  ["level", "weakOnly"].forEach((id) => $(id).addEventListener("change", renderSetup));
  $("resetBtn").addEventListener("click", () => {
    if (!confirm("学習の記録をすべて消去しますか？")) return;
    stats = {};
    saveStats();
    renderSetup();
  });

  // ---------- クイズ ----------
  let quiz = null;

  const startQuiz = (words) => {
    const count = Number($("count").value);
    const list = shuffle(words);
    quiz = {
      mode: $("mode").value,
      items: count > 0 ? list.slice(0, count) : list,
      index: 0,
      correct: 0,
      wrong: [],
      answered: false,
    };
    showView("quiz");
    renderQuestion();
  };
  $("startBtn").addEventListener("click", () => startQuiz(filterPool()));

  const makeChoices = (target, key) => {
    // 同じ品詞からなるべく選択肢を作る
    const samePos = WORDS.filter((w) => w.id !== target.id && w.pos === target.pos && w[key] !== target[key]);
    const others = WORDS.filter((w) => w.id !== target.id && w[key] !== target[key]);
    const picked = [];
    const used = new Set([target[key]]);
    for (const w of [...shuffle(samePos), ...shuffle(others)]) {
      if (picked.length >= 3) break;
      if (used.has(w[key])) continue;
      used.add(w[key]);
      picked.push(w);
    }
    return shuffle([target, ...picked]);
  };

  const renderQuestion = () => {
    const w = quiz.items[quiz.index];
    quiz.answered = false;
    $("progressBar").style.width = `${(quiz.index / quiz.items.length) * 100}%`;
    $("qNum").textContent = `第 ${quiz.index + 1} 問 / ${quiz.items.length}問　（${LEVEL_LABEL[w.level]}・${w.category}）`;
    $("feedback").className = "feedback hidden";
    $("nextBtn").classList.add("hidden");
    $("choices").innerHTML = "";
    $("spellForm").classList.add("hidden");

    const q = $("question");
    if (quiz.mode === "en2ja") {
      q.className = "question";
      q.innerHTML = `${escapeHtml(w.word)} <button class="speak" type="button" aria-label="発音">🔊</button>`;
      q.querySelector(".speak").addEventListener("click", () => speak(w.word));
      if ($("autoSpeak").checked) speak(w.word);
    } else {
      q.className = "question ja";
      q.textContent = w.meaning;
    }
    $("qPos").textContent = `［${w.pos}］`;

    if (quiz.mode === "spell") {
      $("spellForm").classList.remove("hidden");
      $("spellInput").value = "";
      $("spellInput").placeholder = `${w.word[0]}… で始まる英単語（${w.word.length}文字）`;
      $("spellInput").focus();
    } else {
      const key = quiz.mode === "en2ja" ? "meaning" : "word";
      makeChoices(w, key).forEach((c, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = `${i + 1}. ${c[key]}`;
        b.dataset.id = c.id;
        b.addEventListener("click", () => answer(c.id === w.id, b));
        $("choices").appendChild(b);
      });
    }
  };

  const answer = (ok, clickedBtn) => {
    if (quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    record(w.id, ok);
    if (ok) quiz.correct++; else quiz.wrong.push(w);

    $("choices").querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.dataset.id === w.id) b.classList.add("correct");
    });
    if (clickedBtn && !ok) clickedBtn.classList.add("wrong");

    const fb = $("feedback");
    fb.className = `feedback ${ok ? "ok" : "ng"}`;
    fb.innerHTML = `
      <div class="verdict">${ok ? "⭕ 正解！" : "❌ 不正解"}</div>
      <div><b>${escapeHtml(w.word)}</b> <button class="speak" type="button">🔊</button>［${escapeHtml(w.pos)}］${escapeHtml(w.meaning)}</div>
      <div class="example">${escapeHtml(w.example)}</div>`;
    fb.querySelector(".speak").addEventListener("click", () => speak(w.word));
    if (quiz.mode !== "en2ja" && $("autoSpeak").checked) speak(w.word);

    $("spellForm").classList.add("hidden");
    $("nextBtn").classList.remove("hidden");
    $("nextBtn").textContent = quiz.index + 1 < quiz.items.length ? "次へ" : "結果を見る";
    $("nextBtn").focus();
  };

  $("spellForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const w = quiz.items[quiz.index];
    answer(normalize($("spellInput").value) === normalize(w.word));
  });
  $("giveUpBtn").addEventListener("click", () => answer(false));

  const next = () => {
    if (!quiz.answered) return;
    quiz.index++;
    if (quiz.index < quiz.items.length) renderQuestion(); else showResult();
  };
  $("nextBtn").addEventListener("click", next);
  $("quitBtn").addEventListener("click", () => {
    if (quiz.index === 0 && !quiz.answered) { renderSetup(); showView("setup"); return; }
    if (quiz.answered) quiz.index++;
    quiz.items = quiz.items.slice(0, quiz.index);
    showResult();
  });

  // キーボード操作：1〜4で選択、Enterで次へ
  document.addEventListener("keydown", (e) => {
    if (!$("quiz").classList.contains("active") || !quiz) return;
    if (e.target.tagName === "INPUT") return;
    if (!quiz.answered && /^[1-4]$/.test(e.key)) {
      const b = $("choices").querySelectorAll("button")[Number(e.key) - 1];
      if (b) b.click();
    } else if (quiz.answered && e.key === "Enter") {
      e.preventDefault();
      next();
    }
  });

  // ---------- 結果 ----------
  const showResult = () => {
    const total = quiz.items.length;
    const pct = total ? Math.round((quiz.correct / total) * 100) : 0;
    $("score").textContent = `${quiz.correct} / ${total}　（${pct}%）`;
    $("wrongList").innerHTML = quiz.wrong.length
      ? quiz.wrong.map(wordItemHtml).join("")
      : "<li>全問正解です 🎉</li>";
    $("retryWrongBtn").classList.toggle("hidden", quiz.wrong.length === 0);
    showView("result");
  };
  $("retryWrongBtn").addEventListener("click", () => startQuiz(quiz.wrong));
  $("backBtn").addEventListener("click", () => { renderSetup(); showView("setup"); });

  // ---------- 単語一覧 ----------
  const wordItemHtml = (w) => {
    const s = stats[w.id];
    const rec = s ? `<span class="badge">○${s.ok} ×${s.ng}</span>` : "";
    return `<li><span class="w">${escapeHtml(w.word)}</span>
      <span class="badge">${escapeHtml(w.pos)}</span><span class="badge">${LEVEL_LABEL[w.level]}</span>${rec}
      <div>${escapeHtml(w.meaning)}</div>
      <div class="example">${escapeHtml(w.example)}</div></li>`;
  };
  const renderList = () => {
    const q = $("search").value.trim().toLowerCase();
    const level = $("listLevel").value;
    const list = WORDS.filter((w) =>
      (level === "all" || String(w.level) === level) &&
      (!q || w.word.toLowerCase().includes(q) || w.meaning.includes(q)));
    $("listCount").textContent = `${list.length}語`;
    $("wordList").innerHTML = list.map(wordItemHtml).join("");
  };
  $("search").addEventListener("input", renderList);
  $("listLevel").addEventListener("change", renderList);

  renderSetup();
})();
