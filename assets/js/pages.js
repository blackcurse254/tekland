/* تک‌لند | منطق صفحه‌ها: کاتالوگ پلن‌محور، استودیو سه‌بعدی، راهنمای انتخاب، سبد خرید و تسویه هوشمند */
const PAGE=currentPage();
const QS=new URLSearchParams(location.search);
const faPad=n=>String(n).length<2?"۰"+faDigits(n):faDigits(n);

function onThreeReady(cb){
 if(window.Tekland3D){cb(window.Tekland3D);return}
 document.addEventListener("tekland3d:ready",function handler(){
  document.removeEventListener("tekland3d:ready",handler);
  if(window.Tekland3D)cb(window.Tekland3D);
 });
}

/* ===== پرسش‌های متداول یکپارچه ===== */
const FAQ=[
 {q:"سفارش VPN (NordVPN / Windscribe) و اشتراک هوش مصنوعی چقدر زمان می‌برد تا تحویل شود؟",a:"بسته به محصول، کد دیجیتال، مشخصات اکانت یا فعال‌سازی روی ایمیل سفارش ارسال می‌شود. سرویس‌های آماده و گیفت کارت‌ها معمولاً بین ۵ تا ۶۰ دقیقه و فعال‌سازی پلن‌های شخصی حداکثر تا ۶ تا ۱۲ ساعت کاری انجام می‌گیرند."},
 {q:"آیا برای تلگرام پرمیوم و استارز تلگرام نیاز به دادن رمز عبور اکانت است؟",a:"خیر. برای گیفت تلگرام پرمیوم و استارز تلگرام تنها وارد کردن شناسه عمومی تلگرام (@username) کافی است و هیچ نیازی به ورود یا رمز عبور حساب شما نیست."},
 {q:"آیا در پلن‌های «روی حساب شخصی» هوش مصنوعی در فرم سفارش رمز گرفته می‌شود؟",a:"خیر. فرم سایت فقط ایمیل حساب را می‌پرسد و پس از ثبت سفارش روش امن فعال‌سازی با شما هماهنگ می‌شود تا تاریخچه گفتگوها و فایل‌هایتان حفظ شود."},
 {q:"اپل آیدی‌های تک‌لند چه تفاوتی با نمونه‌های رایگان دارند؟",a:"تمام اپل آیدی‌ها با آی‌پی اختصاصی و تمیز آمریکا (ایالت بدون مالیات) و سؤالات امنیتی کامل ساخته می‌شوند و قابلیت تغییر رمز و بازیابی دارند."},
 {q:"قیمت نهایی و تخفیف‌ها چگونه محاسبه می‌شوند؟",a:"هر مدت، مبلغ یا ریجن یک پلن جداگانه با قیمت مشخص دارد. با کد WELCOME در سفارش بالای ۸۰۰ هزار تومان ۱۰۰ هزار تومان تخفیف و با کد TEKLAND10 ده درصد تا سقف ۳۰۰ هزار تومان تخفیف دریافت می‌کنید."},
 {q:"چگونه می‌توانم سفارش ثبت‌شده را پیگیری کنم؟",a:"پس از ثبت سفارش شماره پیگیری اختصاصی دریافت می‌کنید و از طریق بخش «سفارش‌های من» در هدر یا فوتر می‌توانید وضعیت و جزئیات سفارش را ببینید."}
];

function renderFaqAccordion(container){
 if(!container)return;
 container.innerHTML=FAQ.map(function(f,i){
  return '<article class="faq-item'+(i===0?" is-open":"")+'">'+
  '<button class="faq-q" type="button" aria-expanded="'+(i===0?"true":"false")+'"><span>'+escapeHtml(f.q)+'</span><i>+</i></button>'+
  '<div class="faq-a"><p>'+escapeHtml(f.a)+'</p></div></article>';
 }).join("");
 container.addEventListener("click",function(e){
  const q=e.target.closest(".faq-q");if(!q)return;
  const item=q.parentElement;const open=item.classList.contains("is-open");
  $$(".faq-item",container).forEach(function(x){
   x.classList.remove("is-open");
   const btn=x.querySelector(".faq-q");
   if(btn)btn.setAttribute("aria-expanded","false");
  });
  if(!open){
   item.classList.add("is-open");
   q.setAttribute("aria-expanded","true");
  }
 });
}

