/* تک‌لند | کاتالوگ یکپارچه خدمات و اشتراک‌های دیجیتال با قیمت دقیق هر پلن */
const CATEGORIES=[
 {id:"vpn",title:"سرویس‌های VPN",icon:"🛡️",short:"NordVPN، Windscribe و اختصاصی",desc:"NordVPN، Windscribe و سرور اختصاصی",color:"#2f82f7"},
 {id:"ai",title:"هوش مصنوعی",icon:"⚡",short:"ChatGPT، Claude و Midjourney",desc:"ابزارهای حرفه‌ای روی ایمیل شخصی",color:"#6d5dfc"},
 {id:"telegram",title:"تلگرام پرمیوم",icon:"✈️",short:"گیفت قانونی بدون نیاز به رمز",desc:"فعال‌سازی رسمی با آیدی",color:"#2aabee"},
 {id:"stars",title:"استارز تلگرام",icon:"⭐",short:"بسته‌های Stars تحویل آنی",desc:"شارژ آنی روی آیدی تلگرام",color:"#f59e0b"},
 {id:"apple",title:"اپل آیدی",icon:"🪪",short:"ریجن آمریکا و ایمیل شخصی",desc:"وریفای‌شده با سؤالات امنیتی",color:"#64748b"},
 {id:"steam",title:"گیفت کارت استیم",icon:"🎮",short:"کد دیجیتال Steam Wallet",desc:"تحویل آنی کد آمریکا و گلوبال",color:"#1684c7"}
];

const CATEGORY_GRADIENTS={
 vpn:["#2f82f7","#38bdf8"],ai:["#6d5dfc","#38bdf8"],telegram:["#2aabee","#6d5dfc"],
 stars:["#f59e0b","#fb7185"],apple:["#64748b","#38bdf8"],steam:["#1684c7","#38bdf8"]
};

const NEEDS_DEFS={
 telegram:{key:"telegramId",label:"شناسه تلگرام",hint:"مثال: @username (حساب باید عمومی و فعال باشد)",type:"text",ltr:true,pattern:/^@?[a-zA-Z][a-zA-Z0-9_]{3,31}$/,error:"شناسه تلگرام معتبر نیست (مثال: @username)"},
 steamRegion:{key:"steamRegion",label:"ریجن حساب استیم",hint:"باید با ریجن کد انتخابی یکی باشد",type:"select",options:["آمریکا (USD)","گلوبال (Global)","ترکیه / اوکراین","مطمئن نیستم، راهنمایی کنید"],error:"ریجن حساب استیم را انتخاب کنید"},
 accountEmail:{key:"accountEmail",label:"ایمیل حسابی که باید فعال شود",hint:"برای پلن‌های روی حساب شخصی (بدون نیاز به رمز در فرم)",type:"email",ltr:true,pattern:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,error:"ایمیل حساب معتبر نیست"}
};

