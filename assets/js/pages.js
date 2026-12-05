/* تک‌لند | منطق همه صفحه‌ها (بر اساس نام فایل اجرا می‌شود) */
const PAGE=(location.pathname.split("/").pop()||"index.html").toLowerCase()||"index.html";
const QS=new URLSearchParams(location.search);
const faPad=n=>String(n).length<2?"۰"+faDigits(n):faDigits(n);

/* ===== صفحه اصلی ===== */
function initSlider(){
 const slider=document.getElementById("slider"),dotsWrap=document.getElementById("sliderDots");
 if(!slider||!dotsWrap)return;
 const slides=$$(".slide",slider);let current=0,timer=null;
 dotsWrap.innerHTML=slides.map(function(_,i){
  return '<button class="dot'+(i===0?" is-active":"")+'" role="tab" aria-label="اسلاید '+toFa(i+1)+'" data-i="'+i+'"></button>';
 }).join("");
 const dots=$$(".dot",dotsWrap);
 function go(i){
  slides[current].classList.remove("is-active");dots[current].classList.remove("is-active");
  current=(i+slides.length)%slides.length;
  slides[current].classList.add("is-active");dots[current].classList.add("is-active");
  const c=slides[current].querySelector(".slide-content");
  if(c){c.style.animation="none";void c.offsetWidth;c.style.animation=""}
 }
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){stop();timer=setInterval(function(){go(current+1)},5500)}
 dotsWrap.addEventListener("click",function(e){
  const d=e.target.closest(".dot");if(d){go(Number(d.getAttribute("data-i")));start()}
 });
 slider.addEventListener("mouseenter",stop);
 slider.addEventListener("mouseleave",start);
 let x0=null;
 slider.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;stop()},{passive:true});
 slider.addEventListener("touchend",function(e){
  if(x0===null)return;
  const dx=e.changedTouches[0].clientX-x0;
  if(Math.abs(dx)>45)go(dx<0?current+1:current-1);
  x0=null;start();
 });
 document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
 start();
}
function initHome(){
 const catGrid=document.getElementById("catGrid");
 if(catGrid)catGrid.innerHTML=CATEGORIES.map(function(c){
  const n=PRODUCTS.filter(function(p){return p.category===c.id}).length;
  return '<a class="cat-card reveal" href="products.html?cat='+c.id+'"><span class="cat-ico">'+c.icon+'</span>'+
  '<b>'+c.title+'</b><span>'+toFa(n)+' محصول • '+c.desc+'</span></a>';
 }).join("");

 const best=document.getElementById("bestSellers");
 if(best)best.innerHTML=PRODUCTS.slice().sort(function(a,b){return b.sold-a.sold}).slice(0,8).map(productCard).join("");

 const deals=document.getElementById("dealsGrid");
 if(deals)deals.innerHTML=PRODUCTS.filter(function(p){return p.oldPrice&&p.oldPrice>p.price})
  .sort(function(a,b){return offPercent(b)-offPercent(a)}).slice(0,4).map(productCard).join("");

 initSlider();

 const h=document.getElementById("cdH"),m=document.getElementById("cdM"),s=document.getElementById("cdS");
 if(h&&m&&s){
  function tick(){
   const now=new Date(),end=new Date(now);end.setHours(23,59,59,999);
   let diff=Math.max(0,Math.floor((end-now)/1000));
   const hh=Math.floor(diff/3600);diff%=3600;
   h.textContent=faPad(hh);m.textContent=faPad(Math.floor(diff/60));s.textContent=faPad(diff%60);
  }
  tick();setInterval(tick,1000);
 }

 const nl=document.getElementById("nlForm");
 if(nl)nl.addEventListener("submit",function(e){
  e.preventDefault();
  toast("عضویت ثبت شد (نمایشی). ممنون که همراه ما هستی!");
  nl.querySelector("input").value="";
 });

 if(window.initReveal)window.initReveal();
}

