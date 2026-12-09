/**
 * 文法まとめ（解く前に読む要点集）。
 * cat: 対応する文法ドリルの分野キー（grammar.js の CATEGORIES）
 *
 * 文中の色付け: [n:名詞] [a:形容詞] [d:副詞] [v:動詞] [c:接続詞] [p:前置詞] [r:関係詞・代名詞] [k:注目]
 *   ___ は空所。
 * ブロック:
 *   { t:'lead', text }            いちばん大事な一文
 *   { t:'h', text }               小見出し
 *   { t:'p', text }               本文
 *   { t:'table', head, rows }     表（セル内も色付け可）
 *   { t:'ex', en, ja, note }      例文
 *   { t:'tip', text }             注意・コツ
 *   { t:'legend', keys }          色の凡例
 */

export const NOTES = [
  // ------------------------------------------------------------------
  {
    key: 'basics',
    cat: 'set',
    title: 'Part 5 の解き方と文のしくみ',
    short: '選択肢でタイプを見分ける・5文型',
    blocks: [
      { t: 'lead', text: 'まず[k:選択肢]を見て、問題のタイプを決める。タイプが分かれば「どこを見るか」が決まる。' },
      { t: 'h', text: '選択肢を見て、タイプを決める' },
      {
        t: 'table',
        head: ['選択肢の見た目', 'タイプ', '見るところ'],
        rows: [
          ['agree / agreeable / agreement', '品詞', '空所の前後だけ'],
          ['receives / has received / is receiving', '動詞', '主語・時を表す語・目的語の有無'],
          ['although / despite / because of', '前置詞 or 接続詞', '空所の後ろが文か名詞か'],
          ['he / his / him / himself', '代名詞', '空所の役割（主語？名詞の前？）'],
          ['in / on / at / by', '前置詞', '後ろの名詞・決まった組み合わせ'],
          ['who / which / whose / what', '関係詞', '空所の後ろで何が抜けているか'],
          ['意味の違う単語が4つ', '語彙・語法', '文全体の意味と後ろの形'],
        ],
      },
      { t: 'tip', text: '品詞・動詞・前置詞 or 接続詞の問題は、文全体を訳さなくても解けることが多い。時間を節約して、語彙問題に回そう。' },
      { t: 'h', text: '色の見方（このまとめ共通）' },
      { t: 'legend', keys: ['n', 'a', 'd', 'v', 'c', 'p', 'r'] },
      { t: 'h', text: '文の要素と品詞' },
      {
        t: 'table',
        head: ['要素', '意味', 'なれる品詞'],
        rows: [
          ['S', '主語「〜は」', '[n:名詞]'],
          ['V', '述語動詞「〜する」', '[v:動詞]'],
          ['O', '目的語「〜を」', '[n:名詞]'],
          ['C', '補語（S や O の説明）', '[n:名詞] / [a:形容詞]'],
        ],
      },
      { t: 'p', text: '[d:副詞]や「[p:前置詞]＋[n:名詞]」は文の要素にならない“おまけ”。まずは S と V を見つける練習をしよう。' },
      { t: 'h', text: '5文型' },
      {
        t: 'table',
        head: ['文型', '形', '例'],
        rows: [
          ['第1文型', 'SV', 'The meeting [v:started].'],
          ['第2文型', 'SVC（S＝C）', 'The results [v:look] [a:promising].'],
          ['第3文型', 'SVO', 'The firm [v:hired] [n:two engineers].'],
          ['第4文型', 'SVOO（人に物を）', 'We [v:sent] [n:the client] [n:a quote].'],
          ['第5文型', 'SVOC（O＝C）', 'The update [v:made] [n:the app] [a:faster].'],
        ],
      },
      { t: 'tip', text: 'C（補語）の位置には[a:形容詞]が入る。make / keep / find / consider ＋ O ＋ ___ は、ほぼ形容詞が正解。' },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'pos',
    cat: 'pos',
    title: '品詞問題',
    short: '空所の位置で品詞が決まる・語尾',
    blocks: [
      { t: 'lead', text: '選択肢が同じ語の形違いなら品詞問題。[k:空所の前後]を見れば、入る品詞が決まる。' },
      { t: 'h', text: '4つの品詞の役割' },
      {
        t: 'table',
        head: ['品詞', '役割', 'よく置かれる場所'],
        rows: [
          ['[n:名詞]', '主語・目的語・補語になる', 'a / the・所有格・形容詞・前置詞の後'],
          ['[a:形容詞]', '名詞を説明する／補語になる', '冠詞と名詞の間、be・become・remain の後'],
          ['[d:副詞]', '名詞以外（動詞・形容詞・文）を説明する', '動詞の前後、形容詞の前、文末'],
          ['[v:動詞]', '文の述語になる', '主語の後、助動詞の後（原形）'],
        ],
      },
      { t: 'h', text: '空所の位置パターン' },
      {
        t: 'table',
        head: ['空所の位置', '入る品詞', '例'],
        rows: [
          ['the ___ of', '[n:名詞]', 'the [n:approval] of the budget'],
          ['所有格 ___', '[n:名詞]', 'our [n:commitment] to quality'],
          ['a / the ___ 名詞', '[a:形容詞]', 'a [a:reliable] supplier'],
          ['be / become ___', '[a:形容詞]', 'The process is [a:simple].'],
          ['主語 ___ 動詞', '[d:副詞]', 'The team [d:quickly] resolved it.'],
          ['助動詞 ___ 動詞の原形', '[d:副詞]', 'You should [d:carefully] review it.'],
          ['be ___ 過去分詞', '[d:副詞]', 'The event was [d:successfully] held.'],
          ['___ 形容詞', '[d:副詞]', 'an [d:extremely] busy week'],
          ['完成した文の後', '[d:副詞]', 'She finished the task [d:efficiently].'],
          ['make / keep / find O ___', '[a:形容詞]', 'Keep the area [a:clean].'],
        ],
      },
      { t: 'tip', text: '空所がなくても文が完成している → [d:副詞]。空所が主語・目的語の位置 → [n:名詞]。' },
      { t: 'h', text: '語尾で品詞を見分ける' },
      {
        t: 'table',
        head: ['品詞', '語尾', '例'],
        rows: [
          ['[n:名詞]', '-tion / -sion', 'decision, expansion'],
          ['[n:名詞]', '-ment / -ness', 'payment, awareness'],
          ['[n:名詞]', '-ance / -ence', 'maintenance, preference'],
          ['[n:名詞]', '-ty / -ity', 'security, availability'],
          ['[n:名詞]（人）', '-er / -or / -ee / -ant', 'employer, employee, applicant'],
          ['[a:形容詞]', '-ive / -ful / -ous', 'effective, useful, various'],
          ['[a:形容詞]', '-al / -ic / -ical', 'additional, economic, practical'],
          ['[a:形容詞]', '-able / -ible', 'available, flexible'],
          ['[v:動詞]', '-ize / -ify / -ate', 'organize, notify, evaluate'],
          ['[v:動詞]', '-en', 'widen, shorten, strengthen'],
          ['[d:副詞]', '形容詞 + -ly', 'recently, temporarily'],
        ],
      },
      { t: 'tip', text: '-ly はほとんど副詞。ただし「名詞＋ly」は形容詞（friendly, costly, timely, orderly）。迷ったらまず副詞を疑う。' },
      { t: 'tip', text: '名詞が2つあるときは意味と数で選ぶ。employer（雇う人）／employee（雇われる人）／employment（雇用）。a の後なら単数、fewer・many の後なら複数形。' },
      { t: 'h', text: '-ing と -ed（分詞）も形容詞になる' },
      {
        t: 'table',
        head: ['形', '意味', '例'],
        rows: [
          ['-ing（現在分詞）', '〜する、〜させる（能動）', 'a [a:growing] company'],
          ['-ed（過去分詞）', '〜された（受動）', 'a [a:revised] schedule'],
        ],
      },
      { t: 'tip', text: '感情の語は「人なら -ed、物なら -ing」。The staff were [a:satisfied]. ／ The results were [a:satisfying].' },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'verb',
    cat: 'verb',
    title: '動詞問題',
    short: '数・態・時制・準動詞の4チェック',
    blocks: [
      { t: 'lead', text: '選択肢が同じ動詞の形違いなら、[k:①述語が必要か ②数 ③態 ④時制]の順にチェックして絞る。' },
      { t: 'h', text: '① 述語動詞が必要か' },
      { t: 'p', text: '1つの文（節）に述語動詞は1つだけ。すでに述語動詞があれば、空所は to do・-ing・過去分詞（準動詞）。' },
      { t: 'ex', en: 'The report [v:submitted] yesterday [v:contains] several errors.', ja: '昨日提出された報告書には、いくつか誤りがある。', note: '述語は contains。submitted は「提出された」で report を説明している。' },
      { t: 'h', text: '② 主語と数を合わせる' },
      {
        t: 'table',
        head: ['主語', '動詞の形'],
        rows: [
          ['単数（The manager / Each employee / Everyone）', '-s, is, was, has'],
          ['複数（The managers / Both / Several）', '原形, are, were, have'],
        ],
      },
      { t: 'tip', text: '主語と動詞の間の飾りにだまされない。The list [p:of] [n:new products] [v:is] ready.（主語は list なので is）' },
      { t: 'h', text: '③ 能動か受動か' },
      {
        t: 'table',
        head: ['形', 'サイン', '例'],
        rows: [
          ['能動', '後ろに目的語（名詞）がある', 'The company [v:hired] [n:new staff].'],
          ['受動（be + 過去分詞）', '目的語がない／主語が「される」側', 'New staff [v:were hired].'],
        ],
      },
      { t: 'tip', text: '他動詞なのに後ろに名詞がない → 受動態を疑う。' },
      { t: 'h', text: '④ 時制のキーワード' },
      {
        t: 'table',
        head: ['キーワード', '時制', '例'],
        rows: [
          ['yesterday, last 〜, ago, in 2020', '過去形', 'We [v:launched] it last month.'],
          ['tomorrow, next 〜, soon', '未来（will）', 'The store [v:will open] next week.'],
          ['since 〜, for/over the past 〜, already, recently', '現在完了', 'Sales [v:have grown] since 2020.'],
          ['every day, usually, regularly', '現在形', 'The bus usually [v:arrives] on time.'],
          ['now, currently, at the moment', '現在進行形', 'We [v:are] currently [v:reviewing] it.'],
          ['by the time 〜 / by next month', '未来完了', 'We [v:will have finished] by Friday.'],
        ],
      },
      { t: 'tip', text: '時・条件を表す when / if / before / after / as soon as / once の節の中は、未来のことでも現在形。[c:When] the parts [v:arrive], we will call you.' },
      { t: 'h', text: '準動詞（to do・-ing・過去分詞）の使い分け' },
      {
        t: 'table',
        head: ['形', '使う場所', '例'],
        rows: [
          ['動詞の原形', '助動詞・命令文・please の後', 'Please [v:contact] us.'],
          ['to do', '目的「〜するために」／ plan, decide, hope, offer の後', 'We plan [v:to expand].'],
          ['-ing', '前置詞の後／ consider, avoid, finish の後', 'before [v:leaving] the office'],
          ['-ing（名詞を説明）', '〜している（能動）', 'a person [v:managing] the project'],
          ['過去分詞（名詞を説明）', '〜された（受動）', 'the files [v:attached] to this e-mail'],
        ],
      },
      { t: 'tip', text: 'look forward to / be committed to / be dedicated to の to は前置詞。後ろは -ing（look forward to [v:meeting] you）。' },
      { t: 'tip', text: '分詞構文は主語との関係で選ぶ。[v:Located] near the station, the hotel ...（ホテルは「位置している＝置かれている」→ 過去分詞）／[v:Using] this tool, you can ...（あなたが使う → -ing）' },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'prepconj',
    cat: 'prepconj',
    title: '前置詞 or 接続詞問題',
    short: '後ろが文なら接続詞、名詞なら前置詞',
    blocks: [
      { t: 'lead', text: '空所の後ろを見る。[c:接続詞]の後ろは「主語＋動詞（文）」、[p:前置詞]の後ろは「名詞」。意味が同じでも形で選ぶ。' },
      { t: 'ex', en: 'We stayed in the office [c:while] [k:the system was down].', ja: 'システムが止まっている間、私たちは会社にいた。', note: '後ろが文 → 接続詞 while' },
      { t: 'ex', en: 'We stayed in the office [p:during] [k:the outage].', ja: '停止中、私たちは会社にいた。', note: '後ろが名詞 → 前置詞 during' },
      { t: 'h', text: '意味が似ている接続詞と前置詞' },
      {
        t: 'table',
        head: ['意味', '接続詞（＋文）', '前置詞（＋名詞）'],
        rows: [
          ['〜の間', '[c:while]', '[p:during]'],
          ['〜だけれども', '[c:although], [c:though], [c:even though]', '[p:despite], [p:in spite of]'],
          ['〜なので', '[c:because], [c:since], [c:as]', '[p:because of], [p:due to], [p:owing to]'],
          ['〜までに', '[c:by the time]', '[p:by]'],
          ['〜しない限り／〜なしで', '[c:unless]', '[p:without]'],
          ['〜の場合（に備えて）', '[c:in case], [c:if]', '[p:in case of], [p:in the event of]'],
          ['〜するとすぐ', '[c:as soon as], [c:once]', '[p:upon]'],
          ['〜を除いて', '[c:except that]', '[p:except (for)], [p:aside from]'],
          ['〜する一方で', '[c:whereas], [c:while]', '—'],
        ],
      },
      { t: 'h', text: 'どちらにもなる語' },
      { t: 'p', text: '[k:before / after / until / since / as] は、後ろが文でも名詞でも使える。意味で選ぶ。' },
      { t: 'tip', text: 'since は「〜以来」なら接続詞・前置詞の両方。「〜なので」の意味では接続詞だけ（後ろは文）。' },
      { t: 'h', text: '文をつなげない「副詞」に注意' },
      { t: 'p', text: '[d:however], [d:therefore], [d:moreover], [d:otherwise], [d:nevertheless] は副詞。意味は接続詞っぽいが、文と文をつなげない。' },
      { t: 'ex', en: '[c:Although] the price is high, the quality is excellent.', ja: '価格は高いが、品質はすばらしい。', note: '接続詞なので1文でつなげる' },
      { t: 'ex', en: 'The price is high. [d:However], the quality is excellent.', ja: '価格は高い。しかし品質はすばらしい。', note: '副詞なので文を分けるか、; でつなぐ' },
      { t: 'h', text: '文を名詞のカタマリにする接続詞' },
      {
        t: 'table',
        head: ['語', '意味', '後ろ'],
        rows: [
          ['[c:that]', '〜ということ', '完全な文'],
          ['[c:whether] (or not)', '〜かどうか', '完全な文'],
          ['[r:what]', '〜すること・もの', '何かが抜けた文（→ 関係詞）'],
        ],
      },
      { t: 'tip', text: '接続詞の後ろの「主語＋be」は省略されることがある。[c:When] using the machine ／ [c:if] necessary ／ [c:unless] otherwise noted。空所の後ろが -ing や過去分詞でも、接続詞が正解になることがある。' },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'pron',
    cat: 'pron',
    title: '代名詞問題',
    short: '空所の役割で格が決まる・数の代名詞',
    blocks: [
      { t: 'lead', text: 'he / his / him / himself のような格違いの問題は、[k:空所の役割]（主語？名詞の前？目的語？）で決まる。' },
      { t: 'h', text: '格の一覧' },
      {
        t: 'table',
        head: ['主格', '所有格', '目的格', '所有代名詞', '再帰代名詞'],
        rows: [
          ['I', 'my', 'me', 'mine', 'myself'],
          ['you', 'your', 'you', 'yours', 'yourself(ves)'],
          ['he', 'his', 'him', 'his', 'himself'],
          ['she', 'her', 'her', 'hers', 'herself'],
          ['it', 'its', 'it', '—', 'itself'],
          ['we', 'our', 'us', 'ours', 'ourselves'],
          ['they', 'their', 'them', 'theirs', 'themselves'],
        ],
      },
      { t: 'h', text: '空所の位置 → 入る形' },
      {
        t: 'table',
        head: ['空所の位置', '入る形', '例'],
        rows: [
          ['動詞の前（主語）', '主格', '[r:They] will contact you soon.'],
          ['名詞の前', '所有格', 'Please submit [r:your] application.'],
          ['動詞・前置詞の後', '目的格', 'Please send it to [r:us].'],
          ['「〜のもの」で名詞1つ分', '所有代名詞', 'Her plan was better than [r:mine].'],
          ['文が完成している（強調）', '再帰代名詞', 'The CEO [r:himself] greeted the guests.'],
          ['主語と目的語が同じ人', '再帰代名詞', 'She introduced [r:herself].'],
        ],
      },
      { t: 'tip', text: '決まった形：by oneself（一人で）／ on one\'s own（独力で）／ one\'s own ＋名詞（自分自身の〜：his own company）' },
      { t: 'h', text: '数を表す代名詞' },
      {
        t: 'table',
        head: ['扱い', '語'],
        rows: [
          ['単数（is / has）', 'each, everyone, everything, someone, anyone, nobody, either, neither'],
          ['複数（are / have）', 'both, few, a few, several, many, others'],
          ['後ろの名詞で決まる', 'some, all, most, none'],
        ],
      },
      { t: 'tip', text: 'each of the ＋複数名詞 は単数扱い。[r:Each] of the rooms [v:has] a desk.' },
      { t: 'h', text: 'those と that' },
      {
        t: 'table',
        head: ['形', '意味', '例'],
        rows: [
          ['those who 〜', '〜する人々', '[r:those] who registered early'],
          ['those ＋説明', '〜な人々', '[r:those] interested in the job'],
          ['that / those of 〜', '前の名詞のくり返しを避ける', 'Our price is lower than [r:that] of B.'],
        ],
      },
      { t: 'h', text: 'another / the other / others' },
      {
        t: 'table',
        head: ['語', '意味'],
        rows: [
          ['another ＋単数名詞', '（不特定の）もう1つ'],
          ['the other', '（2つのうち）残りの1つ'],
          ['the others', '残り全部'],
          ['others', 'ほかの人・物（不特定の複数）'],
          ['each other', 'お互い（目的語の位置）'],
        ],
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'prep',
    cat: 'prep',
    title: '前置詞問題',
    short: '時・場所の前置詞と決まった組み合わせ',
    blocks: [
      { t: 'lead', text: '「[p:前置詞]＋[n:名詞]」はひとカタマリ。名詞を説明する（形容詞の働き）か、動詞や文を説明する（副詞の働き）。' },
      { t: 'ex', en: 'The meeting [p:in] [n:Room B] was canceled.', ja: 'B会議室での会議は中止になった。', note: 'in Room B が名詞 meeting を説明' },
      { t: 'ex', en: 'We met [p:in] [n:Room B].', ja: '私たちはB会議室で会った。', note: 'in Room B が動詞 met を説明' },
      { t: 'h', text: '時を表す前置詞' },
      {
        t: 'table',
        head: ['前置詞', '意味', '例'],
        rows: [
          ['[p:at]', '時刻・時点', 'at 3 P.M., at the end of May'],
          ['[p:on]', '日付・曜日', 'on May 5, on Monday morning'],
          ['[p:in]', '月・年／〜後に', 'in June, in two weeks'],
          ['[p:by]', '〜までに（期限）', 'submit it by Friday'],
          ['[p:until]', '〜までずっと（継続）', 'open until 9 P.M.'],
          ['[p:for]', '〜の間（長さ）', 'for three years'],
          ['[p:during]', '〜の間に（特定の期間）', 'during the conference'],
          ['[p:within]', '〜以内に', 'within 24 hours'],
          ['[p:since]', '〜以来（完了形と）', 'since 2019'],
          ['[p:over] / [p:throughout]', '〜にわたって／〜の間ずっと', 'over the past decade'],
          ['[p:prior to]', '〜より前に', 'prior to the meeting'],
          ['[p:as of]', '〜の時点で、〜付で', 'as of April 1'],
        ],
      },
      { t: 'tip', text: 'by と until の違い：by は「その時までに1回終わればいい」、until は「その時までずっと続く」。' },
      { t: 'h', text: '場所・範囲' },
      {
        t: 'table',
        head: ['前置詞', '意味', '例'],
        rows: [
          ['[p:among]', '（3つ以上）の間で／〜の1つ', 'among the most popular'],
          ['[p:between] A and B', '（2つ）の間で', 'between Tokyo and Osaka'],
          ['[p:across]', '〜の至る所で、〜を横切って', 'across the country'],
          ['[p:throughout]', '〜の隅々まで', 'throughout the building'],
          ['[p:along]', '〜に沿って', 'along the river'],
          ['[p:within]', '〜の範囲内で', 'within walking distance'],
        ],
      },
      { t: 'h', text: 'TOEIC によく出る前置詞のカタマリ' },
      {
        t: 'table',
        head: ['表現', '意味'],
        rows: [
          ['[p:according to]', '〜によると'],
          ['[p:regarding] / [p:concerning]', '〜に関して'],
          ['[p:in addition to]', '〜に加えて'],
          ['[p:instead of]', '〜の代わりに'],
          ['[p:on behalf of]', '〜を代表して'],
          ['[p:in charge of]', '〜を担当して'],
          ['[p:ahead of] schedule', '予定より早く'],
          ['[p:in] advance', '前もって'],
          ['[p:on] time / [p:in] time', '時間通りに／間に合って'],
          ['[p:under] the regulations', '規則のもとで'],
        ],
      },
      { t: 'h', text: '動詞とセットになる前置詞' },
      {
        t: 'table',
        head: ['形', '意味'],
        rows: [
          ['prevent A [p:from] doing', 'A が〜するのを妨げる'],
          ['provide A [p:with] B', 'A に B を提供する'],
          ['replace A [p:with] B', 'A を B と取り替える'],
          ['inform A [p:of] B', 'A に B を知らせる'],
          ['attribute A [p:to] B', 'A を B のおかげ（せい）にする'],
          ['congratulate A [p:on] B', 'A を B のことで祝う'],
          ['apply [p:for] 〜', '〜に申し込む'],
          ['comply [p:with] 〜', '〜に従う'],
          ['participate [p:in] 〜', '〜に参加する'],
          ['depend / rely [p:on] 〜', '〜に頼る'],
        ],
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'rel',
    cat: 'rel',
    title: '関係詞問題',
    short: '後ろで何が抜けているかで選ぶ',
    blocks: [
      { t: 'lead', text: '[r:関係代名詞]は名詞を後ろから説明する。「メインの文」＋「説明の文」を1つにまとめたもの。' },
      { t: 'ex', en: 'The engineer [r:who] designed the system is on leave.', ja: 'そのシステムを設計した技術者は休暇中だ。', note: 'The engineer is on leave. ＋ He designed the system.' },
      { t: 'h', text: '選び方：空所の後ろで何が抜けているか' },
      {
        t: 'table',
        head: ['空所の後ろ', '人', '物'],
        rows: [
          ['主語が抜けている（___ ＋動詞）', '[r:who] / [r:that]', '[r:which] / [r:that]'],
          ['目的語が抜けている（___ ＋主語＋他動詞）', '[r:whom] / [r:who] / [r:that]', '[r:which] / [r:that]'],
          ['何も抜けていない＋「先行詞の〜」', '[r:whose]', '[r:whose]'],
        ],
      },
      { t: 'ex', en: 'a client [r:who] [v:requested] a refund', ja: '返金を求めた顧客', note: '主語が抜けている → 主格' },
      { t: 'ex', en: 'the supplier [r:which] we [v:chose]', ja: '私たちが選んだ業者', note: 'chose の目的語が抜けている → 目的格' },
      { t: 'ex', en: 'a company [r:whose] [n:headquarters] are in Osaka', ja: '本社が大阪にある会社', note: '「会社の本社」→ 所有格 whose ＋名詞' },
      { t: 'h', text: 'what は「〜すること・もの」' },
      { t: 'p', text: '[r:what] は先行詞（前の名詞）をふくむ。前に名詞がなく、後ろが不完全なら what。' },
      { t: 'ex', en: '[r:What] our customers need is faster delivery.', ja: '顧客が必要としているのは、もっと速い配送だ。' },
      { t: 'h', text: '関係副詞：後ろが完全な文' },
      {
        t: 'table',
        head: ['語', '先行詞', '例'],
        rows: [
          ['[r:where]', '場所', 'the venue [r:where] the event will be held'],
          ['[r:when]', '時', 'the day [r:when] the store opened'],
          ['[r:why]', '理由（the reason）', 'the reason [r:why] sales fell'],
          ['[r:how]', '方法（the way とは並べない）', '[r:how] the system works'],
        ],
      },
      { t: 'tip', text: 'which と where の見分け方：the hotel [r:which] we booked（booked の目的語が抜けている）／ the hotel [r:where] we stayed（抜けていない）' },
      { t: 'h', text: 'よく出る注意点' },
      {
        t: 'table',
        head: ['ポイント', '例'],
        rows: [
          ['コンマの後ろでは that が使えない', 'our main office, [r:which] is in Kobe'],
          ['前置詞の後ろも that は使えない', 'the room [p:in] [r:which] we met'],
          ['数量 ＋ of whom / of which', 'twenty applicants, several of [r:whom] ...'],
          ['関係詞の後の動詞は先行詞に数を合わせる', 'customers who [v:live] ／ a customer who [v:lives]'],
        ],
      },
      { t: 'h', text: '複合関係詞（-ever）' },
      {
        t: 'table',
        head: ['語', '意味'],
        rows: [
          ['[r:whoever]', '〜する人は誰でも'],
          ['[r:whatever]', '〜するものは何でも／何が〜しても'],
          ['[r:whichever]', '〜するどちらでも'],
          ['[r:whenever] / [r:wherever]', '〜するときはいつでも／どこでも'],
          ['[r:however] ＋形容詞', 'どんなに〜でも'],
        ],
      },
    ],
  },

  // ------------------------------------------------------------------
  {
    key: 'pair',
    cat: 'pair',
    title: 'ペア表現・語法・数・比較',
    short: 'セットで覚える形と動詞の型',
    blocks: [
      { t: 'lead', text: '片方が見えたら、もう片方を探す。[k:ペアになる語]と[k:動詞の型]は丸ごと覚えるのがいちばん速い。' },
      { t: 'h', text: 'ペア表現' },
      {
        t: 'table',
        head: ['形', '意味'],
        rows: [
          ['[k:both] A [k:and] B', 'A も B も（複数扱い）'],
          ['[k:either] A [k:or] B', 'A か B のどちらか'],
          ['[k:neither] A [k:nor] B', 'A も B も〜ない'],
          ['[k:not only] A [k:but (also)] B', 'A だけでなく B も'],
          ['[k:whether] A [k:or] B', 'A であろうと B であろうと'],
          ['[k:so] 形容詞・副詞 [k:that] 〜', 'とても〜なので…'],
          ['[k:such] (a) 名詞 [k:that] 〜', 'とても〜な（名詞）なので…'],
          ['[k:as] 原級 [k:as]', '〜と同じくらい'],
          ['[k:between] A [k:and] B', 'A と B の間'],
          ['[k:the] 比較級, [k:the] 比較級', '〜すればするほど…'],
        ],
      },
      { t: 'tip', text: 'either A or B／neither A nor B が主語のとき、動詞は B に合わせる。' },
      { t: 'h', text: '数・量を表す語' },
      {
        t: 'table',
        head: ['後ろの名詞', '語'],
        rows: [
          ['数えられる・単数', 'each, every, another, either, neither'],
          ['数えられる・複数', 'many, few, a few, several, both, various, a number of'],
          ['数えられない', 'much, little, a little, a great deal of, an amount of'],
          ['どちらでも', 'all, most, some, any, no, a lot of, plenty of, more'],
        ],
      },
      { t: 'tip', text: 'fewer ＋複数名詞／less ＋数えられない名詞。a number of 〜（多くの〜：複数扱い）と the number of 〜（〜の数：単数扱い）の違いもよく出る。' },
      { t: 'tip', text: 'almost は副詞。almost all employees（○）／almost employees（×）。most employees ／ most of the employees は○。' },
      { t: 'h', text: '比較' },
      {
        t: 'table',
        head: ['サイン', '形', '例'],
        rows: [
          ['as 〜 as', '原級', 'as soon as possible'],
          ['than', '比較級', 'higher than last year'],
          ['the ＋範囲（of all / in the region / ever）', '最上級', 'the largest in the region'],
          ['much / far / even / still ＋ ___', '比較級（very は×）', 'much [k:faster]'],
          ['one of the ___ ＋複数名詞', '最上級', 'one of the [k:most popular] hotels'],
        ],
      },
      { t: 'h', text: '語法：動詞の型' },
      {
        t: 'table',
        head: ['型', '動詞'],
        rows: [
          ['V ＋人＋ that 節', 'inform, notify, assure, remind, convince'],
          ['V ＋ that 節（人を挟まない）', 'suggest, recommend, explain, announce'],
          ['V ＋ to do', 'plan, decide, hope, offer, agree, aim, intend'],
          ['V ＋ -ing', 'consider, avoid, finish, postpone, recommend'],
          ['V ＋ O ＋ to do', 'ask, allow, encourage, require, enable, invite'],
          ['V ＋ O1 ＋ O2（人に物を）', 'give, offer, send, show, grant, award'],
          ['自動詞 ＋前置詞', 'respond to, comply with, proceed with, deal with'],
          ['他動詞（前置詞なし）', 'address（取り組む）, discuss, attend, reach, contact'],
        ],
      },
      { t: 'tip', text: 'suggest / recommend / require that S ＋動詞の原形。We recommend that he [v:attend] the session.（attends にしない）' },
      { t: 'tip', text: 'be ＋形容詞＋前置詞もセットで：be eligible for ／ be responsible for ／ be subject to ／ be likely to do ／ be entitled to' },
    ],
  },
  // ------------------------------------------------------------------
  // 長文読解（Part 6・7）のまとめ：長文タブから開く
  {
    key: 'part6',
    group: 'reading',
    go: 'reading',
    title: 'Part 6 の解き方',
    short: '4つの設問タイプと文挿入',
    blocks: [
      { t: 'lead', text: 'Part 6 は「Part 5 ＋ 文脈」。空所の文だけでは決まらない問題が多いので、[k:文書の最初から順に読みながら]解く。' },
      { t: 'h', text: '本番の形' },
      {
        t: 'table',
        head: ['項目', '内容'],
        rows: [
          ['問題数', '16問（4つの文書 × 4問）'],
          ['問題番号', '131〜146'],
          ['文書', 'Eメール、手紙、社内メモ、お知らせ、広告、記事など'],
          ['時間の目安', '1文書2分〜2分半、全体で8〜10分'],
        ],
      },
      { t: 'h', text: '4つの設問タイプ' },
      {
        t: 'table',
        head: ['タイプ', '見るところ', '例'],
        rows: [
          ['文法', '空所の前後＋文書の日付や前後の文', '「来週から」なら未来形、主語が「される」側なら受動態'],
          ['語彙', '文書全体の話題', '更新を勧める手紙なら expire（期限が切れる）'],
          ['つなぎ語', '前の文と後ろの文の関係', '追加なら In addition、逆なら However'],
          ['文挿入', '前後の文とのつながり', '直後の文の it / there / this が指すもの'],
        ],
      },
      { t: 'tip', text: '時制の問題は、メールの日付（Date）と本文の日付を比べる。3月3日のメールで「3月17日から」なら未来の話。' },
      { t: 'h', text: 'つなぎ語（副詞）の一覧' },
      {
        t: 'table',
        head: ['関係', '語'],
        rows: [
          ['追加', '[d:In addition], [d:Additionally], [d:Moreover], [d:Furthermore], [d:Also]'],
          ['逆接', '[d:However], [d:Nevertheless], [d:Even so], [d:On the other hand]'],
          ['結果・理由', '[d:Therefore], [d:As a result], [d:Consequently], [d:For this reason]'],
          ['例', '[d:For example], [d:For instance]'],
          ['時', '[d:Meanwhile], [d:In the meantime], [d:Afterward], [d:Then]'],
          ['代わり・条件', '[d:Instead], [d:Otherwise]'],
          ['気持ち', '[d:Fortunately]（幸い）, [d:Unfortunately]（あいにく）'],
        ],
      },
      { t: 'tip', text: 'つなぎ語の空所は、空所の前と後ろの文の内容が「同じ方向（追加）」か「反対（逆接）」か「原因→結果」かをまず決める。' },
      { t: 'h', text: '文挿入のコツ' },
      {
        t: 'table',
        head: ['手順', 'やること'],
        rows: [
          ['1', '選択肢の文から「つながりのサイン」を探す（this / these / it / there / also / therefore など）'],
          ['2', '「直前の文 → 選択肢 → 直後の文」と続けて読み、話題・時・人物が合うか確かめる'],
          ['3', '本文と矛盾する文、話題がずれる文を消す'],
        ],
      },
      { t: 'tip', text: '選択肢の文は、それだけ読むとどれも自然な英文になっている。必ず前後とつなげて読んで確かめよう。' },
    ],
  },

  {
    key: 'part7',
    group: 'reading',
    go: 'reading',
    title: 'Part 7 の解き方',
    short: '設問タイプ・言い換え・時間配分',
    blocks: [
      { t: 'lead', text: '先に[k:設問]を読んで「何を探すか」を決めてから本文へ。答えの根拠は必ず本文にあり、多くは[k:別の言葉に言い換えられて]いる。' },
      { t: 'h', text: '本番の形' },
      {
        t: 'table',
        head: ['種類', '構成', '番号'],
        rows: [
          ['1文書', '10セット・29問（1文書2〜4問）', '147〜175'],
          ['2文書', '2セット・10問（各5問）', '176〜185'],
          ['3文書', '3セット・15問（各5問）', '186〜200'],
        ],
      },
      { t: 'p', text: '文書はメール、手紙、社内メモ、お知らせ、広告、記事・プレスリリース、ウェブページ、請求書や申込書などのフォーム、日程表、レビュー、テキストメッセージ、オンラインチャットなど。' },
      { t: 'h', text: '設問タイプと解き方' },
      {
        t: 'table',
        head: ['タイプ', '設問の形', '解き方'],
        rows: [
          ['目的・主題', 'What is the purpose of 〜? ／ Why was 〜 sent?', '件名・タイトル・最初の段落を見る'],
          ['詳細', 'According to 〜, what / when / how ...?', '設問のキーワードを本文で探す'],
          ['推測', 'What is suggested / indicated about 〜? ／ most likely', '本文から確実に言えるものを選ぶ。書かれていない「ありそうなこと」は×'],
          ['NOT', 'What is NOT mentioned / true?', '選択肢を1つずつ本文と照らし、書かれている3つを消す'],
          ['同義語', 'The word “〜” in paragraph 2 is closest in meaning to', '辞書の一番の意味ではなく、その文での意味。元の単語と入れ替えて読んでみる'],
          ['意図', 'At 10:15 A.M., what does X mean when he writes, “〜”?', '発言の直前と直後のやり取りを読む'],
          ['文挿入', 'In which of the positions marked [1], [2], [3], and [4] ...?', '挿入文の指示語・つなぎ語をヒントに、前後がつながる位置を探す'],
          ['複数文書', '2つ以上の文書の情報を組み合わせる', '片方で条件（日付・会員か・人数）、もう片方で答えを探す'],
        ],
      },
      { t: 'tip', text: '2文書・3文書では、5問のうち1〜2問が「文書をまたぐ」問題。人名・日付・金額・商品名が2つの文書に出てきたら、そこが狙われやすい。' },
      { t: 'h', text: 'よくある言い換え' },
      {
        t: 'table',
        head: ['本文', '選択肢'],
        rows: [
          ['personal items', 'belongings'],
          ['a short biography', 'information about himself'],
          ['the copy shop across the street', 'a nearby business'],
          ['a copy of your certificate', 'proof of a certification'],
          ['engine trouble', 'a problem with a boat'],
          ['ten minutes from the airport', 'convenient for air travelers'],
        ],
      },
      { t: 'tip', text: '本文と同じ単語がそのまま入った選択肢は、ひっかけのことが多い。「意味が同じ」ものを選ぶ。' },
      { t: 'h', text: '時間配分' },
      {
        t: 'table',
        head: ['種類', '目安'],
        rows: [
          ['1文書', '1問あたり1分'],
          ['2文書', '1セット5〜6分'],
          ['3文書', '1セット6〜7分'],
        ],
      },
      { t: 'tip', text: '分からない問題に時間をかけすぎない。印をつけて先に進み、最後まで解き終えることを優先する。日付の計算（「請求日から10日以内」など）が必要な問題もあるので、数字は落ち着いて確認する。' },
    ],
  },
];

