/* تک‌لند | اسکریپت مشترک: فروشگاه اشتراک‌های آنلاین (VPN، هوش مصنوعی، اپل آیدی، تلگرام پرمیوم، استارز و استیم) */
const STORE={name:"تک‌لند",cartKey:"tekland_cart_v1",themeKey:"tekland_theme",couponKey:"tekland_coupon",orderKey:"tekland_last_order"};
const SHOP_INFO={
 name:"تک‌لند",phone:"۰۲۱-۹۱۰۰۰۰۰۰",phoneLink:"02191000000",email:"support@tekland.example",
 address:"پشتیبانی و تحویل ۱۰۰٪ آنلاین در سراسر کشور",hours:"پاسخگویی و تحویل فوری: همه‌روزه ۹ تا ۲۴"
};
const FREE_SHIPPING_MIN=0;
const SHIPPING=[
 {id:"instant",title:"تحویل آنی دیجیتال (۵ تا ۱۵ دقیقه)",desc:"ارسال خودکار کد، اکانت یا فعال‌سازی مستقیم روی آیدی و ایمیل",cost:0},
 {id:"vip",title:"فعال‌سازی و نصب آنلاین توسط کارشناس",desc:"راهنمایی قدم‌به‌قدم و تنظیم VPN یا اپل آیدی روی دستگاه شما",cost:120000}
];
const COUPONS={
 "TEKLAND10":{type:"percent",value:10,max:500000,label:"۱۰٪ تخفیف (سقف ۵۰۰ هزار تومان)"},
 "WELCOME":{type:"fixed",value:100000,label:"۱۰۰٬۰۰۰ تومان تخفیف اولین خرید"}
};

/* ابزارها */
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>Array.prototype.slice.call((c||document).querySelectorAll(s));
const toFa=n=>Number(n).toLocaleString("fa-IR");
const faDigits=s=>String(s).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const enDigits=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const money=n=>"<span class='num'>"+toFa(n)+"</span> <span class='unit'>تومان</span>";
const moneyText=n=>toFa(n)+" تومان";
const offPercent=p=>p.oldPrice&&p.oldPrice>p.price?Math.round((1-p.price/p.oldPrice)*100):0;
const getProduct=id=>PRODUCTS.filter(p=>p.id===id)[0]||null;
const catTitle=id=>{const c=CATEGORIES.filter(x=>x.id===id)[0];return c?c.title:""};
const escapeHtml=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function currentPage(){
 const seg=location.pathname.replace(/\/+$/,"").split("/").pop()||"index.html";
 const low=seg.toLowerCase();
 return low.indexOf(".html")>-1?low:(low===""?"index.html":low+".html");
}

/* آیکون‌های وکتور دسته‌بندی اشتراک‌ها */
function categoryIconSvg(id){
 const map={
  vpn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 4v6c0 5-3.5 9.2-8 10-4.5-.8-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
  ai:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
  telegram:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
  stars:'<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  apple:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6.5 16c.8-1.5 4.2-1.5 5 0M14.5 10h4M14.5 14h3"/></svg>',
  steam:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1.1"/><circle cx="17.5" cy="13" r="1.1"/></svg>'
 };
 return map[id]||map.vpn;
}