/* ===== لیست محصولات ===== */
const CatalogState={cats:[],brands:[],min:null,max:null,q:"",sort:"popular",shown:8};
function initCatalog(){
 const grid=document.getElementById("grid");if(!grid)return;
 const cat=QS.get("cat");if(cat)CatalogState.cats=[cat];
 CatalogState.q=QS.get("q")||"";
 if(QS.get("off"))CatalogState.sort="discount";
 if(QS.get("sort"))CatalogState.sort=QS.get("sort");

 if(cat){
  const c=CATEGORIES.filter(function(x){return x.id===cat})[0];
  if(c){
   document.getElementById("pageTitle").textContent=c.title;
   document.getElementById("crumbNow").textContent=c.title;
   document.getElementById("pageDesc").textContent="همه محصولات دسته «"+c.title+"» با گارانتی اصالت و ارسال سریع.";
  }
 }else if(CatalogState.q){
  document.getElementById("pageTitle").textContent="نتیجه جست‌وجو: "+CatalogState.q;
  document.getElementById("crumbNow").textContent="جست‌وجو";
 }
 const sortSel=document.getElementById("sortSelect");
 sortSel.value=CatalogState.sort;
 sortSel.addEventListener("change",function(){
  CatalogState.sort=sortSel.value;CatalogState.shown=8;renderCatalog();
 });

 buildFilters();
 const ft=document.getElementById("filterToggle");
 if(ft)ft.addEventListener("click",function(){
  document.getElementById("filters").classList.add("is-open");showOverlay();
 });
 renderCatalog();
}
function brandList(){
 const map={};PRODUCTS.forEach(function(p){map[p.brand]=(map[p.brand]||0)+1});
 return Object.keys(map).sort().map(function(b){return {name:b,count:map[b]}});
}
function buildFilters(){
 const box=document.getElementById("filters");if(!box)return;
 box.innerHTML=
 '<div class="f-head"><h2>فیلترها</h2><button class="icon-btn f-close" id="fClose" aria-label="بستن">✕</button></div>'+
 '<div class="f-group"><h3>دسته‌بندی</h3>'+
 CATEGORIES.map(function(c){
  const n=PRODUCTS.filter(function(p){return p.category===c.id}).length;
  return '<label class="check"><input type="checkbox" data-cat="'+c.id+'"'+
  (CatalogState.cats.indexOf(c.id)>-1?" checked":"")+'>'+
  '<span>'+c.title+'</span><span class="c-count">'+toFa(n)+'</span></label>';
 }).join("")+'</div>'+
 '<div class="f-group"><h3>برند</h3>'+
 brandList().map(function(b){
  return '<label class="check"><input type="checkbox" data-brand="'+b.name+'">'+
  '<span>'+b.name+'</span><span class="c-count">'+toFa(b.count)+'</span></label>';
 }).join("")+'</div>'+
 '<div class="f-group"><h3>محدوده قیمت (تومان)</h3>'+
 '<div class="price-inputs"><input type="text" inputmode="numeric" id="minPrice" placeholder="از"><span>تا</span>'+
 '<input type="text" inputmode="numeric" id="maxPrice" placeholder="تا"></div>'+
 '<div class="quick-price">'+
 '<button class="chip" data-range="0,5000000">زیر ۵ میلیون</button>'+
 '<button class="chip" data-range="5000000,20000000">۵ تا ۲۰ میلیون</button>'+
 '<button class="chip" data-range="20000000,50000000">۲۰ تا ۵۰ میلیون</button>'+
 '<button class="chip" data-range="50000000,0">بالای ۵۰ میلیون</button></div>'+
 '<button class="btn btn-primary f-btn" id="applyPrice">اعمال قیمت</button>'+
 '<button class="btn btn-ghost f-btn" id="resetFilters">حذف همه فیلترها</button></div>';

 box.addEventListener("click",function(e){
  if(e.target.closest("#fClose")){box.classList.remove("is-open");hideOverlay();return}
  const chip=e.target.closest("[data-range]");
  if(chip){
   const r=chip.getAttribute("data-range").split(",");
   CatalogState.min=Number(r[0])||null;CatalogState.max=Number(r[1])||null;
   document.getElementById("minPrice").value=CatalogState.min?toFa(CatalogState.min):"";
   document.getElementById("maxPrice").value=CatalogState.max?toFa(CatalogState.max):"";
   CatalogState.shown=8;renderCatalog();return;
  }
  if(e.target.closest("#applyPrice")){
   const mn=enDigits(document.getElementById("minPrice").value).replace(/\D/g,"");
   const mx=enDigits(document.getElementById("maxPrice").value).replace(/\D/g,"");
   CatalogState.min=mn?Number(mn):null;CatalogState.max=mx?Number(mx):null;
   CatalogState.shown=8;renderCatalog();return;
  }
  if(e.target.closest("#resetFilters")){
   CatalogState.cats=[];CatalogState.brands=[];CatalogState.min=null;CatalogState.max=null;CatalogState.q="";
   $$("#filters input[type=checkbox]").forEach(function(i){i.checked=false});
   document.getElementById("minPrice").value="";document.getElementById("maxPrice").value="";
   CatalogState.shown=8;renderCatalog();return;
  }
 });
 box.addEventListener("change",function(e){
  const c=e.target.closest("[data-cat]");
  if(c){
   const id=c.getAttribute("data-cat");
   if(c.checked)CatalogState.cats.push(id);
   else CatalogState.cats=CatalogState.cats.filter(function(x){return x!==id});
  }
  const b=e.target.closest("[data-brand]");
  if(b){
   const n=b.getAttribute("data-brand");
   if(b.checked)CatalogState.brands.push(n);
   else CatalogState.brands=CatalogState.brands.filter(function(x){return x!==n});
  }
  CatalogState.shown=8;renderCatalog();
 });
}
function filteredProducts(){
 let list=PRODUCTS.slice();
 if(CatalogState.cats.length)list=list.filter(function(p){return CatalogState.cats.indexOf(p.category)>-1});
 if(CatalogState.brands.length)list=list.filter(function(p){return CatalogState.brands.indexOf(p.brand)>-1});
 if(CatalogState.min)list=list.filter(function(p){return p.price>=CatalogState.min});
 if(CatalogState.max)list=list.filter(function(p){return p.price<=CatalogState.max});
 if(CatalogState.q){
  const q=CatalogState.q.toLowerCase();
  list=list.filter(function(p){return (p.title+" "+p.en+" "+p.brand).toLowerCase().indexOf(q)>-1});
 }
 const s=CatalogState.sort;
 if(s==="cheap")list.sort(function(a,b){return a.price-b.price});
 else if(s==="expensive")list.sort(function(a,b){return b.price-a.price});
 else if(s==="rating")list.sort(function(a,b){return b.rating-a.rating});
 else if(s==="discount")list.sort(function(a,b){return offPercent(b)-offPercent(a)});
 else list.sort(function(a,b){return b.sold-a.sold});
 return list;
}
function renderCatalog(){
 const list=filteredProducts(),grid=document.getElementById("grid");
 document.getElementById("resultCount").textContent=list.length?toFa(list.length)+" محصول پیدا شد":"";
 let chipHTML="";
 CatalogState.cats.forEach(function(c){
  chipHTML+='<span class="a-chip">'+catTitle(c)+'<b data-rm-cat="'+c+'">×</b></span>';
 });
 CatalogState.brands.forEach(function(b){
  chipHTML+='<span class="a-chip">'+b+'<b data-rm-brand="'+b+'">×</b></span>';
 });
 if(CatalogState.min||CatalogState.max){
  chipHTML+='<span class="a-chip">'+(CatalogState.min?toFa(CatalogState.min):"۰")+' تا '+
  (CatalogState.max?toFa(CatalogState.max):"∞")+' تومان<b data-rm-price="1">×</b></span>';
 }
 if(CatalogState.q)chipHTML+='<span class="a-chip">جست‌وجو: '+escapeHtml(CatalogState.q)+'<b data-rm-q="1">×</b></span>';
 if(chipHTML)chipHTML+='<button class="a-clear" id="clearAll">حذف همه</button>';
 document.getElementById("activeChips").innerHTML=chipHTML;

 if(!list.length){
  grid.style.display="block";
  grid.innerHTML='<div class="empty-state"><span class="es-ico">🔍</span><b>محصولی با این فیلترها پیدا نشد</b>'+
  'فیلترها را کمتر کن یا دوباره جست‌وجو کن.<br><a class="btn btn-primary" href="products.html">دیدن همه محصولات</a></div>';
  document.getElementById("moreWrap").innerHTML="";return;
 }
 grid.style.display="";
 grid.innerHTML=list.slice(0,CatalogState.shown).map(productCard).join("");
 document.getElementById("moreWrap").innerHTML=list.length>CatalogState.shown
  ?'<button class="btn btn-ghost" id="loadMore">نمایش محصولات بیشتر ('+toFa(list.length-CatalogState.shown)+')</button>':"";
 if(window.initReveal)window.initReveal();
}
document.addEventListener("click",function(e){
 if(PAGE!=="products.html")return;
 const rc=e.target.closest("[data-rm-cat]");
 if(rc){
  const id=rc.getAttribute("data-rm-cat");
  CatalogState.cats=CatalogState.cats.filter(function(x){return x!==id});
  const i=document.querySelector('[data-cat="'+id+'"]');if(i)i.checked=false;
  renderCatalog();return;
 }
 const rb=e.target.closest("[data-rm-brand]");
 if(rb){
  const n=rb.getAttribute("data-rm-brand");
  CatalogState.brands=CatalogState.brands.filter(function(x){return x!==n});
  const i=document.querySelector('[data-brand="'+n+'"]');if(i)i.checked=false;
  renderCatalog();return;
 }
 if(e.target.closest("[data-rm-price]")){
  CatalogState.min=null;CatalogState.max=null;
  const a=document.getElementById("minPrice"),b=document.getElementById("maxPrice");
  if(a)a.value="";if(b)b.value="";renderCatalog();return;
 }
 if(e.target.closest("[data-rm-q]")){CatalogState.q="";renderCatalog();return}
 if(e.target.closest("#clearAll")){
  CatalogState.cats=[];CatalogState.brands=[];CatalogState.min=null;CatalogState.max=null;CatalogState.q="";
  $$("#filters input[type=checkbox]").forEach(function(i){i.checked=false});
  const a=document.getElementById("minPrice"),b=document.getElementById("maxPrice");
  if(a)a.value="";if(b)b.value="";renderCatalog();return;
 }
 if(e.target.closest("#loadMore")){CatalogState.shown+=8;renderCatalog();return}
});

