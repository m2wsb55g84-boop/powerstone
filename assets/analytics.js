/* Google アナリティクス 4
   ↓ 測定ID（G- で始まる文字）を入れると計測が始まります。空のあいだは何も読み込みません。 */
const GA_ID="";
/* 記録するのは「診断した」「リンクを押した」などの回数だけ。生年月日や診断結果、フォームの中身は送らない。 */
window.kTrack=()=>{};
/* 瓊兆の管理ページ用：ページ名と回数だけを数える（Cookieなし）。自分の端末は /admin に入ると数えなくなる */
const K_PATH=location.pathname.replace(/\/$/,"")||"/";
const kHit=(e,r)=>{try{if(localStorage.getItem("k_me")||navigator.webdriver)return}catch(_){}
 const b=JSON.stringify({p:K_PATH,e,r:r||""});try{navigator.sendBeacon("/api/k",b)||fetch("/api/k",{method:"POST",body:b,keepalive:true})}catch(_){}};
const K_MAP={shindan:"shindan",soudan_click:"soudan_click",soudan_send:"soudan_send",begin_checkout:"begin_checkout",purchase:"purchase",article_click:"to_article",shop_click:"to_shop"};
if(/^G-[A-Z0-9]+$/.test(GA_ID)&&location.hostname==="powerstone-six.vercel.app"){
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){dataLayer.push(arguments)};
 gtag("js",new Date());
 gtag("config",GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
 const t=document.createElement("script");t.async=true;t.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.append(t);
 window.kTrack=(n,p)=>gtag("event",n,p||{});
}
{const g=window.kTrack;window.kTrack=(n,p)=>{g(n,p);if(K_MAP[n])kHit(K_MAP[n])}}
if(!document.querySelector("meta[name=robots][content*=noindex]")){
 kHit("pv");
 let first=true;try{first=!sessionStorage.getItem("k_v");sessionStorage.setItem("k_v","1")}catch(_){}
 if(first){let h="";try{const u=new URL(document.referrer);if(u.host!==location.host)h=u.origin}catch(_){}kHit("visit",h)}
 /* 本文の終わり（全体の7割）まで進んだら「読まれた」と数える */
 const t0=Date.now(),rd=()=>{const d=document.documentElement;if(Date.now()-t0>5000&&(scrollY+innerHeight)/d.scrollHeight>=.7){removeEventListener("scroll",rd);kHit("read")}};
 addEventListener("scroll",rd,{passive:true});
}
addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;const h=a.getAttribute("href")||"";
 if(h==="#inq"||h.endsWith("/#mukaeru"))kTrack("soudan_click");else if(h.startsWith("/shop"))kTrack("shop_click",{link_path:h});else if(h.startsWith("/articles/"))kTrack("article_click",{link_path:h});else if(h==="/#yomu"||h==="/")kTrack("to_shindan");});
