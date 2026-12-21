// 取材記事と番組の対応表。日付は動画の公開日と記事の日付を混同しない。
const wp='https://ohnan-allnight.com/', tour='https://ohnan-kanko.com/ohnanpost/';
const insta=name=>'https://www.instagram.com/'+name+'/';
const origins=wp+'ohnanオールナイトはじめました/', summer=wp+'お久しぶりです。ohnanオールナイトです。/';
const archives=[
 ['qq1HIZ4bQoo','やまんば祭り2024【アフタートーク】','festival','summer'],
 ['YEf3NhqKllU','やまんば祭り、司会の相談を生配信で','festival','summer'],
 ['Um88U_OjBn8','Vol.65　日和人と、日和の話をしよう','hiwa','hiwa'],
 ['sdY0vi-KMCE','Vol.63 「断れない男」日高健吾さん','hidaka','hidaka'],
 ['E5kS2vADL-M','Vol.52　多様性と田舎暮らし。ふじやさん','fujiya','fujiya'],
 ['ukxN9qO0r5c','Vol.30　番組の準レギュラー、寺井先生','terai','terai'],
 ['oDnJeIh-4GA','初めての記者会見。おおなんきらりエネルギー','','energy']
].map(([id,title,image,story])=>({id,title,image,story,key:'archive',source:'Ohnanオールナイト'}));
const accounts=[
 ['ohnantown','邑南町'],['ohnan_kanko','邑南町観光協会'],['yamanbanosato','やまんばの里 矢上'],['kouboku_park','香木の森・霧の湯'],
 ['yamanba_matsuri','やまんば祭り'],['ekimizuho_sancyokumizuho','道の駅 邑南の里'],['pond.okumuradining','ダイニング POND'],['ajitei.okami','味亭石見'],
 ['mizuho_highland','瑞穂ハイランド'],['ohnan.seishonenryokomura','邑南町青少年旅行村'],['satoyamaitalian_ajikura','里山イタリアン AJIKURA']
];
const localVideos={qq1HIZ4bQoo:'festival','8HekOa1sxow':'special','F8dW2i6-psQ':'abel','1rMqrhI1F6Q':'kagura'};
const pressLinks=[
  {key:'press',source:'TSKさんいん中央テレビ',title:'邑南町の愛香園で進む、お正月の門松づくり',date:'2026-12-11',url:'https://www.fnn.jp/articles/-/1169886'},
  {key:'press',source:'BSS山陰放送',title:'宇都井駅にともる、住民とつくる里山の灯り',date:'2026-11-21',url:'https://newsdig.tbs.co.jp/articles/bss/3103293?display=1'},
  {key:'press',source:'BSS山陰放送',title:'INAKAイルミを支える、大学生や移住者たち',date:'2025-12-30',url:'https://newsdig.tbs.co.jp/articles/-/2319308?display=1'}
];
// 2026年12月21日（日本時間）に各リンク先で確認。date は発信日。更新された同一URLには古い要約を付けない。
const edition='2026-12-21';
const municipal='https://www.town.ohnan.lg.jp/soshiki/';
const briefs=[
 {slug:'ohnansho-illust',key:'town',source:'邑南町',date:'2026-12-16',url:municipal+'10/10117.html',topic:'暮らし',
  title:'オオナン・ショウに新イラスト11種類が追加',summary:'町の公式キャラクター「オオナン・ショウ」に、神楽やご飯を食べる姿、桜、スキー、稲束など11種類の新規デザインが登場。町のホームページからダウンロードして利用できます。'},
 {slug:'soba',key:'press',source:'TSKさんいん中央テレビ',date:'2026-12-11',url:'https://www.fnn.jp/articles/-/1169861',clip:'rWtUviFwxo4',topic:'食・人',
  title:'井原のそば打ち、９年の活動に奨励賞',summary:'町内産のそばを、子どもや海外からの留学生と一緒に打つ。食と農業の面白さを伝えてきた井原そばづくり同好会が、県民いきいき活動奨励賞を受けました。'},
 {slug:'line',key:'town',source:'邑南町',date:'2026-12-11',url:municipal+'3/10094.html',topic:'暮らし',
  title:'町の公式LINEが変わります。ごみ通知は再設定を',summary:'12月15日（火）正午にメニューを一新。ごみ通知を利用中の方は、正午以降に「ごみ出し情報」から「ごみリマインダー」を選んで再設定してください。'},
 {slug:'bamboo',key:'press',source:'TSKさんいん中央テレビ',date:'2026-12-11',url:pressLinks[0].url,clip:'0EWbQ9z_GA8',topic:'季節',
  title:'愛香園で迎春の門松づくりが最盛期に',summary:'町内の障害者支援施設「愛香園」で、新しい年を迎える準備が進んでいます。地元局が門松づくりの様子を映像で伝えました。'},
 {slug:'outside',key:'voices',source:'note · 白石絢也',date:'2026-12-11',url:'https://note.com/spred/n/nf5cfcce44bd6',topic:'まちづくり',
  title:'町の外で受けた刺激を、誰かに話してみる',summary:'別の土地で出会った人や出来事から、何を持ち帰るか。白石絢也さんが、町の外に出ることと、自分たちの活動を外に向けて語ることの両方から、まちづくりを考えます。'},
 {slug:'coordinator',key:'voices',source:'note · 白石絢也',date:'2026-12-03',url:'https://note.com/spred/n/nc4cd25ee1dbe',topic:'学校',
  title:'石見養護学校と町をつなぐ、コーディネーターの仕事',summary:'学校と地域の人が出会うとき、間に立つ人には何が見えるのか。白石絢也さんが、地域連携コーディネーターの視点から教育と町の関わりを綴っています。'},
 {slug:'run',key:'voices',source:'note · まっぴん',date:'2026-12-01',url:'https://note.com/cozy_cosmos8647/n/n8a45eaf1d16a',topic:'旅',
  title:'邑南町から江の川へ。ひとりで走った100キロ',summary:'同じ道を車で通るときも、走った日の記憶がよみがえる。まっぴんさんが、邑南町から江の川へと自分の足でたどった道を振り返ります。'},
 {slug:'farm',key:'town',source:'邑南町',date:'2026-12-11',url:municipal+'7/1105.html',topic:'農業',
  title:'中山間地域で農業を続けるための支援制度',summary:'町が中山間地域等直接支払制度のページを更新。2025年度に始まった第６期の内容や実施状況を確認できます。'},
 {slug:'twenty',key:'town',source:'邑南町',date:'2026-12-10',url:municipal+'21/9728.html',topic:'行事',
  title:'年明け１月３日、元気館で「はたちを祝う式典」',summary:'2027年１月３日（日）は午前10時受付、11時開式。対象の方は案内文が手元になくても参加でき、家族はアリーナ２階から見学できます。',end:'2027-01-03'},
 {slug:'work',key:'town',source:'邑南町',date:'2026-12-08',url:municipal+'7/1005.html',topic:'仕事',
  title:'町内の求人を更新。12月24日は２会場で職業相談',summary:'12月24日（木）の出張相談は元気館で10時から11時半、口羽公民館で13時から14時半。仕事を探す人も、働き手を探す人も利用できます。',end:'2026-12-24'},
 {slug:'yakami',key:'school',source:'矢上高校',date:'2026-12-08',url:'https://www.yakami.ed.jp/news/news-sangyo/3278',topic:'学校',
  title:'矢上高校の２年生、広島でものづくりの現場へ',summary:'産業技術科の生徒が12月３日と４日に広島を訪問。広島工業大学や造幣局広島支局などで、進路を考える手がかりを探しました。'},
 {slug:'learning',key:'town',source:'邑南町教育委員会',date:'2026-12-07',url:'https://www.town.ohnan.lg.jp/site/kosodate/9949.html',topic:'教育',
  title:'邑南町の学校はこれからどうなる？ 学びの再編基本方針を公表',summary:'教育委員会が学校づくりの指針と町民からの意見、講師の回答を公開しました。寄せられた声は、今後の実施計画づくりに生かされます。'},
 {slug:'forest',key:'tourism',source:'邑南町観光協会',date:'2026-12-06',url:tour+'2335',topic:'おでかけ',ig:'yamanbanosato',event:true,
  title:'12月13日から、香木の森と霧の湯に冬の灯り',summary:'香木の森公園といわみ温泉 霧の湯で、2027年２月末まで17〜21時に点灯予定。天候による変更は「やまんばの里 矢上」のInstagramで確認できます。',end:'2027-02-28'},
 {slug:'rail',key:'bssVideo',source:'BSS テレポート山陰',date:'2026-12-02',url:'https://www.youtube.com/watch?v=6YK4NKaSudA',id:'6YK4NKaSudA',topic:'羽須美・宇都井',story:'uzui',
  title:'三江線廃止から８年半。宇都井の冬',summary:'11月、旧宇都井駅を照らした「INAKAイルミ」。三江線の廃止後も人が集う夜と、沿線の日常を支える代替バスの行方を、BSSが取材しました。'},
 {slug:'winter',key:'town',source:'邑南町',date:'2026-11-20',url:municipal+'4/9959.html',topic:'暮らし',
  title:'町の「あったか応援燃料券」、利用期間は２月末まで',summary:'燃料券は2026年12月１日から2027年２月28日まで利用できます。対象世帯や指定販売店は町の案内とチラシをご確認ください。',end:'2027-02-28'},
 {slug:'persimmon',key:'note',source:'邑南町地域おこし協力隊',date:'2026-11-17',url:'https://note.com/ohnan_okoshi/n/n721445997b8a',topic:'移住・暮らし',story:'market',
  title:'干し柿づくりに初挑戦。雨の日に、何が起きた？',summary:'地域おこし協力隊の小松さんが、町の人に教わった干し柿づくりをnoteに記録。雨の日に室内に移した柿にカビが生えた経験まで、季節の手仕事の難しさが伝わります。'}
];
const stories=[
 {slug:'start',category:'人・仕事',area:'矢上',image:'hosts',title:'町のふたりが、昼ごはんのついでにラジオを始めた日。',
 text:['「オールナイト」という名前の番組は、昼ごはんの席で生まれました。2021年2月。矢上高校の「はばたき講座」で３年生に仕事や町のことを話したあと、小泉篤と武田正文は、近くのポンドに立ち寄りました。','そこで小泉が開いたのが、音声で話せるアプリ、Clubhouse。まずは10回続けようと始めたふたりは、町の人にもっと聴いてもらおうとFacebookへ。過去の放送も探せるようにと、やがてYouTubeへ移ります。','転機は１周年。次のゲストを友だちに紹介してもらうようになって、よく知っているつもりの町から、初めて聞く話が次々と届きました。今夜は、誰の話から聴いてみますか。'],
 links:[['番組誕生の記録',origins],['矢上高校ニュースレター','https://www.yakami.ed.jp/school/teikikannkoubutsu/newsletter/'],['小泉篤と武田正文の自己紹介',wp+'aboutus/'],['舞台になったダイニング POND',tour+'446'],['PONDのInstagram',insta('pond.okumuradining')]],videos:['8HekOa1sxow','ukxN9qO0r5c'],next:'hidaka'},
 {slug:'ajitei',category:'食・お店',area:'矢上',image:'food3',title:'石見ポーク、どう食べる？ 矢上の「味亭石見」で選ぶ三通り。',
 text:['矢上でお昼を食べようと店に入り、石見ポークに決める。ところが、味亭石見ではそこからもうひとつ、選ぶ楽しみが待っています。','ソテー、焼肉、とんかつ。同じ石見ポークでも、肉に直接焼き色をつけるか、さくっとした衣で包むかで、ごはんの進む理由が違ってきます。石見和牛の定食もあるので、ふたりで別々の皿を頼んでみるのもよさそうです。','場所は邑南町矢上167-9。写真はお店の料理の一例です。ランチの営業日や、今日のお店の様子は女将さんの発信からどうぞ。'],
 credit:'邑南町観光協会',links:[['味亭石見の案内',tour+'311'],['お店のInstagram',insta('ajitei.okami')]],next:'market'},
 {slug:'uzui',category:'おでかけ',area:'羽須美・宇都井',image:'lights',title:'116段の階段の先へ。列車が去っても、人が集まる宇都井駅。',
 text:['地上約20メートル。116段の階段を上った先にホームがある旧宇都井駅は、「天空の駅」と呼ばれてきました。2018年に三江線が廃止されたあと、2021年に駅は鉄道公園として再出発します。','列車が走っていたころから続く光のイベント、INAKAイルミ。田んぼに水が入るころだけ見られる、上下さかさまの駅。訪れる季節で、同じ駅がまったく違う姿になります。','通ううちに、トロッコの運行を支える側に加わった人もいます。観光庁のインタビューでは、その人がなぜ邑南町へ何度も帰ってくるのかを読めます。ホームへの立ち入りはイベント日に限られるため、訪問前には江の川鐵道の案内を確認してください。'],
 credit:'江の川鐵道（INAKAイルミ）',links:[['宇都井駅公園・360度の眺め','https://gounokawa.com/uzui/'],['トロッコの運行と予約','https://gounokawa.com/'],['イルミを支える人たち｜BSS山陰放送',pressLinks[2].url],['町に通う人のインタビュー｜観光庁','https://www.mlit.go.jp/kankocho/anewhometown/story/08/']],videos:['vv8uPZPIf5g','6YK4NKaSudA'],next:'view'},
 {slug:'summer',category:'祭り・文化',area:'矢上',image:'festival',title:'やまんば祭りの司会、どうする？ 本番の前と後を聴き比べる。',
 text:['矢上に伝わるのは、心やさしいやまんばの物語。その伝説から生まれた祭りで、2024年8月11日、小泉と武田のふたりが司会を務めました。','祭りの前には、どうしようかと相談する様子をそのまま配信。本番を終えたあとには、あらためてマイクの前に座りました。ほとんど打ち合わせをしなかったというふたりの息がどこで合ったのか、２本続けてお楽しみください。'],
 credit:'Ohnanオールナイト・2024年の映像より',links:[['司会を終えたふたりの記録',summer],['祭りの由来｜邑南町観光協会',tour+'874'],['やまんば祭りのInstagram',insta('yamanba_matsuri')]],videos:['YEf3NhqKllU','qq1HIZ4bQoo'],next:'kagura'},
 {slug:'view',category:'おでかけ',area:'矢上',image:'cloud',title:'雲の下には、いつもの田んぼ。於保知盆地展望台から町を見る。',
 text:['矢上の家や田んぼのあいだを走っていると、道が曲がるたびに景色が変わります。その道を少し高いところから見渡せるのが、標高約400メートルの於保知盆地展望台です。','春の緑、秋の田んぼ、冬の雪。気象条件がそろえば、白い雲で一面が覆われることもあります。町に住む人と一緒なら、「うちはあのあたり」と指をさしてもらってください。風景の中に、誰かの暮らしが見えてきます。'],
 credit:'邑南町観光協会',links:[['展望台の所在地とアクセス',tour+'840']],next:'waterfall'},
 {slug:'market',category:'暮らし',area:'瑞穂・下田所',image:'station',title:'道の駅に並ぶ「秋の手しごと」。作る人の話から、おみやげを選ぶ。',
 text:['下田所にある「道の駅 邑南の里」。大きな屋根の下、建物の真ん中には、地元の野菜や特産品が並ぶ産直市があります。','地域おこし協力隊の小松日彩さんがnoteに書いたのは、地元の人に干し柿づくりを教わった秋のこと。皮をむいて吊るしたあと、雨が降って、思わぬところでつまずいたそうです。','柿、栗、柚子。旬をどうやって次の季節へ残すのか。手を動かした人の記録を読んでから、売り場をもう一周してみませんか。'],
 credit:'しまね観光ナビ（島根県観光連盟）',links:[['小松さんの手しごとの記録｜note','https://note.com/ohnan_okoshi/n/n721445997b8a'],['道の駅の施設案内','https://www.kankou-shimane.com/destination/75875'],['産直市のInstagram',insta('ekimizuho_sancyokumizuho')]],next:'ajitei'},
 {slug:'kagura',category:'祭り・文化',area:'石見',image:'kagura',title:'神楽の夜、誰を迎えるのか。舞台から、一歩奥へ。',
 text:['面の表情、きらびやかな衣裳、太鼓の音。邑南町の公式映像で石見神楽を見たら、今度は、何のために人が集まるのかをたどってみましょう。','石見地方に伝わる大元神楽は、地域の守り神である大元神をまつるもの。邑南町観光協会の解説では、神を迎え、人がともに過ごし、五穀豊穣を願う営みが紹介されています。映像の石見神楽と、土地に根づいた大元神楽。それぞれの入り口を並べました。'],
 credit:'邑南町公式YouTube',links:[['大元神楽とは｜邑南町観光協会',tour+'878'],['邑南町の祭りと神楽',tour+'category/matsurikagura'],['ガイド　邑南町の年間イベントと祭り｜春のしだれ桜から冬のイルミネーションまで',wp+'blog/events/']],videos:['1rMqrhI1F6Q'],next:'summer'},
 {slug:'hidaka',category:'人・仕事',area:'邑南町',image:'hidaka',title:'「断れない男」が、みんなに頼みたいこと。日高健吾さんの回。',
 text:['日高健吾さんが番組に寄せた自己紹介は、驚くほど短いものでした。自分は人からの頼みを断れない。だから自分が何かをお願いしたときには、みなさんも助けてほしい、と。','人に頼られる人が、人を頼るにはどうしたらいいのか。そんな問いをそばに置いて、Vol.63をどうぞ。'],
 links:[['ゲスト紹介｜日高健吾さん',wp+'kegohidaka/']],videos:['sdY0vi-KMCE'],next:'fujiya'},
 {slug:'fujiya',category:'暮らし',area:'邑南町',image:'fujiya',title:'顔が見える町で、自分らしく暮らす。ふじやさんと考える多様性。',
 text:['Vol.52のゲストは、島根のちょっこしLGBTQ相談室のふじやさん。番組に寄せた言葉では、ゲスト一人ひとりの異なる才能に目を向けています。','小さな町で暮らすことと、自分らしくいられること。知り合いが多いからこそ話せることもあれば、知り合いには話しづらいこともある。あなたの近くではどうでしょう。'],
 links:[['ゲスト紹介｜ふじやさん',wp+'fujiya/']],videos:['E5kS2vADL-M'],next:'hiwa'},
 {slug:'hiwa',category:'人・仕事',area:'日和',image:'hiwa',title:'同じ町にも、別のチャンネル。日和人とつながった夜。',
 text:['OhnanオールナイトのVol.65に登場したのは日和人。町全体を見渡すカメラを、ひとつの地区にぐっと近づけると、どんな人や景色が映るでしょう。','番組で出会ったあとは、日和人チャンネルにも立ち寄ってみてください。日和から町を見る、もうひとつの入り口です。'],
 links:[['ゲスト紹介｜日和人',wp+'hiwa/'],['日和人チャンネル','https://www.youtube.com/channel/UCPv4YkEptGPoEjw9izxIeag']],videos:['Um88U_OjBn8'],next:'terai'},
 {slug:'terai',category:'人・仕事',area:'邑南町',image:'terai',title:'カメラのこちら側にも仲間がいる。準レギュラーの寺井先生。',
 text:['毎回顔を合わせるふたりの周りには、配信やイベントの準備を手伝う仲間がいます。番組が準レギュラーとして紹介するのが、寺井先生です。','いつか町でフェスを開きたい。そんな大きな話も、誰かと一緒なら口にできる。Vol.30と、番組を始めた頃の記録をあわせてどうぞ。'],
 links:[['寺井先生の紹介',wp+'terai/'],['フェスの夢を綴った記事',origins]],videos:['ukxN9qO0r5c'],next:'start'},
 {slug:'energy',category:'暮らし',area:'邑南町役場',image:'special',title:'町の電気の話を、記者席と町のカメラから見てみる。',
 text:['「おおなんきらりエネルギー株式会社」の記者会見に、Ohnanオールナイトがメディアとして参加しました。役場へ出かけたふたりにとって、初めての記者会見です。','同じゼロカーボンシティをテーマに、町が作った映像が「邑南ものがたり」第三話。現場に入った番組のカメラと、町が住民に向けて作った物語を見比べられます。'],
 credit:'Ohnanオールナイト（番組イメージ）',links:[['ロケの記録',wp+'kirari/'],['町公式YouTubeの案内','https://www.town.ohnan.lg.jp/soshiki/3/1493.html']],videos:['oDnJeIh-4GA','L7zQB7waS4g'],next:'hiwa'},
 {slug:'waterfall',category:'おでかけ',area:'瑞穂・布施',image:'waterfall',title:'赤馬滝なのに、伝説の主人公は牛？ 布施の森を歩く。',
 text:['布施の森に流れる、高さ約15メートルの赤馬滝。名前には「馬」とありますが、町の観光協会が紹介する由来に登場するのは、赤い毛の牛です。','滝を間近で眺められる散策路があります。木々の向こうから水音が聞こえてきたら、昔の人がこの場所でどんな話を語ったのか、想像してみてください。'],
 credit:'邑南町観光協会',links:[['赤馬滝の案内とアクセス',tour+'842']],next:'view'},
 {slug:'kouboku',category:'食・お店',area:'矢上',image:'veggies',title:'香木の森で、お皿いっぱいに地元の野菜を。',
 text:['香木の森を訪ねたら、食事は「こうぼく野菜や」で。石見の野菜や石見ポークを使った料理が並びます。','曜日や時間帯によって定食とバイキングの営業が分かれています。食べたいものと訪れる日が決まったら、お店の案内を見ておきましょう。温泉や公園の近況もInstagramで確かめられます。'],
 credit:'邑南町観光協会',links:[['食事と営業日の案内',tour+'1993'],['香木の森・霧の湯のInstagram',insta('kouboku_park')]],next:'ajitei'}
];
const linkedVideos=[
  ['8HekOa1sxow','Ohnanオールナイト【特別編】','Ohnanオールナイト','2026-07-09'],
  ['1rMqrhI1F6Q','島根県邑南町 伝統ある郷土芸能「石見神楽」','邑南町公式YouTube','2023-04-01'],
  ['L7zQB7waS4g','邑南ものがたり 第三話「ゼロカーボンシティ邑南町」','邑南町公式YouTube','2023-04-21']
].map(([id,title,source,date])=>({id,title,source,date,key:source==='Ohnanオールナイト'?'show':'townVideo'}));
const guestsVideo={id:'vv8uPZPIf5g',title:'作木口駅トロッコの魅力深掘り！ インターンスタッフと発掘する小さな旅！',source:'江の川鐵道チャンネル',key:'partner',story:'uzui'};

