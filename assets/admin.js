/* 管理ページ：/api/k の集計を、日・週・月で見せる。文字はすべて textContent で入れる */
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},N=n=>n.toLocaleString("ja-JP");
let D,P,unit="d",at=0,kind="";
const WD="日月火水木金土",md=s=>{const[,m,d]=s.split("-");return`${+m}/${+d}`};
const label=(u,k)=>{if(u==="m"){const[y,m]=k.split("-");return`${y}年${+m}月`}const d=new Date(k+"T00:00:00Z");if(u==="d")return`${md(k)}（${WD[d.getUTCDay()]}）`;const e=new Date(+d+6*864e5).toISOString().slice(0,10);return`${md(k)}〜${md(e)}`};
const get=(u,k)=>D.data[u][k]||{},sum=(o,e,f)=>Object.entries(o).reduce((a,[k,v])=>{const i=k.indexOf("|");return k.slice(0,i)===e&&(!f||f(k.slice(i+1)))?a+v:a},0);
const pct=(a,b)=>b?Math.min(100,Math.round(a/b*100)):null,MIN=20;
function rowsOf(o){return Object.entries(P).map(([p,i])=>{const g=e=>o[e+"|"+p]||0;return{p,i,pv:g("pv"),read:g("read"),go:g("shindan")+g("to_shop")+g("to_article")+g("soudan_click")+g("begin_checkout"),dx:g("shindan"),buy:g("begin_checkout")}}).filter(r=>r.i.idx)}
/* 改善のアドバイス：[優先度, 文章]。数字の根拠を必ず添える */
function advise(r,prev,partial){const a=[],{i,pv}=r,rd=pct(r.read,pv),go=pct(r.go,pv);
 if(pv>=MIN){
  if(!partial&&prev>=MIN&&pv<=prev*.7)a.push([pv,`PVが前の期間より${Math.round((1-pv/prev)*100)}%減りました。題名に検索される言葉が入っているか見直し、内容を新しくしましょう。`]);
  if(r.p==="/"){if(pct(r.dx,pv)<20)a.push([pv*3,`診断を使った人が${pct(r.dx,pv)}%です。診断への入り口を最初の画面に置き、「生年月日だけ・無料」と伝えましょう。`])}
  else{if(rd<30)a.push([pv*1.5,i.k==="shop"?`下まで見た人が${rd}%です。写真のすぐ下に「どんなときの石か」を1行で置きましょう。`:`下まで読んだ人が${rd}%です。最初の3行で答えを言い、見出しを短くしましょう。`]);
   if(i.k==="article"&&go<10)a.push([pv*2,i.sl?`次のページへ進んだ人が${go}%です。商品や診断へのリンクを、最初の見出しのすぐ後にも置きましょう。`:`次のページへ進んだ人が${go}%で、本文に商品へのリンクがありません。この記事に合う石を1つ紹介しましょう。`]);
   if(i.k==="shop"){if(!i.sale)a.push([pv*1.2,`${N(pv)}回見られていますが、まだ販売準備中です。よく見られる石から先に販売を始めましょう。`]);else if(pct(r.buy,pv)<2)a.push([pv*2.5,`購入ボタンを押した人が${pct(r.buy,pv)}%です。実物の写真を増やし、届くまでの日数と返品のきまりを価格の近くに書きましょう。`])}}
  if(!a.length)a.push([0,i.k==="article"?"よく読まれています。同じテーマでもう1本書き、この記事からつなげましょう。":"いまの形でうまくいっています。このまま様子を見ましょう。"]);
 }else{if(i.in<=3)a.push([1,`このページへのリンクが${i.in}ページからしかありません。関連する記事や商品からリンクを足しましょう。`]);
  a.push([0,`まだ数が足りません（判断まであと${MIN-pv}PV）。`])}
 return a.sort((x,y)=>y[0]-x[0])}