/* ===== صفحه اصلی + استودیو سه‌بعدی هیرو ===== */
function initSlider(){
 const slider=document.getElementById("slider"),dotsWrap=document.getElementById("sliderDots");
 if(!slider||!dotsWrap)return;
 const slides=$$(".slide",slider);let current=0,timer=null;
 const slideProductIds=["p1","p4","p7","p13"];
 let heroStudio=null;
 let heroAutoRotate=true;
 let heroExplode=false;

 dotsWrap.innerHTML=slides.map(function(_,i){
  return '<button class="dot'+(i===0?" is-active":"")+'" role="tab" aria-selected="'+(i===0?"true":"false")+'" aria-label="اسلاید '+toFa(i+1)+'" data-i="'+i+'"></button>';
 }).join("");
 const dots=$$(".dot",dotsWrap);

 function syncHeroModel(idx){
  $$("[data-hero-model]").forEach(function(b){
   b.classList.toggle("is-on",Number(b.getAttribute("data-hero-model"))===idx);
  });
  if(!heroStudio)return;
  const pid=slideProductIds[idx]||"p1";
  const p=getProduct(pid);
  if(p){
   heroExplode=false;
   const exBtn=document.getElementById("heroExplodeBtn");
   if(exBtn)exBtn.classList.remove("is-on");
   const firstV=p.variants[0]?p.variants[0].id:"";
   heroStudio.loadProduct(p.category,firstV,p);
   heroStudio.setExplode(0);
  }
 }

 function go(i){
  slides[current].classList.remove("is-active");
  dots[current].classList.remove("is-active");
  dots[current].setAttribute("aria-selected","false");
  current=(i+slides.length)%slides.length;
  slides[current].classList.add("is-active");
  dots[current].classList.add("is-active");
  dots[current].setAttribute("aria-selected","true");
  const c=slides[current].querySelector(".slide-content");
  if(c){c.style.animation="none";void c.offsetWidth;c.style.animation=""}
  syncHeroModel(current);
 }
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){stop();timer=setInterval(function(){go(current+1)},6500)}

 dotsWrap.addEventListener("click",function(e){
  const d=e.target.closest(".dot");if(d){go(Number(d.getAttribute("data-i")));start()}
 });
 const prevBtn=document.getElementById("heroPrev");
 const nextBtn=document.getElementById("heroNext");
 if(prevBtn)prevBtn.addEventListener("click",function(){go(current-1);start()});
 if(nextBtn)nextBtn.addEventListener("click",function(){go(current+1);start()});

 slider.addEventListener("mouseenter",stop);
 slider.addEventListener("mouseleave",start);
 let x0=null;
 slider.addEventListener("touchstart",function(e){
  if(e.target.closest("#hero3dWrap"))return;
  x0=e.touches[0].clientX;stop();
 },{passive:true});
 slider.addEventListener("touchend",function(e){
  if(x0===null)return;
  const dx=e.changedTouches[0].clientX-x0;
  if(Math.abs(dx)>45)go(dx<0?current+1:current-1);
  x0=null;start();
 });
 document.addEventListener("visibilitychange",function(){document.hidden?stop():start()});
 start();

 const stage=document.getElementById("hero3dStage");
 if(stage){
  const wrap=document.getElementById("hero3dWrap");
  const dock=document.getElementById("heroDock");
  let threeStarted=false;
  const isLowPowerMobile=window.innerWidth<=480&&(
   (navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||
   (window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  );

  function renderHeroStaticFallback(allowInteractiveBtn){
   const p=getProduct(slideProductIds[current])||getProduct("p1");
   if(!p)return;
   stage.innerHTML=
    '<div class="hero-fallback">'+
    '<img class="hero-fallback-img" src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
    (allowInteractiveBtn?'<button type="button" class="btn btn-ghost btn-small" id="heroLoad3dBtn">نمایش سه‌بعدی تعاملی</button>':'')+
    '</div>';
   if(dock)dock.hidden=true;
   const loadBtn=document.getElementById("heroLoad3dBtn");
   if(loadBtn)loadBtn.addEventListener("click",function(){startThreeHero()});
  }

  function startThreeHero(){
   if(threeStarted)return;
   threeStarted=true;
   if(dock)dock.hidden=false;
   onThreeReady(function(T3D){
    const firstP=getProduct(slideProductIds[current])||getProduct(slideProductIds[0]);
    const firstV=firstP&&firstP.variants[0]?firstP.variants[0].id:"nord-1m";
    heroStudio=T3D.createProductStudio(stage,{
     category:firstP?firstP.category:"vpn",
     color:firstV,
     product:firstP,
     autoRotate:true
    });
    if(!heroStudio){
     renderHeroStaticFallback(false);
    }
   });
  }

  if(wrap){
   wrap.addEventListener("click",function(e){
    const mBtn=e.target.closest("[data-hero-model]");
    if(mBtn){
     go(Number(mBtn.getAttribute("data-hero-model")));
     stop();
     if(!heroStudio&&threeStarted===false)renderHeroStaticFallback(isLowPowerMobile);
     return;
    }
    const exBtn=e.target.closest("#heroExplodeBtn");
    if(exBtn&&heroStudio){
     heroExplode=!heroExplode;
     exBtn.classList.toggle("is-on",heroExplode);
     heroStudio.setExplode(heroExplode?0.85:0);
     return;
    }
    const rotBtn=e.target.closest("#heroRotateBtn");
    if(rotBtn&&heroStudio){
     heroAutoRotate=!heroAutoRotate;
     rotBtn.classList.toggle("is-on",heroAutoRotate);
     heroStudio.setAutoRotate(heroAutoRotate);
     return;
    }
    const tog=e.target.closest("#heroDockToggle");
    if(tog&&dock){
     const collapsed=dock.classList.toggle("is-collapsed");
     tog.setAttribute("aria-expanded",String(!collapsed));
     tog.textContent=collapsed?"▴ کنترل صحنه":"▾ کنترل صحنه";
    }
   });
  }

  if(isLowPowerMobile){
   renderHeroStaticFallback(true);
  }else if("IntersectionObserver" in window){
   const heroObserver=new IntersectionObserver(function(entries,obs){
    if(entries.some(function(en){return en.isIntersecting})){
     obs.disconnect();
     startThreeHero();
    }
   },{rootMargin:"120px 0px"});
   heroObserver.observe(stage);
  }else{
   startThreeHero();
  }
 }
}

function initHome(){
 const sp=document.getElementById("statProducts");
 const sv=document.getElementById("statVariants");
 if(sp)sp.textContent=toFa(PRODUCTS.length);
 if(sv)sv.textContent=toFa(PRODUCTS.reduce(function(sum,p){return sum+p.variants.length},0));

 const homeState={cat:"all",onlySale:false,sort:"popular"};

 const catGrid=document.getElementById("catGrid");
 function renderHomeCategories(){
  if(catGrid)catGrid.innerHTML=CATEGORIES.map(function(c){
   const n=PRODUCTS.filter(function(p){return p.category===c.id}).length;
   return '<a class="cat-card reveal'+(homeState.cat===c.id?" is-on":"")+'" style="--cat-color:'+escapeHtml(c.color)+'" href="products.html?cat='+c.id+'" data-home-cat-card="'+c.id+'">'+
   '<div class="cat-top"><span class="cat-ico">'+categoryIconSvg(c.id)+'</span><span class="cat-dot" aria-hidden="true"></span></div>'+
   '<b>'+escapeHtml(c.title)+'</b><small class="num">'+toFa(n)+' سرویس · '+escapeHtml(c.short||c.desc)+'</small></a>';
  }).join("");

  const chipsWrap=document.getElementById("homeCategoryChips");
  if(chipsWrap){
   const allChips=[{id:"all",title:"همه سرویس‌ها"}].concat(CATEGORIES);
   chipsWrap.innerHTML=allChips.map(function(c){
    const on=homeState.cat===c.id;
    return '<button type="button" class="filter-chip'+(on?" is-on":"")+'" aria-pressed="'+String(on)+'" data-home-cat="'+c.id+'">'+escapeHtml(c.title)+'</button>';
   }).join("");
  }
 }

 const homeGrid=document.getElementById("homeGrid");
 const homeCount=document.getElementById("homeResultCount");
 function renderHomeCatalog(){
  if(!homeGrid)return;
  let list=PRODUCTS.filter(function(p){
   if(homeState.cat!=="all"&&p.category!==homeState.cat)return false;
   if(homeState.onlySale&&!hasSale(p))return false;
   return true;
  });
  if(homeState.sort==="cheap")list.sort(function(a,b){return cheapestVariant(a).price-cheapestVariant(b).price});
  else if(homeState.sort==="expensive")list.sort(function(a,b){return cheapestVariant(b).price-cheapestVariant(a).price});
  else if(homeState.sort==="name")list.sort(function(a,b){return a.title.localeCompare(b.title,"fa")});
  else list.sort(function(a,b){return (b.popularity||b.sold)-(a.popularity||a.sold)});

  if(homeCount)homeCount.textContent=toFa(list.length)+" سرویس فعال نمایش داده می‌شود (برای مشاهده جزئیات کامل و نمای ۳۶۰° روی محصول کلیک کنید).";
  homeGrid.innerHTML=list.length?list.slice(0,8).map(productCard).join("")
   :'<div class="empty-state"><b>محصولی با این فیلتر پیدا نشد</b><button type="button" class="btn btn-ghost btn-small" id="homeResetBtn">نمایش همه سرویس‌ها</button></div>';
  if(window.initReveal)window.initReveal();
 }

 renderHomeCategories();
 renderHomeCatalog();

 const chipsWrap=document.getElementById("homeCategoryChips");
 if(chipsWrap)chipsWrap.addEventListener("click",function(e){
  const b=e.target.closest("[data-home-cat]");if(!b)return;
  homeState.cat=b.getAttribute("data-home-cat");
  renderHomeCategories();renderHomeCatalog();
 });
 const onlySaleBox=document.getElementById("homeOnlySale");
 if(onlySaleBox)onlySaleBox.addEventListener("change",function(){
  homeState.onlySale=onlySaleBox.checked;
  renderHomeCatalog();
 });
 const homeSort=document.getElementById("homeSortSelect");
 if(homeSort)homeSort.addEventListener("change",function(){
  homeState.sort=homeSort.value;
  renderHomeCatalog();
 });
 if(homeGrid)homeGrid.addEventListener("click",function(e){
  if(e.target.closest("#homeResetBtn")){
   homeState.cat="all";homeState.onlySale=false;
   if(onlySaleBox)onlySaleBox.checked=false;
   renderHomeCategories();renderHomeCatalog();
  }
 });

 /* راهنمای انتخاب ۴ تب */
 const guideTabs=document.getElementById("guideTabs");
 const guidePanels=document.getElementById("guidePanels");
 if(guideTabs&&guidePanels&&Array.isArray(window.GUIDES)){
  guideTabs.innerHTML=GUIDES.map(function(g,idx){
   return '<button class="guide-tab'+(idx===0?" is-on":"")+'" type="button" role="tab" aria-selected="'+(idx===0?"true":"false")+'" data-guide="'+g.id+'">'+escapeHtml(g.title)+'</button>';
  }).join("");
  guidePanels.innerHTML=GUIDES.map(function(g,idx){
   return '<article class="guide-panel'+(idx===0?" is-on":"")+'" id="guide-'+g.id+'" role="tabpanel">'+
   '<div><h3>'+escapeHtml(g.heading)+'</h3><p>'+escapeHtml(g.text)+'</p></div>'+
   '<div class="guide-picks">'+g.picks.map(function(pair){
    const pr=getProduct(pair[0]),vr=getVariant(pr,pair[1]);
    if(!pr||!vr)return"";
    return '<div class="guide-pick"><span><b>'+escapeHtml(pr.title)+'</b><small class="num">'+escapeHtml(vr.label)+' · '+moneyText(vr.price)+'</small></span>'+
    '<div class="guide-pick-actions"><button class="btn btn-ghost btn-small" type="button" data-quickview="'+pr.id+'" data-preselect="'+escapeHtml(vr.id)+'">بررسی</button>'+
    '<a class="btn btn-primary btn-small" href="product.html?id='+pr.id+'&v='+encodeURIComponent(vr.id)+'">۳D و خرید</a></div></div>';
   }).join("")+'</div></article>';
  }).join("");
  guideTabs.addEventListener("click",function(e){
   const tb=e.target.closest("[data-guide]");if(!tb)return;
   const gid=tb.getAttribute("data-guide");
   $$(".guide-tab",guideTabs).forEach(function(t){
    const on=t.getAttribute("data-guide")===gid;
    t.classList.toggle("is-on",on);
    t.setAttribute("aria-selected",String(on));
   });
   $$(".guide-panel",guidePanels).forEach(function(p){
    p.classList.toggle("is-on",p.id==="guide-"+gid);
   });
  });
 }

 const deals=document.getElementById("dealsGrid");
 if(deals)deals.innerHTML=PRODUCTS.filter(hasSale)
  .sort(function(a,b){return offPercent(b)-offPercent(a)}).slice(0,4).map(productCard).join("");

 renderFaqAccordion(document.getElementById("faqList"));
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
  toast("ایمیل شما برای دریافت کدهای تخفیف اشتراک‌ها ثبت شد!");
  nl.querySelector("input").value="";
 });

 if(window.initReveal)window.initReveal();
}

/* ===== صفحه کاتالوگ کامل (products.html) ===== */
const CatalogState={cats:[],brands:[],min:null,max:null,onlySale:false,q:"",sort:"popular",shown:8};

