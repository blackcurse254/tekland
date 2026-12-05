/* تک‌لند | اسکریپت مشترک: هدر/فوتر، تم، سبد خرید، جست‌وجو، فاکتور */
const STORE={name:"تک‌لند",cartKey:"tekland_cart_v1",themeKey:"tekland_theme",couponKey:"tekland_coupon",orderKey:"tekland_last_order"};
const SHOP_INFO={
 name:"تک‌لند",phone:"۰۲۱-۹۱۰۰۰۰۰۰",phoneLink:"02191000000",email:"info@tekland.example",
 address:"تهران، خیابان ولیعصر، بالاتر از پارک ساعی، پلاک ۱۲۰۰، طبقه ۳",hours:"شنبه تا پنجشنبه، ۹ تا ۲۱"
};
const FREE_SHIPPING_MIN=5000000;
const SHIPPING=[
 {id:"post",title:"پست پیشتاز",desc:"۳ تا ۵ روز کاری، سراسر کشور",cost:89000},
 {id:"tipax",title:"تیپاکس",desc:"۲ تا ۴ روز کاری، تحویل درب منزل",cost:145000},
 {id:"peyk",title:"پیک موتوری تهران",desc:"تحویل همان روز، فقط داخل تهران",cost:120000}
];
const COUPONS={
 "TEKLAND10":{type:"percent",value:10,max:2000000,label:"۱۰٪ تخفیف (سقف ۲ میلیون تومان)"},
 "WELCOME":{type:"fixed",value:500000,label:"۵۰۰٬۰۰۰ تومان تخفیف خوش‌آمدگویی"}
};

/* ابزارها */
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>Array.prototype.slice.call((c||document).querySelectorAll(s));
const toFa=n=>Number(n).toLocaleString("fa-IR");
const faDigits=s=>String(s).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const enDigits=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const money=n=>toFa(n)+" <span class='unit'>تومان</span>";
const moneyText=n=>toFa(n)+" تومان";
const offPercent=p=>p.oldPrice?Math.round((1-p.price/p.oldPrice)*100):0;
const getProduct=id=>PRODUCTS.filter(p=>p.id===id)[0];
const catTitle=id=>{const c=CATEGORIES.filter(x=>x.id===id)[0];return c?c.title:""};
const escapeHtml=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* تصویر پیش‌فرض (SVG، بدون فایل خارجی) */
function placeholderImage(p,i){
 i=i||0;
 const g=CATEGORY_GRADIENTS[p.category]||["#5b7cfa","#a855f7"];
 const cx=300+(i%3-1)*45;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">'+
 '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+g[0]+'"/>'+
 '<stop offset="1" stop-color="'+g[1]+'"/></linearGradient></defs>'+
 '<rect width="600" height="600" fill="#11142a"/>'+
 '<circle cx="'+cx+'" cy="250" r="195" fill="url(#g)" opacity="0.38"/>'+
 '<circle cx="'+cx+'" cy="250" r="130" fill="url(#g)" opacity="0.25"/>'+
 '<text x="300" y="330" font-size="190" text-anchor="middle">'+p.emoji+'</text>'+
 '<text x="300" y="470" font-size="34" fill="#e7eaff" opacity="0.85" font-family="Arial,Helvetica,sans-serif" text-anchor="middle">'+p.en+'</text>'+
 '<text x="300" y="515" font-size="24" fill="#aab0e0" opacity="0.6" font-family="Arial,Helvetica,sans-serif" text-anchor="middle">TEKLAND</text></svg>';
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

/* سبد خرید */
function getCart(){try{return JSON.parse(localStorage.getItem(STORE.cartKey))||[]}catch(e){return[]}}
function saveCart(cart){
 localStorage.setItem(STORE.cartKey,JSON.stringify(cart));
 renderCartBadge();renderDrawer();
 document.dispatchEvent(new CustomEvent("cart:change",{detail:cart}));
}
function addToCart(id,qty){
 qty=qty||1;
 const p=getProduct(id);if(!p||p.stock===0)return;
 const cart=getCart();const row=cart.filter(i=>i.id===id)[0];
 if(row)row.qty=Math.min(row.qty+qty,p.stock);else cart.push({id:id,qty:Math.min(qty,p.stock)});
 saveCart(cart);
 toast("«"+p.title.slice(0,30)+"…» به سبد اضافه شد");
 const cb=$("#cartBtn");if(cb){cb.classList.add("bump");setTimeout(function(){cb.classList.remove("bump")},420)}
}
function changeQty(id,delta){
 const cart=getCart();const row=cart.filter(i=>i.id===id)[0];if(!row)return;
 const p=getProduct(id);row.qty+=delta;
 if(row.qty<1)return removeFromCart(id);
 if(row.qty>p.stock){row.qty=p.stock;toast("بیشتر از موجودی انبار نمی‌شود","warn")}
 saveCart(cart);
}
function removeFromCart(id){saveCart(getCart().filter(i=>i.id!==id));toast("محصول از سبد حذف شد","warn")}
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
 const shipping=subtotal===0?0:(subtotal>=FREE_SHIPPING_MIN?0:base);
 return {count:count,subtotal:subtotal,saving:saving,discount:discount,shipping:shipping,coupon:c,
  total:Math.max(0,subtotal-discount+shipping)};
}

