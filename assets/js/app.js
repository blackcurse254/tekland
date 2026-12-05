/* تک‌لند | اسکریپت مشترک: سبد خرید چندپلنی، مودال جزئیات سریع، پیگیری سفارش و چیدمان یکپارچه */
const STORE={
 name:"تک‌لند",
 cartKey:"tekland_cart_v1",
 themeKey:"tekland_theme",
 couponKey:"tekland_coupon",
 orderKey:"tekland_last_order",
 ordersKey:"tekland_orders_v1"
};
const SHOP_INFO={
 name:"تک‌لند",
 phone:"۰۲۱-۹۱۰۰۰۰۰۰",
 phoneLink:"02191000000",
 email:"support@tekland.example",
 address:"پشتیبانی و تحویل ۱۰۰٪ آنلاین در سراسر کشور",
 hours:"پاسخگویی و تحویل دیجیتال: همه‌روزه ۹ تا ۲۴"
};
const SHIPPING=[
 {id:"instant",title:"تحویل آنی دیجیتال (۵ تا ۶۰ دقیقه)",desc:"ارسال خودکار کد، اطلاعات پلن یا فعال‌سازی مستقیم روی آیدی و ایمیل",cost:0},
 {id:"vip",title:"راه‌اندازی و تنظیم اختصاصی آنلاین",desc:"راهنمایی قدم‌به‌قدم و نصب VPN یا اپل آیدی روی دستگاه شما توسط کارشناس",cost:120000}
];

/* ابزارها */
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>Array.prototype.slice.call((c||document).querySelectorAll(s));
const toFa=n=>Number(n).toLocaleString("fa-IR");
const faDigits=s=>String(s).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const enDigits=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d));
const money=n=>"<span class='num'>"+toFa(n)+"</span> <span class='unit'>تومان</span>";
const moneyText=n=>toFa(n)+" تومان";
const getProduct=id=>PRODUCTS.filter(p=>p.id===id)[0]||null;
const getVariant=(p,idOrLabel)=>{
 if(!p||!Array.isArray(p.variants)||!p.variants.length)return null;
 return p.variants.filter(v=>v.id===idOrLabel||v.label===idOrLabel)[0]||p.variants[0];
};
const cheapestVariant=p=>{
 if(!p||!Array.isArray(p.variants)||!p.variants.length)return {id:"",label:"",price:0,oldPrice:null};
 return p.variants.reduce((a,b)=>b.price<a.price?b:a,p.variants[0]);
};
const hasSale=p=>Boolean(p&&Array.isArray(p.variants)&&p.variants.some(v=>v.oldPrice&&v.oldPrice>v.price));
const offPercent=(p,variant)=>{
 const v=variant||cheapestVariant(p);
 return v&&v.oldPrice&&v.oldPrice>v.price?Math.round((1-v.price/v.oldPrice)*100):0;
};
const getCategory=id=>CATEGORIES.filter(x=>x.id===id)[0]||null;
const catTitle=id=>{const c=getCategory(id);return c?c.title:""};
const escapeHtml=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function currentPage(){
 const seg=location.pathname.replace(/\/+$/,"").split("/").pop()||"index.html";
 const low=seg.toLowerCase();
 return low.indexOf(".html")>-1?low:(low===""?"index.html":low+".html");
}

/* آیکون‌های وکتور سرویس‌ها */
const SVG_ICONS={
 eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
 info:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>'
};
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