function draw(){const B=D.buckets[unit],k=B[at],o=get(unit,k),pk=B[at-1],q=pk?get(unit,pk):null,partial=at===B.length-1;
 document.querySelectorAll("#unit button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.u===unit));document.querySelectorAll("#kind button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===kind));
 $("per").textContent=label(unit,k)+(partial?" 途中":"");$("prev").disabled=!at;$("next").disabled=partial;
 const isS=p=>p.startsWith("/shop/"),K=[["PV",x=>sum(x,"pv")],["訪問",x=>sum(x,"visit")],["診断を使った",x=>sum(x,"shindan")],["商品ページのPV",x=>sum(x,"pv",isS)],["購入ボタン",x=>sum(x,"begin_checkout")],["購入",x=>sum(x,"purchase")]],v=sum(o,"visit");
 $("kpis").replaceChildren(...K.map(([n,f],i)=>{const d=el("div");d.append(el("span","",n),el("b","",N(f(o))),el("small","",q?"前の期間 "+N(f(q)):"前の期間なし"));if(i===5&&v)d.append(el("small","","訪問のうち "+(f(o)/v*100).toFixed(1)+"%"));return d}));
 chart(B);
 const all=rowsOf(o).map(r=>({...r,prev:q?q["pv|"+r.p]||0:0})).map(r=>({...r,ad:advise(r,r.prev,partial)})).sort((a,b)=>b.pv-a.pv||a.p.localeCompare(b.p));
 const td=all.filter(r=>r.pv>=MIN&&r.ad[0][0]>0).sort((a,b)=>b.ad[0][0]-a.ad[0][0]).slice(0,3);
 $("todo").replaceChildren(...(td.length?td.map(r=>{const l=el("li");l.append(el("b","",r.i.t),el("br"),r.ad[0][1]);return l}):[el("li","",`まだ判断できる数がありません。${unit==="m"?"アクセスが増えるまでお待ちください。":"「週」や「月」に切りかえると、数がまとまって見やすくなります。"}`)]));
 const L=all.filter(r=>!kind||r.i.k===kind),T=L.filter(r=>r.pv);
 const cell=(t,l)=>{const c=el("td","n",t);c.dataset.l=l;return c};
 $("rows").replaceChildren(...T.map((r,n)=>{const tr=el("tr"),a=el("a","",r.i.t),c=el("td"),d=el("td"),x=r.pv-r.prev;a.href=r.p;c.append(a,el("small","",r.p));
  r.ad.slice(0,2).forEach(z=>d.append(el("p","",z[1])));const f=z=>r.pv<MIN||z==null?"—":z+"%";
  tr.append(el("td","",n+1),c,cell(N(r.pv),"PV"),cell(q?`${N(r.prev)}（${x>0?"+":x<0?"−":"±"}${N(Math.abs(x))}）`:"—","前の期間"),cell(f(pct(r.read,r.pv)),"読まれた"),cell(f(pct(r.go,r.pv)),"次へ"),d);return tr}));
 if(!T.length){const tr=el("tr"),c=el("td","","この期間のアクセスは、まだありません。");c.colSpan=7;tr.append(c);$("rows").append(tr)}
 const Z=L.filter(r=>!r.pv);$("zero").hidden=!Z.length;$("zero").firstElementChild.textContent=`この期間に見られていないページ（${Z.length}）`;
 $("zero").lastElementChild.replaceChildren(...Z.sort((a,b)=>a.i.in-b.i.in).map(r=>{const l=el("li"),a=el("a","",r.i.t);a.href=r.p;l.append(a,`　リンク元 ${r.i.in}ページ`);return l}));
 const S=Object.entries(o).filter(([x])=>x.startsWith("src|")).sort((a,b)=>b[1]-a[1]),t=S.reduce((a,x)=>a+x[1],0);
 $("src").replaceChildren(...(S.length?S.map(([n,c])=>{const d=el("div","sr"),w=el("span"),i=el("i");i.style.width=c/S[0][1]*100+"%";w.append(i);d.append(el("span","",n.slice(4)),w,el("span","",`${N(c)}（${pct(c,t)}%）`));return d}):[el("p","hint","この期間の訪問は、まだありません。")]))}
function chart(B){const V=B.map(k=>sum(get(unit,k),"pv")),W=Math.max(300,$("chart").clientWidth),H=220,l=42,b=26,t=14,raw=Math.max(4,...V),e=10**Math.floor(Math.log10(raw)),top=[1,2,4,5,10].map(x=>x*e).find(x=>x>=raw),s="http://www.w3.org/2000/svg";
 const mk=(n,a,x)=>{const o=document.createElementNS(s,n);for(const k in a)o.setAttribute(k,a[k]);if(x!=null)o.textContent=x;return o},y=v=>t+(H-t-b)*(1-v/top),w=(W-l)/B.length,bw=Math.min(24,w-2),g=mk("svg",{viewBox:`0 0 ${W} ${H}`,role:"group","aria-label":"PVの棒グラフ"});
 $("cht").textContent={d:"PVの動き（直近30日）",w:"PVの動き（直近12週）",m:"PVの動き（直近12か月）"}[unit];
 for(const q of[0,.5,1]){g.append(mk("line",{x1:l,x2:W,y1:y(top*q),y2:y(top*q),stroke:"#e5dcc0"}),mk("text",{x:l-8,y:y(top*q)+4,"text-anchor":"end"},N(top*q)))}
 const tip=el("div","tip");tip.hidden=true,step=Math.ceil(B.length/(W/58));
 B.forEach((k,i)=>{const cx=l+w*i+w/2,x=cx-bw/2,h=y(0)-y(V[i]),r=Math.min(4,h);
  const hit=mk("rect",{x:l+w*i,y:t,width:w,height:H-t-b,class:"hit",tabindex:0,role:"button","aria-label":`${label(unit,k)} ${N(V[i])}PV`}),show=()=>{tip.textContent=`${label(unit,k)}　${N(V[i])}PV`;tip.hidden=false;tip.style.left=Math.min(W-80,Math.max(80,cx))+"px";tip.style.top=Math.max(34,y(V[i]))+"px"},go=()=>{at=i;draw()};
  hit.onmouseenter=hit.onfocus=show;hit.onmouseleave=hit.onblur=()=>tip.hidden=true;hit.onclick=go;hit.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();go()}};
  g.append(hit,mk("path",{class:"b"+(i===at?" on":""),"pointer-events":"none",d:h?`M${x} ${y(0)}V${y(V[i])+r}q0 ${-r} ${r} ${-r}h${bw-2*r}q${r} 0 ${r} ${r}V${y(0)}Z`:""}));
  if((B.length-1-i)%step===0)g.append(mk("text",{x:cx,y:H-8,"text-anchor":"middle"},unit==="m"?+k.slice(5)+"月":md(k)))});
 $("chart").replaceChildren(g,tip)}
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
async function load(h){$("msg").textContent="読みこみ中です。";let r,j;try{r=await fetch("/api/k",{headers:{Authorization:"Bearer "+h}});j=await r.json()}catch(_){$("msg").textContent="つながりませんでした。通信を確かめて、もう一度お試しください。";return}
 if(!r.ok){sessionStorage.removeItem("k_adm");$("msg").textContent=j.need==="key"?"管理ページの準備がまだです。\nVercelの環境変数 ADMIN_KEY に、12文字以上の合言葉を登録してください。":j.need==="store"?"数字の保存場所がまだありません。\nVercelの Storage から Upstash Redis をつないでください。":j.error||"開けませんでした。";return}
 D=j;P=await(await fetch("/assets/pages.json")).json();sessionStorage.setItem("k_adm",h);localStorage.setItem("k_me","1");$("msg").textContent="";$("key").value="";
 $("login").hidden=true;$("app").hidden=$("out").hidden=false;$("demo").hidden=!j.demo;$("upd").textContent=j.now+" 時点";at=D.buckets[unit].length-1;draw();dispatchEvent(new CustomEvent("k_in",{detail:h}))}
$("login").onsubmit=async e=>{e.preventDefault();load(await hash($("key").value))};
$("out").onclick=()=>{sessionStorage.removeItem("k_adm");location.reload()};
$("unit").onclick=e=>{const b=e.target.closest("button");if(b){unit=b.dataset.u;at=D.buckets[unit].length-1;draw()}};
$("kind").onclick=e=>{const b=e.target.closest("button");if(b){kind=b.dataset.k;draw()}};
$("prev").onclick=()=>{at--;draw()};$("next").onclick=()=>{at++;draw()};
let rz;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>D&&chart(D.buckets[unit]),150)});
const sv=sessionStorage.getItem("k_adm");if(sv)load(sv);