/* ===== صفحه محصول ===== */
function initProductPage(){
 const wrap=document.getElementById("productWrap");if(!wrap)return;
 const p=getProduct(QS.get("id"));
 if(!p){
  wrap.innerHTML='<div class="empty-state" style="margin:40px 0"><span class="es-ico">😕</span>'+
  '<b>محصول پیدا نشد</b>شاید لینک اشتباه است یا محصول حذف شده.'+
  '<br><a class="btn btn-primary" href="products.html">بازگشت به محصولات</a></div>';
  return;
 }
 document.title=p.title+" | تک‌لند";
 const off=offPercent(p);
 const stockTxt=p.stock===0?'<span class="out-stock">ناموجود</span>'
  :(p.stock<=5?'<span class="low-stock">تنها '+toFa(p.stock)+' عدد در انبار</span>'
  :'<span class="in-stock">موجود در انبار</span>');
 const similar=PRODUCTS.filter(function(x){return x.category===p.category&&x.id!==p.id}).slice(0,4);
 const fallback=PRODUCTS.filter(function(x){return x.id!==p.id}).sort(function(a,b){return b.sold-a.sold}).slice(0,4);
 const related=similar.length?similar:fallback;

 wrap.innerHTML=
 '<nav class="crumb" aria-label="مسیر صفحه"><a href="index.html">خانه</a><i>/</i>'+
 '<a href="products.html">محصولات</a><i>/</i><a href="products.html?cat='+p.category+'">'+catTitle(p.category)+'</a>'+
 '<i>/</i><span>'+p.brand+'</span></nav>'+
 '<div class="product">'+
 '<div><div class="g-main"><img id="gMain" src="'+placeholderImage(p,0)+'" alt="'+p.title+'">'+
 (off?'<span class="off-badge">'+toFa(off)+'٪ تخفیف</span>':'')+'</div>'+
 '<div class="g-thumbs">'+[0,1,2].map(function(i){
  return '<button class="g-thumb'+(i===0?" is-active":"")+'" data-img="'+i+'" aria-label="تصویر '+toFa(i+1)+'">'+
  '<img src="'+placeholderImage(p,i)+'" alt=""></button>';
 }).join("")+'</div></div>'+
 '<div class="p-info"><h1>'+p.title+'</h1><div class="p-en">'+p.en+'</div>'+
 '<div class="p-meta"><span class="rate">★ '+toFa(p.rating)+'</span><span>'+toFa(p.reviews)+' دیدگاه</span>'+
 '<span>'+toFa(p.sold)+' فروش</span>'+stockTxt+'</div>'+
 '<div class="p-box"><div class="p-price">'+(p.oldPrice?'<del>'+toFa(p.oldPrice)+'</del>':'')+
 '<strong>'+money(p.price)+'</strong>'+(off?'<span class="off-badge">'+toFa(off)+'٪</span>':'')+'</div>'+
 (p.oldPrice?'<div class="p-save">'+toFa(p.oldPrice-p.price)+' تومان سود شما</div>':'')+
 '<div class="p-actions"><div class="qty-lg">'+
 '<button id="qUp" aria-label="افزایش">+</button><b id="qVal">۱</b><button id="qDown" aria-label="کاهش">−</button></div>'+
 '<button class="btn btn-primary" id="addBtn"'+(p.stock===0?" disabled":"")+'>'+
 (p.stock===0?"ناموجود":"افزودن به سبد خرید")+'</button>'+
 '<a class="btn btn-ghost" href="cart.html">مشاهده سبد</a></div></div>'+
 (p.colors&&p.colors.length>1?'<div class="p-box"><h3>رنگ</h3><div class="colors">'+
 p.colors.map(function(c,i){return '<button class="color-chip'+(i===0?" is-on":"")+'" data-color>'+c+'</button>'}).join("")+
 '</div></div>':'')+
 '<div class="p-box p-features">'+
 '<div class="p-feature"><span>🚚</span><div><b>ارسال سریع</b>تهران همان روز</div></div>'+
 '<div class="p-feature"><span>🛡️</span><div><b>گارانتی اصالت</b>فاکتور رسمی</div></div>'+
 '<div class="p-feature"><span>↩️</span><div><b>۷ روز بازگشت</b>بدون قید و شرط</div></div>'+
 '<div class="p-feature"><span>💳</span><div><b>پرداخت در محل</b>در تهران</div></div></div>'+
 '</div></div>'+
 '<section class="section" style="padding-top:10px">'+
 '<div class="tabs"><button class="tab-btn is-on" data-tab="spec">مشخصات فنی</button>'+
 '<button class="tab-btn" data-tab="desc">توضیحات</button>'+
 '<button class="tab-btn" data-tab="rev">دیدگاه‌ها ('+toFa(p.reviews)+')</button></div>'+
 '<div class="tab-panel is-on" id="tab-spec"><table class="spec-table"><tbody>'+
 Object.keys(p.specs).map(function(k){return '<tr><th>'+k+'</th><td>'+p.specs[k]+'</td></tr>'}).join("")+
 '<tr><th>برند</th><td>'+p.brand+'</td></tr><tr><th>دسته‌بندی</th><td>'+catTitle(p.category)+'</td></tr>'+
 '<tr><th>رنگ‌های موجود</th><td>'+p.colors.join("، ")+'</td></tr></tbody></table></div>'+
 '<div class="tab-panel" id="tab-desc"><div class="prose">'+
 '<p>'+p.short+'</p>'+
 '<p><b>'+p.title+'</b> یکی از گزینه‌های محبوب دسته '+catTitle(p.category)+' در تک‌لند است. این محصول پیش از ارسال توسط کارشناس فنی ما تست می‌شود و همراه با فاکتور رسمی و '+p.specs["گارانتی"]+' تحویل داده می‌شود.</p>'+
 '<p>اگر در انتخاب تردید داری، کارشناس‌های ما هر روز از ۹ تا ۲۱ پاسخگوی تماس هستند و بر اساس نیاز واقعی‌ات راهنمایی‌ات می‌کنند، نه بر اساس گران‌ترین گزینه موجود.</p>'+
 '<p>ارسال به سراسر ایران انجام می‌شود؛ سفارش‌های بالای ۵ میلیون تومان رایگان ارسال می‌شوند و در صورت نارضایتی تا ۷ روز امکان بازگشت کالا وجود دارد.</p></div></div>'+
 '<div class="tab-panel" id="tab-rev">'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">ع‌ر</div>'+
 '<div><b>علی رضایی</b><br><small>خرید تأییدشده • ۲ هفته پیش</small></div><span class="rate">★ ۵</span></div>'+
 '<p>بسته‌بندی عالی بود و دقیقاً همان چیزی که توی سایت نوشته شده. یک روزه رسید دستم.</p></div>'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">م‌ص</div>'+
 '<div><b>مریم صادقی</b><br><small>خرید تأییدشده • ۱ ماه پیش</small></div><span class="rate">★ ۴</span></div>'+
 '<p>کیفیت ساخت خوبه و از قیمتش راضی‌ام. فقط کاش رنگ‌های بیشتری موجود بود.</p></div>'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">ح‌ک</div>'+
 '<div><b>حسین کریمی</b><br><small>خرید تأییدشده • ۲ ماه پیش</small></div><span class="rate">★ ۵</span></div>'+
 '<p>پشتیبانی واقعاً جواب می‌ده. قبل از خرید سؤال داشتم، با حوصله راهنمایی کردند.</p></div>'+
 '<div class="notice"><span><b>توجه:</b> دیدگاه‌ها نمایشی هستند و امکان ثبت نظر در این نسخه فعال نیست.</span></div></div>'+
 '</section>'+
 '<section class="section"><div class="section-head"><h2 class="section-title">محصولات مشابه</h2>'+
 '<a class="link-more" href="products.html?cat='+p.category+'">همه '+catTitle(p.category)+' ←</a></div>'+
 '<div class="products-grid">'+related.map(productCard).join("")+'</div></section>';

 let qty=1;
 const qVal=document.getElementById("qVal");
 document.getElementById("qUp").addEventListener("click",function(){
  if(qty>=p.stock){toast("بیشتر از موجودی انبار نمی‌شود","warn");return}
  qty++;qVal.textContent=toFa(qty);
 });
 document.getElementById("qDown").addEventListener("click",function(){
  if(qty>1){qty--;qVal.textContent=toFa(qty)}
 });
 const addBtn=document.getElementById("addBtn");
 if(addBtn&&p.stock>0)addBtn.addEventListener("click",function(){addToCart(p.id,qty)});

 wrap.addEventListener("click",function(e){
  const th=e.target.closest("[data-img]");
  if(th){
   document.getElementById("gMain").src=placeholderImage(p,Number(th.getAttribute("data-img")));
   $$(".g-thumb").forEach(function(t){t.classList.remove("is-active")});
   th.classList.add("is-active");return;
  }
  const cc=e.target.closest("[data-color]");
  if(cc){$$(".color-chip").forEach(function(c){c.classList.remove("is-on")});cc.classList.add("is-on");return}
  const tb=e.target.closest("[data-tab]");
  if(tb){
   $$(".tab-btn").forEach(function(b){b.classList.remove("is-on")});tb.classList.add("is-on");
   $$(".tab-panel").forEach(function(pn){pn.classList.remove("is-on")});
   document.getElementById("tab-"+tb.getAttribute("data-tab")).classList.add("is-on");return;
  }
 });
 if(window.initReveal)window.initReveal();
}