/* تصویر وکتور استودیویی کارت‌ها */
function placeholderImage(p,i){
 i=i||0;
 const g=CATEGORY_GRADIENTS[p.category]||["#6d5dfc","#38bdf8"];
 const angle=i===0?"0,0 1,1":(i===1?"1,0 0,1":"0.5,0 0.5,1");
 const parts=angle.split(" ");
 const p1=parts[0].split(","),p2=parts[1].split(",");
 const rot=i===1?-6:(i===2?6:0);
 let visual="";

 if(p.category==="vpn"){
  visual=
   '<g transform="translate(300 288) rotate('+rot+')">'+
   '<circle cx="0" cy="-6" r="154" fill="none" stroke="url(#rim)" stroke-width="2.5" stroke-dasharray="14 10" opacity="0.55"/>'+
   '<path d="M0 -148 L114 -102 L114 -10 C114 74 60 134 0 164 C-60 134 -114 74 -114 -10 L-114 -102 Z" fill="#101a2c" stroke="url(#rim)" stroke-width="4.5"/>'+
   '<circle cx="0" cy="-4" r="48" fill="none" stroke="url(#rim)" stroke-width="4.5"/>'+
   '<path d="M-22 -4 L-6 14 L26 -22" fill="none" stroke="#28d17c" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>'+
   '<rect x="-74" y="-176" width="148" height="32" rx="16" fill="#080d18" stroke="url(#rim)" stroke-width="2"/>'+
   '<text x="0" y="-155" font-size="15" font-weight="700" fill="#e2e8f0" font-family="system-ui,sans-serif" text-anchor="middle">'+escapeHtml(p.brand.toUpperCase())+'</text>'+
   '</g>';
 }else if(p.category==="ai"){
  visual=
   '<g transform="translate(300 292) rotate('+rot+')">'+
   '<ellipse cx="0" cy="-8" rx="168" ry="58" transform="rotate(28)" fill="none" stroke="url(#rim)" stroke-width="3.5" opacity="0.8"/>'+
   '<ellipse cx="0" cy="-8" rx="168" ry="58" transform="rotate(-28)" fill="none" stroke="url(#rim)" stroke-width="3.5" opacity="0.8"/>'+
   '<polygon points="0,-82 72,-40 72,42 0,84 -72,42 -72,-40" fill="#141e31" stroke="url(#rim)" stroke-width="4"/>'+
   '<circle cx="0" cy="0" r="28" fill="url(#rim)"/>'+
   '<circle cx="-138" cy="-78" r="12" fill="#38bdf8"/><circle cx="138" cy="-78" r="12" fill="#a99fff"/>'+
   '<circle cx="-138" cy="78" r="12" fill="#a99fff"/><circle cx="138" cy="78" r="12" fill="#38bdf8"/>'+
   '</g>';
 }else if(p.category==="telegram"){
  visual=
   '<g transform="translate(300 288) rotate('+rot+')">'+
   '<circle cx="0" cy="-6" r="144" fill="#101a2c" stroke="url(#rim)" stroke-width="4"/>'+
   '<polygon points="-108,-6 96,-88 44,98 -18,32 -54,58 -40,12" fill="url(#rim)"/>'+
   '<polygon points="-18,32 96,-88 -40,12" fill="#080d18" opacity="0.35"/>'+
   '<circle cx="88" cy="-98" r="22" fill="#fbbf24"/>'+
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
   '<rect x="-176" y="-114" width="352" height="224" rx="26" fill="#141e31" stroke="url(#rim)" stroke-width="4"/>'+
   '<rect x="-148" y="-82" width="112" height="112" rx="24" fill="url(#scr)" stroke="url(#rim)" stroke-width="2"/>'+
   '<circle cx="-92" cy="-38" r="20" fill="url(#rim)"/>'+
   '<path d="M-126 10 C-118 -14 -66 -14 -58 10" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>'+
   '<rect x="-12" y="-76" width="154" height="20" rx="8" fill="#cbd5e1" opacity="0.85"/>'+
   '<rect x="-12" y="-38" width="116" height="14" rx="7" fill="rgba(255,255,255,0.22)"/>'+
   '<rect x="-12" y="-10" width="136" height="14" rx="7" fill="rgba(255,255,255,0.16)"/>'+
   '<rect x="-148" y="54" width="296" height="32" rx="10" fill="rgba(40,209,124,0.18)" stroke="#28d17c" stroke-width="1.5"/>'+
   '<text x="0" y="76" font-size="16" font-weight="700" fill="#86efac" font-family="system-ui,sans-serif" text-anchor="middle">VERIFIED APPLE ID · USA</text>'+
   '</g>';
 }else{
  visual=
   '<g transform="translate(300 290) rotate('+rot+')">'+
   '<rect x="-182" y="-116" width="364" height="232" rx="24" fill="#101a2c" stroke="url(#rim)" stroke-width="4"/>'+
   '<rect x="-182" y="-116" width="364" height="58" rx="20" fill="url(#rim)" opacity="0.22"/>'+
   '<circle cx="96" cy="-16" r="44" fill="none" stroke="url(#rim)" stroke-width="7"/>'+
   '<circle cx="96" cy="-16" r="18" fill="url(#rim)"/>'+
   '<circle cx="18" cy="38" r="26" fill="none" stroke="#38bdf8" stroke-width="6"/>'+
   '<line x1="34" y1="24" x2="78" y2="-4" stroke="#93c5fd" stroke-width="10" stroke-linecap="round"/>'+
   '<text x="-146" y="-44" font-size="24" font-weight="800" fill="#f8fafc" font-family="system-ui,sans-serif" text-anchor="start">STEAM</text>'+
   '<text x="-146" y="-14" font-size="16" font-weight="600" fill="#96a4bc" font-family="system-ui,sans-serif" text-anchor="start">WALLET GIFT CARD</text>'+
   '<rect x="-146" y="42" width="124" height="38" rx="10" fill="url(#rim)"/>'+
   '<text x="-84" y="67" font-size="17" font-weight="800" fill="#ffffff" font-family="system-ui,sans-serif" text-anchor="middle">DIGITAL CODE</text>'+
   '</g>';
 }

 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">'+
 '<defs>'+
 '<linearGradient id="rim" x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'"><stop offset="0" stop-color="'+g[0]+'"/><stop offset="1" stop-color="'+g[1]+'"/></linearGradient>'+
 '<linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#080d18"/><stop offset="0.55" stop-color="#141e31"/><stop offset="1" stop-color="#0a1020"/></linearGradient>'+
 '<radialGradient id="amb" cx="50%" cy="44%" r="54%"><stop offset="0" stop-color="'+g[0]+'" stop-opacity="0.34"/><stop offset="0.6" stop-color="'+g[1]+'" stop-opacity="0.12"/><stop offset="1" stop-color="#080d18" stop-opacity="0"/></radialGradient>'+
 '</defs>'+
 '<rect width="600" height="600" fill="#0c1425"/>'+
 '<rect width="600" height="600" fill="url(#amb)"/>'+
 '<ellipse cx="300" cy="496" rx="150" ry="22" fill="#000" opacity="0.45"/>'+
 visual+
 '<text x="300" y="556" font-size="21" font-weight="600" letter-spacing="1.4" fill="#cbd5e1" opacity="0.74" font-family="system-ui,Arial,sans-serif" text-anchor="middle">'+escapeHtml(p.en)+'</text>'+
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

/* سبد خرید با پشتیبانی از پلن‌های قیمت‌گذاری‌شده */
function getCart(){
 try{
  const raw=JSON.parse(localStorage.getItem(STORE.cartKey));
  if(!Array.isArray(raw))return[];
  const clean=[];
  raw.forEach(function(item){
   if(!item||!item.id)return;
   const p=getProduct(item.id);
   if(!p||p.stock<=0)return;
   const v=getVariant(p,item.variantId||item.color);
   if(!v)return;
   const qty=Math.max(1,Math.min(Number(item.qty)||1,p.stock));
   const existing=clean.filter(x=>x.id===p.id&&x.variantId===v.id)[0];
   if(existing)existing.qty=Math.min(existing.qty+qty,p.stock);
   else clean.push({id:p.id,variantId:v.id,qty:qty});
  });
  return clean;
 }catch(e){return[]}
}
function saveCart(cart){
 localStorage.setItem(STORE.cartKey,JSON.stringify(cart));
 renderCartBadge();renderDrawer();
 document.dispatchEvent(new CustomEvent("cart:change",{detail:cart}));
}
function addToCart(id,qty,variantId){
 qty=qty||1;
 const p=getProduct(id);if(!p||p.stock===0)return;
 const v=variantId?getVariant(p,variantId):cheapestVariant(p);
 if(!v)return;
 const cart=getCart();
 const totalForProduct=cart.filter(i=>i.id===id).reduce((s,i)=>s+i.qty,0);
 if(totalForProduct>=p.stock){toast("حداکثر ظرفیت قابل سفارش این سرویس در سبد شماست","warn");return}
 const addAllowed=Math.min(qty,p.stock-totalForProduct);
 const row=cart.filter(i=>i.id===id&&i.variantId===v.id)[0];
 if(row)row.qty+=addAllowed;else cart.push({id:id,variantId:v.id,qty:addAllowed});
 saveCart(cart);
 const label=p.title.length>30?p.title.slice(0,30)+"…":p.title;
 toast("«"+label+" · "+v.label+"» به سبد اضافه شد");
 const cb=$("#cartBtn");if(cb){cb.classList.add("bump");setTimeout(function(){cb.classList.remove("bump")},420)}
}
function changeQty(id,delta,variantId){
 const cart=getCart();
 const row=cart.filter(i=>i.id===id&&(!variantId||i.variantId===variantId))[0];
 if(!row)return;
 const p=getProduct(id);if(!p)return;
 const totalOther=cart.filter(i=>i.id===id&&i!==row).reduce((s,i)=>s+i.qty,0);
 row.qty+=delta;
 if(row.qty<1)return removeFromCart(id,row.variantId);
 if(row.qty+totalOther>p.stock){
  row.qty=Math.max(1,p.stock-totalOther);
  toast("بیشتر از ظرفیت فعال این اشتراک نمی‌شود","warn");
 }
 saveCart(cart);
}
function removeFromCart(id,variantId){
 saveCart(getCart().filter(i=>!(i.id===id&&(!variantId||i.variantId===variantId))));
 toast("آیتم از سبد سفارش حذف شد","warn");
}
function clearCart(){
 localStorage.removeItem(STORE.cartKey);renderCartBadge();renderDrawer();
 document.dispatchEvent(new CustomEvent("cart:change",{detail:[]}));
}
function cartCount(){return getCart().reduce(function(s,i){return s+i.qty},0)}
function cartTotal(){
 return getCart().reduce(function(s,i){
  const p=getProduct(i.id),v=getVariant(p,i.variantId);
  return v?s+v.price*i.qty:s;
 },0);
}
function renderCartBadge(){
 const n=toFa(cartCount());const a=$("#cartCount"),b=$("#bnCount");
 if(a)a.textContent=n;if(b)b.textContent=n;
}

/* کد تخفیف و محاسبه فاکتور */
function getCoupon(){
 const code=(localStorage.getItem(STORE.couponKey)||"").toUpperCase();
 if(!window.COUPONS||!COUPONS[code])return null;
 const c=COUPONS[code];
 return {code:code,type:c.type,value:c.value,max:c.max,min:c.min||0,label:c.label};
}
function setCoupon(code){localStorage.setItem(STORE.couponKey,String(code).toUpperCase())}
function clearCoupon(){localStorage.removeItem(STORE.couponKey)}
function orderTotals(shipCost){
 let subtotal=0,saving=0,count=0;
 getCart().forEach(function(i){
  const p=getProduct(i.id);if(!p)return;
  const v=getVariant(p,i.variantId);if(!v)return;
  subtotal+=v.price*i.qty;count+=i.qty;
  if(v.oldPrice&&v.oldPrice>v.price)saving+=(v.oldPrice-v.price)*i.qty;
 });
 const c=getCoupon();let discount=0,couponMinPending=0;
 if(c&&subtotal>0){
  if(subtotal>=(c.min||0)){
   discount=c.type==="percent"?Math.min(Math.round(subtotal*c.value/100),c.max||Infinity):c.value;
   discount=Math.min(discount,subtotal);
  }else{
   couponMinPending=c.min;
  }
 }
 const base=(shipCost===undefined||shipCost===null)?SHIPPING[0].cost:shipCost;
 const shipping=subtotal===0?0:base;
 return {
  count:count,subtotal:subtotal,saving:saving,discount:discount,
  shipping:shipping,coupon:c,couponMinPending:couponMinPending,
  total:Math.max(0,subtotal-discount+shipping)
 };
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
 '<a class="btn btn-ghost" href="products.html">مشاهده همه سرویس‌ها</a></div>';
 document.body.appendChild(el);
 $("#drawerClose").addEventListener("click",closeAll);
}
function renderDrawer(){
 const body=$("#drawerBody");if(!body)return;
 const cart=getCart();
 body.innerHTML=cart.length?cart.map(function(i){
  const p=getProduct(i.id),v=getVariant(p,i.variantId);
  if(!p||!v)return"";
  const vAttr=escapeHtml(v.id);
  return '<div class="ci"><img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
  '<div class="ci-info"><b>'+escapeHtml(p.title)+'</b><small>'+escapeHtml(p.brand)+' · '+escapeHtml(v.label)+'</small>'+
  '<div class="ci-row"><div class="qty">'+
  '<button data-qty="'+p.id+'" data-variant="'+vAttr+'" data-d="1" aria-label="افزایش">+</button><b class="num">'+toFa(i.qty)+'</b>'+
  '<button data-qty="'+p.id+'" data-variant="'+vAttr+'" data-d="-1" aria-label="کاهش">−</button></div>'+
  '<span class="num">'+moneyText(v.price*i.qty)+'</span></div>'+
  '<button class="ci-del" data-del="'+p.id+'" data-variant="'+vAttr+'">حذف</button></div></div>';
 }).join(""):'<div class="empty-cart"><span aria-hidden="true">⚡</span>سبد خرید خالی است.<br>VPN، اشتراک هوش مصنوعی، تلگرام پرمیوم، استارز، اپل آیدی یا گیفت کارت استیم انتخاب کنید.</div>';
 const t=$("#drawerTotal");if(t)t.textContent=moneyText(cartTotal());
}
function openDrawer(){
 closeAll(false);
 buildDrawer();renderDrawer();
 $("#cartDrawer").classList.add("is-open");
 showOverlay();
}

/* مودال جزئیات سریع محصول */
function buildQuickViewModal(){
 if($("#productModal"))return;
 const el=document.createElement("section");
 el.className="modal";el.id="productModal";
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","modalProductTitle");
 el.innerHTML='<button class="modal-close" type="button" data-close-modal aria-label="بستن">✕</button><div id="productModalContent"></div>';
 document.body.appendChild(el);
}
function openQuickView(productId,preselectId){
 buildQuickViewModal();
 const p=getProduct(productId);if(!p)return;
 const selected=preselectId?getVariant(p,preselectId):cheapestVariant(p);
 const related=PRODUCTS.filter(x=>x.id!==p.id&&(x.category===p.category||(x.needs&&p.needs&&x.needs.some(n=>p.needs.indexOf(n)>-1)))).slice(0,3);
 const box=$("#productModalContent");
 box.innerHTML=
 '<div class="product-modal-grid">'+
 '<div class="modal-product-art" style="--accent:'+escapeHtml(p.accent)+'"><img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
 '<a class="btn btn-ghost btn-small" href="product.html?id='+p.id+'&v='+encodeURIComponent(selected.id)+'" id="modal3dLink">نمای سه‌بعدی ۳۶۰° و بررسی کامل</a></div>'+
 '<div class="modal-content">'+
 '<span class="modal-category">'+escapeHtml(catTitle(p.category))+' · '+escapeHtml(p.brand)+'</span>'+
 '<h2 id="modalProductTitle">'+escapeHtml(p.title)+'</h2>'+
 '<p class="modal-summary">'+escapeHtml(p.short)+'</p>'+
 '<div class="benefits">'+(p.benefits||[]).map(item=>'<span class="benefit">'+SVG_ICONS.check+escapeHtml(item)+'</span>').join("")+'</div>'+
 '<strong class="variant-title">پلن موردنظر را انتخاب کنید</strong>'+
 '<div class="variants">'+p.variants.map(v=>
  '<div class="variant-option"><input type="radio" name="quickVariant" id="qv-'+p.id+'-'+v.id+'" value="'+escapeHtml(v.id)+'"'+(v.id===selected.id?" checked":"")+'>'+
  '<label for="qv-'+p.id+'-'+v.id+'"><span>'+escapeHtml(v.label)+'</span><span>'+(v.oldPrice?'<s class="num">'+moneyText(v.oldPrice)+'</s>':'')+'<strong class="num">'+moneyText(v.price)+'</strong></span></label></div>'
 ).join("")+'</div>'+
 '<div class="info-box">'+SVG_ICONS.info+'<span><b>روش و زمان تحویل</b><br>'+escapeHtml(p.delivery)+'</span></div>'+
 '<div class="modal-buy-row"><div class="modal-price"><small>مبلغ پلن انتخابی</small><strong class="num" id="modalPrice">'+moneyText(selected.price)+'</strong></div>'+
 '<div class="modal-buy-actions"><button class="btn btn-primary" id="modalAddButton" type="button">افزودن به سبد</button></div></div>'+
 (related.length?'<div class="related"><strong>محصولات مرتبط</strong><div class="related-list">'+
  related.map(r=>'<button class="related-chip" type="button" data-quickview="'+r.id+'"><i style="background:'+escapeHtml(r.accent)+'"></i>'+escapeHtml(r.title)+'</button>').join("")+
 '</div></div>':"")+
 '</div></div>';

 $$('input[name="quickVariant"]',box).forEach(function(inp){
  inp.addEventListener("change",function(){
   const chosen=getVariant(p,inp.value);
   if(chosen){
    $("#modalPrice").textContent=moneyText(chosen.price);
    const l3d=$("#modal3dLink");
    if(l3d)l3d.href="product.html?id="+p.id+"&v="+encodeURIComponent(chosen.id);
   }
  });
 });
 $("#modalAddButton",box).addEventListener("click",function(){
  const inp=box.querySelector('input[name="quickVariant"]:checked');
  addToCart(p.id,1,inp?inp.value:selected.id);
  openDrawer();
 });

 closeAll(false);
 $("#productModal").classList.add("is-open");
 showOverlay();
}

/* تاریخچه سفارش‌ها و پیگیری («سفارش‌های من») */
function getOrders(){
 try{
  const raw=JSON.parse(localStorage.getItem(STORE.ordersKey));
  return Array.isArray(raw)?raw:[];
 }catch(e){return[]}
}
function saveOrderRecord(order){
 const list=getOrders().filter(o=>o.id!==order.id);
 list.unshift(order);
 localStorage.setItem(STORE.ordersKey,JSON.stringify(list.slice(0,25)));
}
function orderCardHtml(order,highlight){
 let dateStr="";
 try{dateStr=new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(order.createdAt))}
 catch(e){dateStr=String(order.createdAt||"")}
 const itemsList=Array.isArray(order.items)?order.items:[];
 return '<article class="order-card'+(highlight?" highlight":"")+'">'+
 '<div class="order-head"><strong class="num">سفارش '+escapeHtml(order.id)+'</strong><span class="order-status">'+escapeHtml(order.status||"ثبت‌شده (نمایشی)")+'</span></div>'+
 '<small class="num">'+escapeHtml(dateStr)+' · '+moneyText(order.total)+'</small>'+
 (order.customer&&order.customer.email?'<small dir="ltr" style="text-align:start">تحویل به: '+escapeHtml(order.customer.email)+'</small>':'')+
 '<ul class="order-items">'+itemsList.map(it=>'<li class="num">'+toFa(it.qty)+'× '+escapeHtml(it.title)+(it.variant?' · '+escapeHtml(it.variant):'')+'</li>').join("")+'</ul>'+
 '</article>';
}
function buildOrdersModal(){
 if($("#ordersModal"))return;
 const el=document.createElement("section");
 el.className="modal orders-modal";el.id="ordersModal";
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","ordersTitle");
 el.innerHTML='<button class="modal-close" type="button" data-close-modal aria-label="بستن">✕</button><div class="orders-content" id="ordersContent"></div>';
 document.body.appendChild(el);
}
function openOrders(highlightId){
 buildOrdersModal();
 const orders=getOrders();
 const box=$("#ordersContent");
 box.innerHTML='<h2 id="ordersTitle">سفارش‌های من و پیگیری</h2>'+
 '<p class="muted" style="font-size:13px">شماره پیگیری سفارش را وارد کنید یا سوابق ثبت‌شده در این مرورگر را ببینید.</p>'+
 '<form class="track-row" id="trackForm"><input id="trackInput" inputmode="numeric" autocomplete="off" placeholder="شماره پیگیری (مثال: ۴۸۱۹۲۳۰۱)" aria-label="شماره پیگیری">'+
 '<button type="submit">پیگیری</button></form>'+
 '<div id="orderResults">'+(orders.length?orders.map(o=>orderCardHtml(o,Boolean(highlightId&&o.id===highlightId))).join("")
  :'<div class="empty-state" style="padding:26px"><b>هنوز سفارشی ثبت نشده است</b>سفارش‌های آزمایشی شما پس از ثبت در این مرورگر ذخیره می‌شوند.</div>')+
 '</div>';

 $("#trackForm",box).addEventListener("submit",function(e){
  e.preventDefault();
  const q=enDigits($("#trackInput").value).replace(/[^0-9a-zA-Z-]/g,"").toUpperCase();
  const list=getOrders();
  const found=list.filter(o=>enDigits(o.id).toUpperCase()===q)[0];
  $("#orderResults").innerHTML=found?orderCardHtml(found,true):'<div class="empty-state" style="padding:24px"><b>سفارشی با این شماره پیدا نشد</b>شماره پیگیری را بدون فاصله وارد کنید.</div>';
 });

 closeAll(false);
 $("#ordersModal").classList.add("is-open");
 showOverlay();
}