function updateCatalogHeading(){
 const titleEl=document.getElementById("pageTitle");
 const crumbEl=document.getElementById("crumbNow");
 const descEl=document.getElementById("pageDesc");
 if(!titleEl||!crumbEl||!descEl)return;

 if(CatalogState.cats.length===1&&!CatalogState.q){
  const c=getCategory(CatalogState.cats[0]);
  if(c){
   titleEl.textContent=c.title;
   crumbEl.textContent=c.title;
   descEl.textContent="تمام پلن‌های قانونی و قیمت‌گذاری‌شده دسته «"+c.title+"» با تحویل دیجیتال و گارانتی کامل دوره.";
   return;
  }
 }
 if(CatalogState.q){
  titleEl.textContent="نتیجه جست‌وجو: "+CatalogState.q;
  crumbEl.textContent="جست‌وجو";
  descEl.textContent="اشتراک‌ها و گیفت کارت‌های مطابق با عبارت جست‌وجوشده در تک‌لند.";
  return;
 }
 titleEl.textContent="همه اشتراک‌ها و گیفت کارت‌ها";
 crumbEl.textContent="همه سرویس‌ها";
 descEl.textContent="خرید قانونی NordVPN، Windscribe Pro، هوش مصنوعی، اپل آیدی، تلگرام پرمیوم، استارز و گیفت کارت استیم با قیمت مشخص هر پلن.";
}

