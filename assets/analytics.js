/* Google アナリティクス 4
   ↓ 測定ID（G- で始まる文字）を入れると計測が始まります。空のあいだは何も読み込みません。 */
const GA_ID="";
/* 記録するのは「診断した」「リンクを押した」などの回数だけ。生年月日や診断結果、フォームの中身は送らない。 */
window.kTrack=()=>{};
if(/^G-[A-Z0-9]+$/.test(GA_ID)&&location.hostname==="powerstone-six.vercel.app"){
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){dataLayer.push(arguments)};
 gtag("js",new Date());
 gtag("config",GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
 const t=document.createElement("script");t.async=true;t.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;document.head.append(t);
 window.kTrack=(n,p)=>gtag("event",n,p||{});
}
addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;const h=a.getAttribute("href")||"";
 if(h==="#inq"||h.endsWith("/#mukaeru"))kTrack("soudan_click");else if(h.startsWith("/articles/"))kTrack("article_click",{link_path:h});else if(h==="/#yomu"||h==="/")kTrack("to_shindan");});