/* کشوی سبد */
function buildDrawer(){
 if($("#cartDrawer"))return;
 const el=document.createElement("aside");
 el.className="drawer";el.id="cartDrawer";el.setAttribute("aria-label","سبد خرید");
 el.innerHTML='<div class="drawer-head"><h3>سبد خرید شما</h3>'+
 '<button class="icon-btn" id="drawerClose" aria-label="بستن">✕</button></div>'+
 '<div class="drawer-body" id="drawerBody"></div>'+
 '<div class="drawer-foot"><div class="drawer-total"><span>جمع کل</span><span id="drawerTotal">۰ تومان</span></div>'+
 '<a class="btn btn-primary" href="cart.html">مشاهده سبد و ثبت سفارش</a>'+
 '<a class="btn btn-ghost" href="products.html">ادامه خرید</a></div>';
 document.body.appendChild(el);
 $("#drawerClose").addEventListener("click",closeDrawer);
}
function renderDrawer(){
 const body=$("#drawerBody");if(!body)return;
 const cart=getCart();
 body.innerHTML=cart.length?cart.map(function(i){
  const p=getProduct(i.id);if(!p)return"";
  return '<div class="ci"><img src="'+placeholderImage(p)+'" alt="">'+
  '<div class="ci-info"><b>'+p.title+'</b><small>'+p.brand+' • '+catTitle(p.category)+'</small>'+
  '<div class="ci-row"><div class="qty">'+
  '<button data-qty="'+p.id+'" data-d="1" aria-label="افزایش">+</button><b>'+toFa(i.qty)+'</b>'+
  '<button data-qty="'+p.id+'" data-d="-1" aria-label="کاهش">−</button></div>'+
  '<span>'+moneyText(p.price*i.qty)+'</span></div>'+
  '<button class="ci-del" data-del="'+p.id+'">حذف</button></div></div>';
 }).join(""):'<div class="empty-cart"><span>🛒</span>سبد خرید خالی است.<br>از محصولات ما دیدن کنید.</div>';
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

/* کارت محصول */
function productCard(p){
 const off=offPercent(p),out=p.stock===0;
 return '<article class="card reveal">'+
 '<a class="card-media" href="product.html?id='+p.id+'">'+
 '<img src="'+placeholderImage(p)+'" alt="'+p.title+'" loading="lazy">'+
 (off?'<span class="off-badge">'+toFa(off)+'٪</span>':'')+
 (p.badge?'<span class="tag-badge">'+p.badge+'</span>':'')+'</a>'+
 '<div class="card-body"><span class="card-brand">'+p.brand+' • '+catTitle(p.category)+'</span>'+
 '<h3 class="card-title"><a href="product.html?id='+p.id+'">'+p.title+'</a></h3>'+
 '<div class="card-rate">★ '+toFa(p.rating)+' <span>('+toFa(p.reviews)+' نظر)</span></div>'+
 '<div class="card-price">'+(p.oldPrice?'<del>'+toFa(p.oldPrice)+'</del>':'')+'<strong>'+money(p.price)+'</strong></div>'+
 '<button class="btn-add" data-add="'+p.id+'"'+(out?' disabled':'')+'>'+(out?'ناموجود':'افزودن به سبد')+'</button>'+
 '</div></article>';
}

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
   '<img src="'+placeholderImage(p)+'" alt=""><div><b>'+p.title+'</b>'+
   '<span>'+p.brand+' • '+moneyText(p.price)+'</span></div></a>';
  }).join(""):'<div class="sr-empty">محصولی با این نام پیدا نشد.</div>';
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
 if(!("IntersectionObserver" in window)){items.forEach(function(el){el.classList.add("in")});return}
 const io=new IntersectionObserver(function(entries,obs){
  entries.forEach(function(en,i){
   if(en.isIntersecting){
    setTimeout(function(){en.target.classList.add("in")},i*60);
    obs.unobserve(en.target);
   }
  });
 },{threshold:.12,rootMargin:"0px 0px -40px 0px"});
 items.forEach(function(el){io.observe(el)});
}
window.initReveal=initReveal;