/* ===== سبد خرید ===== */
function initCartPage(){
 const wrap=document.getElementById("cartWrap");if(!wrap)return;
 function render(){
  const cart=getCart();
  if(!cart.length){
   wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>سبد خرید</span></nav>'+
   '<div class="empty-state" style="margin-bottom:40px"><span class="es-ico">🛒</span><b>سبد خرید خالی است</b>'+
   'هنوز چیزی اضافه نکرده‌ای. از پرفروش‌ها شروع کن.'+
   '<br><a class="btn btn-primary" href="products.html">شروع خرید</a></div>';
   return;
  }
  const t=orderTotals();
  wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>سبد خرید</span></nav>'+
  '<div class="page-head"><h1>سبد خرید شما</h1><p>'+toFa(t.count)+' کالا در سبد. قیمت‌ها به تومان است.</p></div>'+
  '<div class="cart-layout"><section>'+
  cart.map(function(i){
   const p=getProduct(i.id);if(!p)return"";
   return '<div class="cart-row"><img src="'+placeholderImage(p)+'" alt="'+p.title+'">'+
   '<div><a class="cr-title" href="product.html?id='+p.id+'">'+p.title+'</a>'+
   '<div class="cr-meta">'+p.brand+' • '+catTitle(p.category)+' • '+p.colors[0]+'</div>'+
   '<div class="cr-tools"><div class="qty">'+
   '<button data-qty="'+p.id+'" data-d="1" aria-label="افزایش">+</button><b>'+toFa(i.qty)+'</b>'+
   '<button data-qty="'+p.id+'" data-d="-1" aria-label="کاهش">−</button></div>'+
   '<button class="ci-del" data-del="'+p.id+'">حذف از سبد</button>'+
   (p.stock<=5?'<span class="low-stock" style="font-size:12px">تنها '+toFa(p.stock)+' عدد مانده</span>':'')+
   '</div></div>'+
   '<div class="cr-side">'+(p.oldPrice?'<del>'+toFa(p.oldPrice*i.qty)+'</del>':'')+
   '<strong>'+moneyText(p.price*i.qty)+'</strong></div></div>';
  }).join("")+
  '<div class="cart-actions"><a class="btn btn-ghost" href="products.html">ادامه خرید</a>'+
  '<button class="btn btn-ghost" id="emptyCart" style="color:var(--danger)">خالی کردن سبد</button></div>'+
  '</section>'+
  '<aside class="summary"><h2>خلاصه سفارش</h2>'+
  (t.coupon?'<div class="coupon-on"><span>کد «'+t.coupon.code+'» اعمال شد</span>'+
   '<button id="rmCoupon">حذف</button></div>':
   '<div class="coupon"><input id="couponInput" type="text" placeholder="کد تخفیف" dir="ltr">'+
   '<button id="applyCoupon">اعمال</button></div>'+
   '<div class="sum-row" style="font-size:12px">کدهای آزمایشی: TEKLAND10 و WELCOME</div>')+
  '<div class="sum-row"><span>قیمت کالاها ('+toFa(t.count)+')</span><b>'+moneyText(t.subtotal)+'</b></div>'+
  (t.saving?'<div class="sum-row green"><span>سود شما از تخفیف‌ها</span><b>'+moneyText(t.saving)+'</b></div>':'')+
  (t.discount?'<div class="sum-row green"><span>کد تخفیف</span><b>− '+moneyText(t.discount)+'</b></div>':'')+
  '<div class="sum-row"><span>هزینه ارسال</span><b>'+(t.shipping?moneyText(t.shipping):"رایگان")+'</b></div>'+
  (t.shipping?'<div class="sum-row" style="font-size:12px">تا ارسال رایگان '+moneyText(FREE_SHIPPING_MIN-t.subtotal)+' مانده</div>':'')+
  '<div class="sum-total"><span>مبلغ قابل پرداخت</span><span>'+moneyText(t.total)+'</span></div>'+
  '<a class="btn btn-primary" href="checkout.html">ادامه و ثبت سفارش</a>'+
  '<div class="sum-row" style="font-size:12px;justify-content:center">پرداخت نمایشی است و پولی کسر نمی‌شود</div>'+
  '</aside></div>';
 }
 render();
 document.addEventListener("cart:change",render);
 wrap.addEventListener("click",function(e){
  if(e.target.closest("#emptyCart")){clearCart();toast("سبد خرید خالی شد","warn");return}
  if(e.target.closest("#rmCoupon")){clearCoupon();toast("کد تخفیف حذف شد","warn");render();return}
  if(e.target.closest("#applyCoupon")){
   const v=(document.getElementById("couponInput").value||"").trim().toUpperCase();
   if(COUPONS[v]){setCoupon(v);toast("کد تخفیف اعمال شد: "+COUPONS[v].label);render()}
   else toast("این کد تخفیف معتبر نیست","warn");
   return;
  }
 });
}