/* رندر وکتور استودیویی اشتراک‌ها و گیفت کارت‌ها */
function placeholderImage(p,i){
 i=i||0;
 const g=CATEGORY_GRADIENTS[p.category]||["#3b82f6","#06b6d4"];
 const angle=i===0?"0,0 1,1":(i===1?"1,0 0,1":"0.5,0 0.5,1");
 const [x1y1,x2y2]=angle.split(" ");
 const [x1,y1]=x1y1.split(",");
 const [x2,y2]=x2y2.split(",");
 const rot=i===1?-6:(i===2?6:0);
 let visual="";

 if(p.category==="vpn"){
  visual=
   '<g transform="translate(300 288) rotate('+rot+')">'+
   '<circle cx="0" cy="-6" r="154" fill="none" stroke="url(#rim)" stroke-width="2.5" stroke-dasharray="14 10" opacity="0.55"/>'+
   '<path d="M0 -148 L114 -102 L114 -10 C114 74 60 134 0 164 C-60 134 -114 74 -114 -10 L-114 -102 Z" fill="#141e38" stroke="url(#rim)" stroke-width="4.5"/>'+
   '<circle cx="0" cy="-4" r="48" fill="none" stroke="url(#rim)" stroke-width="4.5"/>'+
   '<path d="M-22 -4 L-6 14 L26 -22" fill="none" stroke="#22c55e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>'+
   '<rect x="-74" y="-176" width="148" height="32" rx="16" fill="#0f172a" stroke="url(#rim)" stroke-width="2"/>'+
   '<text x="0" y="-155" font-size="15" font-weight="700" fill="#e2e8f0" font-family="system-ui,sans-serif" text-anchor="middle">'+escapeHtml(p.brand.toUpperCase())+'</text>'+
   '</g>';
 }else if(p.category==="ai"){
  visual=
   '<g transform="translate(300 292) rotate('+rot+')">'+
   '<ellipse cx="0" cy="-8" rx="168" ry="58" transform="rotate(28)" fill="none" stroke="url(#rim)" stroke-width="3.5" opacity="0.8"/>'+
   '<ellipse cx="0" cy="-8" rx="168" ry="58" transform="rotate(-28)" fill="none" stroke="url(#rim)" stroke-width="3.5" opacity="0.8"/>'+
   '<polygon points="0,-82 72,-40 72,42 0,84 -72,42 -72,-40" fill="#181f3b" stroke="url(#rim)" stroke-width="4"/>'+
   '<circle cx="0" cy="0" r="28" fill="url(#rim)"/>'+
   '<circle cx="-138" cy="-78" r="12" fill="#22d3ee"/><circle cx="138" cy="-78" r="12" fill="#a78bfa"/>'+
   '<circle cx="-138" cy="78" r="12" fill="#a78bfa"/><circle cx="138" cy="78" r="12" fill="#22d3ee"/>'+
   '</g>';
 }else if(p.category==="telegram"){
  visual=
   '<g transform="translate(300 288) rotate('+rot+')">'+
   '<circle cx="0" cy="-6" r="144" fill="#12213d" stroke="url(#rim)" stroke-width="4"/>'+
   '<polygon points="-108,-6 96,-88 44,98 -18,32 -54,58 -40,12" fill="url(#rim)"/>'+
   '<polygon points="-18,32 96,-88 -40,12" fill="#0f172a" opacity="0.35"/>'+
   '<circle cx="88" cy="-98" r="22" fill="#f59e0b"/>'+
   '<polygon points="88,-112 92,-102 103,-102 94,-95 97,-85 88,-91 79,-85 82,-95 73,-102 84,-102" fill="#fff"/>'+
   '</g>';
 }else if(p.category==="stars"){
  visual=
   '<g transform="translate(300 292) rotate('+rot+')">'+
   '<circle cx="0" cy="-6" r="152" fill="none" stroke="url(#rim)" stroke-width="2.5" stroke-dasharray="10 10" opacity="0.6"/>'+
   '<polygon points="0,-136 38,-46 136,-38 60,26 84,122 0,68 -84,122 -60,26 -136,-38 -38,-46" fill="#231c10" stroke="url(#rim)" stroke-width="6" stroke-linejoin="round"/>'+
   '<polygon points="0,-92 24,-30 90,-24 40,18 56,82 0,46 -56,82 -40,18 -90,-24 -24,-30" fill="url(#rim)" opacity="0.9"/>'+
   '<circle cx="-118" cy="-102" r="10" fill="#fbbf24"/><circle cx="122" cy="-92" r="8" fill="#fb7185"/>'+
   '</g>';
 }else if(p.category==="apple"){
  visual=
   '<g transform="translate(300 290) rotate('+rot+')">'+
   '<rect x="-176" y="-114" width="352" height="224" rx="26" fill="#172034" stroke="url(#rim)" stroke-width="4"/>'+
   '<rect x="-148" y="-82" width="112" height="112" rx="24" fill="url(#scr)" stroke="url(#rim)" stroke-width="2"/>'+
   '<circle cx="-92" cy="-38" r="20" fill="url(#rim)"/>'+
   '<path d="M-126 10 C-118 -14 -66 -14 -58 10" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>'+
   '<rect x="-12" y="-76" width="154" height="20" rx="8" fill="#cbd5e1" opacity="0.85"/>'+
   '<rect x="-12" y="-38" width="116" height="14" rx="7" fill="rgba(255,255,255,0.22)"/>'+
   '<rect x="-12" y="-10" width="136" height="14" rx="7" fill="rgba(255,255,255,0.16)"/>'+
   '<rect x="-148" y="54" width="296" height="32" rx="10" fill="rgba(34,197,94,0.18)" stroke="#22c55e" stroke-width="1.5"/>'+
   '<text x="0" y="76" font-size="16" font-weight="700" fill="#86efac" font-family="system-ui,sans-serif" text-anchor="middle">VERIFIED APPLE ID · USA</text>'+
   '</g>';
 }else{
  visual=
   '<g transform="translate(300 290) rotate('+rot+')">'+
   '<rect x="-182" y="-116" width="364" height="232" rx="24" fill="#121e36" stroke="url(#rim)" stroke-width="4"/>'+
   '<rect x="-182" y="-116" width="364" height="58" rx="20" fill="url(#rim)" opacity="0.22"/>'+
   '<circle cx="96" cy="-16" r="44" fill="none" stroke="url(#rim)" stroke-width="7"/>'+
   '<circle cx="96" cy="-16" r="18" fill="url(#rim)"/>'+
   '<circle cx="18" cy="38" r="26" fill="none" stroke="#60a5fa" stroke-width="6"/>'+
   '<line x1="34" y1="24" x2="78" y2="-4" stroke="#93c5fd" stroke-width="10" stroke-linecap="round"/>'+
   '<text x="-146" y="-44" font-size="24" font-weight="800" fill="#f8fafc" font-family="system-ui,sans-serif" text-anchor="start">STEAM</text>'+
   '<text x="-146" y="-14" font-size="16" font-weight="600" fill="#94a3b8" font-family="system-ui,sans-serif" text-anchor="start">WALLET GIFT CARD</text>'+
   '<rect x="-146" y="42" width="124" height="38" rx="10" fill="url(#rim)"/>'+
   '<text x="-84" y="67" font-size="17" font-weight="800" fill="#ffffff" font-family="system-ui,sans-serif" text-anchor="middle">DIGITAL CODE</text>'+
   '</g>';
 }

 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">'+
 '<defs>'+
 '<linearGradient id="rim" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"><stop offset="0" stop-color="'+g[0]+'"/><stop offset="1" stop-color="'+g[1]+'"/></linearGradient>'+
 '<linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1224"/><stop offset="0.55" stop-color="#172447"/><stop offset="1" stop-color="#0a1020"/></linearGradient>'+
 '<radialGradient id="amb" cx="50%" cy="44%" r="54%"><stop offset="0" stop-color="'+g[0]+'" stop-opacity="0.34"/><stop offset="0.6" stop-color="'+g[1]+'" stop-opacity="0.12"/><stop offset="1" stop-color="#0d111e" stop-opacity="0"/></radialGradient>'+
 '</defs>'+
 '<rect width="600" height="600" fill="#0f1322"/>'+
 '<rect width="600" height="600" fill="url(#amb)"/>'+
 '<ellipse cx="300" cy="496" rx="150" ry="22" fill="#000" opacity="0.45"/>'+
 visual+
 '<text x="300" y="556" font-size="21" font-weight="600" letter-spacing="1.4" fill="#cbd5e1" opacity="0.72" font-family="system-ui,Arial,sans-serif" text-anchor="middle">'+escapeHtml(p.en)+'</text>'+
 '</svg>';
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}