function showOverlay(){
 const o=$("#overlay");if(o)o.hidden=false;
 document.body.classList.add("locked");
}
function hideOverlay(){
 const o=$("#overlay");if(o)o.hidden=true;
 document.body.classList.remove("locked");
}
function closeAll(restoreOverlay){
 const d=$("#cartDrawer");if(d)d.classList.remove("is-open");
 const pm=$("#productModal");if(pm)pm.classList.remove("is-open");
 const om=$("#ordersModal");if(om)om.classList.remove("is-open");
 const nav=$("#mainNav");if(nav)nav.classList.remove("is-open");
 const f=$("#filters");if(f)f.classList.remove("is-open");
 const mb=$("#menuBtn");if(mb)mb.setAttribute("aria-expanded","false");
 if(restoreOverlay!==false)hideOverlay();
}

/* توست */
function toast(msg,type){
 let wrap=$(".toast-wrap");
 if(!wrap){wrap=document.createElement("div");wrap.className="toast-wrap";document.body.appendChild(wrap)}
 const t=document.createElement("div");t.className="toast";
 t.style.borderInlineStartColor=type==="warn"?"var(--warn)":(type==="error"?"var(--danger)":"var(--ok)");
 t.textContent=msg;wrap.appendChild(t);
 setTimeout(function(){t.classList.add("out");setTimeout(function(){t.remove()},320)},2700);
}