/* ساخت هدر و فوتر */
(function buildLayout(){
 const file=(location.pathname.split("/").pop()||"index.html").toLowerCase();
 const page=file===""?"index.html":file;
 const cat=new URLSearchParams(location.search).get("cat")||"";
 const navItems=[{href:"index.html",label:"صفحه اصلی"},{href:"products.html",label:"همه محصولات"}]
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
 '<span>ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان</span><span class="topbar-sep">|</span>'+
 '<span>۷ روز ضمانت بازگشت کالا</span>'+
 '<a class="topbar-phone" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></div></div>'+
 '<header class="site-header" id="siteHeader"><div class="container header-inner">'+
 '<button class="icon-btn menu-btn" id="menuBtn" aria-label="باز کردن منو" aria-expanded="false">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>'+
 '<a class="logo" href="index.html"><span class="logo-mark">T</span><span class="logo-text">تک‌<b>لند</b></span></a>'+
 '<form class="search" id="searchForm" role="search" autocomplete="off">'+
 '<svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.2-3.2"/></svg>'+
 '<input class="search-input" id="searchInput" type="search" placeholder="دنبال چه محصولی می‌گردی؟" aria-label="جست‌وجوی محصول">'+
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
 '<span class="badge" id="cartCount">۰</span></button></div></div>'+
 '<nav class="main-nav" id="mainNav" aria-label="منوی اصلی"><div class="container"><ul class="nav-list">'+
 navItems.map(function(n){
  return '<li><a class="nav-link'+(isActive(n.href)?" is-on":"")+'" href="'+n.href+'">'+n.label+'</a></li>';
 }).join("")+
 '</ul></div></nav></header><div class="overlay" id="overlay" hidden></div>';

 const footerHTML=
 '<footer class="site-footer"><div class="container foot-grid">'+
 '<div class="foot-col"><a class="logo" href="index.html"><span class="logo-mark">T</span>'+
 '<span class="logo-text">تک‌<b>لند</b></span></a>'+
 '<p class="foot-about">تک‌لند فروشگاه تخصصی کالای دیجیتال است؛ از موبایل و لپ‌تاپ تا لوازم گیمینگ، با ضمانت اصالت کالا و پشتیبانی واقعی.</p>'+
 '<div class="socials"><a href="#" aria-label="اینستاگرام">IG</a><a href="#" aria-label="تلگرام">TG</a><a href="#" aria-label="واتساپ">WA</a></div></div>'+
 '<div class="foot-col"><h3>دسته‌بندی‌ها</h3><ul class="foot-links">'+
 CATEGORIES.map(function(c){return '<li><a href="products.html?cat='+c.id+'">'+c.title+'</a></li>'}).join("")+'</ul></div>'+
 '<div class="foot-col"><h3>راهنمای خرید</h3><ul class="foot-links">'+
 '<li><a href="about.html">درباره ما</a></li><li><a href="contact.html">تماس با ما</a></li>'+
 '<li><a href="cart.html">سبد خرید</a></li><li><a href="contact.html#faq">پرسش‌های پرتکرار</a></li>'+
 '<li><a href="contact.html#faq">شرایط بازگشت کالا</a></li></ul></div>'+
 '<div class="foot-col"><h3>تماس</h3><ul class="foot-links plain">'+
 '<li>'+SHOP_INFO.address+'</li><li><a href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></li>'+
 '<li><a href="mailto:'+SHOP_INFO.email+'">'+SHOP_INFO.email+'</a></li><li>'+SHOP_INFO.hours+'</li></ul></div></div>'+
 '<div class="container copyright"><span>© <b id="year">۱۴۰۴</b> تک‌لند. تمام حقوق محفوظ است.</span>'+
 '<span class="demo-note">این سایت نمونه‌ی نمایشی است و درگاه پرداخت واقعی ندارد.</span></div></footer>'+
 '<nav class="bottom-nav" aria-label="منوی موبایل">'+
 '<a class="bn-item'+(page==="index.html"?" is-active":"")+'" href="index.html"><span>🏠</span>خانه</a>'+
 '<a class="bn-item'+(page==="products.html"?" is-active":"")+'" href="products.html"><span>🗂️</span>محصولات</a>'+
 '<button class="bn-item" id="bnSearch"><span>🔍</span>جست‌وجو</button>'+
 '<a class="bn-item'+(page==="cart.html"?" is-active":"")+'" href="cart.html"><span>🛒</span>سبد<i class="bn-badge" id="bnCount">۰</i></a></nav>';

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
  const q=e.target.closest("[data-qty]");if(q){changeQty(q.getAttribute("data-qty"),Number(q.getAttribute("data-d")));return}
  const del=e.target.closest("[data-del]");if(del){removeFromCart(del.getAttribute("data-del"));return}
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