/* ===== ثبت سفارش ===== */
function initCheckoutPage(){
 const wrap=document.getElementById("checkoutWrap");if(!wrap)return;
 if(QS.get("done")==="1"){renderSuccess(wrap);return}
 if(!getCart().length){
  wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>ثبت سفارش</span></nav>'+
  '<div class="empty-state" style="margin-bottom:40px"><span class="es-ico">🧾</span><b>سبدت خالی است</b>'+
  'برای ثبت سفارش اول باید محصولی انتخاب کنی.<br><a class="btn btn-primary" href="products.html">دیدن محصولات</a></div>';
  return;
 }
 let ship=SHIPPING[0];
 function summaryHTML(){
  const t=orderTotals(ship.cost);
  return '<h2>خلاصه سفارش</h2>'+
  getCart().map(function(i){
   const p=getProduct(i.id);if(!p)return"";
   return '<div class="mini-item"><img src="'+placeholderImage(p)+'" alt="">'+
   '<div><b>'+p.title+'</b><small>'+toFa(i.qty)+' عدد</small></div>'+
   '<span>'+moneyText(p.price*i.qty)+'</span></div>';
  }).join("")+
  '<div class="sum-row" style="margin-top:10px"><span>قیمت کالاها</span><b>'+moneyText(t.subtotal)+'</b></div>'+
  (t.discount?'<div class="sum-row green"><span>کد تخفیف</span><b>− '+moneyText(t.discount)+'</b></div>':'')+
  '<div class="sum-row"><span>ارسال ('+ship.title+')</span><b>'+(t.shipping?moneyText(t.shipping):"رایگان")+'</b></div>'+
  '<div class="sum-total"><span>قابل پرداخت</span><span>'+moneyText(t.total)+'</span></div>';
 }

 wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><a href="cart.html">سبد خرید</a><i>/</i><span>ثبت سفارش</span></nav>'+
 '<div class="page-head"><h1>ثبت سفارش</h1><p>اطلاعات گیرنده را کامل کن تا سفارش را برایت ارسال کنیم.</p></div>'+
 '<div class="checkout"><section><form id="orderForm" novalidate>'+
 '<div class="notice"><span><b>توجه:</b> این یک فروشگاه نمایشی است. هیچ درگاه پرداخت واقعی وجود ندارد و هیچ مبلغی کسر نمی‌شود.</span></div>'+
 '<div class="form-card"><h2><span class="step-num">۱</span> اطلاعات گیرنده</h2><div class="form-grid">'+
 '<div class="field"><label for="fName">نام و نام خانوادگی <i>*</i></label><input id="fName" type="text" placeholder="مثلاً رضا امیری"><span class="err"></span></div>'+
 '<div class="field"><label for="fPhone">شماره موبایل <i>*</i></label><input id="fPhone" type="tel" inputmode="numeric" placeholder="۰۹۱۲۳۴۵۶۷۸۹"><span class="err"></span></div>'+
 '<div class="field"><label for="fCity">شهر <i>*</i></label><input id="fCity" type="text" placeholder="تهران"><span class="err"></span></div>'+
 '<div class="field"><label for="fPostal">کد پستی <i>*</i></label><input id="fPostal" type="text" inputmode="numeric" placeholder="۱۰ رقم"><span class="err"></span></div>'+
 '<div class="field full"><label for="fAddress">آدرس کامل <i>*</i></label><textarea id="fAddress" placeholder="خیابان، کوچه، پلاک، واحد"></textarea><span class="err"></span></div>'+
 '<div class="field full"><label for="fNote">توضیح برای پیک (اختیاری)</label><input id="fNote" type="text" placeholder="مثلاً زنگ واحد خراب است"></div>'+
 '</div></div>'+
 '<div class="form-card"><h2><span class="step-num">۲</span> روش ارسال</h2>'+
 SHIPPING.map(function(s,i){
  return '<label class="radio-card'+(i===0?" is-on":"")+'">'+
  '<input type="radio" name="ship" value="'+s.id+'"'+(i===0?" checked":"")+'>'+
  '<div><b>'+s.title+'</b><small>'+s.desc+'</small></div>'+
  '<span class="rc-cost">'+moneyText(s.cost)+'</span></label>';
 }).join("")+
 '<div class="sum-row" style="font-size:12px">سفارش‌های بالای ۵ میلیون تومان رایگان ارسال می‌شوند.</div></div>'+
 '<div class="form-card"><h2><span class="step-num">۳</span> روش پرداخت</h2>'+
 '<label class="radio-card is-on"><input type="radio" name="pay" value="online" checked>'+
 '<div><b>پرداخت اینترنتی (نمایشی)</b><small>درگاه واقعی وصل نیست؛ سفارش فقط ثبت می‌شود.</small></div></label>'+
 '<label class="radio-card"><input type="radio" name="pay" value="cod">'+
 '<div><b>پرداخت در محل</b><small>فقط برای تهران و با پیک موتوری</small></div></label></div>'+
 '<button class="btn btn-primary" type="submit" style="width:100%">ثبت نهایی سفارش (نمایشی)</button>'+
 '</form></section>'+
 '<aside class="summary" id="coSummary">'+summaryHTML()+'</aside></div>';

 const form=document.getElementById("orderForm");
 form.addEventListener("change",function(e){
  const rc=e.target.closest(".radio-card");
  if(rc&&e.target.name){
   const group=e.target.name;
   $$('input[name="'+group+'"]').forEach(function(i){i.closest(".radio-card").classList.remove("is-on")});
   rc.classList.add("is-on");
   if(group==="ship"){
    ship=SHIPPING.filter(function(s){return s.id===e.target.value})[0]||SHIPPING[0];
    document.getElementById("coSummary").innerHTML=summaryHTML();
   }
  }
 });

 function setErr(id,msg){
  const f=document.getElementById(id).closest(".field");
  f.classList.toggle("invalid",!!msg);
  f.querySelector(".err").textContent=msg||"";
  return !msg;
 }
 form.addEventListener("submit",function(e){
  e.preventDefault();
  const name=document.getElementById("fName").value.trim();
  const phone=enDigits(document.getElementById("fPhone").value).replace(/\D/g,"");
  const city=document.getElementById("fCity").value.trim();
  const postal=enDigits(document.getElementById("fPostal").value).replace(/\D/g,"");
  const addr=document.getElementById("fAddress").value.trim();
  let ok=true;
  ok=setErr("fName",name.length<3?"نام را کامل وارد کن":"")&&ok;
  ok=setErr("fPhone",/^09\d{9}$/.test(phone)?"":"شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود")&&ok;
  ok=setErr("fCity",city?"":"نام شهر را وارد کن")&&ok;
  ok=setErr("fPostal",/^\d{10}$/.test(postal)?"":"کد پستی باید ۱۰ رقم باشد")&&ok;
  ok=setErr("fAddress",addr.length<10?"آدرس را کامل‌تر بنویس":"")&&ok;
  if(!ok){
   const bad=document.querySelector(".field.invalid");
   if(bad)bad.scrollIntoView({behavior:"smooth",block:"center"});
   toast("لطفاً خطاهای فرم را برطرف کن","warn");return;
  }
  const t=orderTotals(ship.cost);
  const code="TK-"+faDigits(String(Date.now()).slice(-8));
  const payEl=form.querySelector('input[name="pay"]:checked');
  localStorage.setItem(STORE.orderKey,JSON.stringify({code:code,name:name,total:t.total,
   ship:ship.title,city:city,pay:payEl?payEl.value:"online"}));
  clearCart();clearCoupon();
  location.href="checkout.html?done=1";
 });
}
function renderSuccess(wrap){
 let o={};try{o=JSON.parse(localStorage.getItem(STORE.orderKey))||{}}catch(e){}
 wrap.innerHTML='<div class="success"><div class="s-ico">✅</div>'+
 '<h1>سفارش شما ثبت شد</h1>'+
 '<p>'+(o.name?escapeHtml(o.name)+' عزیز، ':'')+'ممنون از خریدت. همکاران ما تا دقایقی دیگر برای تأیید با تو تماس می‌گیرند.</p>'+
 '<div class="order-box"><span>کد پیگیری سفارش</span><b>'+(o.code||"TK-۰۰۰۰۰۰۰۰")+'</b></div>'+
 '<div class="order-box"><span>مبلغ سفارش</span><b>'+(o.total?moneyText(o.total):"—")+'</b></div>'+
 '<div class="order-box"><span>روش ارسال</span><b>'+(o.ship||"پست پیشتاز")+'</b></div>'+
 '<div class="notice" style="justify-content:center;text-align:center"><span><b>توجه:</b> این سفارش نمایشی است؛ هیچ پرداختی انجام نشده و کالایی ارسال نمی‌شود.</span></div>'+
 '<div class="success-actions"><a class="btn btn-primary" href="products.html">ادامه خرید</a>'+
 '<a class="btn btn-ghost" href="index.html">بازگشت به صفحه اصلی</a></div></div>';
}

