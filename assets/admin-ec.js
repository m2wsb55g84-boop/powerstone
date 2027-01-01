/* 管理ページ：注文・売れ筋・今月のおすすめ */
let O=[],X={},G2,K2,ofil="todo",rdays=90,view="o";
const SN={wait:"入金待ち",new:"新しい注文",prep:"準備中",sent:"発送済み",cancel:"取り消し"},Y=n=>N(n)+"円",nm=s=>G2.goods[s]?.n||"商品がわからない注文";
const live=o=>["new","prep","sent"].includes(o.st)&&!o.test;
const when=t=>new Date(t*1000).toLocaleString("ja-JP",{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
const ym=t=>new Date(t*1000).toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"}).slice(0,7);
let tt;const say=x=>{$("note").textContent=x;$("note").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("note").hidden=true,4000)};
const im=s=>{const i=new Image(64,64);i.alt="";if(G2.goods[s])i.src=`/assets/img/shop/${s}-s.webp`;else i.style.visibility="hidden";return i};
async function api(q,body){try{const r=await fetch("/api/k?x="+q,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+K2},body:body&&JSON.stringify(body)}),j=await r.json();if(!r.ok){say(j.error||"うまくいきませんでした。");return null}return j}catch(_){say("つながりませんでした。通信を確かめてください。");return null}}
async function sync(quiet){const j=await api("orders");if(!j)return;const old=new Set(O.map(o=>o.id));if(quiet&&j.orders.some(o=>!old.has(o.id)))say("新しい注文が入りました。");O=j.orders;X=j;
 if(!quiet||!document.activeElement?.closest("#olist"))paint()}
const act=async b=>{if(await api("admin",b)){await sync();return true}};
function show(v){view=v;for(const x of"orpsa")$("v-"+x).hidden=x!==v;document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===v));if(v==="a")draw()}
function paint(){const m=ym(Date.now()/1000),L=O.filter(live),M=L.filter(o=>ym(o.at)===m),todo=O.filter(o=>o.st==="new"||o.st==="prep"),s=L=>L.reduce((a,o)=>a+o.yen,0),nw=O.filter(o=>o.st==="new").length;
 $("badge").hidden=!nw;$("badge").textContent=nw;$("nostripe").hidden=X.stripe;
 $("okpi").replaceChildren(...[["新しい注文",N(nw),"まだ手をつけていない分"],["発送待ち",N(todo.length),"新しい注文と準備中の合計"],["今月の注文",N(M.length),"取り消しをのぞく"],["今月の売上",Y(s(M)),"取り消しをのぞく"]].map(([a,b,c])=>{const d=el("div");d.append(el("span","",a),el("b","",b),el("small","",c));return d}));
 const F=[["todo","発送待ち",todo],["sent","発送済み",O.filter(o=>o.st==="sent")],["wait","入金待ち",O.filter(o=>o.st==="wait")],["cancel","取り消し",O.filter(o=>o.st==="cancel")],["all","すべて",O]];
 $("ost").replaceChildren(...F.map(([k,n,l])=>{const b=el("button","",`${n} ${l.length}`);b.type="button";b.setAttribute("aria-pressed",k===ofil);b.onclick=()=>{ofil=k;paint()};return b}));
 const l=F.find(f=>f[0]===ofil)[2];$("olist").replaceChildren(...(l.length?l.map(order):[el("p","hint",ofil==="todo"?"発送を待っている注文はありません。":"あてはまる注文はありません。")]));
 ranks();pickForm();if(!document.activeElement?.closest("#sk")&&$("stsv").disabled)sell()}
