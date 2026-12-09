/**
 * Part 6（長文穴埋め）オリジナル問題。
 * 本番と同じく 1文書につき4問（文法・語彙・つなぎ語・文挿入）。本文の {1}〜{4} が空所。
 * 文書: kind / label / head（見出し）/ meta（ヘッダー）/ body（段落）/ ja（全訳）
 * 設問: type / choices / a（正解の添字）/ exp（解説）
 */
export const PART6 = [
  {
    id: 'p6-01',
    part: 6,
    title: '経費精算システムの切り替え',
    docs: [
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'All staff'],
          ['From', 'Hannah Okafor, IT Department'],
          ['Date', 'March 3'],
          ['Subject', 'New expense reporting system'],
        ],
        body: [
          'Dear colleagues,',
          'Beginning on Monday, March 17, all expense reports {1} through ExpenSmart, our new online system. The current paper forms will no longer be accepted after that date.',
          'ExpenSmart allows you to photograph receipts with your phone and attach them directly to a report. {2}, managers can approve requests from any device, so reimbursements should be processed more quickly.',
          'To help everyone get started, the IT department will hold short training sessions in Conference Room 4 throughout the week of March 10. {3} Sessions last about 30 minutes, and no advance registration is required.',
          'If you have any questions in the meantime, please do not {4} to contact me at extension 2214.',
          'Best regards,<br>Hannah Okafor',
        ],
        ja: [
          '同僚の皆さん',
          '3月17日（月）から、すべての経費報告書は新しいオンラインシステム ExpenSmart で提出されます。その日以降、現在の紙の書式は受け付けられなくなります。',
          'ExpenSmart では、領収書をスマートフォンで撮影し、そのまま報告書に添付できます。さらに、管理職はどの端末からでも申請を承認できるので、払い戻しの処理が速くなるはずです。',
          '皆さんが使い始められるよう、IT部は3月10日の週を通して、第4会議室で短い研修を開きます。全日程は社内イントラネットに掲載されています。各回は約30分で、事前の申し込みは不要です。',
          'それまでに質問があれば、遠慮なく内線2214の私までご連絡ください。',
          'よろしくお願いします。ハンナ・オカフォー',
        ],
      },
    ],
    qs: [
      {
        type: '文法',
        choices: ['submitted', 'will be submitted', 'have submitted', 'are submitting'],
        a: 1,
        exp: '「3月17日から」という未来の話で、報告書は「提出される」側なので、未来の受動態 will be submitted が正解。(C)(D)は能動態で、後ろに目的語がないので合わない。(A)は過去形・過去分詞で未来を表せない。',
      },
      {
        type: 'つなぎ語',
        choices: ['In addition', 'Instead', 'Otherwise', 'Even so'],
        a: 0,
        exp: '前の文で「領収書を撮影して添付できる」という利点を述べ、空所の後で「どの端末からでも承認できる」という別の利点を加えている。追加の In addition「さらに」が正解。Instead は「その代わりに」、Otherwise は「そうでなければ」、Even so は「それでもなお」。',
      },
      {
        type: '文挿入',
        choices: [
          'A full schedule is posted on the staff intranet.',
          'The paper forms were introduced several years ago.',
          'Receipts must be kept for at least five years.',
          'Conference Room 4 is currently being renovated.',
        ],
        a: 0,
        exp: '直前で「3月10日の週を通して研修を開く」、直後で「各回は約30分」と研修の案内が続く。日程の掲載場所を伝える(A)が自然につながる。(D)は「第4会議室は改装中」で、そこで研修を開くという内容と矛盾する。',
      },
      {
        type: '語彙',
        choices: ['hesitate', 'refuse', 'delay', 'avoid'],
        a: 0,
        exp: 'please do not hesitate to do で「遠慮なく〜してください」という決まった言い方。avoid は後ろに -ing を取り（avoid doing）、refuse・delay では意味が通らない。',
      },
    ],
  },

  {
    id: 'p6-02',
    part: 6,
    title: 'マンションの断水のお知らせ',
    docs: [
      {
        kind: 'notice',
        label: 'お知らせ',
        head: 'NOTICE TO RESIDENTS',
        body: [
          'The water supply to Harbor View Apartments will be shut off on Thursday, June 5, from 9:00 A.M. to 1:00 P.M. During this time, maintenance crews will replace the main pipes in the basement. This work is necessary to {1} water pressure throughout the building.',
          'We recommend that residents store some water in advance for drinking and cooking. {2}',
          'The work is expected to be completed on schedule. {3}, if any delays occur, updates will be posted in the lobby and sent to residents by text message.',
          'We apologize for the {4} and thank you for your patience.',
          '— Harbor View Management Office',
        ],
        ja: [
          '居住者の皆さまへのお知らせ',
          'ハーバービュー・アパートメントの給水は、6月5日（木）午前9時から午後1時まで停止します。この間、作業員が地下の主配管を交換します。この工事は、建物全体の水圧を改善するために必要です。',
          '飲み水や調理用の水を、あらかじめ確保しておくことをおすすめします。ボトル入りの水も管理事務所でお受け取りいただけます。',
          '工事は予定どおり終わる見込みです。ただし、遅れが生じた場合は、ロビーに最新情報を掲示し、居住者の皆さまにショートメッセージでお送りします。',
          'ご不便をおかけして申し訳ありません。ご理解に感謝いたします。',
          '— ハーバービュー管理事務所',
        ],
      },
    ],
    qs: [
      {
        type: '語彙',
        choices: ['improve', 'inform', 'remind', 'attend'],
        a: 0,
        exp: '主配管を交換する目的は「建物全体の水圧を改善する」こと。improve water pressure が自然。inform・remind は「人に知らせる・思い出させる」、attend は「出席する」で、water pressure を目的語にできない。',
      },
      {
        type: '文挿入',
        choices: [
          'Elevators will also be out of service during this period.',
          'Bottled water will also be available at the management office.',
          'The building was constructed more than forty years ago.',
          'Rent payments are due on the first of each month.',
        ],
        a: 1,
        exp: '直前の「飲み水や調理用の水を確保しておいて」に続けるなら、水の補足情報である(B)「ボトル入りの水も管理事務所で受け取れる」が自然。(A)のエレベーターの話は本文のどこにも根拠がなく、断水と関係がない。',
      },
      {
        type: 'つなぎ語',
        choices: ['Therefore', 'However', 'For example', 'Similarly'],
        a: 1,
        exp: '「予定どおり終わる見込み」→「遅れが生じた場合は〜」と、前の内容と反対の可能性を述べているので、逆接の However が正解。Therefore は結果、For example は例示、Similarly は類似。',
      },
      {
        type: '文法',
        choices: ['inconvenient', 'inconvenience', 'inconveniently', 'inconvenienced'],
        a: 1,
        exp: '冠詞 the の後ろで、前置詞 for の目的語になるので名詞の inconvenience「不便」が正解。apologize for the inconvenience は「ご不便をおわびする」という定番表現。',
      },
    ],
  },

  {
    id: 'p6-03',
    part: 6,
    title: 'ケータリング会社の広告',
    docs: [
      {
        kind: 'ad',
        label: '広告',
        head: 'Planning a company event? Let Green Table Catering take care of the food!',
        body: [
          'For over fifteen years, Green Table has {1} delicious, locally sourced meals to businesses across the Riverside area. Whether you need lunch for a small meeting or a full dinner for 300 guests, our experienced staff will create a menu that suits your budget.',
          '{2} Simply tell us about any dietary needs when you place your order, and we will prepare suitable dishes at no extra charge.',
          'This month only, first-time customers will receive 15 percent off any order of $500 or more. To request a free quote, visit www.greentablecatering.com or call 555-0187. Orders should be placed at least one week {3} the date of your event. We look forward to {4} you!',
        ],
        ja: [
          '社内イベントをご計画ですか？ 料理はグリーン・テーブル・ケータリングにお任せください！',
          'グリーン・テーブルは15年以上にわたり、リバーサイド地域の企業に地元産の食材を使ったおいしい料理を提供してきました。小さな会議の昼食でも、300人のフルディナーでも、経験豊富なスタッフがご予算に合うメニューをお作りします。',
          'ベジタリアン向けやグルテンフリーのメニューもいつでもご用意しています。ご注文の際に食事の制限をお知らせいただくだけで、追加料金なしで適した料理をご用意します。',
          '今月限り、初めてのお客様は500ドル以上のご注文が15％引きになります。無料のお見積もりは www.greentablecatering.com または 555-0187 までどうぞ。ご注文はイベントの少なくとも1週間前までにお願いします。皆さまのお役に立てるのを楽しみにしています！',
        ],
      },
    ],
    qs: [
      {
        type: '文法',
        choices: ['provide', 'providing', 'been providing', 'to provide'],
        a: 2,
        exp: '空所の前に has があり、For over fifteen years「15年以上にわたって」と現在まで続く期間がある。現在完了進行形 has been providing「ずっと提供してきた」を作る(C)が正解。has の後ろに原形・-ing・to do は置けない。',
      },
      {
        type: '文挿入',
        choices: [
          'Vegetarian and gluten-free options are always available.',
          'Our restaurant is open every day except Monday.',
          'Payment is required at the time of delivery.',
          'Many of our employees have worked here for years.',
        ],
        a: 0,
        exp: '直後の文が「食事の制限（dietary needs）を伝えれば、適した料理を用意する」。ベジタリアン・グルテンフリーに触れる(A)を置くと話がつながる。(B)はケータリング会社の広告で唐突、(C)(D)も前後の内容と結びつかない。',
      },
      {
        type: '語彙',
        choices: ['prior to', 'except for', 'along with', 'in spite of'],
        a: 0,
        exp: '「イベントの日の少なくとも1週間＿に注文を」なので、prior to「〜より前に」が正解。one week prior to the date で「その日の1週間前に」。',
      },
      {
        type: '文法',
        choices: ['serve', 'serving', 'served', 'service'],
        a: 1,
        exp: 'look forward to の to は前置詞なので、後ろは動名詞（-ing）。look forward to serving you「お客様にサービスできるのを楽しみにしている」。原形の serve は入らない。',
      },
    ],
  },

  {
    id: 'p6-04',
    part: 6,
    title: 'パン屋の2号店オープン（記事）',
    docs: [
      {
        kind: 'article',
        label: '記事',
        head: 'Westbrook Bakery to Open Second Location',
        body: [
          'WESTBROOK (April 2) — Westbrook Bakery, a favorite among local residents for its fresh bread and pastries, will open a second shop on Elm Street next month. The new store will be {1} larger than the original one on Main Street, with seating for up to 40 customers.',
          'Owner Daniel Reyes started the business in 2015 with just two employees. Since then, demand has grown steadily. “We often run out of popular items by noon,” Mr. Reyes said. “{2}”',
          'The Elm Street shop will also offer a café menu, including sandwiches and soups. Mr. Reyes plans to hire about fifteen new staff members, {3} bakers, cashiers, and delivery drivers.',
          'The grand opening is {4} for Saturday, May 10. The first 100 customers will receive a free loaf of bread.',
        ],
        ja: [
          'ウェストブルック・ベーカリー、2号店を出店へ',
          'ウェストブルック（4月2日）— 焼きたてのパンや菓子パンで地元の人々に人気のウェストブルック・ベーカリーが、来月エルム通りに2号店を開く。新店舗はメイン通りの本店よりかなり広く、最大40人分の席がある。',
          'オーナーのダニエル・レイエス氏は2015年に、わずか2人の従業員で店を始めた。それ以来、需要は着実に伸びてきた。「人気の品は昼までに売り切れることがよくあります」とレイエス氏は言う。「2つ目の厨房があれば、毎日ずっと多く焼けるようになります。」',
          'エルム通り店ではサンドイッチやスープなどのカフェメニューも出す。レイエス氏は、パン職人、レジ係、配達ドライバーを含め、約15人の新しいスタッフを雇う予定だ。',
          'グランドオープンは5月10日（土）の予定。先着100人にはパンが1斤無料で配られる。',
        ],
      },
    ],
    qs: [
      {
        type: '文法',
        choices: ['significant', 'significantly', 'significance', 'signify'],
        a: 1,
        exp: '空所の後ろの比較級 larger を修飾するので副詞の significantly「かなり」が正解。形容詞（significant）は比較級の形容詞を修飾できない。',
      },
      {
        type: '文挿入',
        choices: [
          'Having a second kitchen will allow us to bake much more each day.',
          'Our prices have not changed since we opened.',
          'Main Street will be closed to traffic in June.',
          'I learned to bake from my grandmother.',
        ],
        a: 0,
        exp: '直前で「人気の品が昼までに売り切れる」という問題を述べている。2号店を開く理由として「厨房が2つになればもっと焼ける」と続く(A)が自然。ほかの選択肢は売り切れの話とつながらない。',
      },
      {
        type: '文法',
        choices: ['including', 'included', 'include', 'inclusion'],
        a: 0,
        exp: '「パン職人、レジ係、配達ドライバーを含む約15人」。名詞の前に置いて「〜を含めて」という前置詞の働きをする including が正解。',
      },
      {
        type: '語彙',
        choices: ['scheduled', 'delayed', 'appointed', 'reserved'],
        a: 0,
        exp: 'be scheduled for + 日付で「〜に予定されている」。グランドオープンの日を伝えているので(A)。delayed は「遅れた」で、先着100人への特典を案内する前向きな流れに合わない。',
      },
    ],
  },

  {
    id: 'p6-05',
    part: 6,
    title: '駐車場の舗装工事（社内メモ）',
    docs: [
      {
        kind: 'memo',
        label: '社内メモ',
        head: 'MEMO',
        meta: [
          ['To', 'All Employees'],
          ['From', 'Facilities Management'],
          ['Date', 'September 8'],
          ['Subject', 'Parking lot resurfacing'],
        ],
        body: [
          'The north parking lot will be closed from September 15 to September 19 while it is being resurfaced. During this period, employees who normally park there should use the south lot or the public garage on Pine Avenue. {1}, the company will cover garage fees for those five days. To be reimbursed, simply submit your parking receipts to the front desk {2} September 26.',
          'Please note that the south lot fills up quickly. {3} Employees are also encouraged to consider carpooling or taking public transportation that week.',
          'We appreciate your {4} while this necessary work is carried out.',
        ],
        ja: [
          '北側駐車場は、舗装工事のため9月15日から19日まで閉鎖します。この期間、普段そこに駐車している従業員は、南側駐車場かパイン通りの公営駐車場を利用してください。幸い、その5日間の駐車場代は会社が負担します。払い戻しを受けるには、9月26日までに駐車場の領収書を受付に提出するだけで結構です。',
          '南側駐車場はすぐに満車になるのでご注意ください。そこに停める予定の方は、午前8時30分より前に到着することをおすすめします。その週は、相乗りや公共交通機関の利用もぜひ検討してください。',
          'この必要な工事の間、ご協力をお願いいたします。',
        ],
      },
    ],
    qs: [
      {
        type: 'つなぎ語',
        choices: ['In fact', 'Nevertheless', 'Fortunately', 'Instead'],
        a: 2,
        exp: '「公営駐車場を使って」→「その5日間の駐車場代は会社が負担する」。従業員にとってうれしい情報を加えているので Fortunately「幸い」が正解。Nevertheless は逆接、Instead は「代わりに」で、前の内容を打ち消す流れではない。',
      },
      {
        type: '文法',
        choices: ['by', 'until', 'since', 'within'],
        a: 0,
        exp: '領収書の提出は「9月26日までに（1回）済ませる」期限なので by が正解。until は「〜までずっと続ける」継続、since は「〜以来」、within は「〜以内に」で後ろに期間（within a week など）を取る。',
      },
      {
        type: '文挿入',
        choices: [
          'We therefore recommend arriving before 8:30 A.M. if you plan to park there.',
          'The north lot was last resurfaced ten years ago.',
          'Visitors should report to the front desk.',
          'Garage fees have increased this year.',
        ],
        a: 0,
        exp: '直前の「南側駐車場はすぐに満車になる」を受けて、therefore「だから」で「早く来るのがおすすめ」と続く(A)がぴったり。(D)「駐車場代が値上がりした」は、会社が負担するという前の段落と関係が薄い。',
      },
      {
        type: '語彙',
        choices: ['cooperation', 'operation', 'location', 'recommendation'],
        a: 0,
        exp: 'We appreciate your cooperation で「ご協力に感謝します」。お知らせの結びの定番表現。',
      },
    ],
  },

  {
    id: 'p6-06',
    part: 6,
    title: '雑誌の定期購読の更新案内（手紙）',
    docs: [
      {
        kind: 'letter',
        label: '手紙',
        body: [
          'Dear Ms. Lindqvist,',
          'Thank you for being a subscriber to <i>Home & Garden Monthly</i>. Our records show that your current subscription will {1} with the November issue.',
          'To make sure you do not miss a single issue, please renew by October 31. If you renew for two years, you will pay just $48, a savings of 30 percent off the cover price. {2}',
          'Renewing is easy. You can return the enclosed form in the postage-paid envelope, or you can renew online at www.hgmonthly.com/renew. {3} you choose to renew online, please have your subscriber number ready. It is printed above your name on the mailing label.',
          'We hope you will continue to enjoy our seasonal gardening tips, home-improvement ideas, and recipes for {4} years to come.',
          'Sincerely,<br>Paul Brenner<br>Customer Service',
        ],
        ja: [
          'リンドクヴィスト様',
          '『ホーム＆ガーデン・マンスリー』をご購読いただきありがとうございます。記録によりますと、現在のご購読は11月号で期限が切れます。',
          '1号も見逃さないよう、10月31日までに更新してください。2年分を更新すると、わずか48ドル、表示価格の30％引きになります。更新された方には、園芸カレンダーも無料でお届けします。',
          '更新は簡単です。同封の用紙を料金受取人払いの封筒で返送いただくか、www.hgmonthly.com/renew からオンラインで更新できます。オンラインで更新する場合は、購読者番号をお手元にご用意ください。番号は宛名ラベルのお名前の上に印刷されています。',
          '今後も長く、季節の園芸のコツ、住まいの改善アイデア、レシピをお楽しみいただければ幸いです。',
          '敬具　カスタマーサービス　ポール・ブレナー',
        ],
      },
    ],
    qs: [
      {
        type: '語彙',
        choices: ['expire', 'expand', 'deliver', 'renew'],
        a: 0,
        exp: '後ろで「10月31日までに更新して」と頼んでいるので、今の購読は11月号で「期限が切れる」。expire が正解。renew「更新する」は、更新を促す手紙の主語（購読）の述語として意味が合わない。',
      },
      {
        type: '文挿入',
        choices: [
          'Renewing subscribers will also receive a free gardening calendar.',
          'The magazine was first published in 1985.',
          'Our office will be closed on national holidays.',
          'Thank you for your recent order.',
        ],
        a: 0,
        exp: '直前で「2年分更新すれば30％引き」と更新の特典を述べている。also を使ってもう1つの特典を加える(A)が自然。ほかは更新の勧誘という流れと関係がない。',
      },
      {
        type: 'つなぎ語',
        choices: ['If', 'Unless', 'Although', 'Whether'],
        a: 0,
        exp: '「オンラインで更新することを選ぶ＿、購読者番号を用意して」。条件を表す If「もし〜なら」が正解。Unless は「〜でない限り」で意味が逆になる。Whether は or と組み合わせるのが基本。',
      },
      {
        type: '文法',
        choices: ['much', 'many', 'every', 'another'],
        a: 1,
        exp: '後ろの years は数えられる名詞の複数形なので many が正解。for many years to come で「今後何年も」。much は数えられない名詞、every・another は単数名詞に付く。',
      },
    ],
  },

  {
    id: 'p6-07',
    part: 6,
    title: '注文の入荷遅れのおわび',
    docs: [
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'Ji-woo Han &lt;jhan@parkdesign.com&gt;'],
          ['From', 'Customer Support &lt;support@officeneeds.com&gt;'],
          ['Date', 'February 12'],
          ['Subject', 'Your order #48812'],
        ],
        body: [
          'Dear Mr. Han,',
          'Thank you for your recent order of twelve ergonomic office chairs. Unfortunately, the model you selected is temporarily out of stock because of high demand. We {1} a new shipment from the manufacturer on February 20, and your order will be sent out the following day.',
          'We understand that this delay may cause difficulties for your office. {2}, we would like to offer you two options. You can wait for the original model, or you can choose a similar model, the Comfort Pro 200, which is available now. {3}',
          'Please let us know which option you prefer by replying to this e-mail. In either case, delivery will be free of charge as a token of our {4}.',
          'Sincerely,<br>Maya Torres<br>Customer Support, Office Needs Inc.',
        ],
        ja: [
          'ハン様',
          'このたびは人間工学に基づいたオフィスチェア12脚をご注文いただき、ありがとうございます。あいにく、お選びいただいたモデルは需要が多いため一時的に在庫切れとなっております。2月20日にメーカーから新しい入荷を予定しており、ご注文の品はその翌日に発送いたします。',
          'この遅れで御社にご迷惑をおかけするかもしれないことは承知しております。そのため、2つの選択肢をご提案いたします。元のモデルの入荷をお待ちいただくか、すぐにご用意できる類似モデルの Comfort Pro 200 をお選びいただけます。こちらは機能が同じで、価格も同じです。',
          'どちらをご希望か、このメールにご返信ください。いずれの場合も、感謝の気持ちとして配送料は無料とさせていただきます。',
          '敬具　オフィス・ニーズ社 カスタマーサポート　マヤ・トーレス',
        ],
      },
    ],
    qs: [
      {
        type: '文法',
        choices: ['expected', 'are expecting', 'have expected', 'had expected'],
        a: 1,
        exp: '入荷は2月20日（メールの日付2月12日より後）で、「注文はその翌日に発送される（will be sent）」と未来の話が続く。近い未来の予定を表す現在進行形 are expecting が正解。過去形・完了形では、これからの入荷予定を表せない。',
      },
      {
        type: 'つなぎ語',
        choices: ['For this reason', 'In contrast', 'Afterward', 'Similarly'],
        a: 0,
        exp: '「遅れで迷惑をかけるかもしれない」→ だから「2つの選択肢を提案したい」。理由と結果をつなぐ For this reason「このため」が正解。',
      },
      {
        type: '文挿入',
        choices: [
          'It has the same features and is offered at the same price.',
          'Our warehouse is located in Dayton, Ohio.',
          'The chairs were delivered on February 10.',
          'Please return the damaged items within 30 days.',
        ],
        a: 0,
        exp: '直前で代わりのモデル Comfort Pro 200 を紹介している。It（＝そのモデル）の説明を加える(A)が自然。(C)はまだ発送していないという内容と矛盾し、(D)は破損の話で関係がない。',
      },
      {
        type: '文法',
        choices: ['appreciate', 'appreciative', 'appreciation', 'appreciatively'],
        a: 2,
        exp: '所有格 our の後ろには名詞が入るので appreciation「感謝」が正解。as a token of our appreciation で「感謝のしるしとして」。',
      },
    ],
  },

  {
    id: 'p6-08',
    part: 6,
    title: '講演者向けの案内',
    docs: [
      {
        kind: 'info',
        label: '案内',
        head: 'Speaker Guidelines — Northwest Marketing Forum',
        body: [
          'Thank you for agreeing to speak at this year’s forum. Please read the following information carefully.',
          'All presentation slides must be sent to the event team no later than October 3. This allows our technical staff enough time to {1} that every file opens correctly on the equipment in each room.',
          'On the day of your presentation, please arrive at the speaker check-in desk at least 30 minutes before your session begins. {2} A member of our staff will then show you to your room and help you test the microphone.',
          'Each session lasts 45 minutes, including a 10-minute question-and-answer period. Speakers are asked to finish {3} so that the next session can start as planned.',
          'If you have any {4} requests, such as a need for additional equipment, please contact Eva Lund at elund@nwmforum.org.',
        ],
        ja: [
          '講演者のための案内 — ノースウエスト・マーケティング・フォーラム',
          '今年のフォーラムでのご講演を引き受けていただき、ありがとうございます。以下の情報をよくお読みください。',
          '発表用スライドはすべて、10月3日までに運営チームへお送りください。そうすれば、技術スタッフがすべてのファイルが各部屋の機器で正しく開くか確認する時間を十分に取れます。',
          '発表当日は、ご自身のセッション開始の少なくとも30分前に講演者受付へお越しください。そこで講演者用のバッジと駐車券をお受け取りいただきます。その後、スタッフがお部屋へご案内し、マイクのテストをお手伝いします。',
          '各セッションは、10分の質疑応答を含めて45分です。次のセッションが予定どおり始められるよう、時間どおりに終えてください。',
          '追加の機器が必要など、特別なご要望があれば、エヴァ・ルンド（elund@nwmforum.org）までご連絡ください。',
        ],
      },
    ],
    qs: [
      {
        type: '語彙',
        choices: ['confirm', 'consider', 'contact', 'complete'],
        a: 0,
        exp: '後ろに that 節「すべてのファイルが正しく開くこと」が続き、スライドを早めに送ってもらう理由になっている。confirm that 〜「〜を確認する」が正解。contact・complete は that 節を目的語に取らない。',
      },
      {
        type: '文挿入',
        choices: [
          'There you will receive your speaker badge and a parking pass.',
          'Last year’s forum attracted more than 800 participants.',
          'Slides may be submitted in any format you prefer.',
          'Lunch will not be served this year.',
        ],
        a: 0,
        exp: '直前が「講演者受付に来て」、直後が「その後（then）スタッフが部屋へ案内する」。受付（There）で何をするかを述べる(A)を入れると、手順が自然な順番になる。',
      },
      {
        type: '文法',
        choices: ['prompt', 'promptly', 'promptness', 'prompted'],
        a: 1,
        exp: 'finish は「終える」という自動詞として使われ、文がすでに完成している。動詞を修飾する副詞 promptly「時間どおりに、すぐに」が正解。',
      },
      {
        type: '文法',
        choices: ['special', 'specially', 'specialize', 'specialty'],
        a: 0,
        exp: 'any と名詞 requests の間なので、名詞を修飾する形容詞 special が正解。副詞・動詞は名詞の前に置けない。',
      },
    ],
  },
];
