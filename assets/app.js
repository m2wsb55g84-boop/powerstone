{
/* ===== ご相談フォームの送り先（Formspree などのURLを入れると受付開始。空なら「準備中」） ===== */
const FORM_ENDPOINT="";
const SHOP_URL=""; /* 石屋のURLが決まったらここに */
const SHOP_NAME="石屋（準備中）"; /* 店名が決まったらここに */

const JK=[
 {k:"甲",y:"きのえ",g:"陽木",sym:"樹木・大木",kw:"向上心・まっすぐ・素直・成長",nat:"天に向かってまっすぐ伸びる大木。向上心があり、決めたら一直線。素直で、曲がったことが嫌いな人。",tt:"甲木参天",tj:"甲は、天までとどくほどの大きな木。",st:"翡翠",col:"緑",sd:"古来、強い護符や魔除けとされてきた石。中国では五徳（仁・義・礼・智・勇）を高める石として大切にされ、理想や夢を実現する力をくれると言われます。",c:["#7fd39a","#1d5a3a"]},
 {k:"乙",y:"きのと",g:"陰木",sym:"草・花・蔦",kw:"柔軟・健気・協調性・粘り強さ",nat:"縦にも横にも伸びる草花。健気な頑張り屋で、花を咲かせて周りを楽しませる。踏まれても生える、逆境に強い人。",tt:"乙木雖柔",tj:"乙は、やわらかな草花。けれど、かたい土さえ割って伸びる力を持つ。",st:"アベンチュリン",col:"緑",sd:"森林浴のような、ナチュラルなエネルギーのグリーンの石。頑張りすぎて疲れたときに心身をゆるめ、家庭や人間関係をおだやかにすると言われます。",c:["#9fe0a8","#2d6a45"]},
 {k:"丙",y:"ひのえ",g:"陽火",sym:"太陽・光",kw:"明るさ・楽天的・華やか・人気者",nat:"空に輝く太陽。明るく楽天的で、気持ちの切り替えが早い。人が集まるにぎやかな場所が好きな人気者。",tt:"丙火猛烈",tj:"丙は、まじりけのない陽の火。霜や雪にも負けない勢い。",st:"サンストーン",col:"オレンジ",sd:"ギリシャでは古くから「太陽の石」「勝利の石」。新しい可能性に向かって動くときに、リーダーシップや決断力を生むと言われます。",care:"水・塩・日光など、苦手なものがない丈夫な石です。",c:["#ffc68a","#a8471c"]},
 {k:"丁",y:"ひのと",g:"陰火",sym:"灯火・月・星",kw:"繊細・内なる情熱・集中力・神秘",nat:"暗い部屋を照らす灯火、月や星。控えめで慎重に見えて内に情熱を秘め、一度火がつくと燃やしきる集中力を持つ人。",tt:"丁火柔中",tj:"丁は、やわらかで、ほどよい火。内側があかるく、まわりとやさしくとけあう。",st:"ガーネット",col:"赤",sd:"熟したざくろのような真紅の石。身体の芯から温めて新しい活力をくれ、冬の時代が春に変わるような前向きな変化をもたらすと言われます。",care:"塩分に弱い石です。塩での浄化は避けましょう。",c:["#e2606a","#5a0f1a"]},
 {k:"戊",y:"つちのえ",g:"陽土",sym:"山・岩",kw:"信念・忍耐・安定・頼られる",nat:"動かない大きな山。信念が固く、忍耐強い。「この人に相談すれば大丈夫」と思わせる安心感を持つ人。",tt:"戊土固重",tj:"戊は、かたく、どっしりとした土。かたよらず正しく、すべての命をささえる。",st:"ジャスパー",col:"茶",sd:"大地が持つ、どっしりとしたエネルギーの石。周りに左右されない自分をつくる土台となり、現実の問題としっかり向き合えるよう導くと言われます。",care:"水・塩・日光にも強い丈夫な石です。",c:["#d09a68","#5a3218"]},
 {k:"己",y:"つちのと",g:"陰土",sym:"田園・大地",kw:"愛情深さ・努力家・多芸多才・順応性",nat:"作物を育てる田園の大地。深い愛情で人を包み、種をまけば実らせる努力家。順応性が高く、決めたことは最後までやり抜く人。",tt:"己土卑湿",tj:"己は、低くしめった土。かたよらず、あらゆるものをたくわえる。",st:"シトリン",col:"黄",sd:"富貴と繁栄、人間関係を豊かにする「豊穣のクリスタル」。昔から商売繁盛の石とされ、エネルギーを循環させると言われます。",care:"直射日光に弱い石です。日光浴は短めにしましょう。",c:["#ffe59a","#b8801c"]},
 {k:"庚",y:"かのえ",g:"陽金",sym:"刀・鉱石",kw:"負けず嫌い・ストイック・正義感・即断即決",nat:"磨くほどに光る刃、鉱石。常に己を磨くストイックさと、鋭い洞察力、強い正義感を持つ人。",tt:"庚金帯煞",tj:"庚は、するどい金。水にふれれば清らかに、火にふれればさらにするどくなる。",st:"ヘマタイト",col:"銀",sd:"鉄鉱石の一種で、古代ローマの兵士がお守りにしたと伝わる石。意志を強くし、勝負のときに最後まで力を尽くせるよう支えると言われます。",care:"水・塩に弱い石です。水や塩での浄化は避けましょう。",c:["#d0d4dc","#2a2c33"]},
 {k:"辛",y:"かのと",g:"陰金",sym:"宝石・貴石",kw:"気品・美意識・独特の感性・きめ細やか",nat:"宝石、貴石。生まれながらの気品と美意識で人を惹きつけ、常識にとらわれない発想を持つ人。",tt:"辛金軟弱",tj:"辛は、やわらかな金。あたたかく、うるおい、清らか。水に洗われてかがやく。",st:"水晶",col:"白",sd:"日本で古くから親しまれてきた石。純粋と浄化の石で、災いから持ち主を守り、開運へ導く万能の石と言われます。ほかの石の個性を整える、組み合わせの調整役にも。",c:["#ffffff","#aebcd4"]},
 {k:"壬",y:"みずのえ",g:"陽水",sym:"大河・海",kw:"頭の回転・柔軟・思いやり・行動力",nat:"形を変えて流れる大河、海。頭の回転が早く柔軟で、人の心に寄り添う。すぐに動く行動力を持つ人。",tt:"壬水通河",tj:"壬は、天の川につながる大きな水。強く、かたよらず、とどまらずにめぐる。",st:"ラピスラズリ",col:"紺",sd:"澄み切った夜空を思わせる、深い紺の石。持つ人の奥にある問題に気づかせて解決へ導き、自分が進むべき本道に気づかせると言われます。",care:"水・塩に弱く、直射日光も嫌う繊細な石です。",c:["#5a72d8","#101a5a"]},
 {k:"癸",y:"みずのと",g:"陰水",sym:"雨・露・霧",kw:"正直・穏やか・感受性・芸術",nat:"静かに降る雨、露、霧。正直で穏やか、感受性が豊かで、芸術や音楽に才能を持つ人。自分より人を先にしがち。",tt:"癸水至弱",tj:"癸は、いちばん小さな水。けれど天の川までのぼり、雲や雨となって、大きなめぐみをもたらす。",st:"ソーダライト",col:"紺",sd:"藍色をたたえた静かなブルーの石。恐れを取り除いて勇気と希望をくれ、夢や目標に向けた努力を応援すると言われます。",care:"水に弱く、塩分にもあまり強くない石です。",c:["#6a88d0","#1a2a5a"]}
];
const GOODS=["jade", "aventurine", "sunstone", "garnet", "jasper", "citrine", "hematite", "crystal", "lapis", "sodalite"];
const SHI="子丑寅卯辰巳午未申酉戌亥";
/* 日の干支：1900年1月1日＝甲戌（60干支の11番目）から数える */
function dayKanshi(y,m,d){const n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(1900,0,1))/864e5);const i=((10+n)%60+60)%60;return{stem:i%10,name:JK[i%10].k+SHI[i%12]}}
const SPEC={"翡翠": "ジェダイト／翡翠・硬玉｜単斜晶系｜硬度 6.5〜7", "アベンチュリン": "砂金水晶｜六方晶系｜硬度 7", "サンストーン": "日長石｜三斜晶系｜硬度 6〜6.5", "ガーネット": "柘榴石｜等軸晶系｜硬度 7.5", "ジャスパー": "碧玉｜潜晶質石英｜硬度 7", "シトリン": "黄水晶｜六方晶系｜硬度 7", "ヘマタイト": "赤鉄鉱｜六方晶系｜硬度 5〜6.5", "水晶": "クリスタルクオーツ｜六方晶系｜硬度 7", "ラピスラズリ": "瑠璃｜等軸晶系｜硬度 5〜5.5", "ソーダライト": "方ソーダ石｜等軸晶系｜硬度 5.5〜6"};
/* 強み・課題＝『はじめての四柱推命』の性質と注意点を言い換え／問い＝自分で気づくための問いかけ */
const YOMI=[
 {s:"向上心、まっすぐさ。決めたら一直線に進む力。",k:"好き嫌いが表に出て、誤解されることも。折れるような挫折に弱い面。",q:"苦労は、成長の糧になる星。いま、どこへ伸びていきたいですか。"},
 {s:"しなやかさと健気さ。踏まれても伸びる、逆境での粘り。",k:"寄り添う力が、依存やしつこさと受け取られることも。",q:"あなたが咲かせたい花は、どんな花ですか。"},
 {s:"明るさ、切り替えの早さ。人を自然と集める力。",k:"勢いのまま突っ走りやすい。ほどよい距離感を学ぶと、運がひらけるとされます。",q:"大切な人と、ちょうどいい距離でいられていますか。"},
 {s:"内に秘めた情熱と、燃やしきる集中力。見えないところでの努力。",k:"穏やかさと激しさの二面性。けれど、その差こそが魅力です。",q:"あなたの灯は、いま何を照らしていますか。"},
 {s:"揺るがない信念と忍耐。人に安心感を与える存在感。",k:"高い視点が偉そうと受け取られたり、融通がきかないと見られることも。",q:"その動かない強さを、誰のために使いたいですか。"},
 {s:"深い愛情と、やり抜く力。どんな環境にもなじむ順応性。",k:"納得できないことは受け入れにくい。尽くした分の見返りを求めてしまうことも。",q:"人を育てるように、自分を育てる時間はありますか。"},
 {s:"己を磨き続けるストイックさ。鋭い洞察と即断、強い正義感。",k:"相手を決めつけて、意見を聞きそびれることも。",q:"磨くほど光る刃。いま、何を磨いていますか。"},
 {s:"生まれ持った気品と美意識。常識にとらわれない発想。",k:"否定に傷つきやすく、心地よい人だけをそばに置きがち。",q:"あなたの感性を、どこで光らせたいですか。"},
 {s:"頭の回転の速さと柔軟さ。人の心に寄り添い、すぐ動く行動力。",k:"人や環境に流されやすく、縛られるのが苦手。",q:"あなたの流れを、どこへ向けたいですか。"},
 {s:"正直さと穏やかさ。豊かな感受性と、芸術への才。",k:"うまくいかないと悲観的に。自分を後回しにしがち。ストレスを解く方法を見つけることが、運をひらくとされます。",q:"あなたの心を潤してくれるものは、何ですか。"}
];
const EL={木:["#5E8C7A","#2f5a49"],火:["#B5523B","#6e2a1c"],土:["#B99A5B","#6f5a2e"],金:["#AEB6BD","#5d656d"],水:["#3A5A8C","#1d2f52"]};
const elOf=j=>j.g.slice(1);