const PRODUCTS=[
{id:"p1",title:"اشتراک اختصاصی NordVPN (تحویل آنی و پرسرعت)",en:"NordVPN Official Subscription",brand:"NordVPN",
 category:"vpn",accent:"#3978f6",badge:"پرفروش",popularity:96,rating:4.9,reviews:342,sold:1280,stock:25,needs:[],
 short:"پلن قانونی و اختصاصی مناسب ویندوز، مک، آیفون و اندروید با پروتکل NordLynx و گارانتی کامل دوره.",
 delivery:"ارسال مشخصات پلن و راهنمای اتصال به ایمیل سفارش، حداکثر تا ۶ ساعت کاری",
 benefits:["پشتیبانی چند پلتفرم","پلن اختصاصی بدون اشتراک","راهنمای نصب فارسی","گارانتی کامل تا پایان دوره"],
 variants:[
  {id:"nord-1m",label:"۱ ماهه اختصاصی",price:1690000,oldPrice:2100000},
  {id:"nord-6m",label:"۶ ماهه اختصاصی",price:2790000,oldPrice:3150000},
  {id:"nord-1y",label:"۱ ساله اختصاصی",price:4690000,oldPrice:5200000}
 ],
 specs:{"نحوه تحویل":"ارسال مشخصات پلن به ایمیل و تلگرام","تعداد دستگاه":"تا ۶ دستگاه هم‌زمان","پروتکل":"NordLynx (WireGuard) و OpenVPN","پلتفرم‌ها":"iOS، Android، Windows، macOS","ضمانت":"گارانتی کامل تا آخرین روز"}},

{id:"p2",title:"اشتراک Windscribe Pro نامحدود و ترافیک آزاد",en:"Windscribe Pro Unlimited",brand:"Windscribe",
 category:"vpn",accent:"#0ea5e9",badge:"محبوب",popularity:90,rating:4.8,reviews:268,sold:940,stock:22,needs:[],
 short:"دسترسی به تمام لوکیشن‌های Pro وینداسکرایب با ترافیک نامحدود، مسدودکننده تبلیغات R.O.B.E.R.T و پایداری بالا.",
 delivery:"تحویل آنلاین مشخصات اکانت به ایمیل سفارش، حداکثر تا ۲ ساعت کاری",
 benefits:["ترافیک کاملاً نامحدود","مسدودکننده تبلیغات R.O.B.E.R.T","اتصال هم‌زمان چند دستگاه","مناسب ترید، گیم و استریم"],
 variants:[
  {id:"ws-1m",label:"۱ ماهه پرو",price:680000,oldPrice:790000},
  {id:"ws-1y",label:"۱ ساله پرو",price:2190000,oldPrice:2650000},
  {id:"ws-ip",label:"پکیج پرو + آی‌پی ثابت",price:2950000,oldPrice:3400000}
 ],
 specs:{"نحوه تحویل":"ارسال آنلاین به ایمیل و تلگرام","حجم ترافیک":"نامحدود (Unlimited)","ویژگی":"فایروال داخلی و حذف تبلیغات","ضمانت":"تعویض یا پشتیبانی آنی در تمام دوره"}},

{id:"p3",title:"سرویس اتصال اختصاصی چنددستگاه (بدون افت سرعت)",en:"Dedicated Multi-Device VPN",brand:"Tekland Network",
 category:"vpn",accent:"#2f82f7",badge:"پیشنهاد تک‌لند",popularity:95,rating:4.9,reviews:415,sold:1620,stock:30,needs:[],
 short:"پلن شخصی پرسرعت با امکان استفاده هم‌زمان روی موبایل و دسکتاپ همراه با راهنمای نصب فارسی.",
 delivery:"ارسال لینک اتصال و راهنما به ایمیل سفارش، حداکثر تا ۲ ساعت کاری",
 benefits:["امکان استفاده روی چند دستگاه","راهنمای نصب فارسی","پینگ پایین روی اپراتورها","پشتیبانی سریع راه‌اندازی"],
 variants:[
  {id:"vpn-1m",label:"۱ ماهه، یک کاربر",price:290000,oldPrice:340000},
  {id:"vpn-3m",label:"۳ ماهه، دو کاربر",price:740000,oldPrice:870000},
  {id:"vpn-6m",label:"۶ ماهه، دو کاربر",price:1290000,oldPrice:1490000}
 ],
 specs:{"نحوه تحویل":"ارسال لینک اتصال طی کمتر از ۲ ساعت","لوکیشن":"آلمان، هلند، فنلاند و آمریکا","سازگاری":"V2Ray، WireGuard و اپ اختصاصی","ضمانت":"تضمین پایداری و پشتیبانی ۲۴ ساعته"}},

{id:"p4",title:"اشتراک ChatGPT Plus قانونی (GPT-4o و o3)",en:"ChatGPT Plus Official",brand:"OpenAI",
 category:"ai",accent:"#16b981",badge:"پرفروش‌ترین",popularity:100,rating:4.9,reviews:518,sold:2140,stock:18,needs:["accountEmail"],
 short:"فعال‌سازی پلن شخصی برای تولید محتوا، تحلیل فایل، تحقیق و کدنویسی با پرداخت رسمی بین‌المللی.",
 delivery:"فعال‌سازی روی حساب شخصی یا تحویل حساب آماده، حداکثر تا ۱۲ ساعت کاری",
 benefits:["پلن شخصی بدون اشتراک","قابل تمدید روی همان اکانت","مناسب کار حرفه‌ای و کدنویسی","پرداخت قانونی با کارت رسمی"],
 variants:[
  {id:"gpt-1m-ready",label:"۱ ماهه حساب آماده",price:1290000,oldPrice:1490000},
  {id:"gpt-1m-personal",label:"۱ ماهه روی حساب شخصی",price:1420000,oldPrice:1650000},
  {id:"gpt-3m-personal",label:"۳ ماهه روی حساب شخصی",price:3990000,oldPrice:4500000}
 ],
 specs:{"نحوه تحویل":"فعال‌سازی مستقیم یا ارسال حساب آماده","مدل‌ها":"GPT-4o، o3، ساخت تصویر و تحلیل فایل","مالکیت":"کاملاً اختصاصی و تک‌کاربره","ضمانت":"تضمین عدم مسدودی تا پایان دوره"}},

{id:"p5",title:"اشتراک Claude Pro اختصاصی (مخصوص برنامه‌نویسی)",en:"Claude Pro Subscription",brand:"Anthropic",
 category:"ai",accent:"#d97745",badge:"تخصصی کدنویسی",popularity:86,rating:4.9,reviews:194,sold:685,stock:14,needs:["accountEmail"],
 short:"اشتراک شخصی مناسب برنامه‌نویسی، تحلیل متون طولانی، نگارش و استفاده از ابزار Artifacts.",
 delivery:"فعال‌سازی روی حساب شما، حداکثر تا ۱۲ ساعت کاری",
 benefits:["مناسب توسعه‌دهندگان","پشتیبانی تحلیل فایل و کد","پروژه‌های شخصی و Artifacts","پلن اختصاصی ۵ برابر ظرفیت"],
 variants:[
  {id:"claude-1m",label:"۱ ماهه اختصاصی",price:1490000,oldPrice:null},
  {id:"claude-3m",label:"۳ ماهه اختصاصی",price:4290000,oldPrice:4550000}
 ],
 specs:{"نحوه تحویل":"فعال‌سازی مستقیم روی ایمیل یا حساب آماده","مدل‌ها":"Claude 3.7 Sonnet، Opus و Projects","وضعیت":"اختصاصی بدون اشتراک با دیگران","ضمانت":"گارانتی کامل دوره اشتراک"}},

{id:"p6",title:"اشتراک Midjourney و Gemini Advanced (تولید محتوا)",en:"Midjourney & Gemini AI",brand:"AI Hub",
 category:"ai",accent:"#8b5cf6",badge:"جدید",popularity:82,rating:4.8,reviews:163,sold:530,stock:16,needs:["accountEmail"],
 short:"تولید تصاویر سینمایی با میدجرنی یا دسترسی به جمینای پرو به همراه ۲ ترابایت فضای گوگل‌درایو.",
 delivery:"فعال‌سازی آنلاین زیر ۳۰ دقیقه تا ۶ ساعت کاری",
 benefits:["تولید تصویر و ویدئو هوشمند","۲ ترابایت Google One در جمینای","اکانت قانونی روی جیمیل شخصی","مناسب طراحان و تیم‌ها"],
 variants:[
  {id:"gem-1m",label:"Gemini Advanced (۱ ماهه)",price:980000,oldPrice:1180000},
  {id:"mj-1m",label:"Midjourney Standard (۱ ماهه)",price:1850000,oldPrice:2100000},
  {id:"ai-bundle",label:"باندل Gemini + Claude / GPT",price:2690000,oldPrice:3050000}
 ],
 specs:{"نحوه تحویل":"فعال‌سازی آنلاین روی جیمیل شخصی","فضای ابری":"۲ ترابایت فضای گوگل در پلن جمینای","نوع":"قانونی و اختصاصی","ضمانت":"پشتیبانی کامل در طول دوره"}},

{id:"p7",title:"گیفت تلگرام پرمیوم قانونی (بدون نیاز به ورود)",en:"Telegram Premium Gift",brand:"Telegram",
 category:"telegram",accent:"#2aabee",badge:"تحویل آنی",popularity:97,rating:4.9,reviews:640,sold:2890,stock:35,needs:["telegram"],
 short:"ارسال رسمی اشتراک پرمیوم به شناسه تلگرام (@username) شما؛ بدون نیاز به رمز عبور و بدون ریسک ریفاند.",
 delivery:"ارسال گیفت به شناسه واردشده، معمولاً کمتر از ۱ ساعت کاری",
 benefits:["فقط با شناسه تلگرام","بدون نیاز به ورود و رمز","پرداخت رسمی Fragment","مدت‌های ۳، ۶ و ۱۲ ماهه"],
 variants:[
  {id:"tg-3m",label:"۳ ماهه قانونی",price:890000,oldPrice:1050000},
  {id:"tg-6m",label:"۶ ماهه قانونی",price:1490000,oldPrice:1690000},
  {id:"tg-1y",label:"۱ ساله قانونی",price:2390000,oldPrice:2690000}
 ],
 specs:{"نحوه تحویل":"گیفت مستقیم روی آیدی تلگرام","نیاز به لاگین":"خیر، فقط @username کافی است","امکانات":"تیک آبی، آپلود ۴ گیگابایت، استوری و ترجمه","ضمانت":"تضمین دائمی بدون برگشت"}},

{id:"p8",title:"تلگرام پرمیوم فعال‌سازی مستقیم (تمدید اقتصادی)",en:"Telegram Premium Direct",brand:"Telegram",
 category:"telegram",accent:"#38bdf8",badge:"به‌صرفه",popularity:84,rating:4.8,reviews:287,sold:1120,stock:20,needs:["telegram"],
 short:"مناسب کاربرانی که قصد فعال‌سازی طولانی‌مدت با بهترین قیمت بازار و گارانتی کامل دارند.",
 delivery:"فعال‌سازی و هماهنگی آنلاین طی ۱۵ تا ۶۰ دقیقه",
 benefits:["قیمت اقتصادی‌تر","حذف تبلیغات و دانلود سریع","هماهنگی آنلاین پشتیبانی","گارانتی تمام دوره"],
 variants:[
  {id:"tgd-6m",label:"۶ ماهه مستقیم",price:1340000,oldPrice:1590000},
  {id:"tgd-1y",label:"۱ ساله مستقیم",price:1990000,oldPrice:2350000}
 ],
 specs:{"نحوه تحویل":"فعال‌سازی با هماهنگی آنلاین","پیش‌نیاز":"غیرفعال بودن اشتراک پرمیوم فعلی","امنیت":"خروج آنی پس از فعال‌سازی","ضمانت":"۱۰۰٪ قانونی با گارانتی دوره"}},

{id:"p9",title:"بسته استارز تلگرام (Telegram Stars) تحویل آنی",en:"Telegram Stars Starter",brand:"Telegram Stars",
 category:"stars",accent:"#f59e0b",badge:"بسته‌های متنوع",popularity:92,rating:4.9,reviews:376,sold:1950,stock:50,needs:["telegram"],
 short:"واریز Stars برای استفاده در مینی‌اپ‌ها، ربات‌ها، گیفت‌ها و بخش‌های پشتیبانی‌شده تلگرام بدون نیاز به پسورد.",
 delivery:"واریز به شناسه تلگرام پس از ثبت سفارش، معمولاً کمتر از ۳۰ دقیقه",
 benefits:["بدون دریافت رمز عبور","تأمین رسمی از Fragment","مناسب مینی‌اپ‌ها و بات‌ها","رسید واریز معتبر"],
 variants:[
  {id:"stars-250",label:"۲۵۰ استارز",price:420000,oldPrice:490000},
  {id:"stars-500",label:"۵۰۰ استارز",price:790000,oldPrice:890000},
  {id:"stars-1000",label:"۱۰۰۰ استارز",price:1490000,oldPrice:1690000}
 ],
 specs:{"نحوه تحویل":"واریز مستقیم روی @username","نیاز به پسورد":"خیر، فقط آیدی تلگرام","منبع شارژ":"Fragment رسمی","کاربرد":"خرید آیتم مینی‌اپ و پست‌های پولی"}},

{id:"p10",title:"پکیج ویژه استارز تلگرام (حجم بالا برای گیفت و کانال)",en:"Telegram Stars Pro Pack",brand:"Telegram Stars",
 category:"stars",accent:"#fb923c",badge:"حرفه‌ای",popularity:85,rating:4.9,reviews:154,sold:610,stock:25,needs:["telegram"],
 short:"بسته اقتصادی با حجم بالا مخصوص خرید گیفت‌های کلکسیونی تلگرام، مدیران کانال‌ها و تبلیغات.",
 delivery:"واریز فوری روی آیدی تلگرام در کمتر از ۱ ساعت کاری",
 benefits:["بدون کارمزد پنهان","مناسب خرید گیفت و ارتقا کانال","تراکنش رسمی و قابل استعلام","هماهنگی فوری پشتیبانی"],
 variants:[
  {id:"stars-2500",label:"۲۵۰۰ استارز",price:3250000,oldPrice:3700000},
  {id:"stars-5000",label:"۵۰۰۰ استارز",price:6390000,oldPrice:7100000},
  {id:"stars-10000",label:"۱۰۰۰۰ استارز",price:12490000,oldPrice:13800000}
 ],
 specs:{"نحوه تحویل":"واریز مستقیم روی آیدی بدون لاگین","کارمزد":"بدون هزینه اضافی","ضمانت":"بازگشت وجه در صورت عدم واریز آنی","پشتیبانی":"پاسخگویی ۹ تا ۲۴"}},

{id:"p11",title:"اپل آیدی آمریکا وریفای‌شده و آماده (تحویل آنی)",en:"Verified US Apple ID",brand:"Apple ID",
 category:"apple",accent:"#64748b",badge:"انتخاب ریجن",popularity:91,rating:4.9,reviews:492,sold:2410,stock:40,needs:[],
 short:"ساخته‌شده با آی‌پی تمیز آمریکا (ایالت بدون مالیات)، وریفای‌شده و همراه با پاسخ تمام سؤالات امنیتی.",
 delivery:"ارسال اطلاعات حساب و راهنمای تغییر رمز به ایمیل سفارش، تا ۳ ساعت کاری",
 benefits:["ریجن آمریکا بدون مالیات","ارسال کامل سؤالات امنیتی","قابل تغییر رمز و شماره","راهنمای ورود امن به App Store"],
 variants:[
  {id:"apple-usa",label:"اپل آیدی آماده آمریکا",price:245000,oldPrice:320000},
  {id:"apple-usa-gift",label:"اپل آیدی آمریکا + گیفت کارت ۱۰$",price:890000,oldPrice:990000}
 ],
 specs:{"نحوه تحویل":"ارسال مشخصات به ایمیل سفارش","ریجن":"ایالات متحده (Oregon / Tax Free)","مالکیت":"اختصاصی یک نفره","ضمانت":"تضمین سلامت پیش از تحویل"}},

{id:"p12",title:"ساخت اپل آیدی اختصاصی روی ایمیل شخصی شما",en:"Custom Email Apple ID",brand:"Apple ID",
 category:"apple",accent:"#475569",badge:"سفارشی",popularity:83,rating:4.8,reviews:215,sold:870,stock:28,needs:["accountEmail"],
 short:"ایجاد اپل آیدی کاملاً تازه و امن روی آدرس ایمیل خودتان با قابلیت انتخاب ریجن آمریکا، ترکیه یا امارات.",
 delivery:"ساخت آنلاین و تحویل اطلاعات امنیتی به ایمیل سفارش، تا ۳ ساعت کاری",
 benefits:["ثبت روی ایمیل شخصی خودتان","انتخاب ریجن دلخواه","تنظیم سؤالات امنیتی اختصاصی","مناسب آیفون، آیپد و مک‌بوک"],
 variants:[
  {id:"apple-pers-us",label:"ریجن آمریکا روی ایمیل شخصی",price:310000,oldPrice:null},
  {id:"apple-pers-tr",label:"ریجن ترکیه روی ایمیل شخصی",price:335000,oldPrice:390000},
  {id:"apple-pers-uae",label:"ریجن امارات روی ایمیل شخصی",price:345000,oldPrice:null}
 ],
 specs:{"نحوه تحویل":"ساخت روی ایمیل شخصی تا ۳ ساعت","ایمیل مبدا":"ایمیل یا جیمیل خودتان","قابلیت":"دانلود و شارژ با گیفت کارت همان ریجن","ضمانت":"تست سلامت پیش از تحویل"}},

{id:"p13",title:"گیفت کارت Steam Wallet آمریکا (کد دیجیتال آنی)",en:"Steam Wallet Gift Card US",brand:"Steam",
 category:"steam",accent:"#1684c7",badge:"کد دیجیتال",popularity:94,rating:4.9,reviews:580,sold:3120,stock:45,needs:["steamRegion"],
 short:"کد کیف پول اورجینال استیم برای مبلغ انتخابی؛ بدون تاریخ انقضا همراه با بررسی رایگان ریجن پیش از فعال‌سازی.",
 delivery:"ارسال کد دیجیتال به ایمیل سفارش، معمولاً کمتر از ۱ ساعت کاری",
 benefits:["کد دیجیتال اورجینال","انتخاب مبلغ ۱۰ تا ۵۰ دلاری","بدون تاریخ انقضا","راهنمای فعال‌سازی و بررسی ریجن"],
 variants:[
  {id:"steam-10",label:"۱۰ دلار آمریکا",price:720000,oldPrice:790000},
  {id:"steam-20",label:"۲۰ دلار آمریکا",price:1390000,oldPrice:1550000},
  {id:"steam-50",label:"۵۰ دلار آمریکا",price:3390000,oldPrice:3650000}
 ],
 specs:{"نحوه تحویل":"ارسال آنی کد دیجیتال به ایمیل","ریجن":"ایالات متحده (USD)","تاریخ انقضا":"بدون تاریخ انقضا","ضمانت":"تضمین ۱۰۰٪ سالم بودن کد"}},

{id:"p14",title:"گیفت کارت استیم گلوبال و ریجن‌های متنوع",en:"Steam Global & Region Card",brand:"Steam",
 category:"steam",accent:"#0284c7",badge:"تنوع ریجن",popularity:87,rating:4.8,reviews:231,sold:980,stock:32,needs:["steamRegion"],
 short:"کدهای معتبر گلوبال و ریجن‌های محبوب استیم برای خرید بازی، DLC و آیتم‌های مارکت.",
 delivery:"ارسال آنی کد دیجیتال در ایمیل و تلگرام، کمتر از ۱ ساعت کاری",
 benefits:["پشتیبانی ریجن گلوبال و ترکیه","خرید بازی، DLC و آیتم CS2/Dota 2","تحویل فوری کد معتبر","استعلام رایگان ریجن اکانت"],
 variants:[
  {id:"steam-gl-10",label:"۱۰ دلار گلوبال",price:760000,oldPrice:840000},
  {id:"steam-gl-20",label:"۲۰ دلار گلوبال",price:1490000,oldPrice:1620000},
  {id:"steam-tr-20",label:"شارژ ۲۰ دلاری ریجن ترکیه / اوکراین",price:1540000,oldPrice:1690000}
 ],
 specs:{"نحوه تحویل":"ارسال کد دیجیتال کمتر از ۱ ساعت","پشتیبانی ریجن":"گلوبال، آمریکا، اروپا، ترکیه و اوکراین","کاربرد":"خرید بازی و آیتم‌های مارکت","ضمانت":"ضمانت تطابق کد با ریجن"}}
];