/* کارت محصول یکپارچه با قیمت شفاف پلن و پیش‌نمایش سریع */
function productCard(p){
 const first=cheapestVariant(p);
 const off=offPercent(p,first);
 const out=p.stock===0;
 const cornerLeft=off?'<span class="off-badge num">'+toFa(off)+'٪ تخفیف</span>':'';
 const cornerRight=p.badge?'<span class="tag-badge">'+escapeHtml(p.badge)+'</span>':'';
 return '<article class="card tilt-card reveal">'+
 '<a class="card-media" href="product.html?id='+p.id+'">'+
 '<img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'" loading="lazy">'+
 cornerRight+cornerLeft+'</a>'+
 '<div class="card-body">'+
 '<div class="card-meta"><span>'+escapeHtml(p.brand)+' · '+escapeHtml(catTitle(p.category))+'</span><span class="available">'+(out?'ناموجود':'قابل سفارش')+'</span></div>'+
 '<h3 class="card-title"><a href="product.html?id='+p.id+'">'+escapeHtml(p.title)+'</a></h3>'+
 '<p class="card-summary">'+escapeHtml(p.short)+'</p>'+
 '<div class="card-rate num">★ '+toFa(p.rating)+' <span>('+toFa(p.reviews)+')</span></div>'+
 '<div class="card-price"><div><span class="price-caption">شروع قیمت از</span><strong>'+money(first.price)+'</strong></div>'+
 (first.oldPrice?'<del class="num">'+toFa(first.oldPrice)+'</del>':'')+'</div>'+
 '<div class="product-actions">'+
 '<button class="btn-add" data-add="'+p.id+'" data-variant="'+escapeHtml(first.id)+'"'+(out?' disabled':'')+'>'+(out?'تکمیل ظرفیت':'افزودن به سبد')+'</button>'+
 '<button class="detail-button" type="button" data-quickview="'+p.id+'" aria-label="پیش‌نمایش سریع '+escapeHtml(p.title)+'">'+SVG_ICONS.eye+'</button>'+
 '</div>'+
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
   card.style.transform="perspective(900px) rotateX("+(-y*4.5).toFixed(2)+"deg) rotateY("+(x*4.5).toFixed(2)+"deg) translateY(-4px)";
  });
  card.addEventListener("pointerleave",function(){card.style.transform=""});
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
   return (p.title+" "+p.en+" "+p.brand+" "+p.short+" "+catTitle(p.category)).toLowerCase().indexOf(q)>-1;
  }).slice(0,6);
  box.innerHTML=hits.length?hits.map(function(p){
   const c=cheapestVariant(p);
   return '<a class="sr-item" href="product.html?id='+p.id+'">'+
   '<img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'"><div><b>'+escapeHtml(p.title)+'</b>'+
   '<span class="num">'+escapeHtml(p.brand)+' · از '+moneyText(c.price)+'</span></div></a>';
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
    setTimeout(function(){en.target.classList.add("in")},Math.min(i*35,160));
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

/* ساخت هدر، فوتر، ناوبری موبایل و دکمه بازگشت به بالا */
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
 '<div class="announcement"><div class="container announcement-inner"><span class="live-dot"></span>'+
 '<span>تحویل دیجیتال سفارش‌ها همه‌روزه از ساعت ۹ تا ۲۴ · کد تخفیف اولین خرید بالای ۸۰۰ هزار تومان: <b>WELCOME</b></span>'+
 '<a class="topbar-phone num" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></div></div>'+
 '<header class="site-header" id="siteHeader"><div class="container header-inner">'+
 '<button class="icon-btn menu-btn" id="menuBtn" aria-label="باز کردن منو" aria-expanded="false">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>'+
 '<a class="logo" href="index.html"><span class="logo-mark">T</span>'+
 '<span class="logo-copy"><strong>تک‌<b>لند</b></strong><small>فروشگاه خدمات دیجیتال</small></span></a>'+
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
 '<button class="icon-btn" id="ordersButton" type="button" aria-label="سفارش‌های من و پیگیری">'+
 '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></button>'+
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
 '<span class="logo-copy"><strong>تک‌<b>لند</b></strong><small>فروشگاه خدمات دیجیتال</small></span></a>'+
 '<p class="foot-about">فروشگاه تخصصی اشتراک‌های NordVPN، Windscribe Pro، هوش مصنوعی (ChatGPT Plus و Claude)، اپل آیدی وریفای‌شده، تلگرام پرمیوم، استارز و گیفت کارت استیم با قیمت شفاف هر پلن و تحویل دیجیتال.</p>'+
 '<span class="footer-status"><i></i>پشتیبانی همه‌روزه ۹ تا ۲۴</span>'+
 '<div class="socials"><a href="contact.html" aria-label="تلگرام">TG</a><a href="contact.html" aria-label="اینستاگرام">IG</a><a href="contact.html" aria-label="دیسکورد">DC</a></div></div>'+
 '<div class="foot-col"><h3>دسته‌بندی سرویس‌ها</h3><ul class="foot-links">'+
 CATEGORIES.map(function(c){return '<li><a href="products.html?cat='+c.id+'">'+c.title+'</a></li>'}).join("")+'</ul></div>'+
 '<div class="foot-col"><h3>راهنما و سفارش‌ها</h3><ul class="foot-links">'+
 '<li><a href="index.html#guide">راهنمای انتخاب پلن</a></li>'+
 '<li><a href="index.html#how">نحوه خرید و تحویل</a></li>'+
 '<li><button type="button" id="footerOrders">سفارش‌های من و پیگیری</button></li>'+
 '<li><a href="cart.html">سبد خرید</a></li>'+
 '<li><a href="about.html">درباره تک‌لند</a></li>'+
 '<li><a href="contact.html#faq">پرسش‌های پرتکرار</a></li></ul></div>'+
 '<div class="foot-col"><h3>پشتیبانی</h3><ul class="foot-links plain">'+
 '<li>'+SHOP_INFO.address+'</li><li><a class="num" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a></li>'+
 '<li><a href="mailto:'+SHOP_INFO.email+'">'+SHOP_INFO.email+'</a></li><li>'+SHOP_INFO.hours+'</li></ul></div></div>'+
 '<div class="container copyright"><span>© <b id="year" class="num">۱۴۰۵</b> تک‌لند. تمام حقوق محفوظ است.</span>'+
 '<span class="demo-note">رابط کامل فروشگاه خدمات دیجیتال و گیفت کارت (نسخه نمایشی)</span></div></footer>'+
 '<nav class="bottom-nav" aria-label="منوی موبایل">'+
 '<a class="bn-item'+(page==="index.html"?" is-active":"")+'" href="index.html"><span><svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg></span>خانه</a>'+
 '<a class="bn-item'+(page==="products.html"?" is-active":"")+'" href="products.html"><span><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></span>سرویس‌ها</a>'+
 '<button class="bn-item" id="mobileOrders" type="button"><span><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span>سفارش‌ها</button>'+
 '<a class="bn-item'+(page==="cart.html"?" is-active":"")+'" href="cart.html"><span><svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20.5 8H6"/></svg></span>سبد<i class="bn-badge num" id="bnCount">۰</i></a></nav>'+
 '<button class="back-top" id="backTop" type="button" aria-label="بازگشت به بالا"><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button>';

 const h=document.getElementById("layoutHeader");if(h)h.outerHTML=headerHTML;
 const f=document.getElementById("layoutFooter");if(f)f.outerHTML=footerHTML;
})();