/* تم */
function initTheme(){
 const saved=localStorage.getItem(STORE.themeKey);
 const prefersLight=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches;
 document.documentElement.setAttribute("data-theme",saved||(prefersLight?"light":"dark"));
 const btn=$("#themeBtn");
 if(btn)btn.addEventListener("click",function(){
  const next=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
  document.documentElement.setAttribute("data-theme",next);
  localStorage.setItem(STORE.themeKey,next);
 });
}

/* سبد سفارش با پشتیبانی از انتخاب پلن / مبلغ / ریجن */
function getCart(){
 try{
  const raw=JSON.parse(localStorage.getItem(STORE.cartKey));
  if(!Array.isArray(raw))return[];
  const clean=[];
  raw.forEach(function(item){
   if(!item||!item.id)return;
   const p=getProduct(item.id);
   if(!p||p.stock<=0)return;
   const color=(item.color&&p.colors.indexOf(item.color)>-1)?item.color:(p.colors[0]||"");
   const qty=Math.max(1,Math.min(Number(item.qty)||1,p.stock));
   const existing=clean.filter(x=>x.id===p.id&&x.color===color)[0];
   if(existing)existing.qty=Math.min(existing.qty+qty,p.stock);
   else clean.push({id:p.id,qty:qty,color:color});
  });
  return clean;
 }catch(e){return[]}
}
function saveCart(cart){
 localStorage.setItem(STORE.cartKey,JSON.stringify(cart));
 renderCartBadge();renderDrawer();
 document.dispatchEvent(new CustomEvent("cart:change",{detail:cart}));
}
function addToCart(id,qty,color){
 qty=qty||1;
 const p=getProduct(id);if(!p||p.stock===0)return;
 const chosenColor=(color&&p.colors.indexOf(color)>-1)?color:(p.colors[0]||"");
 const cart=getCart();
 const totalForProduct=cart.filter(i=>i.id===id).reduce((s,i)=>s+i.qty,0);
 if(totalForProduct>=p.stock){toast("حداکثر موجودی قابل سفارش در سبد شماست","warn");return}
 const addAllowed=Math.min(qty,p.stock-totalForProduct);
 const row=cart.filter(i=>i.id===id&&i.color===chosenColor)[0];
 if(row)row.qty+=addAllowed;else cart.push({id:id,qty:addAllowed,color:chosenColor});
 saveCart(cart);
 const label=p.title.length>32?p.title.slice(0,32)+"…":p.title;
 toast("«"+label+"» به سبد سفارش اضافه شد");
 const cb=$("#cartBtn");if(cb){cb.classList.add("bump");setTimeout(function(){cb.classList.remove("bump")},420)}
}
function changeQty(id,delta,color){
 const cart=getCart();
 const row=cart.filter(i=>i.id===id&&(color===undefined||color===""||i.color===color))[0];
 if(!row)return;
 const p=getProduct(id);if(!p)return;
 const totalOther=cart.filter(i=>i.id===id&&i!==row).reduce((s,i)=>s+i.qty,0);
 row.qty+=delta;
 if(row.qty<1)return removeFromCart(id,row.color);
 if(row.qty+totalOther>p.stock){
  row.qty=Math.max(1,p.stock-totalOther);
  toast("بیشتر از ظرفیت فعال این اشتراک نمی‌شود","warn");
 }
 saveCart(cart);
}
function removeFromCart(id,color){
 saveCart(getCart().filter(i=>!(i.id===id&&(color===undefined||color===""||i.color===color))));
 toast("آیتم از سبد سفارش حذف شد","warn");
}
function clearCart(){
 localStorage.removeItem(STORE.cartKey);renderCartBadge();renderDrawer();
 document.dispatchEvent(new CustomEvent("cart:change",{detail:[]}));
}
function cartCount(){return getCart().reduce(function(s,i){return s+i.qty},0)}
function cartTotal(){return getCart().reduce(function(s,i){const p=getProduct(i.id);return p?s+p.price*i.qty:s},0)}
function renderCartBadge(){
 const n=toFa(cartCount());const a=$("#cartCount"),b=$("#bnCount");
 if(a)a.textContent=n;if(b)b.textContent=n;
}

