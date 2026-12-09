/**
 * Part 7（読解）オリジナル問題。本番と同じ構成：
 *   1文書 10セット（29問）／ 2文書 2セット（10問）／ 3文書 3セット（15問）＝ 54問
 * 文書: kind / label / head / meta / body（段落。{table:{head,rows}} も可）/ msgs（チャット: [名前, 時刻, 本文]）/ ja（全訳）
 * 本文の [1]〜[4] は文挿入問題の位置。
 * 設問: type / q / choices / a / exp
 */
const INSERT_Q = (s) => `In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?<br>“${s}”`;
const POS = ['[1]', '[2]', '[3]', '[4]'];

export const PART7 = [
  // ======================= 1文書（シングルパッセージ） =======================
  {
    id: 'p7-s01',
    part: 7,
    group: 'single',
    title: 'ジムのオープン広告',
    docs: [
      {
        kind: 'ad',
        label: '広告',
        head: 'FitLine Gym — Now Open in Carver Plaza!',
        body: [
          'Celebrate our grand opening with a special offer: join before July 31 and pay no registration fee (a $50 value).',
          'Membership includes:<br>• 24-hour access to our fully equipped fitness floor<br>• Unlimited group classes, including yoga, cycling, and strength training<br>• Free use of lockers and towels',
          'Personal training sessions are available for an additional fee.',
          'Visit our front desk or sign up at www.fitlinegym.com. Members of our Lakeside location may use the Carver Plaza facility at no extra cost.',
        ],
        ja: [
          'フィットライン・ジム — カーバー・プラザに新規オープン！',
          'グランドオープン記念の特典：7月31日までにご入会いただくと、入会金（50ドル相当）が無料になります。',
          '会員特典：<br>• 設備の整ったトレーニングフロアを24時間利用可能<br>• ヨガ、サイクリング、筋力トレーニングなどのグループレッスンが受け放題<br>• ロッカーとタオルの無料利用',
          'パーソナルトレーニングは別料金でご利用いただけます。',
          'フロントへお越しいただくか、www.fitlinegym.com でお申し込みください。レイクサイド店の会員の方は、追加料金なしでカーバー・プラザ店もご利用いただけます。',
        ],
      },
    ],
    qs: [
      {
        type: '推測',
        q: 'What is indicated about FitLine Gym?',
        choices: ['It has more than one location.', 'It is closed on weekends.', 'It offers free personal training.', 'It recently changed its name.'],
        a: 0,
        exp: '最後の文に「レイクサイド店（our Lakeside location）の会員は〜」とあるので、カーバー・プラザ店のほかにも店舗がある。(B)は「24時間利用可能」と矛盾、(C)はパーソナルトレーニングは「別料金（additional fee）」。',
      },
      {
        type: '詳細',
        q: 'According to the advertisement, how can new members save money?',
        choices: ['By bringing a friend', 'By signing up before a certain date', 'By paying for a full year', 'By attending a group class'],
        a: 1,
        exp: '「7月31日までに入会すると入会金（50ドル相当）が無料」。join before July 31 が「ある日付より前に申し込む」に言い換えられている。',
      },
    ],
  },

  {
    id: 'p7-s02',
    part: 7,
    group: 'single',
    title: '取引先に向かう途中のメッセージ',
    docs: [
      {
        kind: 'chat',
        label: 'テキストメッセージ',
        msgs: [
          ['Lena Fischer', '9:12 A.M.', 'Hi Marco, are you already at the client’s office?'],
          ['Marco Silva', '9:14 A.M.', 'Not yet. My train is running about 20 minutes late.'],
          ['Lena Fischer', '9:15 A.M.', 'The meeting starts at 10. Do you have the printed proposals?'],
          ['Marco Silva', '9:16 A.M.', 'Yes, all ten copies are in my bag.'],
          ['Lena Fischer', '9:18 A.M.', 'Good. I’ll let Ms. Park know you might be a few minutes late.'],
          ['Marco Silva', '9:19 A.M.', 'No need. I should still make it.'],
        ],
        ja: [
          'レナ・フィッシャー（午前9:12）：マルコ、もう取引先のオフィスに着いてる？',
          'マルコ・シルバ（午前9:14）：まだです。電車が20分くらい遅れていて。',
          'レナ・フィッシャー（午前9:15）：会議は10時からよ。印刷した提案書は持ってる？',
          'マルコ・シルバ（午前9:16）：はい、10部ともかばんに入っています。',
          'レナ・フィッシャー（午前9:18）：よかった。パークさんに、あなたが数分遅れるかもしれないと伝えておくわ。',
          'マルコ・シルバ（午前9:19）：その必要はありません。それでも間に合うはずです。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'Why did Ms. Fischer contact Mr. Silva?',
        choices: ['To check whether he has arrived', 'To reschedule a meeting', 'To request extra copies', 'To ask about train tickets'],
        a: 0,
        exp: '最初のメッセージが「もう取引先のオフィスに着いてる？」。到着したかの確認が連絡の目的。',
      },
      {
        type: '意図',
        q: 'At 9:19 A.M., what does Mr. Silva most likely mean when he writes, “I should still make it”?',
        choices: ['He expects to arrive in time for the meeting.', 'He will print the documents himself.', 'He plans to take a different train.', 'He will contact Ms. Park later.'],
        a: 0,
        exp: '直前でフィッシャーさんが「数分遅れるかもしれないとパークさんに伝えておく」と言い、シルバさんは「その必要はない」と答えている。make it は「間に合う」の意味で、会議に間に合うと考えている。',
      },
    ],
  },

  {
    id: 'p7-s03',
    part: 7,
    group: 'single',
    title: '図書館の年末の開館時間',
    docs: [
      {
        kind: 'notice',
        label: 'お知らせ',
        head: 'Oakdale Public Library — Holiday Hours',
        body: [
          'The library will close at 3:00 P.M. on Friday, December 24, and will remain closed on December 25 and 26. Regular hours will resume on Monday, December 27.',
          'Items due during the closure may be returned in the book drop outside the main entrance, which will remain available. No late fees will be charged for items due between December 24 and 26.',
          'Our online catalog and e-book service will be available as usual.',
        ],
        ja: [
          'オークデール公立図書館 — 年末の開館時間',
          '図書館は12月24日（金）は午後3時に閉館し、12月25日と26日は休館します。12月27日（月）から通常の開館時間に戻ります。',
          '休館中に返却期限となる資料は、正面入口の外にある返却ポストに返却できます（返却ポストは引き続き利用可能です）。12月24日から26日が期限の資料には延滞料はかかりません。',
          'オンライン蔵書目録と電子書籍サービスは通常どおりご利用いただけます。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'What is the purpose of the notice?',
        choices: ['To announce a schedule change', 'To introduce a new service', 'To request donations', 'To explain new late fees'],
        a: 0,
        exp: 'タイトルが Holiday Hours で、早めの閉館と休館日を知らせている。開館スケジュールの変更の告知。',
      },
      {
        type: '詳細',
        q: 'What is stated about borrowed items?',
        choices: ['They can be renewed only in person.', 'They may be returned while the library is closed.', 'They must be returned by December 23.', 'They will be charged a higher fee.'],
        a: 1,
        exp: '「休館中に期限が来る資料は、入口の外の返却ポスト（引き続き利用可能）に返せる」。休館中でも返却できる。',
      },
    ],
  },

  {
    id: 'p7-s04',
    part: 7,
    group: 'single',
    title: '研修講師への確認メール',
    docs: [
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'Ravi Patel'],
          ['From', 'Olivia Grant'],
          ['Date', 'May 14'],
          ['Subject', 'Training workshop'],
        ],
        body: [
          'Dear Mr. Patel,',
          'I’m writing on behalf of Brightwell Consulting to confirm the details of the customer service workshop you will lead for our team next month.',
          'As we discussed on the phone, the workshop will take place on June 6 from 1:00 to 5:00 P.M. in our main conference room. About 25 employees from our sales and support departments will attend. Our office is located on the eighth floor of the Kingsley Building, and visitor parking is available in the underground garage.',
          'We will provide a projector and a laptop, but please let me know if you need any other equipment. Also, could you send me a short biography by May 25? I would like to include it in the announcement I will send to participants.',
          'I look forward to working with you.<br>Olivia Grant<br>Human Resources Coordinator',
        ],
        ja: [
          'パテル様',
          'ブライトウェル・コンサルティングを代表して、来月当社のチームに向けて行っていただく接客研修の詳細を確認させていただきます。',
          'お電話でお話ししたとおり、研修は6月6日の午後1時から5時まで、当社の大会議室で行います。営業部とサポート部から約25人が参加します。当社のオフィスはキングズリー・ビルの8階にあり、来客用駐車場は地下にございます。',
          'プロジェクターとノートパソコンはこちらで用意しますが、ほかに必要な機器があればお知らせください。また、5月25日までに短いご経歴をお送りいただけますか。参加者に送る案内に載せたいと思います。',
          'ご一緒できるのを楽しみにしています。人事コーディネーター　オリビア・グラント',
        ],
      },
    ],
    qs: [
      {
        type: '推測',
        q: 'Who most likely is Mr. Patel?',
        choices: ['A new employee', 'A workshop instructor', 'A building manager', 'A sales representative'],
        a: 1,
        exp: '「あなたが当社のチームのために行う（lead）研修」とあるので、パテルさんは研修の講師。',
      },
      {
        type: 'NOT',
        q: 'What is NOT mentioned about the workshop?',
        choices: ['Its location', 'The number of participants', 'Its cost', 'Its duration'],
        a: 2,
        exp: '場所（大会議室）、人数（約25人）、時間（午後1時〜5時）は書かれているが、費用には触れていない。NOT問題は、選択肢を1つずつ本文と照らし合わせて消していく。',
      },
      {
        type: '詳細',
        q: 'What does Ms. Grant ask Mr. Patel to do?',
        choices: ['Reserve a parking space', 'Send information about himself', 'Bring his own laptop', 'Call her before May 25'],
        a: 1,
        exp: '「5月25日までに短い経歴（a short biography）を送ってほしい」。biography が information about himself に言い換えられている。',
      },
    ],
  },

  {
    id: 'p7-s05',
    part: 7,
    group: 'single',
    title: 'プリンターの故障（オンラインチャット）',
    docs: [
      {
        kind: 'chat',
        label: 'オンラインチャット',
        msgs: [
          ['Aiko Mori', '2:02 P.M.', 'The printer on the third floor is jammed again. Has anyone called the repair company?'],
          ['Ben Carter', '2:04 P.M.', 'I did this morning. They said a technician can’t come until Thursday.'],
          ['Sofia Ruiz', '2:05 P.M.', 'That’s a problem. I need to print 50 copies of the quarterly report for tomorrow’s board meeting.'],
          ['Aiko Mori', '2:06 P.M.', 'What about the printer in the second-floor break room?'],
          ['Ben Carter', '2:07 P.M.', 'It only prints in black and white. The report has a lot of color charts.'],
          ['Sofia Ruiz', '2:09 P.M.', 'Then I’ll send the file to the copy shop across the street. They can usually finish a job like this in a few hours.'],
          ['Aiko Mori', '2:10 P.M.', 'Good idea. Ask them for a receipt so accounting can reimburse you.'],
          ['Sofia Ruiz', '2:11 P.M.', 'Will do.'],
        ],
        ja: [
          'アイコ・モリ（午後2:02）：3階のプリンターがまた紙詰まりしています。誰か修理会社に電話しましたか？',
          'ベン・カーター（午後2:04）：今朝しました。技術者は木曜まで来られないそうです。',
          'ソフィア・ルイス（午後2:05）：それは困ります。明日の取締役会のために、四半期報告書を50部印刷しないといけないんです。',
          'アイコ・モリ（午後2:06）：2階の休憩室のプリンターはどうですか？',
          'ベン・カーター（午後2:07）：あれは白黒しか印刷できません。報告書にはカラーのグラフがたくさんあります。',
          'ソフィア・ルイス（午後2:09）：それなら、通りの向かいのコピー店にファイルを送ります。この程度の仕事なら、たいてい数時間で仕上げてくれます。',
          'アイコ・モリ（午後2:10）：いい考えですね。経理が払い戻せるように、領収書をもらってください。',
          'ソフィア・ルイス（午後2:11）：そうします。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'What problem are the writers discussing?',
        choices: ['A report contains errors.', 'A machine is not working.', 'A meeting has been canceled.', 'A file has been lost.'],
        a: 1,
        exp: '最初のメッセージで「3階のプリンターがまた紙詰まり」。printer が machine に言い換えられている。',
      },
      {
        type: '詳細',
        q: 'When will a technician most likely visit?',
        choices: ['This afternoon', 'Tomorrow morning', 'On Thursday', 'Next week'],
        a: 2,
        exp: 'カーターさんが「技術者は木曜まで来られない（can’t come until Thursday）」と書いている。つまり来るのは木曜。',
      },
      {
        type: '意図',
        q: 'At 2:07 P.M., why does Mr. Carter write, “It only prints in black and white”?',
        choices: ['To suggest that the printer is not suitable for a task', 'To explain why the printer is cheaper to use', 'To recommend replacing the printer', 'To point out that the break room is busy'],
        a: 0,
        exp: '2階のプリンターを使っては、という提案への返事。直後に「報告書にはカラーのグラフが多い」と続くので、そのプリンターでは今回の印刷に向かないと伝えている。',
      },
      {
        type: '推測',
        q: 'What will Ms. Ruiz most likely do next?',
        choices: ['Contact a nearby business', 'Postpone the board meeting', 'Print the report in black and white', 'Visit the accounting department'],
        a: 0,
        exp: 'ルイスさんは「通りの向かいのコピー店にファイルを送る」と書いている。the copy shop across the street が a nearby business に言い換えられている。',
      },
    ],
  },

  {
    id: 'p7-s06',
    part: 7,
    group: 'single',
    title: 'シェアサイクルの開始（記事）',
    docs: [
      {
        kind: 'article',
        label: '記事',
        head: 'Harbor City Launches Bike-Sharing Program',
        body: [
          'HARBOR CITY (August 3) — Residents and visitors now have a new way to get around downtown. Last week, the city launched CityCycle, a bike-sharing program with 300 bicycles at 40 stations. — [1] —',
          'Users can rent a bike through a smartphone app and return it to any station. A single ride costs $2 for up to 30 minutes, and monthly passes are available for $25. — [2] —',
          'City officials hope the program will reduce traffic and encourage healthier habits. “Parking downtown is limited, so many commuters are looking for alternatives,” said Transportation Director Karen Wu. — [3] —',
          'The program is being funded jointly by the city and Velo Partners, a private company that will maintain the bicycles. If CityCycle proves popular, officials plan to expand it to the university district next year. — [4] —',
        ],
        ja: [
          'ハーバー市、シェアサイクルを開始',
          'ハーバー市（8月3日）— 住民と観光客は、中心街を移動する新しい手段を手に入れた。市は先週、40か所のステーションに300台の自転車を置くシェアサイクル「シティサイクル」を始めた。',
          '利用者はスマートフォンのアプリで自転車を借り、どのステーションにでも返せる。1回の利用は30分まで2ドルで、月額パスは25ドル。利用者は、各ステーションで借りられる自転車の台数もリアルタイムで確認できる。',
          '市の担当者は、この取り組みで交通量が減り、健康的な習慣が広がることを期待している。「中心街は駐車場が限られているので、多くの通勤者がほかの手段を探しています」と交通局長のカレン・ウー氏は話した。',
          'この事業は市と、自転車の保守を担う民間企業ヴェロ・パートナーズが共同で資金を出している。シティサイクルが好評なら、来年には大学地区にも広げる計画だ。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'What is the article mainly about?',
        choices: ['A new transportation service', 'The opening of a bicycle shop', 'A change in parking fees', 'A local cycling competition'],
        a: 0,
        exp: 'タイトルと第1段落から、市が始めたシェアサイクル（新しい移動手段）についての記事。',
      },
      {
        type: '詳細',
        q: 'How much does a monthly pass cost?',
        choices: ['$2', '$25', '$30', '$40'],
        a: 1,
        exp: '第2段落に monthly passes are available for $25。$2 は1回（30分まで）の料金、30 は分数、40 はステーションの数で、本文の数字をずらしたひっかけ。',
      },
      {
        type: '同義語',
        q: 'In paragraph 4, the word “maintain” is closest in meaning to',
        choices: ['keep in good condition', 'argue', 'continue', 'own'],
        a: 0,
        exp: 'a private company that will maintain the bicycles「自転車を〜する民間企業」。ここでは「整備する、良い状態に保つ」の意味。maintain には「主張する（argue）」「続ける（continue）」の意味もあるが、文脈に合うのは(A)。',
      },
      {
        type: '文挿入',
        q: INSERT_Q('Riders can also check how many bikes are available at each station in real time.'),
        choices: POS,
        a: 1,
        exp: '挿入文は also「〜も」でアプリでできることを付け加えている。アプリでの借り方・料金を説明した第2段落の終わり [2] に入れると自然。',
      },
    ],
  },

  {
    id: 'p7-s07',
    part: 7,
    group: 'single',
    title: '事務用品の請求書',
    docs: [
      {
        kind: 'form',
        label: '請求書',
        head: 'INVOICE — Lakeview Office Supplies',
        body: [
          'Invoice No. 7731　　Date: March 3<br>Bill to: Pemberton Dental Clinic, 22 Harris Road',
          {
            table: {
              head: ['Item', 'Qty', 'Unit price', 'Total'],
              rows: [
                ['Copy paper (box)', '10', '$28.00', '$280.00'],
                ['Ink cartridges', '6', '$35.00', '$210.00'],
                ['Desk organizers', '4', '$12.50', '$50.00'],
                ['Subtotal', '', '', '$540.00'],
                ['Delivery', '', '', 'Free (orders over $300)'],
                ['<b>Total due</b>', '', '', '<b>$540.00</b>'],
              ],
            },
          },
          'Payment is due within 30 days. A 2% discount applies to payments received within 10 days of the invoice date.',
        ],
        ja: [
          '請求書 — レイクビュー事務用品店',
          '請求書番号 7731　日付：3月3日　請求先：ペンバートン歯科医院（ハリス通り22番地）',
          'コピー用紙（箱）10個 ＝ 280ドル ／ インクカートリッジ 6個 ＝ 210ドル ／ デスク用整理トレー 4個 ＝ 50ドル ／ 小計 540ドル ／ 配送料：無料（300ドルを超えるご注文）／ お支払い総額 540ドル',
          'お支払い期限は30日以内です。請求日から10日以内にお支払いいただくと2％の割引が適用されます。',
        ],
      },
    ],
    qs: [
      {
        type: '推測',
        q: 'What is indicated about the order?',
        choices: ['It was delivered at no charge.', 'It includes a returned item.', 'It was placed online.', 'It must be paid in cash.'],
        a: 0,
        exp: '表の Delivery の欄が Free（300ドルを超える注文）。配送料がかからなかった。',
      },
      {
        type: '詳細',
        q: 'What will happen if Pemberton Dental Clinic pays the invoice by March 13?',
        choices: ['It will receive extra desk organizers.', 'It will pay a reduced amount.', 'It will avoid a delivery fee.', 'It will get a new invoice number.'],
        a: 1,
        exp: '請求日は3月3日。「請求日から10日以内の支払いは2％引き」なので、3月13日までに払えば金額が少なくなる。日付の計算が必要な問題。',
      },
    ],
  },

  {
    id: 'p7-s08',
    part: 7,
    group: 'single',
    title: '給湯室の改装（社内メモ）',
    docs: [
      {
        kind: 'memo',
        label: '社内メモ',
        head: 'MEMO',
        meta: [
          ['To', 'All staff'],
          ['From', 'Gerald Owusu, Office Manager'],
          ['Date', 'January 20'],
          ['Re', 'Kitchen renovation'],
        ],
        body: [
          'Starting next Monday, January 27, the staff kitchen on the fifth floor will be renovated. The work will take about two weeks. During this time, the kitchen will be completely closed.',
          'The new kitchen will have a larger refrigerator, a second microwave oven, and more seating. We are also adding a water dispenser so that employees no longer need to buy bottled water.',
          'While the work is in progress, a temporary coffee station will be set up in the fourth-floor lounge. Please remember to remove all personal items from the fifth-floor refrigerator by Friday, January 24. Anything left after that date will be thrown away.',
        ],
        ja: [
          '社内メモ　宛先：全社員　差出人：オフィスマネージャー　ジェラルド・オウス　日付：1月20日　件名：給湯室の改装',
          '来週月曜日の1月27日から、5階の社員用給湯室を改装します。工事は約2週間かかります。この間、給湯室は完全に閉鎖します。',
          '新しい給湯室には、より大きな冷蔵庫、2台目の電子レンジ、より多くの座席が入ります。ウォーターサーバーも設置するので、社員がペットボトルの水を買う必要はなくなります。',
          '工事の間、4階のラウンジに臨時のコーヒーコーナーを設けます。1月24日（金）までに、5階の冷蔵庫から私物をすべて取り出すのを忘れないでください。それ以降に残っている物は処分します。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'Why was the memo sent?',
        choices: ['To announce a temporary closure', 'To introduce a new office manager', 'To ask for suggestions', 'To report a broken appliance'],
        a: 0,
        exp: '第1段落で「改装のため約2週間、給湯室を完全に閉鎖する」と知らせている。',
      },
      {
        type: 'NOT',
        q: 'What is NOT mentioned as a feature of the new kitchen?',
        choices: ['More places to sit', 'An additional microwave', 'A dishwasher', 'A water dispenser'],
        a: 2,
        exp: '第2段落にあるのは、大きな冷蔵庫・2台目の電子レンジ（＝An additional microwave）・より多くの座席（＝More places to sit）・ウォーターサーバー。食器洗い機は出てこない。',
      },
      {
        type: '詳細',
        q: 'What are employees asked to do by January 24?',
        choices: ['Move to the fourth floor', 'Take their belongings out of a refrigerator', 'Buy bottled water', 'Sign up for a coffee station'],
        a: 1,
        exp: '「1月24日（金）までに5階の冷蔵庫から私物（personal items）を取り出して」。personal items が belongings に言い換えられている。',
      },
    ],
  },

  {
    id: 'p7-s09',
    part: 7,
    group: 'single',
    title: 'ホテルの会議・宴会プラン（ウェブページ）',
    docs: [
      {
        kind: 'web',
        label: 'ウェブページ',
        meta: [['URL', 'www.sunridgehotel.com/meetings']],
        head: 'Meetings and Events at the Sunridge Hotel',
        body: [
          'Located just ten minutes from Ashford International Airport, the Sunridge Hotel offers six meeting rooms that can hold from 10 to 200 guests. All rooms are equipped with high-speed Internet, projectors, and sound systems.',
          'Our event planners will help you with every detail, from arranging the room layout to planning meals. Groups that book ten or more guest rooms receive free use of a meeting room for one day.',
          'To check availability, complete the request form on this page. A planner will respond within one business day. For events with more than 100 guests, we recommend booking at least three months in advance.',
        ],
        ja: [
          'サンリッジ・ホテルでの会議とイベント',
          'アシュフォード国際空港からわずか10分のサンリッジ・ホテルには、10人から200人まで入れる会議室が6室あります。全室に高速インターネット、プロジェクター、音響設備がそろっています。',
          '当ホテルのイベントプランナーが、部屋のレイアウトから食事の計画まで、細部までお手伝いします。客室を10室以上ご予約の団体は、会議室を1日無料でご利用いただけます。',
          '空き状況の確認は、このページのリクエストフォームにご記入ください。1営業日以内にプランナーからご連絡します。100人を超えるイベントは、少なくとも3か月前のご予約をおすすめします。',
        ],
      },
    ],
    qs: [
      {
        type: '推測',
        q: 'What is suggested about the Sunridge Hotel?',
        choices: ['It is convenient for air travelers.', 'It recently opened.', 'It has a restaurant on the top floor.', 'It offers free airport shuttles.'],
        a: 0,
        exp: '「空港からわずか10分」とあるので、飛行機で来る人に便利だと分かる。(D)の送迎バスは本文に書かれていない。書かれていないことを「ありそう」で選ばないこと。',
      },
      {
        type: '詳細',
        q: 'How can a group get a meeting room at no charge?',
        choices: ['By booking three months ahead', 'By reserving a certain number of guest rooms', 'By ordering meals from the hotel', 'By using its own equipment'],
        a: 1,
        exp: '「客室を10室以上予約した団体は会議室を1日無料で使える」。ten or more guest rooms が a certain number of guest rooms に言い換えられている。(A)の3か月前は100人超のイベントへのおすすめで、無料とは関係ない。',
      },
      {
        type: '詳細',
        q: 'What is stated about the request form?',
        choices: ['It must be mailed to the hotel.', 'A response will be sent quickly.', 'It is only for groups of over 100 people.', 'It requires a deposit.'],
        a: 1,
        exp: '「フォームに記入すると、1営業日以内にプランナーが返事をする」。within one business day を quickly と言い換えている。',
      },
    ],
  },

  {
    id: 'p7-s10',
    part: 7,
    group: 'single',
    title: '研究開発センター開設（プレスリリース）',
    docs: [
      {
        kind: 'article',
        label: 'プレスリリース',
        head: 'Orbis Electronics Announces New Research Center',
        meta: [['Contact', 'Nadia Haddad, Public Relations']],
        body: [
          'SAN MATEO (October 15) — Orbis Electronics, a leading maker of household appliances, announced today that it will open a research and development center in Austin, Texas, next spring. — [1] —',
          'The center will focus on energy-saving technology for refrigerators, washing machines, and air conditioners. Orbis expects to hire about 120 engineers and researchers, many of whom will be recruited from local universities. — [2] —',
          '“Austin has a strong technology community and an excellent pool of young talent,” said Orbis CEO Martin Cole. “We are confident that this new center will help us develop products that are both more efficient and more affordable.” — [3] —',
          'Orbis currently operates research facilities in San Mateo and in Osaka, Japan. The company’s products are sold in more than 40 countries. — [4] —',
        ],
        ja: [
          'オービス・エレクトロニクス、新研究センターを発表（広報担当：ナディア・ハダッド）',
          'サンマテオ（10月15日）— 大手家電メーカーのオービス・エレクトロニクスは本日、来春テキサス州オースティンに研究開発センターを開設すると発表した。',
          'センターは、冷蔵庫・洗濯機・エアコンの省エネ技術に重点を置く。オービスは約120人の技術者と研究者を雇う予定で、その多くを地元の大学から採用する。同社はすでに地域の2つの大学と共同研究について話し合いを始めている。',
          '「オースティンには強い技術者のコミュニティと、優れた若い人材の層があります」とオービスのマーティン・コールCEOは述べた。「この新しいセンターが、より効率的で、より手ごろな製品の開発に役立つと確信しています。」',
          'オービスは現在、サンマテオと日本の大阪で研究施設を運営している。同社の製品は40か国以上で販売されている。',
        ],
      },
    ],
    qs: [
      {
        type: '目的・主題',
        q: 'What is the purpose of the press release?',
        choices: ['To introduce a new appliance', 'To announce a company expansion', 'To report annual sales results', 'To recruit students for an internship'],
        a: 1,
        exp: '新しい研究開発センターを開くという発表。会社の拡大（expansion）の告知。新製品の紹介ではない。',
      },
      {
        type: '推測',
        q: 'What is indicated about Orbis Electronics?',
        choices: ['Its headquarters will move to Austin.', 'It already has research facilities in other locations.', 'It sells products only in the United States.', 'It was founded by Martin Cole.'],
        a: 1,
        exp: '最終段落に「現在サンマテオと大阪で研究施設を運営している」。(C)は「40か国以上で販売」と矛盾。(A)本社移転、(D)創業者は書かれていない。',
      },
      {
        type: '同義語',
        q: 'In paragraph 3, the word “pool” is closest in meaning to',
        choices: ['supply', 'contest', 'pond', 'payment'],
        a: 0,
        exp: 'an excellent pool of young talent「優れた若い人材の層（集まり）」。ここでの pool は「（利用できる人や物の）集まり、蓄え」で supply が近い。「水たまり・池（pond）」はひっかけ。',
      },
      {
        type: '文挿入',
        q: INSERT_Q('The company has already begun discussions with two universities in the area about joint research projects.'),
        choices: POS,
        a: 1,
        exp: '挿入文は「地域の2つの大学と共同研究の話し合いを始めた」。「多くを地元の大学から採用する」と大学に触れた第2段落の後 [2] に置くと、大学つながりで自然に続く。',
      },
    ],
  },

  // ======================= 2文書（ダブルパッセージ） =======================
  {
    id: 'p7-d01',
    part: 7,
    group: 'double',
    title: 'セミナー日程とメール',
    docs: [
      {
        kind: 'schedule',
        label: '日程表',
        head: 'Greenfield Business Center — Seminar Schedule (September)',
        body: [
          {
            table: {
              head: ['Date', 'Seminar', 'Instructor', 'Room'],
              rows: [
                ['Sept. 4 (Thu.)', 'Social Media for Small Businesses', 'Laura Kim', 'A'],
                ['Sept. 11 (Thu.)', 'Basic Accounting Skills', 'Tom Becker', 'B'],
                ['Sept. 18 (Thu.)', 'Writing Effective Business E-mails', 'Hiro Tanaka', 'A'],
                ['Sept. 25 (Thu.)', 'Negotiation Techniques', 'Laura Kim', 'C'],
              ],
            },
          },
          'All seminars run from 6:30 to 8:30 P.M. Fee: $40 per seminar; $30 for Business Center members. Registration closes two days before each seminar.',
        ],
        ja: [
          'グリーンフィールド・ビジネスセンター — セミナー日程（9月）',
          '9月4日（木）中小企業のためのソーシャルメディア／ローラ・キム／A室 ・ 9月11日（木）経理の基礎／トム・ベッカー／B室 ・ 9月18日（木）効果的なビジネスメールの書き方／ヒロ・タナカ／A室 ・ 9月25日（木）交渉術／ローラ・キム／C室',
          'セミナーはすべて午後6時30分から8時30分まで。受講料：1回40ドル、ビジネスセンター会員は30ドル。申し込みは各セミナーの2日前に締め切ります。',
        ],
      },
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'info@greenfieldbc.org'],
          ['From', 'Carla Mendes'],
          ['Date', 'September 9'],
          ['Subject', 'Seminar registration'],
        ],
        body: [
          'Hello,',
          'I would like to register for the seminar on business e-mail writing. I am a member of the Business Center (membership number 2087). I also hoped to attend Ms. Kim’s seminar on social media, but I was traveling at the time, so I missed it. Will it be offered again later this year?',
          'Also, I may arrive about 15 minutes late because I work until 6:00 P.M. on the other side of the city. Is that acceptable?',
          'Thank you,<br>Carla Mendes',
        ],
        ja: [
          'こんにちは。',
          'ビジネスメールの書き方のセミナーに申し込みたいです。私はビジネスセンターの会員です（会員番号2087）。キムさんのソーシャルメディアのセミナーにも出たかったのですが、その時は出張中で参加できませんでした。今年中にまた開かれる予定はありますか？',
          'また、街の反対側で午後6時まで働いているため、15分ほど遅れて着くかもしれません。それでも大丈夫でしょうか？',
          'よろしくお願いします。カーラ・メンデス',
        ],
      },
    ],
    qs: [
      {
        type: '詳細',
        q: 'What is indicated about the seminars?',
        choices: ['They are held on weekends.', 'They each last two hours.', 'They are free for members.', 'They are all taught by the same instructor.'],
        a: 1,
        exp: '日程表に「すべて午後6時30分〜8時30分」とあるので各2時間。日付はすべて木曜で週末ではなく、会員も30ドルかかり、講師は3人いる。',
      },
      {
        type: '複数文書',
        q: 'On what date will Ms. Mendes most likely attend a seminar?',
        choices: ['September 4', 'September 11', 'September 18', 'September 25'],
        a: 2,
        exp: 'メールで「ビジネスメールの書き方のセミナー」に申し込むと書いている。日程表を見ると、Writing Effective Business E-mails は9月18日。2つの文書を合わせて答える問題。',
      },
      {
        type: '複数文書',
        q: 'How much will Ms. Mendes most likely pay for the seminar?',
        choices: ['$30', '$40', '$60', '$70'],
        a: 0,
        exp: 'メンデスさんは「ビジネスセンターの会員」だとメールに書いており、日程表によると会員の受講料は30ドル。',
      },
      {
        type: '複数文書',
        q: 'When was Ms. Mendes most likely traveling?',
        choices: ['On September 4', 'On September 11', 'On September 18', 'On September 25'],
        a: 0,
        exp: '「キムさんのソーシャルメディアのセミナーは出張中で出られなかった」。日程表で Social Media for Small Businesses（講師 Laura Kim）は9月4日。キムさんは25日も担当しているが、それは交渉術でまだ先の日付。',
      },
      {
        type: '詳細',
        q: 'What concern does Ms. Mendes mention?',
        choices: ['She may not arrive on time.', 'She cannot afford the fee.', 'She has lost her membership number.', 'The room may be too small.'],
        a: 0,
        exp: '「午後6時まで仕事なので15分ほど遅れるかもしれない」と心配している。',
      },
    ],
  },

  {
    id: 'p7-d02',
    part: 7,
    group: 'double',
    title: 'カヤックツアーの広告と口コミ',
    docs: [
      {
        kind: 'ad',
        label: '広告',
        head: 'Coastline Kayak Tours — Explore the beautiful Bayshore coast with our experienced guides!',
        body: [
          'Tour options:<br>• Sunrise Paddle (7:00–9:00 A.M.) — $45 per person<br>• Island Explorer (10:00 A.M.–2:00 P.M., lunch included) — $85 per person<br>• Sunset Paddle (5:30–7:30 P.M.) — $50 per person',
          'No experience is necessary. All equipment, including life jackets, is provided. Groups of six or more receive 10 percent off.',
          'Tours may be canceled in case of bad weather. In that case, you will receive a full refund or may choose another date.',
        ],
        ja: [
          'コーストライン・カヤックツアー — 経験豊富なガイドと美しいベイショアの海岸を探検しよう！',
          'ツアー：<br>• サンライズ・パドル（午前7時〜9時）1人45ドル<br>• アイランド・エクスプローラー（午前10時〜午後2時、昼食付き）1人85ドル<br>• サンセット・パドル（午後5時30分〜7時30分）1人50ドル',
          '経験は不要です。ライフジャケットを含め、道具はすべてご用意します。6人以上の団体は10％引きです。',
          '悪天候の場合、ツアーは中止になることがあります。その場合は全額返金するか、別の日をお選びいただけます。',
        ],
      },
      {
        kind: 'review',
        label: 'オンラインレビュー',
        head: '★★★★☆　Reviewed by Jonas Weber, June 22',
        body: [
          'My colleagues and I booked a tour as part of a team-building trip. There were eight of us, so we got a discount. Our guide, Melissa, was friendly and explained a lot about the local wildlife. We even saw a group of seals near the small island where we stopped for lunch.',
          'My only complaint is that the tour started 30 minutes late because the boat that brings the kayaks to the beach had engine trouble. Still, I would recommend this company to anyone visiting Bayshore.',
        ],
        ja: [
          '★4つ　ジョナス・ウェーバー（6月22日）',
          '同僚と、チームづくりの旅行の一環でツアーを予約しました。8人だったので割引を受けられました。ガイドのメリッサさんは親しみやすく、地元の野生動物についてたくさん説明してくれました。昼食で立ち寄った小さな島の近くでは、アザラシの群れまで見られました。',
          '唯一の不満は、カヤックを浜辺まで運ぶボートのエンジンが故障して、ツアーが30分遅れて始まったことです。それでも、ベイショアを訪れる人にはこの会社をおすすめします。',
        ],
      },
    ],
    qs: [
      {
        type: '詳細',
        q: 'What is stated about Coastline Kayak Tours?',
        choices: ['Participants need previous experience.', 'Equipment is provided to participants.', 'Tours run only in the morning.', 'Lunch is included in every tour.'],
        a: 1,
        exp: '広告に「ライフジャケットを含め道具はすべて用意する」。経験は不要で、夕方のツアーもあり、昼食付きはアイランド・エクスプローラーだけ。',
      },
      {
        type: '複数文書',
        q: 'Which tour did Mr. Weber most likely take?',
        choices: ['Sunrise Paddle', 'Island Explorer', 'Sunset Paddle', 'A private tour'],
        a: 1,
        exp: 'レビューに「昼食で立ち寄った小さな島」とある。広告で昼食付き（lunch included）なのはアイランド・エクスプローラーだけ。',
      },
      {
        type: '複数文書',
        q: 'What is suggested about Mr. Weber’s group?',
        choices: ['It paid a reduced price.', 'It canceled its first booking.', 'It included children.', 'It received a full refund.'],
        a: 0,
        exp: 'レビューに「8人だったので割引を受けた」、広告に「6人以上の団体は10％引き」。安い料金で参加した。全額返金は悪天候で中止になった場合の話で、このツアーは実施されている。',
      },
      {
        type: '詳細',
        q: 'What caused a delay?',
        choices: ['Bad weather', 'A problem with a boat', 'A late guide', 'Missing life jackets'],
        a: 1,
        exp: '「カヤックを運ぶボートのエンジンが故障して30分遅れた」。engine trouble が a problem with a boat に言い換えられている。',
      },
      {
        type: '詳細',
        q: 'What does Mr. Weber say about the guide?',
        choices: ['She was knowledgeable about animals in the area.', 'She arrived late.', 'She has worked there for many years.', 'She took photographs of the group.'],
        a: 0,
        exp: '「ガイドのメリッサさんは地元の野生動物についてたくさん説明してくれた」。the local wildlife が animals in the area に言い換えられている。',
      },
    ],
  },

  // ======================= 3文書（トリプルパッセージ） =======================
  {
    id: 'p7-t01',
    part: 7,
    group: 'triple',
    title: '求人情報・応募メール・面接の案内',
    docs: [
      {
        kind: 'web',
        label: 'ウェブページ（求人）',
        head: 'Halden Logistics — Careers',
        body: [
          '<b>Position:</b> Warehouse Shift Supervisor (Riverside Distribution Center)',
          '<b>Responsibilities:</b> supervise a team of 15 workers; create weekly work schedules; make sure safety rules are followed',
          '<b>Requirements:</b> at least three years of warehouse experience, including one year in a supervisory role; forklift certification; ability to work evening shifts (3:00–11:00 P.M.)',
          '<b>Preferred:</b> experience with WMS inventory software',
          'To apply, send a résumé and cover letter to hr@haldenlogistics.com by April 30.',
        ],
        ja: [
          'ハルデン・ロジスティクス — 採用情報',
          '職種：倉庫シフト主任（リバーサイド物流センター）',
          '業務：15人のチームの監督、毎週の勤務表の作成、安全規則が守られているかの確認',
          '必須条件：監督職1年を含む倉庫での経験3年以上、フォークリフトの資格、夕方のシフト（午後3時〜11時）に勤務できること',
          '歓迎条件：在庫管理ソフト WMS の使用経験',
          '応募は、履歴書とカバーレターを4月30日までに hr@haldenlogistics.com へお送りください。',
        ],
      },
      {
        kind: 'email',
        label: 'Eメール（応募）',
        meta: [
          ['To', 'hr@haldenlogistics.com'],
          ['From', 'Samuel Osei'],
          ['Date', 'April 22'],
          ['Subject', 'Application — Warehouse Shift Supervisor'],
        ],
        body: [
          'Dear Hiring Manager,',
          'I am writing to apply for the shift supervisor position at your Riverside Distribution Center. I have worked at Pinecrest Foods’ warehouse for five years, and for the past two years I have led a team of twelve workers on the night shift. I hold a current forklift certification.',
          'Although I have not used WMS software, I am familiar with a similar inventory program and am confident I could learn it quickly. My résumé and cover letter are attached.',
          'Sincerely,<br>Samuel Osei',
        ],
        ja: [
          '採用担当者様',
          'リバーサイド物流センターのシフト主任の職に応募いたします。私はパインクレスト・フーズの倉庫で5年間働いており、この2年間は夜勤で12人のチームを率いてきました。現在有効なフォークリフトの資格を持っています。',
          'WMS ソフトは使ったことがありませんが、似た在庫管理プログラムには慣れており、すぐに覚えられると確信しています。履歴書とカバーレターを添付します。',
          '敬具　サミュエル・オセイ',
        ],
      },
      {
        kind: 'email',
        label: 'Eメール（面接）',
        meta: [
          ['To', 'Samuel Osei'],
          ['From', 'Irene Walsh, Human Resources'],
          ['Date', 'May 6'],
          ['Subject', 'Interview'],
        ],
        body: [
          'Dear Mr. Osei,',
          'Thank you for your interest in Halden Logistics. We would like to invite you to an interview with Distribution Center Manager Paul Dimitrov. Would Tuesday, May 13, at 10:00 A.M. work for you? The interview will take place at the Riverside Distribution Center and will include a short tour of the facility.',
          'Please bring a copy of your forklift certificate. Let me know if the proposed time is not convenient, and we will find another date.',
          'Best regards,<br>Irene Walsh',
        ],
        ja: [
          'オセイ様',
          'ハルデン・ロジスティクスにご関心をお寄せいただきありがとうございます。物流センター長のポール・ディミトロフとの面接にお越しいただきたいと思います。5月13日（火）午前10時はご都合いかがでしょうか。面接はリバーサイド物流センターで行い、施設の簡単な見学も含みます。',
          'フォークリフトの資格証のコピーをお持ちください。ご提案の時間がご都合に合わなければお知らせください。別の日を調整します。',
          'よろしくお願いします。アイリーン・ウォルシュ',
        ],
      },
    ],
    qs: [
      {
        type: '詳細',
        q: 'What is a responsibility of the advertised position?',
        choices: ['Training new drivers', 'Preparing work schedules', 'Ordering supplies', 'Repairing forklifts'],
        a: 1,
        exp: '求人の Responsibilities に create weekly work schedules「毎週の勤務表を作る」。create が preparing に言い換えられている。',
      },
      {
        type: '複数文書',
        q: 'Which qualification does Mr. Osei lack?',
        choices: ['Supervisory experience', 'A forklift certification', 'Experience with a specific software program', 'Three years of warehouse experience'],
        a: 2,
        exp: '求人の歓迎条件は WMS ソフトの経験。オセイさんのメールに「WMS ソフトは使ったことがない」。ほかの条件（5年の経験・2年の監督経験・資格）は満たしている。',
      },
      {
        type: '複数文書',
        q: 'What is suggested about Mr. Osei’s application?',
        choices: ['It was submitted before the deadline.', 'It was sent to the wrong department.', 'It did not include a cover letter.', 'It was for a different location.'],
        a: 0,
        exp: '応募の締め切りは4月30日（求人）、オセイさんのメールは4月22日。締め切り前に応募している。カバーレターは添付済み。',
      },
      {
        type: '詳細',
        q: 'Who most likely is Mr. Dimitrov?',
        choices: ['A forklift instructor', 'Mr. Osei’s current supervisor', 'The manager of the Riverside Distribution Center', 'A human resources assistant'],
        a: 2,
        exp: '3つ目のメールに Distribution Center Manager Paul Dimitrov とあり、面接はリバーサイド物流センターで行う。同センターの責任者だと考えられる。',
      },
      {
        type: '詳細',
        q: 'What is Mr. Osei asked to bring to the interview?',
        choices: ['A list of references', 'Proof of a certification', 'A copy of his résumé', 'A completed application form'],
        a: 1,
        exp: '「フォークリフトの資格証のコピーを持ってきて」。a copy of your forklift certificate が proof of a certification に言い換えられている。',
      },
    ],
  },

  {
    id: 'p7-t02',
    part: 7,
    group: 'triple',
    title: 'フードフェスティバルの告知・日程・メール',
    docs: [
      {
        kind: 'notice',
        label: 'お知らせ',
        head: 'Millbrook Food Festival — Saturday, August 16, Millbrook Riverside Park, 11:00 A.M.–8:00 P.M.',
        body: [
          'Enjoy dishes from more than 30 local restaurants, live music, and cooking demonstrations by well-known chefs. Admission is free. Food tickets can be purchased at the entrance ($1 per ticket; most dishes cost 4 to 8 tickets).',
          'Volunteers are still needed! Volunteers receive a free festival T-shirt and 10 food tickets. To sign up, e-mail Grace Liu at volunteers@millbrookfest.org.',
        ],
        ja: [
          'ミルブルック・フードフェスティバル — 8月16日（土）ミルブルック・リバーサイド公園　午前11時〜午後8時',
          '30以上の地元レストランの料理、生演奏、有名シェフによる料理の実演をお楽しみください。入場は無料です。フードチケットは入口で購入できます（1枚1ドル、ほとんどの料理はチケット4〜8枚）。',
          'ボランティアを募集中です！ ボランティアにはフェスティバルのTシャツとフードチケット10枚を差し上げます。申し込みはグレース・リウ（volunteers@millbrookfest.org）までメールでどうぞ。',
        ],
      },
      {
        kind: 'schedule',
        label: '日程表',
        head: 'Cooking Demonstrations — Main Tent',
        body: [
          {
            table: {
              head: ['Time', 'Demonstration', 'Chef'],
              rows: [
                ['12:00 P.M.', 'Quick Summer Salads', 'Ana Costa (Green Leaf Café)'],
                ['2:00 P.M.', 'The Art of Grilling', 'Marcus Bell (Ember Steakhouse)'],
                ['4:00 P.M.', 'Homemade Pasta', 'Lucia Romano (Trattoria Lucia)'],
                ['6:00 P.M.', 'Desserts Without Sugar', 'Kenji Ito (Sweet Balance Bakery)'],
              ],
            },
          },
        ],
        ja: [
          '料理の実演 — メインテント',
          '正午 手早く作る夏のサラダ／アナ・コスタ（グリーンリーフ・カフェ）・ 午後2時 グリルの技／マーカス・ベル（エンバー・ステーキハウス）・ 午後4時 手作りパスタ／ルチア・ロマーノ（トラットリア・ルチア）・ 午後6時 砂糖を使わないデザート／ケンジ・イトウ（スイート・バランス・ベーカリー）',
        ],
      },
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'volunteers@millbrookfest.org'],
          ['From', 'Daniel Brooks'],
          ['Date', 'August 2'],
          ['Subject', 'Volunteering'],
        ],
        body: [
          'Hi Ms. Liu,',
          'I would like to volunteer at the food festival. I am available from the opening until 3:00 P.M. After that, I plan to stay and watch the pasta-making demonstration, since I’ve been a regular customer at that chef’s restaurant for years.',
          'I have experience working at events. Last year I helped with ticket sales at the Millbrook Book Fair, and I’d be happy to do something similar again.',
          'Best,<br>Daniel Brooks',
        ],
        ja: [
          'リウさん',
          'フードフェスティバルでボランティアをしたいです。開場から午後3時まで参加できます。その後は残ってパスタ作りの実演を見るつもりです。そのシェフのレストランに何年も通っているので。',
          'イベントで働いた経験があります。昨年はミルブルック・ブックフェアでチケット販売を手伝いました。また同じような仕事ができればうれしいです。',
          'よろしくお願いします。ダニエル・ブルックス',
        ],
      },
    ],
    qs: [
      {
        type: '詳細',
        q: 'What is indicated about the festival?',
        choices: ['Visitors must pay to enter.', 'It will take place over two days.', 'It will feature many restaurants.', 'It will be held indoors.'],
        a: 2,
        exp: '告知に「30以上の地元レストランの料理」。入場は無料（Admission is free）、開催は8月16日の1日だけ、会場は公園。',
      },
      {
        type: '詳細',
        q: 'What will volunteers receive?',
        choices: ['A cash payment', 'Free food tickets', 'A cookbook', 'Free parking'],
        a: 1,
        exp: '「ボランティアにはTシャツとフードチケット10枚」。選択肢にあるのはフードチケット。',
      },
      {
        type: '複数文書',
        q: 'Which chef does Mr. Brooks want to see?',
        choices: ['Ana Costa', 'Marcus Bell', 'Lucia Romano', 'Kenji Ito'],
        a: 2,
        exp: 'メールに「パスタ作りの実演を見たい」。日程表で Homemade Pasta（午後4時）の担当はルチア・ロマーノ。',
      },
      {
        type: '複数文書',
        q: 'What is suggested about Mr. Brooks?',
        choices: ['He has eaten at Trattoria Lucia many times.', 'He works at Ember Steakhouse.', 'He organized last year’s food festival.', 'He will volunteer until the festival ends.'],
        a: 0,
        exp: 'メールに「そのシェフのレストランに何年も通っている」。日程表から、パスタのシェフの店はトラットリア・ルチア。(D)は「午後3時まで」と矛盾、(C)昨年手伝ったのはブックフェア。',
      },
      {
        type: '推測',
        q: 'What task would Mr. Brooks most likely prefer?',
        choices: ['Selling food tickets', 'Cooking dishes', 'Playing music', 'Cleaning the park'],
        a: 0,
        exp: '「昨年はチケット販売を手伝った。同じような仕事をまたしたい」。フェスティバルでの似た仕事は、入口でのフードチケット販売。',
      },
    ],
  },

  {
    id: 'p7-t03',
    part: 7,
    group: 'triple',
    title: '太陽光パネルの記事・問い合わせ・診断書',
    docs: [
      {
        kind: 'article',
        label: '記事',
        head: 'Local Firm Brings Solar Power to Homes',
        body: [
          '(Clearwater Gazette, March 8) — Sunvale Energy, a Clearwater-based company founded in 2018, has installed solar panels on more than 2,000 homes in the region. Its newest service, SunShare, allows homeowners to rent panels for a monthly fee instead of buying them.',
          '“Many people like the idea of solar power but can’t afford the upfront cost,” said company president Rosa Delgado. Under SunShare, customers pay $79 a month, and Sunvale handles installation and repairs at no additional charge.',
          'Sunvale will hold free information sessions at the Clearwater Community Center on March 15 and March 29. Residents who attend can request a free assessment of whether their roof is suitable for solar panels.',
        ],
        ja: [
          '地元企業、家庭に太陽光発電を',
          '（クリアウォーター・ガゼット、3月8日）— 2018年創業、クリアウォーターに本社を置くサンベール・エナジーは、地域の2,000軒以上の住宅に太陽光パネルを設置してきた。最新のサービス「サンシェア」では、住宅所有者がパネルを買う代わりに月額料金で借りられる。',
          '「太陽光発電に関心はあっても、初期費用を払えない人が多いのです」と社長のローザ・デルガド氏は言う。サンシェアでは月79ドルを払えば、設置と修理はサンベールが追加料金なしで行う。',
          'サンベールは3月15日と3月29日に、クリアウォーター・コミュニティセンターで無料の説明会を開く。参加した住民は、自宅の屋根が太陽光パネルに適しているかの無料診断を申し込める。',
        ],
      },
      {
        kind: 'email',
        label: 'Eメール',
        meta: [
          ['To', 'Rosa Delgado'],
          ['From', 'Peter Lang'],
          ['Date', 'March 30'],
          ['Subject', 'SunShare'],
        ],
        body: [
          'Dear Ms. Delgado,',
          'I attended your information session at the community center yesterday and found it very helpful. I am interested in SunShare, but I have one question. My house has a small roof, and I am not sure it can hold enough panels to make a difference in my electricity bill.',
          'I filled out the assessment request form at the session. When can I expect to hear about the results?',
          'Sincerely,<br>Peter Lang',
        ],
        ja: [
          'デルガド様',
          '昨日コミュニティセンターでの説明会に参加し、とても参考になりました。サンシェアに関心がありますが、1つ質問があります。私の家は屋根が小さく、電気代に差が出るほどのパネルを載せられるのか分かりません。',
          '説明会で診断の申込書に記入しました。結果はいつごろ分かりますか？',
          '敬具　ピーター・ラング',
        ],
      },
      {
        kind: 'form',
        label: '診断書',
        head: 'Sunvale Energy — Roof Assessment Report',
        body: [
          {
            table: {
              head: ['Item', 'Details'],
              rows: [
                ['Customer', 'Peter Lang, 14 Birch Lane, Clearwater'],
                ['Assessment date', 'April 4'],
                ['Roof area suitable for panels', '18 square meters'],
                ['Recommended number of panels', '8'],
                ['Estimated reduction in electricity bill', '35–40%'],
              ],
            },
          },
          '<b>Assessor’s comments:</b> Although the roof is small, it faces south and receives direct sunlight most of the day, so the panels should perform well. A tree on the east side may need trimming.',
          '<b>Next step:</b> Contact our office at 555-0142 to schedule installation.',
        ],
        ja: [
          'サンベール・エナジー — 屋根診断書',
          'お客様：ピーター・ラング（クリアウォーター、バーチ通り14番地）／診断日：4月4日／パネルに適した屋根の面積：18平方メートル／推奨パネル枚数：8枚／電気代の削減見込み：35〜40％',
          '診断者のコメント：屋根は小さいものの南向きで、1日の大半は直射日光が当たるため、パネルは十分に機能するはずです。東側の木は剪定が必要かもしれません。',
          '次の手順：設置の日程を決めるため、当社（555-0142）までご連絡ください。',
        ],
      },
    ],
    qs: [
      {
        type: '詳細',
        q: 'According to the article, what is an advantage of SunShare?',
        choices: ['Customers do not have to pay for repairs.', 'Customers own the panels after one year.', 'It is available nationwide.', 'It includes a free electricity meter.'],
        a: 0,
        exp: '記事に「月79ドルで、設置と修理はサンベールが追加料金なしで行う」。修理代を払わなくてよいのが利点。',
      },
      {
        type: '複数文書',
        q: 'When did Mr. Lang most likely attend an information session?',
        choices: ['On March 8', 'On March 15', 'On March 29', 'On March 30'],
        a: 2,
        exp: 'ラングさんのメールは3月30日付けで「昨日、説明会に参加した」。記事によると説明会は3月15日と29日なので、参加したのは29日。',
      },
      {
        type: '詳細',
        q: 'What is Mr. Lang concerned about?',
        choices: ['The size of his roof', 'The monthly fee', 'The installation date', 'The location of the community center'],
        a: 0,
        exp: '「屋根が小さく、十分なパネルを載せられるか分からない」と書いている。',
      },
      {
        type: '同義語',
        q: 'In the report, the word “perform” is closest in meaning to',
        choices: ['function', 'entertain', 'appear', 'practice'],
        a: 0,
        exp: 'the panels should perform well「パネルはよく〜するはず」。機械や装置について使う perform は「機能する、性能を発揮する」で function が近い。「演じる・上演する」の意味ではない。',
      },
      {
        type: '複数文書',
        q: 'What is suggested about Mr. Lang’s house?',
        choices: ['Its roof gets a lot of sunlight.', 'It needs a new roof.', 'It is located next to the community center.', 'It already has solar panels.'],
        a: 0,
        exp: '診断書に「南向きで、1日の大半は直射日光が当たる」。屋根は小さいという彼の心配に対し、日当たりがよいので問題ないという結果になっている。',
      },
    ],
  },
];
