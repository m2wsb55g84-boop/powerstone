/* 購入ボタン：在庫があり販売中のときだけ出す。支払いはStripeのページで行う。テスト中は、管理ページを開いたことのある端末にだけ出る */
(async()=>{const o=document.getElementById("buy"),d=document.querySelector(".pd");if(!o||!d)return;
 let j;try{const r=await fetch("/api/k?x=shop");j=r.ok&&await r.json()}catch(_){}const s=j&&j.sale;if(!s||!s.open)return;
 let me=false;try{me=!!localStorage.getItem("k_me")}catch(_){}if(s.test&&!me)return;
 const n=o.nextElementSibling,id=d.dataset.item,sm=d.querySelector(".price small");if(sm)sm.textContent="税込";
 if(!s.in.includes(id)){o.textContent="売り切れ";n.textContent="ただいま在庫がありません。";return}
 const b=document.createElement("button");b.type="button";b.className="buy";b.id="buy";b.textContent=s.test?"購入する（テスト）":"購入する";o.replaceWith(b);
 n.setAttribute("role","status");n.textContent="お支払いは、決済サービス Stripe の安全なページで行います。";
 if(!s.test){const a=document.createElement("a");a.setAttribute("href","/tokushoho");a.textContent="特定商取引法に基づく表記";n.append(document.createElement("br"),a)}
 b.onclick=async()=>{b.disabled=true;b.textContent="お支払いの画面を開いています";let e="通信できませんでした。もう一度お試しください。";
  try{const r=await fetch("/api/k?x=buy",{method:"POST",body:JSON.stringify({slug:id})}),k=await r.json();if(r.ok&&/^https:\/\/checkout\.stripe\.com\//.test(k.url)){window.kBuy?.();location.assign(k.url);return}e=k.error||e}catch(_){}
  b.disabled=false;b.textContent=s.test?"購入する（テスト）":"購入する";n.textContent=e};
 addEventListener("pageshow",e=>{if(e.persisted){b.disabled=false;b.textContent="購入する"}})
})()