const GUIDES=[
 {id:"work",title:"کار و هوش مصنوعی",heading:"برای نویسندگی، تحقیق و کدنویسی",text:"اگر روزانه با ابزار هوش مصنوعی کار می‌کنید، پلن سه‌ماهه ChatGPT Plus روی حساب شخصی هم به‌صرفه‌تر است و هم تاریخچه کارتان حفظ می‌شود. برای برنامه‌نویسی و تحلیل کد سنگین، Claude Pro انتخاب ایده‌آلی است.",picks:[["p4","gpt-3m-personal"],["p5","claude-1m"],["p3","vpn-3m"]]},
 {id:"telegram",title:"تلگرام پرمیوم و استارز",heading:"بدون دریافت رمز عبور و فوری",text:"هر دو سرویس تلگرام پرمیوم (نسخه گیفت) و استارز تلگرام تنها با شناسه عمومی (@username) شما تحویل می‌شوند. پلن ۱ ساله پرمیوم نسبت به ۳ ماهه بسیار اقتصادی‌تر است.",picks:[["p7","tg-1y"],["p9","stars-500"],["p10","stars-2500"]]},
 {id:"gaming",title:"استیم و اپل آیدی",heading:"شارژ ولت استیم و ساخت اپل آیدی",text:"پیش از خرید گیفت کارت استیم، ریجن اکانت خود را بررسی کنید. برای دانلود بی‌دردسر اپ‌ها از اپ‌استور، اپل آیدی ریجن آمریکا بدون مالیات بهترین دسترسی را دارد.",picks:[["p13","steam-20"],["p11","apple-usa"],["p12","apple-pers-us"]]},
 {id:"vpn",title:"VPN و شروع اقتصادی",heading:"اتصال پایدار یا شروع با کمترین مبلغ",text:"برای ثبات بالا در همه پلتفرم‌ها NordVPN و Windscribe Pro یا سرویس چنددستگاه تک‌لند گزینه‌های مطمئن هستند. با کد WELCOME در سفارش بالای ۸۰۰ هزار تومان ۱۰۰ هزار تومان تخفیف بگیرید.",picks:[["p1","nord-1m"],["p2","ws-1y"],["p3","vpn-1m"]]}
];

const COUPONS={
 "TEKLAND10":{type:"percent",value:10,max:300000,min:0,label:"۱۰٪ تخفیف تا سقف ۳۰۰ هزار تومان"},
 "WELCOME":{type:"fixed",value:100000,min:800000,label:"۱۰۰٬۰۰۰ تومان تخفیف اولین خرید"}
};

window.PRODUCTS=PRODUCTS;
window.CATEGORIES=CATEGORIES;
window.CATEGORY_GRADIENTS=CATEGORY_GRADIENTS;
window.NEEDS_DEFS=NEEDS_DEFS;
window.GUIDES=GUIDES;
window.COUPONS=COUPONS;
