/**
 * 合言葉ゲート：合言葉を知っている人だけがアプリを使えるようにする簡易ロック。
 * 合言葉そのものはコードに書かず、SHA-256 のハッシュだけを持つ。
 * 一度正しく入力した端末では、以後は聞かない（localStorage に記録。合言葉を変えても再入力不要）。
 *
 * ※ 簡易的な目隠しです。データファイル（data/*.json）自体は URL を直接開けば見られます。
 *
 * 合言葉を変えるとき：
 *   node -e "console.log(require('crypto').createHash('sha256').update('toeic-gate:' + '新しい合言葉').digest('hex'))"
 *   の出力で PASS_HASH を置き換える（一度入れた端末はそのまま使える。新しい端末だけ新しい合言葉が必要）。
 */

const PASS_HASH = 'b2efc1067ffb1b12a47c87f8598e77d2512c422e453eda2cc8832d5434ad53ef';
const SALT = 'toeic-gate:';
const KEY = 'toeic-gate-v1';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 合言葉が通るまで待つ Promise を返す */
export function passGate() {
  try {
    // 一度でも正しく入れた端末は、その後合言葉が変わっても聞かない
    if (localStorage.getItem(KEY)) return Promise.resolve();
  } catch {
    /* localStorage 不可でもゲートは表示する */
  }

  const gate = document.getElementById('gate');
  const form = document.getElementById('gateForm');
  const input = document.getElementById('gateInput');
  const err = document.getElementById('gateError');
  gate.hidden = false;
  setTimeout(() => input.focus(), 50);

  return new Promise((resolve) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const value = input.value.trim().toLowerCase();
      if (!value) return;
      const ok = (await sha256(SALT + value)) === PASS_HASH;
      if (!ok) {
        err.textContent = '合言葉が違います';
        input.select();
        gate.classList.remove('shake');
        void gate.offsetWidth;
        gate.classList.add('shake');
        return;
      }
      try {
        localStorage.setItem(KEY, 'unlocked');
      } catch {
        /* 保存できなくても今回は通す */
      }
      gate.hidden = true;
      resolve();
    });
  });
}