/* 目指したい方向（石の本より） */
const MEZASU=[
 ["自分を愛したい","ローズクォーツ","とても穏やかなエネルギーで、持ち主が自分のことを愛せるように導くと言われる石です。"],
 ["豊かさを育てたい","シトリン＋ルチルクオーツ","豊かさを循環させる組み合わせと言われます。チャンスに恵まれたい人、商いをしている人に。"],
 ["仕事で力を発揮したい","タイガーアイ","洞察力を高め、何が必要で何が必要でないかを見極める力をくれると言われます。"],
 ["人と穏やかに関わりたい","ブルーレースアゲート","「フレンドリーストーン」。人との間で疲れたとき、潤滑油のようにやわらげると言われます。"],
 ["疲れた心を休めたい","シトリン＋ローズクォーツ","がんばりすぎて疲れた心を、やさしく包み込む組み合わせと言われます。"],
 ["自分を守りたい","オニキス","よくない出来事や人間関係のトラブルから、持ち主を守ると言われるお守りの石です。"]
];

const $=i=>document.getElementById(i);
const QA=[["日干の石が、私に一番必要な石ですか？", "日干の石は、あなた自身の五行をあらわす石です。ただ、四柱推命では命式全体のバランスを見て、足りない五行・助けになる五行を読みます。それは日干の五行とは違うことも多いため、本当に必要な一本は、命式を読んでからお選びします。"], ["石を持てば、運がよくなりますか？", "石の意味は、言い伝えや考え方のひとつです。石が人生を変えるのではなく、石を手にするたびに、自分の願いやありたい姿を思い出す。その積み重ねを支えるお守りとして、お届けしています。"], ["守護石は変わることがありますか？", "日干の石は生年月日から出すので、一生変わりません。いま大切にしたいことに合わせた石は「目指したい方向から」で選び、一緒に持つのもおすすめです。"], ["石は何個まで一緒に持っていいですか？", "ブレスレットなら3〜5本くらいが目安と言われています。相性がよくないとされる組み合わせもあるので、迷ったら日干の石を基本にしてください。"], ["高い石ほど力が強いのですか？", "値段と石の力は関係ないと言われています。心がひかれた石を、大切にしてください。"], ["石がくすんできました。", "石がくすんで見えるのは疲れのサインと言われます。浄化してあげましょう。それでも戻らないときは、役目を終えたと考え、感謝して土にかえすこともあります。"], ["入力した生年月日はどこかに保存されますか？", "「自分を読む」で選んだ生年月日は、このページの中で計算するだけで、どこにも送ったり残したりしません。"]];
$('qa').innerHTML=QA.map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('');