/* کد تخفیف و فاکتور */
function getCoupon(){
 const code=(localStorage.getItem(STORE.couponKey)||"").toUpperCase();
 if(!COUPONS[code])return null;
 const c=COUPONS[code];
 return {code:code,type:c.type,value:c.value,max:c.max,label:c.label};
}
function setCoupon(code){localStorage.setItem(STORE.couponKey,String(code).toUpperCase())}
function clearCoupon(){localStorage.removeItem(STORE.couponKey)}
function orderTotals(shipCost){
 let subtotal=0,saving=0,count=0;
 getCart().forEach(function(i){
  const p=getProduct(i.id);if(!p)return;
  subtotal+=p.price*i.qty;count+=i.qty;
  if(p.oldPrice)saving+=(p.oldPrice-p.price)*i.qty;
 });
 const c=getCoupon();let discount=0;
 if(c&&subtotal>0){
  discount=c.type==="percent"?Math.min(Math.round(subtotal*c.value/100),c.max||Infinity):c.value;
  discount=Math.min(discount,subtotal);
 }
 const base=(shipCost===undefined||shipCost===null)?SHIPPING[0].cost:shipCost;
 const shipping=subtotal===0?0:base;
 return {count:count,subtotal:subtotal,saving:saving,discount:discount,shipping:shipping,coupon:c,
  total:Math.max(0,subtotal-discount+shipping)};
}