function order(o){const d=el("article","od"),t=el("div"),a=el("div","act"),h=el("h3","",nm(o.slug)),bt=(x,f,c)=>{const b=el("button",c,x);b.type="button";b.onclick=async()=>{b.disabled=true;await f();b.disabled=false};a.append(b)};
 t.append(h,el("p","",`${Y(o.yen)}　${when(o.at)}　${o.src==="stripe"?"サイトから":"手で足した分"}${o.test?"　テスト":""}`));if(o.warn)t.append(el("p","w",o.warn));if(o.memo)t.append(el("p","","メモ："+o.memo));
 const ss=o.log.findLast(x=>x[0]==="sent");if(o.st==="sent"&&ss)t.append(el("p","",`${when(ss[1])} 発送${o.track?"　追跡番号 "+o.track:""}`));
 d.append(im(o.slug),t,el("span","st "+o.st,SN[o.st]),a);
 if(/^pi_\w+$/.test(o.pi)){const l=el("a","","お届け先を見る（Stripe）");l.href=`https://dashboard.stripe.com/${o.test?"test/":""}payments/${o.pi}`;l.target="_blank";l.rel="noopener";a.append(l)}
 if(o.st==="new")bt("準備を始める",()=>act({do:"set",id:o.id,st:"prep"}),"go");
 if(o.st==="prep"){const l=el("label","","追跡番号（なくてもよい）"),i=el("input");i.maxLength=60;i.value=o.track;l.append(i);a.append(l);bt("発送済みにする",()=>act({do:"set",id:o.id,st:"sent",track:i.value}),"go")}
 if(o.st==="sent")bt("発送のお知らせ文をコピー",async()=>{try{await navigator.clipboard.writeText(`このたびは、瓊兆の${nm(o.slug)}のブレスレットをお迎えいただき、ありがとうございます。\n${new Date(ss[1]*1000).toLocaleDateString("ja-JP",{timeZone:"Asia/Tokyo",month:"long",day:"numeric"})}に発送しました。${o.track?`\n追跡番号：${o.track}`:""}\n\nお手入れの方法はこちらです。\nhttps://powerstone-six.vercel.app/shop/${o.slug}`);say("コピーしました。メールなどに貼って送ってください。")}catch(_){say("コピーできませんでした。")}});
 if(o.st==="prep")bt("新しい注文に戻す",()=>act({do:"set",id:o.id,st:"new"}));if(o.st==="sent")bt("準備中に戻す",()=>act({do:"set",id:o.id,st:"prep"}));if(o.st==="cancel")bt("取り消しをやめる",()=>act({do:"set",id:o.id,st:"new"}));
 if(o.st==="new"||o.st==="prep"){let ok=0;const b=el("button","","取り消す");b.type="button";b.onclick=()=>{if(ok++)act({do:"set",id:o.id,st:"cancel"});else{b.textContent=o.src==="stripe"?"もう一度押すと取り消し（返金はStripeで）":"もう一度押すと取り消し";setTimeout(()=>{ok=0;b.textContent="取り消す"},5000)}};a.append(b)}
 return d}