/* ===== درباره ما ===== */
function initAboutPage(){
 const nums=$$("[data-count]");
 if(!nums.length)return;
 function animate(el){
  const target=Number(el.getAttribute("data-count"));
  let cur=0;const step=Math.max(1,Math.round(target/45));
  const id=setInterval(function(){
   cur+=step;
   if(cur>=target){cur=target;clearInterval(id)}
   el.textContent=toFa(cur)+(target>=1000?"+":"");
  },26);
 }
 if("IntersectionObserver" in window){
  const io=new IntersectionObserver(function(ent,obs){
   ent.forEach(function(en){if(en.isIntersecting){animate(en.target);obs.unobserve(en.target)}});
  },{threshold:.4});
  nums.forEach(function(n){io.observe(n)});
 }else nums.forEach(animate);
 if(window.initReveal)window.initReveal();
}

/* ===== تماس با ما ===== */
const FAQ=[
 {q:"چه مدت طول می‌کشد سفارشم به دستم برسد؟",a:"سفارش‌های تهران که تا ساعت ۱۴ ثبت شوند همان روز ارسال می‌شوند. برای شهرستان‌ها با پست پیشتاز ۳ تا ۵ روز کاری و با تیپاکس ۲ تا ۴ روز کاری زمان می‌برد."},
 {q:"هزینه ارسال چقدر است؟",a:"بسته به روش ارسال بین ۸۹ تا ۱۴۵ هزار تومان است. برای سفارش‌های بالای ۵ میلیون تومان ارسال رایگان می‌شود."},
 {q:"کالاها اصل هستند؟",a:"بله. همه کالاها با فاکتور رسمی و گارانتی شرکتی ارائه می‌شوند و پیش از ارسال توسط کارشناس فنی تست می‌شوند."},
 {q:"اگر از خریدم راضی نبودم چه کنم؟",a:"تا ۷ روز پس از تحویل، اگر کالا در شرایط اولیه و بدون آسیب باشد می‌توانی آن را بازگردانی کنی و کل مبلغ را پس بگیری."},
 {q:"امکان پرداخت در محل وجود دارد؟",a:"بله، برای سفارش‌های داخل تهران که با پیک موتوری ارسال می‌شوند، پرداخت در محل فعال است."},
 {q:"چطور سفارشم را پیگیری کنم؟",a:"پس از ثبت سفارش یک کد پیگیری به تو داده می‌شود. با همان کد و شماره موبایل می‌توانی با پشتیبانی تماس بگیری. در این نسخه نمایشی، پیگیری آنلاین فعال نیست."}
];
function initContactPage(){
 const cards=document.getElementById("infoCards");
 if(cards)cards.innerHTML=
 '<div class="info-card"><span>📞</span><b>تلفن پشتیبانی</b><a href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a><p>'+SHOP_INFO.hours+'</p></div>'+
 '<div class="info-card"><span>✉️</span><b>ایمیل</b><a href="mailto:'+SHOP_INFO.email+'">'+SHOP_INFO.email+'</a><p>پاسخ تا ۲۴ ساعت کاری</p></div>'+
 '<div class="info-card"><span>📍</span><b>آدرس فروشگاه</b><p>'+SHOP_INFO.address+'</p></div>'+
 '<div class="info-card"><span>💬</span><b>شبکه‌های اجتماعی</b><p>اینستاگرام، تلگرام و واتساپ: tekland@</p></div>';

 const faq=document.getElementById("faqList");
 if(faq){
  faq.innerHTML=FAQ.map(function(f,i){
   return '<div class="faq-item'+(i===0?" is-open":"")+'">'+
   '<button class="faq-q" type="button">'+f.q+'<i>+</i></button>'+
   '<div class="faq-a"><p>'+f.a+'</p></div></div>';
  }).join("");
  faq.addEventListener("click",function(e){
   const q=e.target.closest(".faq-q");if(!q)return;
   const item=q.parentElement;const open=item.classList.contains("is-open");
   $$(".faq-item",faq).forEach(function(x){x.classList.remove("is-open")});
   if(!open)item.classList.add("is-open");
  });
 }

 const form=document.getElementById("contactForm");
 if(form){
  function setErr(id,msg){
   const f=document.getElementById(id).closest(".field");
   f.classList.toggle("invalid",!!msg);
   f.querySelector(".err").textContent=msg||"";
   return !msg;
  }
  form.addEventListener("submit",function(e){
   e.preventDefault();
   const name=document.getElementById("cName").value.trim();
   const phone=enDigits(document.getElementById("cPhone").value).replace(/\D/g,"");
   const email=document.getElementById("cEmail").value.trim();
   const subject=document.getElementById("cSubject").value;
   const msg=document.getElementById("cMessage").value.trim();
   let ok=true;
   ok=setErr("cName",name.length<3?"نام را کامل وارد کن":"")&&ok;
   ok=setErr("cPhone",/^09\d{9}$/.test(phone)?"":"شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود")&&ok;
   ok=setErr("cSubject",subject?"":"یک موضوع انتخاب کن")&&ok;
   ok=setErr("cMessage",msg.length<10?"پیام را کامل‌تر بنویس":"")&&ok;
   if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))ok=setErr("cEmail","ایمیل معتبر نیست")&&ok;
   else setErr("cEmail","");
   if(!ok){toast("لطفاً خطاهای فرم را برطرف کن","warn");return}
   form.reset();
   $$(".field.invalid",form).forEach(function(f){f.classList.remove("invalid")});
   toast("پیام تو ثبت شد (نمایشی). ممنون که نوشتی!");
  });
 }
 if(window.initReveal)window.initReveal();
}

/* ===== مسیردهی ===== */
document.addEventListener("DOMContentLoaded",function(){
 if(PAGE==="index.html")initHome();
 else if(PAGE==="products.html")initCatalog();
 else if(PAGE==="product.html")initProductPage();
 else if(PAGE==="cart.html")initCartPage();
 else if(PAGE==="checkout.html")initCheckoutPage();
 else if(PAGE==="about.html")initAboutPage();
 else if(PAGE==="contact.html")initContactPage();
});