function initCatalog(){
 const grid=document.getElementById("grid");if(!grid)return;
 const cat=QS.get("cat");
 if(cat&&CATEGORIES.some(x=>x.id===cat))CatalogState.cats=[cat];
 CatalogState.q=QS.get("q")||"";
 if(CatalogState.q){
  const si=document.getElementById("searchInput");
  if(si)si.value=CatalogState.q;
 }
 if(QS.get("off")){CatalogState.sort="discount";CatalogState.onlySale=true}
 if(QS.get("sort"))CatalogState.sort=QS.get("sort");

 updateCatalogHeading();

 const sortSel=document.getElementById("sortSelect");
 if(sortSel){
  sortSel.value=CatalogState.sort;
  sortSel.addEventListener("change",function(){
   CatalogState.sort=sortSel.value;CatalogState.shown=8;renderCatalog();
  });
 }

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
function syncPriceChips(){
 $$("#filters [data-range]").forEach(function(chip){
  const r=chip.getAttribute("data-range").split(",");
  const cMin=Number(r[0])||null,cMax=Number(r[1])||null;
  chip.classList.toggle("is-on",CatalogState.min===cMin&&CatalogState.max===cMax);
 });
}
function buildFilters(){
 const box=document.getElementById("filters");if(!box)return;
 box.innerHTML=
 '<div class="f-head"><h2>فیلتر اشتراک‌ها</h2><button class="icon-btn f-close" id="fClose" aria-label="بستن">✕</button></div>'+
 '<div class="f-group"><label class="check"><input type="checkbox" id="filterOnlySale"'+(CatalogState.onlySale?" checked":"")+'><span>فقط پلن‌های تخفیف‌دار</span></label></div>'+
 '<div class="f-group"><h3>دسته‌بندی</h3>'+
 CATEGORIES.map(function(c){
  const n=PRODUCTS.filter(function(p){return p.category===c.id}).length;
  return '<label class="check"><input type="checkbox" data-cat="'+c.id+'"'+
  (CatalogState.cats.indexOf(c.id)>-1?" checked":"")+'>'+
  '<span>'+escapeHtml(c.title)+'</span><span class="c-count num">'+toFa(n)+'</span></label>';
 }).join("")+'</div>'+
 '<div class="f-group"><h3>پلتفرم / برند</h3>'+
 brandList().map(function(b){
  return '<label class="check"><input type="checkbox" data-brand="'+escapeHtml(b.name)+'">'+
  '<span>'+escapeHtml(b.name)+'</span><span class="c-count num">'+toFa(b.count)+'</span></label>';
 }).join("")+'</div>'+
 '<div class="f-group"><h3>محدوده قیمت پلن (تومان)</h3>'+
 '<div class="price-inputs"><input type="text" inputmode="numeric" id="minPrice" placeholder="از"><span>تا</span>'+
 '<input type="text" inputmode="numeric" id="maxPrice" placeholder="تا"></div>'+
 '<div class="quick-price">'+
 '<button type="button" class="chip" data-range="0,500000">زیر ۵۰۰ هزار</button>'+
 '<button type="button" class="chip" data-range="500000,1500000">۵۰۰ هزار تا ۱.۵ م</button>'+
 '<button type="button" class="chip" data-range="1500000,3000000">۱.۵ تا ۳ میلیون</button>'+
 '<button type="button" class="chip" data-range="3000000,0">بالای ۳ میلیون</button></div>'+
 '<button type="button" class="btn btn-primary f-btn" id="applyPrice">اعمال قیمت</button>'+
 '<button type="button" class="btn btn-ghost f-btn" id="resetFilters">حذف همه فیلترها</button></div>';

 box.addEventListener("click",function(e){
  if(e.target.closest("#fClose")){box.classList.remove("is-open");hideOverlay();return}
  const chip=e.target.closest("[data-range]");
  if(chip){
   const r=chip.getAttribute("data-range").split(",");
   CatalogState.min=Number(r[0])||null;CatalogState.max=Number(r[1])||null;
   document.getElementById("minPrice").value=CatalogState.min?toFa(CatalogState.min):"";
   document.getElementById("maxPrice").value=CatalogState.max?toFa(CatalogState.max):"";
   CatalogState.shown=8;syncPriceChips();renderCatalog();return;
  }
  if(e.target.closest("#applyPrice")){
   const mn=enDigits(document.getElementById("minPrice").value).replace(/\D/g,"");
   const mx=enDigits(document.getElementById("maxPrice").value).replace(/\D/g,"");
   CatalogState.min=mn?Number(mn):null;CatalogState.max=mx?Number(mx):null;
   if(CatalogState.min&&CatalogState.max&&CatalogState.min>CatalogState.max){
    const tmp=CatalogState.min;CatalogState.min=CatalogState.max;CatalogState.max=tmp;
    document.getElementById("minPrice").value=toFa(CatalogState.min);
    document.getElementById("maxPrice").value=toFa(CatalogState.max);
   }
   CatalogState.shown=8;syncPriceChips();renderCatalog();return;
  }
  if(e.target.closest("#resetFilters")){
   CatalogState.cats=[];CatalogState.brands=[];CatalogState.min=null;CatalogState.max=null;CatalogState.onlySale=false;CatalogState.q="";
   $$("#filters input[type=checkbox]").forEach(function(i){i.checked=false});
   document.getElementById("minPrice").value="";document.getElementById("maxPrice").value="";
   const si=document.getElementById("searchInput");if(si)si.value="";
   CatalogState.shown=8;syncPriceChips();updateCatalogHeading();renderCatalog();return;
  }
 });
 box.addEventListener("change",function(e){
  const sale=e.target.closest("#filterOnlySale");
  if(sale){CatalogState.onlySale=sale.checked}
  const c=e.target.closest("[data-cat]");
  if(c){
   const id=c.getAttribute("data-cat");
   if(c.checked){if(CatalogState.cats.indexOf(id)===-1)CatalogState.cats.push(id)}
   else CatalogState.cats=CatalogState.cats.filter(function(x){return x!==id});
  }
  const b=e.target.closest("[data-brand]");
  if(b){
   const n=b.getAttribute("data-brand");
   if(b.checked){if(CatalogState.brands.indexOf(n)===-1)CatalogState.brands.push(n)}
   else CatalogState.brands=CatalogState.brands.filter(function(x){return x!==n});
  }
  CatalogState.shown=8;updateCatalogHeading();renderCatalog();
 });
}
function filteredProducts(){
 let list=PRODUCTS.slice();
 if(CatalogState.cats.length)list=list.filter(function(p){return CatalogState.cats.indexOf(p.category)>-1});
 if(CatalogState.brands.length)list=list.filter(function(p){return CatalogState.brands.indexOf(p.brand)>-1});
 if(CatalogState.onlySale)list=list.filter(hasSale);
 if(CatalogState.min||CatalogState.max){
  list=list.filter(function(p){
   return p.variants.some(function(v){
    return (!CatalogState.min||v.price>=CatalogState.min)&&(!CatalogState.max||v.price<=CatalogState.max);
   });
  });
 }
 if(CatalogState.q){
  const q=CatalogState.q.toLowerCase();
  list=list.filter(function(p){return (p.title+" "+p.en+" "+p.brand+" "+p.short+" "+catTitle(p.category)).toLowerCase().indexOf(q)>-1});
 }
 const s=CatalogState.sort;
 if(s==="cheap")list.sort(function(a,b){return cheapestVariant(a).price-cheapestVariant(b).price});
 else if(s==="expensive")list.sort(function(a,b){return cheapestVariant(b).price-cheapestVariant(a).price});
 else if(s==="rating")list.sort(function(a,b){return b.rating-a.rating});
 else if(s==="discount")list.sort(function(a,b){return offPercent(b)-offPercent(a)});
 else list.sort(function(a,b){return (b.popularity||b.sold)-(a.popularity||a.sold)});
 return list;
}
function renderCatalog(){
 const list=filteredProducts(),grid=document.getElementById("grid");
 document.getElementById("resultCount").textContent=list.length?toFa(list.length)+" اشتراک / گیفت کارت":"۰ مورد";
 let chipHTML="";
 if(CatalogState.onlySale)chipHTML+='<span class="a-chip">فقط تخفیف‌دار<button type="button" data-rm-sale="1" aria-label="حذف فیلتر تخفیف">×</button></span>';
 CatalogState.cats.forEach(function(c){
  chipHTML+='<span class="a-chip">'+escapeHtml(catTitle(c))+'<button type="button" data-rm-cat="'+c+'" aria-label="حذف دسته '+escapeHtml(catTitle(c))+'">×</button></span>';
 });
 CatalogState.brands.forEach(function(b){
  chipHTML+='<span class="a-chip">'+escapeHtml(b)+'<button type="button" data-rm-brand="'+escapeHtml(b)+'" aria-label="حذف برند '+escapeHtml(b)+'">×</button></span>';
 });
 if(CatalogState.min||CatalogState.max){
  chipHTML+='<span class="a-chip num">'+(CatalogState.min?toFa(CatalogState.min):"۰")+' تا '+
  (CatalogState.max?toFa(CatalogState.max):"∞")+' تومان<button type="button" data-rm-price="1" aria-label="حذف فیلتر قیمت">×</button></span>';
 }
 if(CatalogState.q)chipHTML+='<span class="a-chip">جست‌وجو: '+escapeHtml(CatalogState.q)+'<button type="button" data-rm-q="1" aria-label="حذف عبارت جست‌وجو">×</button></span>';
 if(chipHTML)chipHTML+='<button type="button" class="a-clear" id="clearAll">حذف همه</button>';
 document.getElementById("activeChips").innerHTML=chipHTML;

 if(!list.length){
  grid.style.display="block";
  grid.innerHTML='<div class="empty-state"><span class="es-ico" aria-hidden="true">'+SVG_ICONS.info+'</span><b>موردی با این فیلترها پیدا نشد</b>'+
  'فیلترها را کمتر کن یا دوباره جست‌وجو کن.<br><button type="button" class="btn btn-primary" id="emptyReset">مشاهده همه اشتراک‌ها</button></div>';
  document.getElementById("moreWrap").innerHTML="";return;
 }
 grid.style.display="";
 grid.innerHTML=list.slice(0,CatalogState.shown).map(productCard).join("");
 document.getElementById("moreWrap").innerHTML=list.length>CatalogState.shown
  ?'<button type="button" class="btn btn-ghost num" id="loadMore">نمایش موارد بیشتر ('+toFa(list.length-CatalogState.shown)+')</button>':"";
 if(window.initReveal)window.initReveal();
}
document.addEventListener("click",function(e){
 if(PAGE!=="products.html")return;
 if(e.target.closest("[data-rm-sale]")){
  CatalogState.onlySale=false;
  const fs=document.getElementById("filterOnlySale");if(fs)fs.checked=false;
  CatalogState.shown=8;renderCatalog();return;
 }
 const rc=e.target.closest("[data-rm-cat]");
 if(rc){
  const id=rc.getAttribute("data-rm-cat");
  CatalogState.cats=CatalogState.cats.filter(function(x){return x!==id});
  const i=document.querySelector('[data-cat="'+id+'"]');if(i)i.checked=false;
  CatalogState.shown=8;updateCatalogHeading();renderCatalog();return;
 }
 const rb=e.target.closest("[data-rm-brand]");
 if(rb){
  const n=rb.getAttribute("data-rm-brand");
  CatalogState.brands=CatalogState.brands.filter(function(x){return x!==n});
  const i=document.querySelector('[data-brand="'+n+'"]');if(i)i.checked=false;
  CatalogState.shown=8;renderCatalog();return;
 }
 if(e.target.closest("[data-rm-price]")){
  CatalogState.min=null;CatalogState.max=null;
  const a=document.getElementById("minPrice"),b=document.getElementById("maxPrice");
  if(a)a.value="";if(b)b.value="";
  CatalogState.shown=8;syncPriceChips();renderCatalog();return;
 }
 if(e.target.closest("[data-rm-q]")){
  CatalogState.q="";
  const si=document.getElementById("searchInput");if(si)si.value="";
  CatalogState.shown=8;updateCatalogHeading();renderCatalog();return;
 }
 if(e.target.closest("#clearAll")||e.target.closest("#emptyReset")){
  CatalogState.cats=[];CatalogState.brands=[];CatalogState.min=null;CatalogState.max=null;CatalogState.onlySale=false;CatalogState.q="";
  $$("#filters input[type=checkbox]").forEach(function(i){i.checked=false});
  const a=document.getElementById("minPrice"),b=document.getElementById("maxPrice"),si=document.getElementById("searchInput");
  if(a)a.value="";if(b)b.value="";if(si)si.value="";
  CatalogState.shown=8;syncPriceChips();updateCatalogHeading();renderCatalog();return;
 }
 if(e.target.closest("#loadMore")){CatalogState.shown+=8;renderCatalog();return}
});

/* ===== صفحه جزئیات اشتراک / گیفت کارت + نمای سه‌بعدی ۳۶۰ درجه ===== */
function initProductPage(){
 const wrap=document.getElementById("productWrap");if(!wrap)return;
 const p=getProduct(QS.get("id"));
 if(!p){
  wrap.innerHTML='<div class="empty-state" style="margin:40px 0"><span class="es-ico" aria-hidden="true">'+SVG_ICONS.info+'</span>'+
  '<b>اشتراک یا گیفت کارت پیدا نشد</b>شاید لینک اشتباه است یا این پلن غیرفعال شده است.'+
  '<br><a class="btn btn-primary" href="products.html">بازگشت به لیست سرویس‌ها</a></div>';
  return;
 }
 document.title=p.title+" | تک‌لند";
 document.body.classList.add("has-pdp-bar");
 let selectedVariant=getVariant(p,QS.get("v"))||cheapestVariant(p);
 let selectedVariantId=selectedVariant.id;
 let pdpStudio=null;
 let pdpAutoRotate=true;
 const off=offPercent(p,selectedVariant);
 const stockTxt=p.stock===0?'<span class="out-stock">ناموجود موقت</span>'
  :(p.stock<=5?'<span class="low-stock num">ظرفیت باقی‌مانده: '+toFa(p.stock)+' اکانت</span>'
  :'<span class="in-stock">آماده تحویل آنی</span>');
 const similar=PRODUCTS.filter(function(x){return x.category===p.category&&x.id!==p.id}).slice(0,4);
 const fallback=PRODUCTS.filter(function(x){return x.id!==p.id}).sort(function(a,b){return b.sold-a.sold}).slice(0,4);
 const related=similar.length?similar:fallback;

 wrap.innerHTML=
 '<nav class="crumb" aria-label="مسیر صفحه"><a href="index.html">خانه</a><i>/</i>'+
 '<a href="products.html">همه سرویس‌ها</a><i>/</i><a href="products.html?cat='+p.category+'">'+escapeHtml(catTitle(p.category))+'</a>'+
 '<i>/</i><span>'+escapeHtml(p.brand)+'</span></nav>'+
 '<div class="product">'+
 '<div class="p-gallery">'+
 '<div class="g-main g-studio-wrap">'+
 '<div class="studio-stage" id="pdp3dStage"></div>'+
 '<img id="gMain" src="'+placeholderImage(p,0)+'" alt="'+escapeHtml(p.title)+'" hidden>'+
 '<span class="off-badge num" id="pdpCornerOff"'+(off?'':' hidden')+'>'+(off?toFa(off)+'٪ تخفیف':'')+'</span>'+
 '<div class="studio-dock" id="pdpDock">'+
 '<button type="button" class="dock-toggle" id="pdpDockToggle" aria-expanded="true">▾ کنترل صحنه</button>'+
 '<div class="dock-bar">'+
 '<label class="dock-range"><span>تفکیک لایه‌ها</span><input id="pdpExplode" type="range" min="0" max="100" value="0" aria-label="تفکیک لایه‌های سه‌بعدی"></label>'+
 '<div class="dock-group" role="group" aria-label="زاویه دوربین">'+
 '<button type="button" class="dock-btn is-on" data-cam="hero">۳/۴</button>'+
 '<button type="button" class="dock-btn" data-cam="front">رو‌به‌رو</button>'+
 '<button type="button" class="dock-btn" data-cam="side">کنار</button>'+
 '<button type="button" class="dock-btn" data-cam="top">بالا</button>'+
 '</div>'+
 '<button type="button" class="dock-btn is-on" id="pdpRotateBtn">چرخش</button>'+
 '</div></div>'+
 '</div>'+
 '<div class="g-thumbs">'+
 '<button type="button" class="g-thumb g-thumb-3d is-active" data-view="3d" aria-label="نمای سه‌بعدی ۳۶۰ درجه"><span>3D</span><small>۳۶۰°</small></button>'+
 [0,1,2].map(function(i){
  return '<button type="button" class="g-thumb" data-img="'+i+'" aria-label="کارت پیش‌نمایش '+toFa(i+1)+'">'+
  '<img src="'+placeholderImage(p,i)+'" alt=""></button>';
 }).join("")+'</div>'+
 '<div class="p-box p-features">'+
 (p.benefits||[]).map(function(b){return '<div class="p-feature">'+SVG_ICONS.check+'<div><b>'+escapeHtml(b)+'</b>تأمین رسمی تک‌لند</div></div>'}).join("")+
 '</div></div>'+
 '<div class="p-info p-buy-sticky"><h1>'+escapeHtml(p.title)+'</h1><div class="p-en">'+escapeHtml(p.en)+'</div>'+
 '<div class="p-meta"><span class="rate num">★ '+toFa(p.rating)+'</span><span class="num">'+toFa(p.reviews)+' دیدگاه</span>'+
 '<span class="num">'+toFa(p.sold)+' سفارش تحویل‌شده</span>'+stockTxt+'</div>'+
 '<div class="p-box"><h3>انتخاب پلن و قیمت دقیق</h3><div class="variants" id="pdpVariants">'+
 p.variants.map(function(v){
  return '<div class="variant-option"><input type="radio" name="pdpVariant" id="pdp-v-'+escapeHtml(v.id)+'" value="'+escapeHtml(v.id)+'"'+(v.id===selectedVariantId?" checked":"")+'>'+
  '<label for="pdp-v-'+escapeHtml(v.id)+'"><span>'+escapeHtml(v.label)+'</span><span>'+(v.oldPrice?'<s class="num">'+moneyText(v.oldPrice)+'</s>':'')+'<strong class="num">'+moneyText(v.price)+'</strong></span></label></div>';
 }).join("")+
 '</div></div>'+
 '<div class="p-box"><div class="p-price"><del class="num" id="pOldPrice"'+(selectedVariant.oldPrice?'':' hidden')+'>'+(selectedVariant.oldPrice?toFa(selectedVariant.oldPrice):'')+'</del>'+
 '<strong id="pPrice">'+money(selectedVariant.price)+'</strong><span class="off-badge num" id="pOffBadge"'+(off?'':' hidden')+'>'+(off?toFa(off)+'٪':'')+'</span></div>'+
 '<div class="p-save num" id="pSave"'+(selectedVariant.oldPrice?'':' hidden')+'>'+(selectedVariant.oldPrice?toFa(selectedVariant.oldPrice-selectedVariant.price)+' تومان صرفه‌جویی شما':'')+'</div>'+
 '<div class="info-box" style="margin-top:12px">'+SVG_ICONS.info+'<span><b>روش و زمان تحویل</b><br>'+escapeHtml(p.delivery)+'</span></div>'+
 '<div class="p-actions"><div class="qty-lg">'+
 '<button type="button" id="qUp" aria-label="افزایش">+</button><b class="num" id="qVal">۱</b><button type="button" id="qDown" aria-label="کاهش">−</button></div>'+
 '<button type="button" class="btn btn-primary" id="addBtn"'+(p.stock===0?" disabled":"")+'>'+
 (p.stock===0?"ناموجود":"افزودن پلن انتخابی به سبد")+'</button>'+
 '<a class="btn btn-ghost" href="cart.html">مشاهده سبد</a></div></div>'+
 '</div></div>'+
 '<div class="pdp-mobile-bar" aria-label="نوار خرید سریع">'+
 '<div class="pdp-mobile-meta"><small id="pdpBarVariant">'+escapeHtml(selectedVariant.label)+'</small><strong class="num" id="pdpBarPrice">'+moneyText(selectedVariant.price)+'</strong></div>'+
 '<button type="button" class="btn btn-primary" id="pdpBarAdd"'+(p.stock===0?" disabled":"")+'>'+(p.stock===0?"ناموجود":"افزودن به سبد")+'</button>'+
 '</div>'+
 '<section class="section" style="padding-top:10px">'+
 '<div class="tabs"><button type="button" class="tab-btn is-on" data-tab="spec">مشخصات اشتراک</button>'+
 '<button type="button" class="tab-btn" data-tab="desc">نحوه تحویل و ضمانت</button>'+
 '<button type="button" class="tab-btn num" data-tab="rev">نظرات خریداران ('+toFa(p.reviews)+')</button></div>'+
 '<div class="tab-panel is-on" id="tab-spec"><table class="spec-table"><tbody>'+
 Object.keys(p.specs).map(function(k){return '<tr><th>'+escapeHtml(k)+'</th><td>'+escapeHtml(p.specs[k])+'</td></tr>'}).join("")+
 '<tr><th>پلتفرم / برند</th><td>'+escapeHtml(p.brand)+'</td></tr><tr><th>دسته‌بندی</th><td>'+escapeHtml(catTitle(p.category))+'</td></tr>'+
 '<tr><th>پلن‌های موجود</th><td>'+escapeHtml(p.variants.map(v=>v.label).join("، "))+'</td></tr></tbody></table></div>'+
 '<div class="tab-panel" id="tab-desc"><div class="prose">'+
 '<p>'+escapeHtml(p.short)+'</p>'+
 '<p><b>'+escapeHtml(p.title)+'</b> با پرداخت کاملاً قانونی و رسمی تأمین می‌شود. زمان و شرایط تحویل اعلام‌شده برای این سرویس: <b>'+escapeHtml(p.delivery)+'</b>.</p>'+
 '<p>تمامی اشتراک‌های <b>NordVPN</b>، <b>Windscribe Pro</b>، هوش مصنوعی (<b>ChatGPT Plus / Claude Pro / Gemini</b>)، <b>اپل آیدی</b> و <b>تلگرام پرمیوم / استارز</b> دارای ضمانت کامل تا آخرین روز دوره هستند و کدهای <b>گیفت کارت استیم</b> پیش از ارسال معتبرسنجی می‌شوند.</p></div></div>'+
 '<div class="tab-panel" id="tab-rev">'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">ع‌ر</div>'+
 '<div><b>علی رضایی</b><br><small>خرید تأییدشده · ۳ روز پیش</small></div><span class="rate num">★ ۵</span></div>'+
 '<p>خیلی سریع تحویل شد! کمتر از ۱۰ دقیقه هم تلگرام پرمیوم و هم NordVPN بدون کوچک‌ترین دردسر فعال شدند.</p></div>'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">م‌ص</div>'+
 '<div><b>مریم صادقی</b><br><small>خرید تأییدشده · ۲ هفته پیش</small></div><span class="rate num">★ ۵</span></div>'+
 '<p>ChatGPT Plus را روی ایمیل شخصی خودم شارژ کردند و اپل آیدی آمریکا هم با تمام سؤالات امنیتی تحویل گرفتم. عالی بود.</p></div>'+
 '<div class="review"><div class="review-head"><div class="rv-avatar">ح‌ک</div>'+
 '<div><b>حسین کریمی</b><br><small>خرید تأییدشده · ۱ ماه پیش</small></div><span class="rate num">★ ۵</span></div>'+
 '<p>چند بار گیفت کارت استیم و استارز تلگرام خریدم، همیشه خیلی سریع واریز شده و پشتیبانی با دقت پیگیری می‌کند.</p></div>'+
 '<div class="notice"><span><b>توجه:</b> دیدگاه‌ها نمونه نمایشی هستند و امکان ثبت نظر در این نسخه فعال نیست.</span></div></div>'+
 '</section>'+
 '<section class="section"><div class="section-head"><h2 class="section-title">اشتراک‌ها و گیفت کارت‌های مشابه</h2>'+
 '<a class="link-more" href="products.html?cat='+p.category+'">همه '+escapeHtml(catTitle(p.category))+' ←</a></div>'+
 '<div class="products-grid">'+related.map(productCard).join("")+'</div></section>';

 function syncPriceUi(variant){
  const vOff=offPercent(p,variant);
  const priceEl=document.getElementById("pPrice");
  const oldEl=document.getElementById("pOldPrice");
  const badgeEl=document.getElementById("pOffBadge");
  const cornerEl=document.getElementById("pdpCornerOff");
  const saveEl=document.getElementById("pSave");
  const barPrice=document.getElementById("pdpBarPrice");
  const barVariant=document.getElementById("pdpBarVariant");
  if(priceEl)priceEl.innerHTML=money(variant.price);
  if(barPrice)barPrice.textContent=moneyText(variant.price);
  if(barVariant)barVariant.textContent=variant.label;
  if(oldEl){
   if(variant.oldPrice&&variant.oldPrice>variant.price){oldEl.textContent=toFa(variant.oldPrice);oldEl.hidden=false}
   else{oldEl.hidden=true}
  }
  if(badgeEl){
   if(vOff){badgeEl.textContent=toFa(vOff)+"٪";badgeEl.hidden=false}else{badgeEl.hidden=true}
  }
  if(cornerEl){
   if(vOff){cornerEl.textContent=toFa(vOff)+"٪ تخفیف";cornerEl.hidden=false}else{cornerEl.hidden=true}
  }
  if(saveEl){
   if(variant.oldPrice&&variant.oldPrice>variant.price){saveEl.textContent=toFa(variant.oldPrice-variant.price)+" تومان صرفه‌جویی شما";saveEl.hidden=false}
   else{saveEl.hidden=true}
  }
 }

 const stage=document.getElementById("pdp3dStage");
 const imgEl=document.getElementById("gMain");
 const dockEl=document.getElementById("pdpDock");

 onThreeReady(function(T3D){
  pdpStudio=T3D.createProductStudio(stage,{
   category:p.category,
   color:selectedVariantId,
   product:p,
   autoRotate:true
  });
  if(!pdpStudio){
   stage.hidden=true;
   if(dockEl)dockEl.hidden=true;
   imgEl.hidden=false;
   const first2d=wrap.querySelector('[data-img="0"]');
   if(first2d){
    $$(".g-thumb").forEach(t=>t.classList.remove("is-active"));
    first2d.classList.add("is-active");
   }
  }
 });

 let qty=1;
 const qVal=document.getElementById("qVal");
 document.getElementById("qUp").addEventListener("click",function(){
  if(qty>=p.stock){toast("بیشتر از ظرفیت فعال این سرویس نمی‌شود","warn");return}
  qty++;qVal.textContent=toFa(qty);
 });
 document.getElementById("qDown").addEventListener("click",function(){
  if(qty>1){qty--;qVal.textContent=toFa(qty)}
 });
 const addBtn=document.getElementById("addBtn");
 if(addBtn&&p.stock>0)addBtn.addEventListener("click",function(){addToCart(p.id,qty,selectedVariantId)});
 const barAddBtn=document.getElementById("pdpBarAdd");
 if(barAddBtn&&p.stock>0)barAddBtn.addEventListener("click",function(){addToCart(p.id,qty,selectedVariantId)});

 $$('input[name="pdpVariant"]',wrap).forEach(function(inp){
  inp.addEventListener("change",function(){
   const chosen=getVariant(p,inp.value);
   if(!chosen)return;
   selectedVariant=chosen;
   selectedVariantId=chosen.id;
   syncPriceUi(chosen);
   if(pdpStudio)pdpStudio.setColor(selectedVariantId);
  });
 });

 const explodeSlider=document.getElementById("pdpExplode");
 if(explodeSlider)explodeSlider.addEventListener("input",function(){
  if(pdpStudio)pdpStudio.setExplode(Number(explodeSlider.value)/100);
 });

 wrap.addEventListener("click",function(e){
  const v3d=e.target.closest('[data-view="3d"]');
  if(v3d&&pdpStudio){
   stage.hidden=false;
   if(dockEl)dockEl.hidden=false;
   imgEl.hidden=true;
   $$(".g-thumb").forEach(function(t){t.classList.remove("is-active")});
   v3d.classList.add("is-active");
   pdpStudio.requestRender();
   return;
  }
  const th=e.target.closest("[data-img]");
  if(th){
   stage.hidden=true;
   if(dockEl)dockEl.hidden=true;
   imgEl.hidden=false;
   imgEl.src=placeholderImage(p,Number(th.getAttribute("data-img")));
   $$(".g-thumb").forEach(function(t){t.classList.remove("is-active")});
   th.classList.add("is-active");return;
  }
  const camBtn=e.target.closest("[data-cam]");
  if(camBtn&&pdpStudio){
   $$("[data-cam]").forEach(b=>b.classList.remove("is-on"));
   camBtn.classList.add("is-on");
   pdpStudio.setCameraPreset(camBtn.getAttribute("data-cam"));
   return;
  }
  if(e.target.closest("#pdpRotateBtn")&&pdpStudio){
   pdpAutoRotate=!pdpAutoRotate;
   e.target.closest("#pdpRotateBtn").classList.toggle("is-on",pdpAutoRotate);
   pdpStudio.setAutoRotate(pdpAutoRotate);
   return;
  }
  if(e.target.closest("#pdpDockToggle")&&dockEl){
   const collapsed=dockEl.classList.toggle("is-collapsed");
   const tg=document.getElementById("pdpDockToggle");
   tg.setAttribute("aria-expanded",String(!collapsed));
   tg.textContent=collapsed?"▴ کنترل صحنه":"▾ کنترل صحنه";
   return;
  }
  const tb=e.target.closest("[data-tab]");
  if(tb){
   $$(".tab-btn").forEach(function(b){b.classList.remove("is-on")});tb.classList.add("is-on");
   $$(".tab-panel").forEach(function(pn){pn.classList.remove("is-on")});
   document.getElementById("tab-"+tb.getAttribute("data-tab")).classList.add("is-on");return;
  }
 });
 if(window.initReveal)window.initReveal();
}

/* ===== سبد خرید (cart.html) ===== */
function initCartPage(){
 const wrap=document.getElementById("cartWrap");if(!wrap)return;
 function render(){
  const cart=getCart();
  if(!cart.length){
   wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>سبد خرید</span></nav>'+
   '<div class="empty-state" style="margin-bottom:40px"><span class="es-ico" aria-hidden="true">'+categoryIconSvg("vpn")+'</span><b>سبد خرید خالی است</b>'+
   'هنوز اشتراک یا گیفت کارتی انتخاب نکرده‌اید.<br><a class="btn btn-primary" href="products.html">مشاهده سرویس‌ها</a></div>';
   return;
  }
  const t=orderTotals();
  wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>سبد خرید</span></nav>'+
  '<div class="page-head"><h1>سبد خرید اشتراک و گیفت کارت</h1><p class="num">'+toFa(t.count)+' آیتم در سبد. قیمت دقیق هر پلن محاسبه شده است.</p></div>'+
  '<div class="cart-layout"><section>'+
  cart.map(function(i){
   const p=getProduct(i.id),v=getVariant(p,i.variantId);
   if(!p||!v)return"";
   const vAttr=escapeHtml(v.id);
   return '<div class="cart-row"><img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
   '<div><a class="cr-title" href="product.html?id='+p.id+'&v='+encodeURIComponent(v.id)+'">'+escapeHtml(p.title)+'</a>'+
   '<div class="cr-meta">'+escapeHtml(p.brand)+' · '+escapeHtml(catTitle(p.category))+' · <b>'+escapeHtml(v.label)+'</b></div>'+
   '<div class="cr-tools"><div class="qty">'+
   '<button type="button" data-qty="'+p.id+'" data-variant="'+vAttr+'" data-d="1" aria-label="افزایش">+</button><b class="num">'+toFa(i.qty)+'</b>'+
   '<button type="button" data-qty="'+p.id+'" data-variant="'+vAttr+'" data-d="-1" aria-label="کاهش">−</button></div>'+
   '<button type="button" class="ci-del" data-del="'+p.id+'" data-variant="'+vAttr+'">حذف از سبد</button>'+
   (p.stock<=5?'<span class="low-stock num" style="font-size:12px">ظرفیت باقی‌مانده: '+toFa(p.stock)+' اکانت</span>':'')+
   '</div></div>'+
   '<div class="cr-side">'+(v.oldPrice&&v.oldPrice>v.price?'<del class="num">'+toFa(v.oldPrice*i.qty)+'</del>':'')+
   '<strong class="num">'+moneyText(v.price*i.qty)+'</strong></div></div>';
  }).join("")+
  '<div class="cart-actions"><a class="btn btn-ghost" href="products.html">ادامه خرید</a>'+
  '<button type="button" class="btn btn-ghost" id="emptyCart" style="color:var(--danger)">خالی کردن سبد</button></div>'+
  '</section>'+
  '<aside class="summary"><h2>خلاصه سفارش</h2>'+
  (t.coupon?'<div class="coupon-on"><span>کد «'+escapeHtml(t.coupon.code)+'» · '+escapeHtml(t.coupon.label)+'</span>'+
   '<button type="button" id="rmCoupon">حذف</button></div>'+
   (t.couponMinPending?'<div class="notice" style="margin-bottom:10px"><span>حداقل خرید این کد <b class="num">'+moneyText(t.couponMinPending)+'</b> است.</span></div>':''):
   '<div class="coupon"><input id="couponInput" type="text" placeholder="کد تخفیف" dir="ltr" aria-label="کد تخفیف">'+
   '<button type="button" id="applyCoupon">اعمال</button></div>'+
   '<div class="coupon-hints">'+
   '<button type="button" class="coupon-chip" data-coupon-fill="TEKLAND10">TEKLAND10 (۱۰٪)</button>'+
   '<button type="button" class="coupon-chip" data-coupon-fill="WELCOME">WELCOME (۱۰۰ هزار)</button></div>')+
  '<div class="sum-row"><span>جمع کل پلن‌ها (<span class="num">'+toFa(t.count)+'</span>)</span><b class="num">'+moneyText(t.subtotal)+'</b></div>'+
  (t.saving?'<div class="sum-row green"><span>سود شما از تخفیف پلن‌ها</span><b class="num">'+moneyText(t.saving)+'</b></div>':'')+
  (t.discount?'<div class="sum-row green"><span>کد تخفیف</span><b class="num">− '+moneyText(t.discount)+'</b></div>':'')+
  '<div class="sum-row"><span>تحویل دیجیتال</span><b class="num">'+(t.shipping?moneyText(t.shipping):"رایگان")+'</b></div>'+
  '<div class="sum-total"><span>مبلغ قابل پرداخت</span><span class="num">'+moneyText(t.total)+'</span></div>'+
  '<a class="btn btn-primary" href="checkout.html">ادامه و ثبت سفارش</a>'+
  '<div class="sum-row" style="font-size:11.5px;justify-content:center">نسخه نمایشی؛ پرداخت بانکی متصل نیست</div>'+
  '</aside></div>';
 }
 render();
 document.addEventListener("cart:change",render);
 wrap.addEventListener("keydown",function(e){
  if(e.key==="Enter"&&e.target&&e.target.id==="couponInput"){
   e.preventDefault();
   const ab=document.getElementById("applyCoupon");
   if(ab)ab.click();
  }
 });
 wrap.addEventListener("click",function(e){
  if(e.target.closest("#emptyCart")){clearCart();clearCoupon();toast("سبد خرید خالی شد","warn");return}
  if(e.target.closest("#rmCoupon")){clearCoupon();toast("کد تخفیف حذف شد","warn");render();return}
  const fill=e.target.closest("[data-coupon-fill]");
  if(fill){
   const inp=document.getElementById("couponInput");
   if(inp)inp.value=fill.getAttribute("data-coupon-fill")||"";
   const ab=document.getElementById("applyCoupon");
   if(ab)ab.click();
   return;
  }
  if(e.target.closest("#applyCoupon")){
   const v=(document.getElementById("couponInput").value||"").trim().toUpperCase();
   const c=COUPONS[v];
   if(!c){toast("این کد تخفیف معتبر نیست","error");return}
   const sub=cartTotal();
   if(c.min&&sub<c.min){
    toast("حداقل خرید برای کد "+v+" مبلغ "+moneyText(c.min)+" است","warn");
    return;
   }
   setCoupon(v);toast("کد تخفیف اعمال شد: "+c.label);render();
   return;
  }
 });
}

/* ===== ثبت سفارش هوشمند (checkout.html) ===== */
function requiredCheckoutNeeds(cart){
 const keys=[];
 cart.forEach(function(item){
  const p=getProduct(item.id);
  if(!p||!Array.isArray(p.needs))return;
  p.needs.forEach(function(k){
   if(k==="accountEmail"&&String(item.variantId||"").indexOf("ready")>-1)return;
   if(keys.indexOf(k)===-1)keys.push(k);
  });
 });
 return keys;
}

function needFieldHtml(key){
 const def=NEEDS_DEFS[key];if(!def)return"";
 if(def.type==="select"){
  return '<div class="field full"><label for="'+def.key+'">'+escapeHtml(def.label)+' <i>*</i></label>'+
  '<select id="'+def.key+'" name="'+def.key+'" required><option value="">انتخاب کنید…</option>'+
  def.options.map(op=>'<option value="'+escapeHtml(op)+'">'+escapeHtml(op)+'</option>').join("")+
  '</select><small class="hint">'+escapeHtml(def.hint)+'</small><span class="err"></span></div>';
 }
 return '<div class="field full"><label for="'+def.key+'">'+escapeHtml(def.label)+' <i>*</i></label>'+
 '<input id="'+def.key+'" name="'+def.key+'" type="'+def.type+'"'+(def.ltr?' dir="ltr"':'')+' required placeholder="'+escapeHtml(def.hint)+'"><span class="err"></span></div>';
}

function initCheckoutPage(){
 const wrap=document.getElementById("checkoutWrap");if(!wrap)return;
 if(QS.get("done")==="1"){renderSuccess(wrap);return}
 const cart=getCart();
 if(!cart.length){
  wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><span>ثبت سفارش</span></nav>'+
  '<div class="empty-state" style="margin-bottom:40px"><span class="es-ico" aria-hidden="true">'+SVG_ICONS.info+'</span><b>سبد خرید خالی است</b>'+
  'برای ثبت سفارش اول اشتراک یا گیفت کارت مورد نظرتان را انتخاب کنید.<br><a class="btn btn-primary" href="products.html">مشاهده سرویس‌ها</a></div>';
  return;
 }
 const needs=requiredCheckoutNeeds(cart);
 let ship=SHIPPING[0];
 function summaryHTML(){
  const t=orderTotals(ship.cost);
  return '<h2>خلاصه سفارش</h2>'+
  getCart().map(function(i){
   const p=getProduct(i.id),v=getVariant(p,i.variantId);
   if(!p||!v)return"";
   return '<div class="mini-item"><img src="'+placeholderImage(p)+'" alt="'+escapeHtml(p.title)+'">'+
   '<div><b>'+escapeHtml(p.title)+'</b><small class="num">'+toFa(i.qty)+'× · '+escapeHtml(v.label)+'</small></div>'+
   '<span class="num">'+moneyText(v.price*i.qty)+'</span></div>';
  }).join("")+
  '<div class="sum-row" style="margin-top:10px"><span>مجموع پلن‌ها</span><b class="num">'+moneyText(t.subtotal)+'</b></div>'+
  (t.discount?'<div class="sum-row green"><span>کد تخفیف</span><b class="num">− '+moneyText(t.discount)+'</b></div>':'')+
  '<div class="sum-row"><span>تحویل ('+escapeHtml(ship.title)+')</span><b class="num">'+(t.shipping?moneyText(t.shipping):"رایگان")+'</b></div>'+
  '<div class="sum-total"><span>قابل پرداخت</span><span class="num">'+moneyText(t.total)+'</span></div>';
 }

 wrap.innerHTML='<nav class="crumb"><a href="index.html">خانه</a><i>/</i><a href="cart.html">سبد خرید</a><i>/</i><span>ثبت سفارش</span></nav>'+
 '<div class="page-head"><h1>ثبت سفارش و اطلاعات تحویل</h1><p>فرم زیر دقیقاً اطلاعات لازم برای تحویل پلن‌های داخل سبد شما را دریافت می‌کند.</p></div>'+
 '<div class="co-stepper" aria-label="مراحل ثبت سفارش">'+
 '<div class="co-step is-on"><b class="num">۱</b><span>مشخصات دریافت سفارش</span></div>'+
 '<div class="co-step"><b class="num">۲</b><span>نحوه تحویل دیجیتال</span></div>'+
 '<div class="co-step"><b class="num">۳</b><span>پرداخت و ثبت نهایی</span></div></div>'+
 '<div class="checkout"><section><form id="orderForm" novalidate>'+
 '<div class="notice"><span><b>توجه:</b> این نسخه نمایشی است و به درگاه بانکی متصل نیست؛ هیچ مبلغی کسر نمی‌شود و سفارش در مرورگر شما ذخیره می‌گردد.</span></div>'+
 '<div class="form-card"><h2><span class="step-num">۱</span> مشخصات دریافت سفارش</h2><div class="form-grid">'+
 '<div class="field"><label for="fName">نام و نام خانوادگی <i>*</i></label><input id="fName" type="text" placeholder="مثلاً رضا امیری"><span class="err"></span></div>'+
 '<div class="field"><label for="fPhone">شماره موبایل یا واتساپ <i>*</i></label><input id="fPhone" type="tel" inputmode="numeric" placeholder="۰۹۱۲۳۴۵۶۷۸۹"><span class="err"></span></div>'+
 '<div class="field full"><label for="fEmail">ایمیل دریافت کد / مشخصات پلن <i>*</i></label><input id="fEmail" type="email" dir="ltr" placeholder="name@gmail.com"><span class="err"></span></div>'+
 needs.map(needFieldHtml).join("")+
 '<div class="field full"><label for="fNote">توضیحات تکمیلی (اختیاری)</label><textarea id="fNote" maxlength="500" placeholder="توضیحی که پشتیبانی باید درباره سفارش بداند…"></textarea></div>'+
 '</div></div>'+
 '<div class="form-card"><h2><span class="step-num">۲</span> نحوه تحویل دیجیتال</h2>'+
 SHIPPING.map(function(s,i){
  return '<label class="radio-card'+(i===0?" is-on":"")+'">'+
  '<input type="radio" name="ship" value="'+s.id+'"'+(i===0?" checked":"")+'>'+
  '<div><b>'+escapeHtml(s.title)+'</b><small>'+escapeHtml(s.desc)+'</small></div>'+
  '<span class="rc-cost num">'+(s.cost?moneyText(s.cost):"رایگان")+'</span></label>';
 }).join("")+
 '</div>'+
 '<div class="form-card"><h2><span class="step-num">۳</span> روش پرداخت و تأیید نهایی</h2>'+
 '<label class="radio-card is-on"><input type="radio" name="pay" value="online" checked>'+
 '<div><b>پرداخت آنلاین آنی (نمایشی)</b><small>درگاه بانکی متصل نیست؛ سفارش فقط به‌صورت آزمایشی ثبت و در بخش سفارش‌های من ذخیره می‌شود.</small></div></label>'+
 '<label class="radio-card"><input type="radio" name="pay" value="card">'+
 '<div><b>کارت به کارت / تتر (هماهنگی با پشتیبانی)</b><small>ارسال رسید در تلگرام و فعال‌سازی فوری سفارش</small></div></label>'+
 '<label class="terms-check"><input id="acceptTerms" type="checkbox"><span>روش تحویل، ریجن، مدت پلن و شرایط محصولات دیجیتال را بررسی کرده‌ام.</span></label></div>'+
 '<button class="btn btn-primary btn-block" type="submit">ثبت نهایی سفارش (نمایشی)</button>'+
 '</form></section>'+
 '<aside class="summary" id="coSummary">'+summaryHTML()+'</aside></div>';

 const form=document.getElementById("orderForm");
 function syncCheckoutStepper(){
  const steps=$$(".co-step",wrap);
  if(steps.length<3)return;
  const f1Done=document.getElementById("fName").value.trim().length>=3&&
   /^09\d{9}$/.test(enDigits(document.getElementById("fPhone").value).replace(/\D/g,""))&&
   /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(document.getElementById("fEmail").value.trim());
  const f3Done=Boolean(document.getElementById("acceptTerms").checked);
  steps[0].classList.toggle("is-done",f1Done);
  steps[0].classList.toggle("is-on",!f1Done);
  steps[1].classList.toggle("is-done",f1Done);
  steps[1].classList.toggle("is-on",f1Done&&!f3Done);
  steps[2].classList.toggle("is-done",f1Done&&f3Done);
  steps[2].classList.toggle("is-on",f1Done&&!f3Done);
 }
 form.addEventListener("input",syncCheckoutStepper);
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
  syncCheckoutStepper();
 });

 function setErr(id,msg){
  const el=document.getElementById(id);if(!el)return true;
  const f=el.closest(".field");
  f.classList.toggle("invalid",!!msg);
  f.querySelector(".err").textContent=msg||"";
  return !msg;
 }
 form.addEventListener("submit",function(e){
  e.preventDefault();
  const name=document.getElementById("fName").value.trim();
  const phone=enDigits(document.getElementById("fPhone").value).replace(/\D/g,"");
  const email=document.getElementById("fEmail").value.trim();
  const note=document.getElementById("fNote").value.trim();
  let ok=true;
  ok=setErr("fName",name.length<3?"نام را کامل وارد کن":"")&&ok;
  ok=setErr("fPhone",/^09\d{9}$/.test(phone)?"":"شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود")&&ok;
  ok=setErr("fEmail",/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)?"":"ایمیل معتبر برای دریافت سفارش وارد کن")&&ok;

  const deliveryExtra={};
  needs.forEach(function(k){
   const def=NEEDS_DEFS[k];if(!def)return;
   const el=document.getElementById(def.key);
   const val=el?el.value.trim():"";
   const validNeed=def.pattern?def.pattern.test(val):val.length>0;
   ok=setErr(def.key,validNeed?"":def.error)&&ok;
   if(validNeed)deliveryExtra[def.key]=val;
  });

  if(!document.getElementById("acceptTerms").checked){
   ok=false;
   toast("تأیید بررسی روش تحویل و شرایط سفارش الزامی است","warn");
  }

  if(!ok){
   const bad=document.querySelector(".field.invalid");
   if(bad)bad.scrollIntoView({behavior:"smooth",block:"center"});
   else return;
   toast("لطفاً خطاهای فرم را برطرف کن","warn");return;
  }

  const t=orderTotals(ship.cost);
  const id=String(Date.now()).slice(-8);
  const code="TK-"+faDigits(id);
  const payEl=form.querySelector('input[name="pay"]:checked');
  const itemsSnapshot=getCart().map(function(i){
   const p=getProduct(i.id),v=getVariant(p,i.variantId);
   return p&&v?{productId:p.id,title:p.title,variantId:v.id,variant:v.label,qty:i.qty,price:v.price*i.qty}:null;
  }).filter(Boolean);

  const orderRecord={
   id:id,
   code:code,
   createdAt:new Date().toISOString(),
   status:"در انتظار پرداخت (نمایشی)",
   customer:{name:name,phone:phone,email:email},
   delivery:deliveryExtra,
   note:note,
   ship:ship.title,
   pay:payEl?payEl.value:"online",
   subtotal:t.subtotal,
   discount:t.discount,
   coupon:t.coupon?t.coupon.code:null,
   total:t.total,
   items:itemsSnapshot
  };

  localStorage.setItem(STORE.orderKey,JSON.stringify(orderRecord));
  saveOrderRecord(orderRecord);
  clearCart();clearCoupon();
  location.href="checkout.html?done=1";
 });
}