/* 五行タイル */
const G=[
 {k:"木",en:"Wood",d:"東・春",col:"青（緑）",kan:"甲・乙",st:"翡翠・アベンチュリン",c:["#5d7a6c","#8fa69a"]},
 {k:"火",en:"Fire",d:"南・夏",col:"赤",kan:"丙・丁",st:"サンストーン・ガーネット",c:["#a8726a","#d3a593"]},
 {k:"土",en:"Earth",d:"中央・土用",col:"黄",kan:"戊・己",st:"ジャスパー・シトリン",c:["#9a8566","#c8b38f"]},
 {k:"金",en:"Metal",d:"西・秋",col:"白",kan:"庚・辛",st:"ヘマタイト・水晶",c:["#7f8288","#b9bbbf"]},
 {k:"水",en:"Water",d:"北・冬",col:"黒",kan:"壬・癸",st:"ラピスラズリ・ソーダライト",c:["#5f7296","#97a7c4"]}];
const motif=[`<path d="M50 100V30M50 55 30 38M50 45 70 28" stroke="#fff" stroke-width="1" fill="none" opacity=".35"/>`,`<circle cx="50" cy="55" r="22" fill="none" stroke="#fff" opacity=".35"/><circle cx="50" cy="55" r="34" fill="none" stroke="#fff" opacity=".2"/>`,`<path d="M0 70Q25 55 50 68T100 64V100H0Z" fill="#fff" opacity=".12"/>`,`<path d="M30 80 50 30 70 80Z" fill="none" stroke="#fff" opacity=".35"/>`,`<path d="M0 60q12-8 25 0t25 0 25 0 25 0M0 72q12-8 25 0t25 0 25 0 25 0" fill="none" stroke="#fff" opacity=".35"/>`];
function dia(el,label){const P=G.map((e,i)=>{const a=(-90+i*72)*Math.PI/180;return[Math.cos(a)*110,Math.sin(a)*110]});let s=`<circle r="140"/><circle r="110"/><circle r="40"/>`;
 for(let i=0;i<5;i++){const a=P[i],b=P[(i+2)%5];s+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`}
 s+=`<polygon points="${P.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`;
 if(label)P.forEach((p,i)=>{s+=`<text x="${(p[0]*1.18).toFixed(1)}" y="${(p[1]*1.18+5).toFixed(1)}" fill="#fff" stroke="none" font-size="16" text-anchor="middle" font-family="Noto Serif JP">${G[i].k}</text>`});
 el.innerHTML=s}
dia($('heroDia'),0);
$('tiles').innerHTML=G.map((g,i)=>`<button type="button" class="tile fade" aria-label="${g.k}（${g.en}）の説明"><div class="bg" style="background:linear-gradient(160deg,${g.c[1]},${g.c[0]})"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%" aria-hidden="true">${motif[i]}</svg></div><div class="ttl"><div><b>${g.en}</b><span>${g.k}　${g.d}</span></div></div><div class="info"><p class="cap">0${i+1} — ${g.k}・${g.en}</p><p>${G[(i+4)%5].k}に生まれ、${G[(i+1)%5].k}を生む。${G[(i+2)%5].k}をおさえる。</p><dl><dt>色</dt><dd>${g.col}</dd><dt>十干</dt><dd>${g.kan}</dd><dt>守護石</dt><dd>${g.st}</dd></dl></div></button>`).join('')+`<div class="tile" style="background:#1e2142;cursor:default"><svg viewBox="-160 -160 320 320" class="draw" id="tileDia" fill="none" stroke="#e6c8af" stroke-width=".6" style="position:absolute;inset:12%;width:76%;height:76%" aria-label="五行の相生と相剋の図"></svg><div class="ttl" style="align-items:end;padding-bottom:6%"><div><span>相生 · 相剋</span></div></div></div>`;
dia($('tileDia'),1);
$('tiles').addEventListener('click',e=>{const t=e.target.closest('button.tile');if(t)t.classList.toggle('open')});

/* 石の手帖 */
const NOTES=[["shichusuimei-stones","四柱推命と守護石　十干の石","日干と五行の色で選ぶ"],["powerstone-meaning-list","パワーストーンの意味一覧（167種）","和名・結晶の形・かたさ"],["beginner-powerstone","はじめての一本の選び方","迎えたあとにすること"],["how-to-wear","つけ方・右手と左手・置き方","寝るとき、お風呂、形の意味"],["cleansing","浄化の方法と、苦手な石","石ごとの注意"],["combination","組み合わせと相性","一緒に持たないほうがよい石"],["work-stones","仕事で力を発揮したいときの石","目的別の組み合わせ"],["love-stones","自分を愛し、人を愛するための石","段階別の組み合わせ"],["money-luck-stones","豊かさを育てる石","収入・貯蓄・使い方"],["protection-stones","守りの石","お守りとしての石"]];
$('notes').innerHTML=NOTES.map((n,i)=>`<li><a href="/articles/${n[0]}"><span class="n">${String(i+1).padStart(2,'0')}</span><b>${n[1]}</b><small>${n[2]}</small></a></li>`).join('');

/* 石を、身につける */
const PC=[["One Strand","あなたの一連ブレス","瓊兆が結びます","ストーンリーディングで選んだ石を、一連のブレスレットに結びます。ご希望は下のご相談からどうぞ。",["strand","白い石と瑠璃の一連ブレス"],"#inq","相談する",0],
 ["Custom","カスタムブレス",SHOP_NAME,"石と石のあいだに、シルバーやゴールドのモチーフをはさむブレスレット。モチーフは付けかえられます。",["custom","ガーネットと銀のクロスのブレス"],"","見に行く",1],
 ["Gold & Silver","金と銀のアクセサリー",SHOP_NAME,"パワーストーンと合わせて身につける、金と銀のアクセサリーです。",["metal","金と銀の輪のアクセサリー"],"","見に行く",1]];
$('shopRow').innerHTML=JK.map((j,i)=>`<a href="/shop/${GOODS[i]}"><img src="assets/img/shop/${GOODS[i]}-s.webp" width="480" height="480" alt="${j.st}のブレスレットのイメージ" loading="lazy" decoding="async"><small>${j.k}　${j.sym}</small>${j.st}</a>`).join('');
$('pcGrid').innerHTML=PC.map(p=>`<div class="pc"><div class="pic"><img src="assets/img/pieces/${p[4][0]}.webp" alt="${p[4][1]}" loading="lazy" decoding="async"></div><p class="cap">${p[0]}</p><h3>${p[1]}</h3><p class="who">${p[2]}</p><p>${p[3]}</p>${p[7]?(SHOP_URL?`<a class="btn" href="${SHOP_URL}" target="_blank" rel="noopener">${p[6]}</a>`:`<p class="soon">準備中です</p>`):`<a class="btn" href="${p[5]}">${p[6]}</a>`}</div>`).join('');

/* 写真の代わり：夕空にブレスレット */

/* 生年月日 */
const BY=$("BY"),BM=$("BM"),BD=$("BD");
for(let y=new Date().getFullYear();y>=1930;y--)BY.add(new Option(y+"年",y));BY.value=1995;
for(let m=1;m<=12;m++)BM.add(new Option(m+"月",m));
function fillBD(){const v=BD.value||1,n=new Date(+BY.value,+BM.value,0).getDate();BD.innerHTML="";for(let d=1;d<=n;d++)BD.add(new Option(d+"日",d));BD.value=Math.min(v,n)}
BY.onchange=BM.onchange=fillBD;fillBD();
{const t=new Date(),k=dayKanshi(t.getFullYear(),t.getMonth()+1,t.getDate()),j=JK[k.stem];$("today").innerHTML=`本日は <b>${k.name}の日</b>。${j.k}の石は${j.st}。`}
const SLUG=["kinoe", "kinoto", "hinoe", "hinoto", "tsuchinoe", "tsuchinoto", "kanoe", "kanoto", "mizunoe", "mizunoto"];
const IMG=i=>`assets/img/kan/${i}.webp`;
function showStone(i){const j=JK[i],A=$("tamaA"),B=$("tamaB"),N=A.classList.contains("on")?B:A,O=N===A?B:A;
 N.onload=()=>{N.classList.add("on");O.classList.remove("on")};N.alt=`${j.sym}の景色と、${j.st}の原石`;O.alt="";N.src=IMG(i);$("tamaK").textContent=j.k;$("tamaS").textContent=j.sym;
 $("ishiName").textContent=j.st;$("ishiSpec").textContent=(SPEC[j.st]||"").replace(/｜/g,"　");
 $("ishiBody").textContent=j.sd+(j.care?"　"+j.care:"");$("ishiGo").hidden=false;$("ishiMore").innerHTML=`<a href="/articles/nikkan-${SLUG[i]}">${j.k}の人の性格と、${j.st}をくわしく読む</a>　<a href="/shop/${GOODS[i]}">${j.st}のブレスレットを見る</a>`;
 $("ishiWhy").textContent=`なぜこの石か ── ${j.k}は${j.g}。${elOf(j)}の五行の色は「${j.col}」。その色をまとい、${j.k}の性質に重なる言い伝えを持つ石を選んでいます。`;
 document.querySelectorAll("#jukkan button").forEach((b,k)=>b.classList.toggle("on",k===i))}
$("jukkan").innerHTML=JK.map((j,i)=>`<button type="button" data-i="${i}" ><img src="assets/img/kan/t${i}.webp" width="320" height="320" alt="" loading="lazy" decoding="async">${j.k}<em>${j.sym}</em><span>${j.st}</span></button>`).join("");
document.querySelectorAll("#jukkan button").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;showStone(i);$("ishiH").textContent=`${JK[i].k}の人に、寄りそう石。`;$("ishi").scrollIntoView({block:"center"})});
/* 最初は今日の干の石を見せる */
{const t=new Date(),i=dayKanshi(t.getFullYear(),t.getMonth()+1,t.getDate()).stem;showStone(i);$("ishiH").textContent=`今日は${JK[i].k}の日。今日の石。`;$("ishiGo").hidden=true}
$("readBtn").onclick=()=>{window.kTrack?.("shindan");const k=dayKanshi(+BY.value,+BM.value,+BD.value),j=JK[k.stem],r=YOMI[k.stem];
 document.documentElement.style.setProperty("--el",EL[elOf(j)][0]);
 $("result").innerHTML=`<img class="r-scene" src="${IMG(k.stem)}" alt="${j.sym}の景色"><p class="r-kan">あなたの日の干支　${k.name}</p><div class="r-big"><span class="k">${j.k}</span><span class="y">${j.y}<small>${j.g}</small></span></div><p class="r-sym">${j.sym}</p><p class="r-tt"><b>${j.tt}</b>${j.tj}</p><p class="r-nat">${j.nat}</p><dl class="r-3"><div><dt>強み</dt><dd>${r.s}</dd></div><div><dt>課題</dt><dd>${r.k}</dd></div></dl><p class="r-q">${r.q}</p><p style="margin-top:24px"><a class="btn" href="#ishi">あなたの石に出会う</a></p>`;
 $("ishiH").textContent=`${j.k}のあなたに、寄り添う石。`;showStone(k.stem)};