function ranks(){document.querySelectorAll("#rper button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.d===rdays));
 const c={},t=Date.now()/1000-rdays*86400;for(const o of O)if(live(o)&&G2.goods[o.slug]&&(!rdays||o.at>=t)){const x=c[o.slug]??={n:0,y:0};x.n++;x.y+=o.yen}
 const L=Object.entries(c).sort((a,b)=>b[1].n-a[1].n||b[1].y-a[1].y);
 $("rlist").replaceChildren(...(L.length?L.map(([s,x],i)=>{const d=el("div","rr"),w=el("div"),b=el("i");b.style.width=x.n/L[0][1].n*100+"%";w.append(b);d.append(el("b","",i+1),im(s),el("span","",nm(s)),w,el("span","",`${x.n}件・${Y(x.y)}`));return d}):[el("p","hint","この期間に売れた石は、まだありません。")]));
 const r=X.rank||{top:[]};$("rpub").replaceChildren(el("p","",r.kind?`${r.kind==="sold"?"売れ筋ランキング":"よく見られている石"}：${r.top.map((s,i)=>`${i+1}位 ${nm(s)}`).join("、")}`:"まだ何も出していません。"))}
function sell(){const c=X.shop;if(!c)return;const L=[[c.key,"Stripeの鍵",c.key?(c.test?"テスト用の鍵です。本物のお金は動きません。":"本番の鍵です。"):"Vercelの環境変数 STRIPE_SECRET_KEY に入れます。"],[c.hook,"注文のお知らせ","Vercelの環境変数 STRIPE_WEBHOOK_SECRET に入れます。"],[c.law,"特定商取引法の表記",c.law?"":"ページがまだありません。本番の販売には必要です。"],[Object.values(c.stock).some(n=>n>0),"在庫","下の表で数を入れます。"]];
 $("ck").replaceChildren(...L.map(([k,n,t])=>{const l=el("li",k?"":"no");l.append(el("b","",k?"済み":"まだ"),n);if(t&&(!k||n==="Stripeの鍵"))l.append(el("small","",t));return l}));
 const ready=c.key&&c.hook&&(c.test||c.law);$("opn").textContent=c.on?"販売を止める":"販売を始める";$("opn").className=c.on?"":"go";$("opn").disabled=!c.on&&!ready;
 $("opst").textContent=c.open?(c.test?"テスト販売中です。この端末にだけ購入ボタンが出ます。":"販売中です。在庫のある石に購入ボタンが出ています。"):"いまは買えない状態です。";
 $("sk").replaceChildren(...Object.entries(G2.goods).map(([s,q])=>{const l=el("label"),i=el("input");i.type="number";i.min=0;i.max=999;i.inputMode="numeric";i.dataset.s=s;i.value=i.dataset.o=Math.max(0,c.stock[s]||0);i.oninput=()=>$("stsv").disabled=false;l.append(im(s),q.n,i);return l}));$("stsv").disabled=true}
$("opn").onclick=async()=>{if(await act({do:"open",v:!X.shop.on})){sell();say("切りかえました。お店には1〜2分で出ます。")}};
$("stsv").onclick=async()=>{const v={};document.querySelectorAll("#sk input").forEach(i=>{if(i.value!==i.dataset.o)v[i.dataset.s]=Math.round(+i.value)});$("stsv").disabled=true;if(!Object.keys(v).length)return;if(await act({do:"stock",v})){sell();say("在庫を保存しました。")}else $("stsv").disabled=false};
let pk,ov={};async function pickLoad(){const j=await(await fetch("/api/k?x=shop&t="+Date.now())).json().catch(()=>null);ov=j?.picks||{}}
function pickForm(force){const n=G2.picks.filter(p=>Date.parse(p.at)<=Date.now()).length-1;pk=G2.picks[n];if(!pk||!force&&$("pform").children.length)return;
 const sel=$("pmon")?.value,now=G2.picks.slice(n,n+3),cur=now.find(p=>p.m===sel)||now[0],v=ov[cur.m]||cur.v,F=$("pform");
 $("pst").textContent=`${ov[cur.m]?"いまは、自分で選んだ石を出す設定です。":"いまは、月の干支・誕生石・五行の色から自動で選んだ石です。"}切りかえは節入りの時刻に自動で行います。`;
 const ml=el("label","","どの月"),ms=el("select");ms.id="pmon";now.forEach(p=>{const[,a,b]=p.m.split("-"),o=el("option","",`${p.k}の月（${+a}/${+b}から）`);o.value=p.m;ms.append(o)});ms.value=cur.m;ms.onchange=()=>pickForm(1);ml.append(ms);
 const R=[0,1,2].map(i=>{const r=el("div","pr"),a=el("label","",`${i+1}つめの石`),s=el("select"),b=el("label","","ひとこと"),t=el("input"),pic=im(v[i]?.[0]);s.append(new Option("出さない",""));for(const[g,q]of Object.entries(G2.goods))s.append(new Option(q.n,g));s.value=v[i]?.[0]||"";t.maxLength=80;t.value=v[i]?.[1]||"";s.onchange=()=>{t.value="";const q=im(s.value);r.firstChild.replaceWith(q)};a.append(s);b.append(t);r.append(pic,a,b);return{r,s,t}});
 const bs=el("div","btns"),sv=el("button","go","この内容で出す"),au=el("button","","自動に戻す");au.type="button";au.disabled=!ov[cur.m];
 const save=async x=>{if(await api("admin",{do:"pick",m:cur.m,v:x})){x.length?ov[cur.m]=x:delete ov[cur.m];pickForm(1);say("保存しました。お店には1〜2分で出ます。")}};
 F.onsubmit=e=>{e.preventDefault();const x=R.filter(r=>r.s.value).map(r=>[r.s.value,r.t.value]);if(!x.length)return say("石を1つ以上選んでください。");if(new Set(x.map(y=>y[0])).size<x.length)return say("同じ石が重なっています。");save(x)};au.onclick=()=>save([]);
 bs.append(sv,au);F.replaceChildren(ml,...R.map(r=>r.r),bs)}
addEventListener("k_in",async e=>{K2=e.detail;[G2]=await Promise.all([fetch("/assets/goods.json").then(r=>r.json()),pickLoad()]);
 $("oa-s").replaceChildren(...Object.entries(G2.goods).map(([s,q])=>new Option(q.n,s)));const pr=()=>$("oa-y").value=G2.goods[$("oa-s").value].p;$("oa-s").onchange=pr;pr();
 show("o");await sync();setInterval(()=>document.visibilityState==="visible"&&sync(true),60000)});
$("tabs").onclick=e=>{const b=e.target.closest("button");if(b)show(b.dataset.v)};
$("rper").onclick=e=>{const b=e.target.closest("button");if(b){rdays=+b.dataset.d;ranks()}};
$("oadd").onsubmit=async e=>{e.preventDefault();if(await act({do:"add",slug:$("oa-s").value,yen:Math.round(+$("oa-y").value),memo:$("oa-m").value,dec:$("oa-d").checked})){$("oa-m").value="";ofil="todo";paint();say("注文を足しました。")}};