/* کشوی سبد خرید */
function buildDrawer(){
 if($("#cartDrawer"))return;
 const el=document.createElement("aside");
 el.className="drawer";el.id="cartDrawer";el.setAttribute("aria-label","سبد خرید اشتراک");
 el.innerHTML='<div class="drawer-head"><h3>سبد خرید اشتراک و گیفت کارت</h3>'+
 '<button class="icon-btn" id="drawerClose" aria-label="بستن">✕</button></div>'+
 '<div class="drawer-body" id="drawerBody"></div>'+
 '<div class="drawer-foot"><div class="drawer-total"><span>جمع کل</span><span class="num" id="drawerTotal">۰ تومان</span></div>'+
 '<a class="btn btn-primary" href="cart.html">مشاهده سبد و تسویه</a>'+
 '<a class="btn btn-ghost" href="products.html">مشاهده همه اشتراک‌ها</a></div>';
 document.body.appendChild(el);
 $("#drawerClose").addEventListener("click",closeDrawer);
}
function renderDrawer(){
 const body=$("#drawerBody");if(!body)return;
 const cart=getCart();
 body.innerHTML=cart.length?cart.map(function(i){
  const p=getProduct(i.id);if(!p)return"";
  const cAttr=escapeHtml(i.color||"");
  return '<div class="ci"><img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
  '<div class="ci-info"><b>'+escapeHtml(p.title)+'</b><small>'+escapeHtml(p.brand)+(i.color?' · '+cAttr:'')+'</small>'+
  '<div class="ci-row"><div class="qty">'+
  '<button data-qty="'+p.id+'" data-color="'+cAttr+'" data-d="1" aria-label="افزایش">+</button><b class="num">'+toFa(i.qty)+'</b>'+
  '<button data-qty="'+p.id+'" data-color="'+cAttr+'" data-d="-1" aria-label="کاهش">−</button></div>'+
  '<span class="num">'+moneyText(p.price*i.qty)+'</span></div>'+
  '<button class="ci-del" data-del="'+p.id+'" data-color="'+cAttr+'">حذف</button></div></div>';
 }).join(""):'<div class="empty-cart"><span aria-hidden="true">⚡</span>سبد خرید خالی است.<br>VPN، اشتراک هوش مصنوعی، تلگرام پرمیوم، اپل آیدی یا گیفت کارت استیم انتخاب کنید.</div>';
 const t=$("#drawerTotal");if(t)t.textContent=moneyText(cartTotal());
}
function openDrawer(){buildDrawer();renderDrawer();$("#cartDrawer").classList.add("is-open");showOverlay()}
function closeDrawer(){const d=$("#cartDrawer");if(d)d.classList.remove("is-open");hideOverlay()}
function showOverlay(){const o=$("#overlay");if(o)o.hidden=false;document.body.style.overflow="hidden"}
function hideOverlay(){const o=$("#overlay");if(o)o.hidden=true;document.body.style.overflow=""}
function closeAll(){
 closeDrawer();
 const nav=$("#mainNav");if(nav)nav.classList.remove("is-open");
 const f=$("#filters");if(f)f.classList.remove("is-open");
 const mb=$("#menuBtn");if(mb)mb.setAttribute("aria-expanded","false");
 hideOverlay();
}

/* توست */
function toast(msg,type){
 let wrap=$(".toast-wrap");
 if(!wrap){wrap=document.createElement("div");wrap.className="toast-wrap";document.body.appendChild(wrap)}
 const t=document.createElement("div");t.className="toast";
 t.style.borderInlineStartColor=type==="warn"?"var(--warn)":"var(--ok)";
 t.textContent=msg;wrap.appendChild(t);
 setTimeout(function(){t.classList.add("out");setTimeout(function(){t.remove()},320)},2600);
}

