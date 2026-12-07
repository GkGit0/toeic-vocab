/**
 * Quiz & Flashcard Engine supporting 6 study modes, 1-step undo, mid-session resume,
 * answer sheet with example audio playback, and keyboard shortcuts.
 */

import { clozeOf, clozeAdapter } from './cloze.js';
import { prefetchWordAudio, speakText, stopSpeaking } from './speech.js';
import { badgeClass, badgeLabel } from './vocab-list.js';

export const MODE_LABEL = {
  en2ja: '意味を選ぶ',
  ja2en: '英語を選ぶ',
  listen: 'リスニング',
  cloze: '例文穴埋め',
  flash: '単語カード',
  spell: 'スペル入力',
};

const MODE_HINT = {
  en2ja: '',
  ja2en: '',
  listen: '音声を聞いて意味を選んでください（Rキーで再生）',
  cloze: '空欄に入る語句を選んでください',
  flash: '意味を思い浮かべてからめくってください',
  spell: '英語で入力してください',
};

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]),
  );

const normalizeSpell = (s) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[’‘]/g, "'");

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createQuizEngine({ words, store, showView, onToast, renderWrongItem }) {
  const $ = (id) => document.getElementById(id);
  const byId = new Map(words.map((w) => [w.id, w]));
  let quiz = null;

  // 返り値: [{ w, label }]。adapt があれば例文の語形に合わせた表示にする（穴埋め用）
  const makeChoices = (target, key, adapt = null) => {
    const others = words.filter(
      (w) => w.id !== target.id && w[key] !== target[key] && w.idiom === target.idiom,
    );
    const pref = adapt ? others.filter(adapt.prefer) : [];
    const tiers = [
      pref.filter((w) => w.pos === target.pos && w.target_score === target.target_score),
      pref.filter((w) => w.pos === target.pos),
      pref,
      others.filter((w) => w.pos === target.pos && w.target_score === target.target_score),
      others.filter((w) => w.pos === target.pos),
      others,
      words.filter((w) => w.id !== target.id && w[key] !== target[key]),
    ];
    const targetLabel = adapt ? adapt.correct : target[key];
    const picked = [];
    const used = new Set([targetLabel.toLowerCase()]);
    const fill = (labelOf) => {
      for (const tier of tiers) {
        for (const w of shuffle(tier)) {
          if (picked.length >= 3) return;
          if (picked.some((p) => p.w === w)) continue;
          const label = labelOf(w);
          if (!label || used.has(label.toLowerCase())) continue;
          used.add(label.toLowerCase());
          picked.push({ w, label });
        }
      }
    };
    if (adapt) fill(adapt.display);
    if (picked.length < 3) fill((w) => w[key]);
    return shuffle([{ w: target, label: targetLabel }, ...picked]);
  };

  const paintKnow = () => {
    if (!quiz) return;
    const on = store.isKnown(quiz.items[quiz.index].id);
    for (const id of ['qKnow', 'sKnow']) {
      $(id).classList.toggle('on', on);
      $(id).textContent = on ? '✓ 印あり（タップで解除）' : '✓ もう覚えた（今後出さない）';
    }
  };

  const persistResume = (nextIndex) => {
    if (!quiz) return;
    store.saveResume({
      mode: quiz.mode,
      ids: quiz.items.map((w) => w.id),
      index: nextIndex,
      correct: quiz.correct,
      wrong: quiz.wrong.map((w) => w.id),
      t: Date.now(),
    });
  };

  const speakWord = (text, slow = false) => {
    const baseRate = Number(store.settings.rate) || 1.0;
    speakText(text, {
      accent: store.settings.accent,
      rate: slow ? Math.max(0.75, baseRate - 0.12) : baseRate,
      nativeAudio: store.settings.nativeAudio,
      voiceURI: store.settings.voiceURI,
    });
  };

  const renderQuestion = () => {
    const w = quiz.items[quiz.index];
    const mode = quiz.mode;
    quiz.answered = false;
    quiz.flipped = false;

    if (store.settings.nativeAudio) {
      prefetchWordAudio(w.word);
      const nextWord = quiz.items[quiz.index + 1]?.word;
      if (nextWord) prefetchWordAudio(nextWord);
    }

    $('sheet').className = 'sheet';
    $('progressBar').style.width = `${(quiz.index / quiz.items.length) * 100}%`;
    $('qNum').textContent = `${quiz.index + 1} / ${quiz.items.length}`;
    $('backBtn2').disabled = quiz.history.length === 0;
    paintKnow();

    const metaParts = [
      `<span class="badge sm ${badgeClass(w)}">${badgeLabel(w)}</span>`,
      `<span>${esc(w.idiom ? '熟語' : w.pos)}</span>`,
      `<span>${esc(w.category)}</span>`,
      w.tsl_rank > 0 ? `<span class="wl-freq">TSL #${w.tsl_rank}</span>` : '',
    ].filter(Boolean);
    $('qMeta').innerHTML = metaParts.join('');
    $('qHint').textContent = MODE_HINT[mode] || '';
    $('flashBack').className = 'flash-back';

    const q = $('question');
    const sp = $('qSpeak');
    sp.classList.remove('hidden', 'huge');

    if (mode === 'en2ja' || mode === 'flash') {
      q.className = 'question';
      q.textContent = w.word;
    } else if (mode === 'listen') {
      q.className = 'question listen';
      q.textContent = '';
      sp.classList.add('huge');
    } else if (mode === 'cloze') {
      const c = clozeOf(w);
      if (c) {
        q.className = 'question cloze';
        q.innerHTML = `${esc(c.before)}<span class="blank">&nbsp;</span>${esc(c.after)}`;
      } else {
        q.className = 'question';
        q.textContent = w.word;
      }
      sp.classList.add('hidden');
    } else {
      q.className = 'question ja';
      q.textContent = w.meaning;
      sp.classList.add('hidden');
    }

    if (mode === 'listen' || ((mode === 'en2ja' || mode === 'flash') && store.settings.autoSpeak)) {
      speakWord(w.word, mode === 'listen');
    }

    const choices = $('choices');
    choices.innerHTML = '';
    const uses4 = ['en2ja', 'ja2en', 'listen', 'cloze'].includes(mode);
    choices.style.display = uses4 ? '' : 'none';
    $('spellForm').classList.toggle('show', mode === 'spell');
    $('flashActions').classList.toggle('show', mode === 'flash');
    $('flipBtn').style.display = '';
    $('judgeBtns').classList.remove('show');

    if (mode === 'spell') {
      const input = $('spellInput');
      input.value = '';
      const dots = '・'.repeat(Math.max(0, Math.min(w.word.length - 1, 12)));
      input.placeholder = `${w.word[0]}${dots}（${w.word.length}文字）`;
      setTimeout(() => input.focus(), 50);
    } else if (uses4) {
      const key = mode === 'en2ja' || mode === 'listen' ? 'meaning' : 'word';
      const adapt = mode === 'cloze' ? clozeAdapter(w) : null;
      for (const { w: c, label } of makeChoices(w, key, adapt)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.dataset.id = c.id;
        b.addEventListener('click', () => answer(c.id === w.id, b));
        choices.appendChild(b);
      }
    }
  };

  const showResult = () => {
    $('sheet').className = 'sheet';
    const total = quiz.items.length;
    const ratio = total ? quiz.correct / total : 0;
    store.clearResume();

    $('resultCorrect').textContent = quiz.correct;
    $('resultTotal').textContent = ` / ${total}問`;
    $('resultMsg').textContent =
      `正答率 ${Math.round(ratio * 100)}%` +
      (quiz.wrong.length ? ` ・ 間違い ${quiz.wrong.length}語` : ' ・ 全問正解！');
    $('wrongLabel').style.display = quiz.wrong.length ? '' : 'none';
    $('wrongList').innerHTML = quiz.wrong.map(renderWrongItem).join('');
    $('retryWrongBtn').style.display = quiz.wrong.length ? '' : 'none';

    showView('result');
    $('resultBar').style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
  };

  const answer = (ok, clickedBtn) => {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    quiz.history.push({ index: quiz.index, undo: store.recordAnswer(w.id, ok) });
    if (ok) quiz.correct++;
    else quiz.wrong.push(w);
    persistResume(quiz.index + 1);
    $('backBtn2').disabled = false;

    $('choices')
      .querySelectorAll('button')
      .forEach((b) => {
        b.disabled = true;
        if (b.dataset.id === w.id) b.classList.add('correct');
        else if (b === clickedBtn) b.classList.add('wrong');
        else b.classList.add('dim');
      });
    $('spellInput').blur();

    if (quiz.mode === 'cloze') {
      const c = clozeOf(w);
      if (c) {
        $('question').innerHTML = `${esc(c.before)}<span class="fill">${esc(c.hit)}</span>${esc(c.after)}`;
      }
    }

    const yours =
      quiz.mode === 'spell' ? $('spellInput').value.trim() : clickedBtn ? clickedBtn.textContent : '';
    $('verdict').textContent = ok
      ? '正解！'
      : yours
        ? `不正解（選択：${yours}）`
        : '不正解';
    $('sNextDue').textContent = store.formatDueLabel(w.id);
    $('sWord').textContent = w.word;
    $('sBadges').innerHTML = `<span class="badge sm ${badgeClass(w)}">${badgeLabel(w)}</span>`;
    $('sMeaning').textContent = `［${w.idiom ? '熟語' : w.pos}］${w.meaning}`;
    $('sExample').textContent = w.example;
    $('sExampleJa').textContent = w.exampleJa;
    paintKnow();

    $('nextBtn').textContent = quiz.index + 1 < quiz.items.length ? '次へ' : '結果を見る';
    $('sheet').className = `sheet open ${ok ? 'ok' : 'ng'}`;

    if (quiz.mode !== 'en2ja' && quiz.mode !== 'listen' && store.settings.autoSpeak) {
      speakWord(w.word);
    }
  };

  const next = () => {
    if (!quiz || !quiz.answered) return;
    quiz.index++;
    if (quiz.index < quiz.items.length) renderQuestion();
    else showResult();
  };

  const flip = () => {
    if (!quiz || quiz.flipped) return;
    quiz.flipped = true;
    const w = quiz.items[quiz.index];
    $('flashBack').innerHTML = `<div class="fb-main">${esc(w.meaning)}</div><div class="fb-sub">${esc(w.example)}</div><div class="fb-ja">${esc(w.exampleJa)}</div>`;
    $('flashBack').className = 'flash-back show';
    $('flipBtn').style.display = 'none';
    $('judgeBtns').classList.add('show');
  };

  const judge = (ok) => {
    if (!quiz || !quiz.flipped || quiz.answered) return;
    quiz.answered = true;
    const w = quiz.items[quiz.index];
    quiz.history.push({ index: quiz.index, undo: store.recordAnswer(w.id, ok) });
    if (ok) quiz.correct++;
    else quiz.wrong.push(w);
    persistResume(quiz.index + 1);
    $('backBtn2').disabled = false;
    next();
  };

  const goBack = () => {
    const h = quiz && quiz.history.pop();
    if (!h) return;
    stopSpeaking();
    store.unrecordAnswer(h.undo);
    if (h.undo.ok) quiz.correct = Math.max(0, quiz.correct - 1);
    else {
      const i = quiz.wrong.map((w) => w.id).lastIndexOf(h.undo.id);
      if (i >= 0) quiz.wrong.splice(i, 1);
    }
    quiz.index = h.index;
    persistResume(h.index);
    renderQuestion();
    onToast('直前の回答を取り消しました');
  };

  const onKnow = () => {
    if (!quiz) return;
    const w = quiz.items[quiz.index];
    const on = store.toggleKnown(w.id);
    if (on && !quiz.answered) {
      quiz.items.splice(quiz.index, 1);
      persistResume(quiz.index);
      onToast(`「${w.word}」に覚えた印をつけました（今後は出題しません）`);
      if (quiz.index < quiz.items.length) renderQuestion();
      else if (quiz.items.length) showResult();
      else {
        store.clearResume();
        showView('home');
      }
      return;
    }
    paintKnow();
    onToast(on ? `「${w.word}」を除外しました` : '除外印を外しました');
  };

  const start = (targetWords, countOverride) => {
    const count = countOverride ?? Number(store.settings.count);
    let list = shuffle(targetWords.filter((w) => !store.isKnown(w.id)));
    if (!list.length) {
      onToast('出題できる単語がありません');
      return;
    }
    if (store.settings.weakFirst) {
      list.sort((a, b) => {
        const wa = store.isWeak(a.id) ? 2 : store.isDue(a.id) ? 1 : 0;
        const wb = store.isWeak(b.id) ? 2 : store.isDue(b.id) ? 1 : 0;
        return wb - wa;
      });
    }
    quiz = {
      mode: store.settings.mode,
      items: count > 0 ? list.slice(0, count) : list,
      index: 0,
      correct: 0,
      wrong: [],
      answered: false,
      flipped: false,
      history: [],
    };
    persistResume(0);
    showView('quiz');
    renderQuestion();
  };

  const resume = () => {
    const r = store.loadResume();
    if (!r || !MODE_LABEL[r.mode]) return false;
    const items = r.ids.map((id) => byId.get(id)).filter(Boolean);
    const done = r.ids.slice(0, r.index).filter((id) => byId.has(id)).length;
    if (!items.length || done >= items.length) {
      store.clearResume();
      return false;
    }
    quiz = {
      mode: r.mode,
      items,
      index: done,
      correct: r.correct || 0,
      wrong: (r.wrong || []).map((id) => byId.get(id)).filter(Boolean),
      answered: false,
      flipped: false,
      history: [],
    };
    showView('quiz');
    renderQuestion();
    return true;
  };

  // Event listeners
  $('qSpeak').addEventListener('click', () => {
    if (!quiz) return;
    speakWord(quiz.items[quiz.index].word, quiz.mode === 'listen');
  });
  $('sSpeak').addEventListener('click', () => {
    if (!quiz) return;
    speakWord(quiz.items[quiz.index].word, false);
  });
  $('sSpeakEx').addEventListener('click', () => {
    if (!quiz) return;
    speakWord(quiz.items[quiz.index].example, false);
  });

  $('spellForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!quiz || !$('spellInput').value.trim()) return;
    const ok = normalizeSpell($('spellInput').value) === normalizeSpell(quiz.items[quiz.index].word);
    answer(ok);
  });
  $('giveUpBtn').addEventListener('click', () => {
    $('spellInput').value = '';
    answer(false);
  });

  $('flipBtn').addEventListener('click', flip);
  $('question').addEventListener('click', () => {
    if (quiz && quiz.mode === 'flash') flip();
  });
  $('flashOk').addEventListener('click', () => judge(true));
  $('flashNg').addEventListener('click', () => judge(false));

  $('nextBtn').addEventListener('click', next);
  $('backBtn2').addEventListener('click', goBack);
  $('redoBtn').addEventListener('click', goBack);
  $('qKnow').addEventListener('click', onKnow);
  $('sKnow').addEventListener('click', onKnow);

  $('quitBtn').addEventListener('click', () => {
    stopSpeaking();
    $('sheet').className = 'sheet';
    const done = quiz.index + (quiz.answered ? 1 : 0);
    if (done === 0) store.clearResume();
    showView('home');
    if (done > 0 && done < quiz.items.length) {
      onToast('ホームの「続きから」で再開できます');
    } else if (done >= quiz.items.length) {
      showResult();
    }
  });

  $('retryWrongBtn').addEventListener('click', () => {
    if (quiz?.wrong?.length) start(quiz.wrong, 0);
  });
  $('backBtn').addEventListener('click', () => showView('home'));

  // Wrong list speak / know delegation
  $('wrongList').addEventListener('click', (e) => {
    const sayBtn = e.target.closest('[data-say]');
    if (sayBtn) {
      speakWord(sayBtn.dataset.say, false);
      return;
    }
    const knowBtn = e.target.closest('[data-know]');
    if (knowBtn) {
      const on = store.toggleKnown(knowBtn.dataset.know);
      knowBtn.classList.toggle('on', on);
      knowBtn.closest('li')?.classList.toggle('known', on);
      onToast(on ? '✓ 覚えた印をつけました' : '✓ 印を外しました');
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (!quiz || !$('quiz').classList.contains('active')) return;
    if (e.target.tagName === 'INPUT') return;

    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      speakWord(quiz.items[quiz.index].word, quiz.mode === 'listen');
      return;
    }

    if (quiz.mode === 'flash') {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        flip();
      } else if (e.key === 'ArrowRight') {
        judge(true);
      } else if (e.key === 'ArrowLeft') {
        judge(false);
      }
      return;
    }

    if (quiz.answered && e.key === 'Enter') {
      e.preventDefault();
      next();
      return;
    }

    if (!quiz.answered && /^[1-4]$/.test(e.key)) {
      const b = $('choices').querySelectorAll('button')[Number(e.key) - 1];
      if (b) b.click();
    }
  });

  return { start, resume };
}