function renderSuccess(wrap){
 let o=null;try{o=JSON.parse(localStorage.getItem(STORE.orderKey))}catch(e){}
 if(!o||!o.code){
  wrap.innerHTML='<div class="empty-state" style="margin:40px 0"><span class="es-ico" aria-hidden="true">'+SVG_ICONS.info+'</span><b>سفارشی پیدا نشد</b>'+
  'هنوز سفارشی ثبت نکرده‌اید.<br><a class="btn btn-primary" href="products.html">مشاهده سرویس‌ها</a></div>';
  return;
 }
 const payLabel=o.pay==="card"?"کارت به کارت / تتر":"پرداخت آنلاین آنی (نمایشی)";
 const custName=o.customer?o.customer.name:o.name;
 const custEmail=o.customer?o.customer.email:o.email;
 const delivTg=o.delivery&&o.delivery.telegramId?o.delivery.telegramId:(o.telegram||"");
 const delivSteam=o.delivery&&o.delivery.steamRegion?o.delivery.steamRegion:"";
 const delivEmail=o.delivery&&o.delivery.accountEmail?o.delivery.accountEmail:"";

 wrap.innerHTML='<div class="success"><div class="s-ico">✓</div>'+
 '<h1>سفارش آزمایشی ثبت شد</h1>'+
 '<p>'+(custName?escapeHtml(custName)+' عزیز، ':'')+'سفارش شما با شماره پیگیری اختصاصی در تاریخچه مرورگر ذخیره شد.</p>'+
 '<div class="order-number-pill num">'+faDigits(o.id||o.code)+'</div>'+
 '<div class="order-box"><span>کد سفارش</span><b class="num">'+escapeHtml(o.code)+'</b></div>'+
 '<div class="order-box"><span>مبلغ سفارش</span><b class="num">'+moneyText(o.total)+'</b></div>'+
 '<div class="order-box"><span>نحوه تحویل و پرداخت</span><b>'+escapeHtml(o.ship||"تحویل آنی دیجیتال")+' · '+payLabel+'</b></div>'+
 (custEmail?'<div class="order-box"><span>ایمیل دریافت سفارش</span><b dir="ltr">'+escapeHtml(custEmail)+'</b></div>':'')+
 (delivTg?'<div class="order-box"><span>شناسه تلگرام</span><b dir="ltr">'+escapeHtml(delivTg)+'</b></div>':'')+
 (delivSteam?'<div class="order-box"><span>ریجن استیم</span><b>'+escapeHtml(delivSteam)+'</b></div>':'')+
 (delivEmail?'<div class="order-box"><span>ایمیل فعال‌سازی پلن</span><b dir="ltr">'+escapeHtml(delivEmail)+'</b></div>':'')+
 (Array.isArray(o.items)&&o.items.length?'<div class="order-box" style="flex-direction:column;align-items:stretch;text-align:start"><span>اقلام سفارش</span>'+
  o.items.map(it=>'<div class="sum-row" style="padding:4px 0"><span>'+escapeHtml(it.title)+(it.variant?' ('+escapeHtml(it.variant)+')':'')+' × '+toFa(it.qty)+'</span><b class="num">'+moneyText(it.price)+'</b></div>').join("")+
  '</div>':'')+
 '<div class="notice" style="justify-content:center;text-align:center"><span><b>توجه:</b> این سفارش نمایشی است؛ هیچ پرداختی انجام نشده و اکانت یا کد واقعی صادر نگردیده است.</span></div>'+
 '<div class="success-actions">'+
 (o.id?'<button type="button" class="btn btn-primary" data-orders="'+escapeHtml(o.id)+'">مشاهده در سفارش‌های من</button>':'')+
 '<a class="btn btn-ghost" href="products.html">خرید سرویس دیگر</a>'+
 '<a class="btn btn-ghost" href="index.html">بازگشت به خانه</a></div></div>';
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
 if("IntersectionObserver" in window&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  const io=new IntersectionObserver(function(ent,obs){
   ent.forEach(function(en){if(en.isIntersecting){animate(en.target);obs.unobserve(en.target)}});
  },{threshold:0.3});
  nums.forEach(function(n){io.observe(n)});
 }else nums.forEach(function(el){
  const target=Number(el.getAttribute("data-count"));
  el.textContent=toFa(target)+(target>=1000?"+":"");
 });
 if(window.initReveal)window.initReveal();
}