/* کارت اشتراک / گیفت کارت */
function productCard(p){
 const off=offPercent(p),out=p.stock===0;
 const cornerTag=off
  ?'<span class="off-badge num">'+toFa(off)+'٪</span>'
  :(p.badge?'<span class="tag-badge">'+escapeHtml(p.badge)+'</span>':'');
 return '<article class="card tilt-card reveal">'+
 '<a class="card-media" href="product.html?id='+p.id+'">'+
 '<img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'" loading="lazy">'+
 cornerTag+'</a>'+
 '<div class="card-body"><span class="card-brand">'+escapeHtml(p.brand)+' · '+escapeHtml(catTitle(p.category))+'</span>'+
 '<h3 class="card-title"><a href="product.html?id='+p.id+'">'+escapeHtml(p.title)+'</a></h3>'+
 '<div class="card-rate num">★ '+toFa(p.rating)+' <span>('+toFa(p.reviews)+')</span></div>'+
 '<div class="card-price">'+(p.oldPrice?'<del class="num">'+toFa(p.oldPrice)+'</del>':'')+'<strong>'+money(p.price)+'</strong></div>'+
 '<button class="btn-add" data-add="'+p.id+'"'+(out?' disabled':'')+'>'+(out?'تکمیل ظرفیت':'افزودن به سبد خرید')+'</button>'+
 '</div></article>';
}

/* افکت عمق سه‌بعدی کارت‌ها هنگام حرکت ماوس */
function initCardTilt(){
 if(!window.matchMedia||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 $$(".tilt-card:not([data-tilt-bound])").forEach(function(card){
  card.setAttribute("data-tilt-bound","1");
  card.addEventListener("pointermove",function(e){
   const r=card.getBoundingClientRect();
   const x=(e.clientX-r.left)/r.width-0.5;
   const y=(e.clientY-r.top)/r.height-0.5;
   card.style.transform="perspective(900px) rotateX("+(-y*5).toFixed(2)+"deg) rotateY("+(x*5).toFixed(2)+"deg) translateY(-4px)";
  });
  card.addEventListener("pointerleave",function(){
   card.style.transform="";
  });
 });
}
window.initCardTilt=initCardTilt;

/* جست‌وجوی زنده */
function initSearch(){
 const form=$("#searchForm"),input=$("#searchInput"),box=$("#searchResults");
 if(!form||!input||!box)return;
 function run(){
  const q=input.value.trim().toLowerCase();
  if(q.length<2){box.hidden=true;return}
  const hits=PRODUCTS.filter(function(p){
   return (p.title+" "+p.en+" "+p.brand+" "+catTitle(p.category)).toLowerCase().indexOf(q)>-1;
  }).slice(0,6);
  box.innerHTML=hits.length?hits.map(function(p){
   return '<a class="sr-item" href="product.html?id='+p.id+'">'+
   '<img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'"><div><b>'+escapeHtml(p.title)+'</b>'+
   '<span class="num">'+escapeHtml(p.brand)+' · '+moneyText(p.price)+'</span></div></a>';
  }).join(""):'<div class="sr-empty">اشتراک یا گیفت کارتی با این عبارت پیدا نشد.</div>';
  box.hidden=false;
 }
 input.addEventListener("input",run);
 input.addEventListener("focus",run);
 form.addEventListener("submit",function(e){
  e.preventDefault();const q=input.value.trim();
  if(q)location.href="products.html?q="+encodeURIComponent(q);
 });
 document.addEventListener("click",function(e){if(!form.contains(e.target))box.hidden=true});
}

/* انیمیشن ظاهر شدن */
function initReveal(){
 const items=$$(".reveal:not(.in)");
 if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  items.forEach(function(el){el.classList.add("in")});return;
 }
 const vh=window.innerHeight||800;
 const io=new IntersectionObserver(function(entries,obs){
  entries.forEach(function(en,i){
   if(en.isIntersecting){
    setTimeout(function(){en.target.classList.add("in")},Math.min(i*40,180));
    obs.unobserve(en.target);
   }
  });
 },{threshold:0.04,rootMargin:"40px 0px 40px 0px"});
 items.forEach(function(el){
  const rect=el.getBoundingClientRect();
  if(rect.top<vh*1.05){el.classList.add("in")}
  else{io.observe(el)}
 });
 initCardTilt();
}
window.initReveal=initReveal;