/* راه‌اندازی سراسری */
document.addEventListener("DOMContentLoaded",function(){
 initTheme();buildDrawer();renderCartBadge();renderDrawer();initSearch();initReveal();

 const menuBtn=$("#menuBtn"),nav=$("#mainNav"),overlay=$("#overlay");
 if(menuBtn&&nav)menuBtn.addEventListener("click",function(){
  const open=nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded",String(open));
  if(open)showOverlay();else hideOverlay();
 });
 if(overlay)overlay.addEventListener("click",function(){closeAll()});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});

 const cartBtn=$("#cartBtn");if(cartBtn)cartBtn.addEventListener("click",openDrawer);
 const ordersBtn=$("#ordersButton"),mobOrders=$("#mobileOrders"),footOrders=$("#footerOrders");
 if(ordersBtn)ordersBtn.addEventListener("click",function(){openOrders()});
 if(mobOrders)mobOrders.addEventListener("click",function(){openOrders()});
 if(footOrders)footOrders.addEventListener("click",function(){openOrders()});

 document.addEventListener("click",function(e){
  if(e.target.closest("[data-close-modal]")){closeAll();return}
  const qv=e.target.closest("[data-quickview]");
  if(qv){openQuickView(qv.getAttribute("data-quickview"),qv.getAttribute("data-preselect"));return}
  const ord=e.target.closest("[data-orders]");
  if(ord){openOrders(ord.getAttribute("data-orders"));return}
  const add=e.target.closest("[data-add]");
  if(add){addToCart(add.getAttribute("data-add"),1,add.getAttribute("data-variant"));return}
  const q=e.target.closest("[data-qty]");
  if(q){changeQty(q.getAttribute("data-qty"),Number(q.getAttribute("data-d")),q.getAttribute("data-variant")||undefined);return}
  const del=e.target.closest("[data-del]");
  if(del){removeFromCart(del.getAttribute("data-del"),del.getAttribute("data-variant")||undefined);return}
 });

 const header=$("#siteHeader"),backTop=$("#backTop");
 if(header||backTop){
  const onScroll=function(){
   if(header)header.classList.toggle("is-stuck",window.scrollY>10);
   if(backTop)backTop.classList.toggle("show",window.scrollY>420);
  };
  window.addEventListener("scroll",onScroll,{passive:true});onScroll();
 }
 if(backTop)backTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});

 window.addEventListener("storage",function(e){
  if(e.key===STORE.cartKey){renderCartBadge();renderDrawer()}
 });

 const y=$("#year");
 if(y){try{
  y.textContent=new Intl.DateTimeFormat("fa-IR-u-ca-persian",{year:"numeric"}).format(new Date()).replace(/[^۰-۹]/g,"");
 }catch(err){}}
});
