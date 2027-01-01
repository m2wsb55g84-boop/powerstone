/* 今月のおすすめ（節入りで自動で切りかわる。管理ページで変えた月はそちら）と、ランキング */
{const sec=document.getElementById("pick");
 if(sec)(async()=>{const J=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null),[g,a]=await Promise.all([J("/assets/goods.json"),J("/api/k?x=shop")]);if(!g)return;
  const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e},yen=n=>n.toLocaleString("ja-JP")+"円";
  const card=(s,w)=>{const q=g.goods[s],l=E("a","pcard"),i=new Image(480,480),p=E("span","pp",yen(q.p));l.href="/shop/"+s;i.src=`/assets/img/shop/${s}-s.webp`;i.alt=q.n+"のブレスレットのイメージ";p.append(E("small","",q.sale?"税込":"税込・予定"));l.append(i,E("b","",q.n),p);if(w)l.append(E("span","why",w));return l};
  const now=Date.now(),n=g.picks.filter(p=>Date.parse(p.at)<=now).length-1,p=g.picks[n],end=g.picks[n+1]?.m||g.end;
  if(!p||now>Date.parse(end+"T23:59:59+09:00"))sec.hidden=true;
  else{const v=(a?.picks?.[p.m]||p.v).filter(x=>g.goods[x[0]]),[,m,d]=end.split("-");document.getElementById("pickp").textContent=`${p.k}（${p.y}）の月。${+m}月${+d}日の節入りまで`;document.getElementById("pickg").replaceChildren(...v.map(x=>card(...x)));
   if(a?.picks?.[p.m])sec.querySelector(".pn").textContent="自分に合う五行は、命式によってちがいます。"}
  const sl=a?.sale;if(sl?.open&&!sl.test){const q=document.querySelector(".snote");q.textContent="絵は完成のイメージです。実物の色や模様は、石ごとにちがいます。";setTimeout(()=>document.querySelectorAll(".pcard").forEach(c=>{const m=c.querySelector(".pp small");if(m)m.textContent=sl.in.includes(c.getAttribute("href").split("/").pop())?"税込":"売り切れ"}))}
  const r=a?.rank;if(r?.top?.length){document.getElementById("sr").textContent=r.kind==="sold"?"売れ筋ランキング":"よく見られている石";document.getElementById("rankp").textContent=r.kind==="sold"?"直近3か月のご注文数の順です。":"先月からのページの閲覧数の順です。";
   document.getElementById("rankg").replaceChildren(...r.top.filter(s=>g.goods[s]).map((s,i)=>{const l=E("li");l.append(E("span","no",String(i+1)),card(s));return l}));document.getElementById("rank").hidden=false}
 })()}