/* ساخت هدر و فوتر */
(function buildLayout(){
 const page=currentPage();
 const cat=new URLSearchParams(location.search).get("cat")||"";
 const navItems=[{href:"index.html",label:"صفحه اصلی"},{href:"products.html",label:"همه سرویس‌ها"}]
  .concat(CATEGORIES.map(function(c){return {href:"products.html?cat="+c.id,label:c.title}}))
  .concat([{href:"about.html",label:"درباره ما"},{href:"contact.html",label:"تماس با ما"}]);
 function isActive(href){
  const parts=href.split("?");const f=parts[0];
  const hrefCat=parts[1]?(new URLSearchParams(parts[1]).get("cat")||""):"";
  if(f!==page)return false;
  if(f==="products.html")return hrefCat===cat;
  return true;
 }
 const headerHTML=
 '<div class="topbar"><div class="container topbar-inner">'+
 '<span>تحویل آنی اشتراک‌های NordVPN، Windscribe، ChatGPT Plus، تلگرام پرمیوم، استارز، اپل آیدی و استیم</span><span class="topbar-sep">|</span>'+
 '<span>گارانتی کامل تا آخرین روز اشتراک</span>'+
 '<a class="topbar-phone num" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></div></div>'+
 '<header class="site-header" id="siteHeader"><div class="container header-inner">'+
 '<button class="icon-btn menu-btn" id="menuBtn" aria-label="باز کردن منو" aria-expanded="false">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>'+
 '<a class="logo" href="index.html"><span class="logo-mark">T</span><span class="logo-text">تک‌<b>لند</b></span></a>'+
 '<form class="search" id="searchForm" role="search" autocomplete="off">'+
 '<svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg>'+
 '<input class="search-input" id="searchInput" type="search" placeholder="جست‌وجو: NordVPN، Windscribe، ChatGPT، تلگرام پرمیوم، استارز، اپل آیدی، استیم..." aria-label="جست‌وجوی اشتراک">'+
 '<button class="search-btn" type="submit">جست‌وجو</button>'+
 '<div class="search-results" id="searchResults" hidden></div></form>'+
 '<div class="header-actions">'+
 '<button class="icon-btn" id="themeBtn" aria-label="تغییر تم روشن و تیره">'+
 '<svg class="ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'+
 '<svg class="ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/>'+
 '<path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg></button>'+
 '<button class="icon-btn cart-btn" id="cartBtn" aria-label="سبد خرید">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.1 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20.5 8H6"/>'+
 '<circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>'+
 '<span class="badge num" id="cartCount">۰</span></button></div></div>'+
 '<nav class="main-nav" id="mainNav" aria-label="منوی اصلی"><div class="container"><ul class="nav-list">'+
 navItems.map(function(n){
  return '<li><a class="nav-link'+(isActive(n.href)?" is-on":"")+'" href="'+n.href+'">'+n.label+'</a></li>';
 }).join("")+
 '</ul></div></nav></header><div class="overlay" id="overlay" hidden></div>';

 const footerHTML=
 '<footer class="site-footer"><div class="container foot-grid">'+
 '<div class="foot-col"><a class="logo" href="index.html"><span class="logo-mark">T</span>'+
 '<span class="logo-text">تک‌<b>لند</b></span></a>'+
 '<p class="foot-about">تک‌لند مرجع تخصصی فروش قانونی VPNهای معتبر (NordVPN و Windscribe)، اشتراک‌های هوش مصنوعی، اپل آیدی وریفای‌شده، تلگرام پرمیوم، استارز و گیفت کارت استیم با تحویل آنی.</p>'+
 '<div class="socials"><a href="contact.html" aria-label="تلگرام">TG</a><a href="contact.html" aria-label="اینستاگرام">IG</a><a href="contact.html" aria-label="دیسکورد">DC</a></div></div>'+
 '<div class="foot-col"><h3>دسته‌بندی سرویس‌ها</h3><ul class="foot-links">'+
 CATEGORIES.map(function(c){return '<li><a href="products.html?cat='+c.id+'">'+c.title+'</a></li>'}).join("")+'</ul></div>'+
 '<div class="foot-col"><h3>راهنمای خرید آنلاین</h3><ul class="foot-links">'+
 '<li><a href="about.html">درباره تک‌لند</a></li><li><a href="contact.html">پشتیبانی و تماس</a></li>'+
 '<li><a href="cart.html">سبد خرید</a></li><li><a href="contact.html#faq">پرسش‌های پرتکرار</a></li>'+
 '<li><a href="contact.html#faq">ضمانت و تحویل آنی</a></li></ul></div>'+
 '<div class="foot-col"><h3>پشتیبانی</h3><ul class="foot-links plain">'+
 '<li>'+SHOP_INFO.address+'</li><li><a class="num" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></li>'+
 '<li><a href="mailto:'+SHOP_INFO.email+'">'+SHOP_INFO.email+'</a></li><li>'+SHOP_INFO.hours+'</li></ul></div></div>'+
 '<div class="container copyright"><span>© <b id="year" class="num">۱۴۰۴</b> تک‌لند. تمام حقوق محفوظ است.</span>'+
 '<span class="demo-note">فروشگاه آنلاین اشتراک‌های دیجیتال و گیفت کارت (نسخه نمایشی)</span></div></footer>'+
 '<nav class="bottom-nav" aria-label="منوی موبایل">'+
 '<a class="bn-item'+(page==="index.html"?" is-active":"")+'" href="index.html"><span><svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg></span>خانه</a>'+
 '<a class="bn-item'+(page==="products.html"?" is-active":"")+'" href="products.html"><span><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span>اشتراک‌ها</a>'+
 '<button class="bn-item" id="bnSearch" type="button"><span><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg></span>جست‌وجو</button>'+
 '<a class="bn-item'+(page==="cart.html"?" is-active":"")+'" href="cart.html"><span><svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20.5 8H6"/></svg></span>سبد<i class="bn-badge num" id="bnCount">۰</i></a></nav>';

 const h=document.getElementById("layoutHeader");if(h)h.outerHTML=headerHTML;
 const f=document.getElementById("layoutFooter");if(f)f.outerHTML=footerHTML;
})();

