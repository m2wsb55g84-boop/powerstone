/* お店の計測：GA4の標準の名前で送る（一覧→商品→購入ボタン→購入）。名前や住所は送らない */
{
 const q=s=>document.querySelector(s),d=q(".pd"),price=+(d?.dataset.price||0);
 const item=d&&{item_id:d.dataset.item,item_name:d.dataset.name,price,quantity:1};
 if(location.pathname==="/shop")kTrack("view_item_list",{item_list_id:"shop"});
 if(item){kTrack("view_item",{currency:"JPY",value:price,items:[item]});
  q("a#buy")?.addEventListener("click",()=>{try{sessionStorage.setItem("kItem",JSON.stringify(item))}catch(_){}
   kTrack("begin_checkout",{currency:"JPY",value:price,items:[item]})})}
 /* 決済後の戻り先は /thanks?sid={CHECKOUT_SESSION_ID} にする。同じ注文は1回だけ数える */
 if(location.pathname==="/thanks"){const sid=new URLSearchParams(location.search).get("sid");
  if(/^cs_[A-Za-z0-9_]+$/.test(sid||"")){try{if(!localStorage.getItem("k_"+sid)){localStorage.setItem("k_"+sid,"1");
   const it=JSON.parse(sessionStorage.getItem("kItem")||"null");kTrack("purchase",{transaction_id:sid,currency:"JPY",value:it?.price||0,items:it?[it]:[]})}}catch(_){}}}
}
/* 五行の色・願いでしぼりこむ（スクリプトが動かないときは全部見える） */
{const F=document.getElementById("flt"),M=document.getElementById("more");
 if(F&&M){const sel={el:"",w:""},C=[...M.children],n=document.getElementById("cnt");F.hidden=false;
  const draw=()=>{let k=0;for(const c of C){const ok=(!sel.el||c.dataset.el===sel.el)&&(!sel.w||c.dataset.w.split(" ").includes(sel.w));c.hidden=!ok;k+=ok}
   n.textContent=k?`${k}種の石`:"あてはまる石がありません。どちらかを外してください。"};
  F.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const t=b.dataset.el?"el":"w",v=b.dataset[t];sel[t]=sel[t]===v?"":v;
   F.querySelectorAll(`button[data-${t}]`).forEach(x=>x.setAttribute("aria-pressed",x.dataset[t]===sel[t]));draw()});draw()}}