const MZ=$("mz"),MO=$("mzOut");
MZ.innerHTML=MEZASU.map((m,i)=>`<button type="button" data-i="${i}">${m[0]}<span>${m[1]}</span></button>`).join("");
MZ.querySelectorAll("button").forEach(b=>b.onclick=()=>{const m=MEZASU[+b.dataset.i];MZ.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));MO.innerHTML=`<b>${m[1]}</b>${m[2]}`});

/* ご相談フォーム */
const F=$("inq"),SB=$("sendBtn"),IM=$("inqMsg");
if(!FORM_ENDPOINT){SB.disabled=true;IM.textContent="ただいま受付の準備中です。開始まで、いましばらくお待ちください。"}
F.onsubmit=async e=>{e.preventDefault();if(!FORM_ENDPOINT)return;
 if(!F.name.value||!F.email.value||!F.birth.value){IM.textContent="お名前・メールアドレス・生年月日をご記入ください。";return}
 SB.disabled=true;IM.textContent="送っています…";
 try{const r=await fetch(FORM_ENDPOINT,{method:"POST",body:new FormData(F),headers:{Accept:"application/json"}});
  if(r.ok){F.reset();IM.textContent="ありがとうございます。内容を確かめて、ご連絡いたします。"}else throw 0}
 catch(_){IM.textContent="送れませんでした。時間をおいて、もう一度お試しください。";SB.disabled=false}};

/* タイプライター */
const W=['essence','balance','rhythm','nature'];let wi=0;const wd=$('word');
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{wi=(wi+1)%W.length;let t=wd.textContent,n=W[wi];const del=setInterval(()=>{t=t.slice(0,-1);wd.textContent=t;if(!t){clearInterval(del);let j=0;const add=setInterval(()=>{wd.textContent=n.slice(0,++j);if(j>=n.length)clearInterval(add)},110)}},60)},4200);

/* ヘッダー・メニュー・フェード */
const H=$('hd'),B=H.querySelector('.menuBtn');
addEventListener('scroll',()=>H.classList.toggle('solid',scrollY>60),{passive:true});
const setM=o=>{H.classList.toggle('open',o);B.setAttribute('aria-expanded',o);B.setAttribute('aria-label',o?'メニューを閉じる':'メニューを開く');document.body.style.overflow=o?'hidden':''};
B.addEventListener('click',()=>setM(!H.classList.contains('open')));
$('gnav').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setM(false)));
addEventListener('keydown',e=>{if(e.key==='Escape')setM(false)});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.fade,.draw').forEach((n,i)=>{n.style.transitionDelay=(i%4)*.1+'s';io.observe(n)});
}