/* راه‌اندازی */
document.addEventListener("DOMContentLoaded",function(){
 initTheme();buildDrawer();renderCartBadge();renderDrawer();initSearch();initReveal();

 const menuBtn=$("#menuBtn"),nav=$("#mainNav"),overlay=$("#overlay");
 if(menuBtn&&nav)menuBtn.addEventListener("click",function(){
  const open=nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded",String(open));
  if(open)showOverlay();else hideOverlay();
 });
 if(overlay)overlay.addEventListener("click",closeAll);
 document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});

 const cartBtn=$("#cartBtn");if(cartBtn)cartBtn.addEventListener("click",openDrawer);
 const bnSearch=$("#bnSearch");
 if(bnSearch)bnSearch.addEventListener("click",function(){
  window.scrollTo({top:0,behavior:"smooth"});
  setTimeout(function(){const i=$("#searchInput");if(i)i.focus()},300);
 });

 document.addEventListener("click",function(e){
  const add=e.target.closest("[data-add]");if(add){addToCart(add.getAttribute("data-add"));return}
  const q=e.target.closest("[data-qty]");if(q){changeQty(q.getAttribute("data-qty"),Number(q.getAttribute("data-d")),q.getAttribute("data-color")||undefined);return}
  const del=e.target.closest("[data-del]");if(del){removeFromCart(del.getAttribute("data-del"),del.getAttribute("data-color")||undefined);return}
 });

 const header=$("#siteHeader");
 if(header){
  const onScroll=function(){header.classList.toggle("is-stuck",window.scrollY>10)};
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
 }

 window.addEventListener("storage",function(e){
  if(e.key===STORE.cartKey){renderCartBadge();renderDrawer()}
 });

 const y=$("#year");
 if(y){try{
  y.textContent=new Intl.DateTimeFormat("fa-IR-u-ca-persian",{year:"numeric"}).format(new Date()).replace(/[^۰-۹]/g,"");
 }catch(err){}}
});