/* ===== تماس با ما ===== */
function initContactPage(){
 const cards=document.getElementById("infoCards");
 if(cards)cards.innerHTML=
 '<div class="info-card"><span class="ic-svg"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></span><b>پشتیبانی تلفنی</b><a class="num" href="tel:'+SHOP_INFO.phoneLink+'">'+SHOP_INFO.phone+'</a><p>'+SHOP_INFO.hours+'</p></div>'+
 '<div class="info-card"><span class="ic-svg"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></span><b>ایمیل پشتیبانی</b><a href="mailto:'+SHOP_INFO.email+'">'+SHOP_INFO.email+'</a><p>پاسخگویی سریع زیر ۳۰ دقیقه</p></div>'+
 '<div class="info-card"><span class="ic-svg"><svg viewBox="0 0 24 24"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg></span><b>پشتیبانی تلگرام</b><p>پاسخگویی آنی در تلگرام و واتساپ: tekland@</p></div>'+
 '<div class="info-card"><span class="ic-svg"><svg viewBox="0 0 24 24"><path d="M12 2l8 4v6c0 5-3.5 9.2-8 10-4.5-.8-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg></span><b>تحویل ۱۰۰٪ آنلاین</b><p>'+SHOP_INFO.address+'</p></div>';

 renderFaqAccordion(document.getElementById("faqList"));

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
   ok=setErr("cMessage",msg.length<10?"توضیحات پیام را کامل‌تر بنویس":"")&&ok;
   if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))ok=setErr("cEmail","ایمیل معتبر نیست")&&ok;
   else setErr("cEmail","");
   if(!ok){toast("لطفاً خطاهای فرم را برطرف کن","warn");return}
   form.reset();
   $$(".field.invalid",form).forEach(function(f){f.classList.remove("invalid")});
   toast("پیام شما ثبت شد (نمایشی). پشتیبانی تک‌لند بررسی می‌کند.");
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
