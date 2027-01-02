import { $, esc, t, en, digits, tsMs, fmtDate, fmtDay, toast, sheet, confirmSheet, call, uploadFile, authApi, loadAccount, loadPlans, checkDiscount, discountedPrice, normalizeDiscountCode, planName, planFeatures, planLimitsLine, BUILTIN_IMAGES, BUILTIN_MUSIC, loadLibraryConfig, db, doc, collection, query, where, getDoc, getDocs, addDoc, updateDoc, setDoc, writeBatch, serverTimestamp, Timestamp, arrayUnion, deleteDoc, onSnapshot, orderBy, limit, increment } from "../common.js?v=20270101-7";

const I18N = {
  skip: ["تخطَّ إلى المحتوى", "Skip to content"], brand: ["Rihla Post", "Rihla Post"], legal: ["الشروط والخصوصية", "Terms and Privacy"],
  downloadApp: ["تحميل التطبيق", "Download the app"], signinNav: ["تسجيل الدخول", "Sign in"], signupNav: ["إنشاء حساب", "Create account"], google: ["تسجيل الدخول بقوقل Google", "Sign in with Google"],
  termsAgree: ["أوافق على", "I agree to the"], termsFull: ["الشروط والأحكام", "Terms and Conditions"],
  logout: ["خروج", "Log out"], welcome: ["مرحبًا بك في Rihla Post", "Welcome to Rihla Post"],
  signin: ["دخول", "Sign in"], signup: ["حساب جديد", "Create account"], agencyName: ["اسم الوكالة", "Agency name"], yourName: ["اسمك", "Your name"], yourRole: ["منصبك في الوكالة", "Your position"], city: ["الدولة والمدينة", "Country and city"], fbPage2: ["صفحة فيسبوك", "Facebook page"], igAcct2: ["حساب إنستغرام", "Instagram account"], ttAcct2: ["حساب تيك توك", "TikTok account"], agencyAddress: ["عنوان الوكالة", "Agency address"], igAcct: ["حساب إنستغرام", "Instagram account"], igTime: ["وقت نشر إنستغرام", "Instagram time"], receipt: ["إيصال الدفع (صورة)", "Payment receipt (image)"], linkGoogle: ["ربط حساب Google", "Link Google account"], howTitle: ["كيف يعمل Rihla Post؟", "How does Rihla Post work?"], step1t: ["أدخل العرض مرة واحدة", "Enter the offer once"], step1: ["بيانات الرحلة والتواريخ وصور الوجهة في نموذج واحد، والسعر والوجهة اختياريان.", "Trip details, dates and destination photos in one form; price and destination are optional."], step2t: ["راجع واعتمد", "Review and approve"], step2: ["منشور فيسبوك وفيديو تيك توك جنبًا إلى جنب، عدّل النص قبل الاعتماد.", "Facebook post and TikTok video side by side; edit the caption before approving."], step3t: ["جدول وتابع", "Schedule and track"], step3: ["نشر مجدول رسمي وتقارير استفسارات واتساب لحظة بلحظة.", "Official scheduled publishing and live WhatsApp inquiry reports."],
  email: ["البريد الإلكتروني", "Email"], password: ["كلمة المرور", "Password"], forgot: ["نسيت كلمة المرور؟", "Forgot password?"],
  authNote: ["تصفح المنصة بحرية، وإنشاء الإعلانات يتطلب الاشتراك في إحدى الباقات.", "Browse freely; creating ads requires a subscription plan."], rightsLine: ["الحقوق محفوظة © Mohamad Z", "All rights reserved © Mohamad Z"],
  pendingTitle: ["حسابك بانتظار التفعيل", "Your account is awaiting activation"],
  pendingText: ["تم إنشاء حسابك. ابدأ بالباقة الأساسية كتجربة مجانية دون تحويل أو إيصال، أو اختر باقة مدفوعة وادفع بتحويل بنكي ثم أرسل رقم المعاملة. يمكنك أيضًا قبول دعوة فريق إن وصلتك.", "Your account was created. Start with the Basic free trial with no transfer or receipt, or choose a paid plan, pay by bank transfer and send the transaction reference. You can also accept a team invite if you received one."],
  choosePlan: ["اختيار باقة", "Choose a plan"], tabHome: ["الرئيسية", "Home"], tabCreate: ["إنشاء إعلان", "Create ad"],
  tabAds: ["إعلاناتي", "My ads"], tabReports: ["التقارير", "Reports"], tabAccounts: ["الحسابات المرتبطة", "Connected accounts"],
  tabSub: ["الاشتراك", "Subscription"], tabSupport: ["الدعم", "Support"], tabSettings: ["الإعدادات", "Settings"],
  upcoming: ["المنشورات المجدولة القادمة", "Upcoming scheduled posts"], latestNotifs: ["آخر الإشعارات", "Latest notifications"],
  weekChart: ["استفسارات واتساب آخر 7 أيام", "WhatsApp inquiries, last 7 days"], templates: ["القوالب", "Templates"],
  square: ["مربع 1:1", "Square 1:1"], vertical: ["عمودي 9:16", "Vertical 9:16"], offerData: ["بيانات العرض", "Offer details"],
  offerType: ["نوع العرض", "Offer type"], destination: ["الوجهة", "Destination"], price: ["السعر", "Price"], currency: ["العملة", "Currency"],
  dateFrom: ["من تاريخ", "From date"], dateTo: ["إلى تاريخ", "To date"], details: ["تفاصيل (ما يشمله العرض)", "Details (what is included)"],
  photos: ["صور العرض (يمكن اختيار أكثر من صورة للفيديو)", "Offer photos (pick several for the video)"],
  whatsapp: ["الهاتف (اختياري)", "Phone (optional)"], agencyLogo: ["شعار الوكالة", "Agency logo"],
  colorMain: ["اللون الأساسي", "Primary color"], colorAccent: ["لون التمييز", "Accent color"], colorText: ["لون النص", "Text color"],
  caption: ["نص الإعلان", "Ad caption"], aiCaption: ["✦ توليد بالذكاء الاصطناعي", "✦ Generate with AI"], suggest: ["اقتراح محلي", "Local suggestion"],
  adLanguage: ["لغة الإعلان", "Ad language"], destinationOpt: ["الوجهة (اختياري)", "Destination (optional)"], priceOpt: ["السعر (اختياري)", "Price (optional)"], agencyAutoNote: ["اسم الوكالة وشعارها وعنوانها تؤخذ تلقائيًا من بيانات الوكالة في الإعدادات.", "Agency name, logo and address are taken automatically from the agency profile in Settings."], enlarge: ["🔍 تكبير", "🔍 Enlarge"], hashtags: ["الوسوم", "Hashtags"],
  captionNote: ["يمكنك تعديل النص المولّد يدويًا دائمًا قبل الحفظ. رابط واتساب المتتبَّع يُضاف تلقائيًا عند الحفظ إن لم يكن موجودًا.", "You can always edit the generated caption manually before saving. The tracked WhatsApp link is added automatically on save if missing."],
  previewBoth: ["معاينة فيسبوك وإنستغرام وتيك توك", "Facebook, Instagram and TikTok preview"], dlImage: ["تنزيل الصورة", "Download image"],
  copyCaption: ["نسخ النص", "Copy caption"], manualShare: ["مشاركة يدوية", "Manual share"], makeVideo: ["إنشاء الفيديو وتنزيله (8 ثوانٍ)", "Create and download video (8s)"],
  videoOpts: ["خيارات الفيديو العمودي", "Vertical video options"], music: ["موسيقى مرخصة من مكتبة المنصة", "Licensed music from the platform library"],
  ownMusic: ["أو ملف موسيقى تملك ترخيصه", "Or a music file you are licensed to use"], voiceOn: ["تعليق صوتي منطوق من نص الإعلان", "Spoken voice-over from the caption"],
  voiceRate: ["سرعة الصوت", "Voice speed"], voiceTest: ["تجربة الصوت", "Test voice"],
  serverVideo: ["تصيير فيديو على الخادم", "Render video on server"],
  videoNote: ["الفيديو يُسجَّل في متصفحك، ويمكنك إضافة ملف موسيقى من جهازك.", "The video is recorded in your browser. You can add a music file from your device."],
  schedule: ["الجدولة والاعتماد", "Schedule and approve"], fbPage: ["صفحة فيسبوك", "Facebook page"], fbTime: ["وقت نشر فيسبوك", "Facebook time"],
  ttAcct: ["حساب تيك توك", "TikTok account"], ttTime: ["وقت نشر تيك توك", "TikTok time"],
  checkedOk: ["راجعت المعاينة وهي صحيحة", "I checked the preview and it is correct"],
  saveDraft: ["حفظ مسودة", "Save draft"], approveSchedule: ["اعتماد وجدولة", "Approve and schedule"], cancelEdit: ["إلغاء التعديل", "Cancel editing"],
  myAds: ["إعلاناتي", "My ads"], search: ["بحث", "Search"], status: ["الحالة", "Status"], all: ["الكل", "All"],
  stDraft: ["مسودة", "Draft"], stScheduled: ["مجدول", "Scheduled"], stPublished: ["منشور", "Published"], stCancelled: ["ملغي", "Cancelled"],
  views: ["المشاهدات", "Views"], engagement: ["التفاعل", "Engagement"], waClicks: ["ضغطات واتساب", "WhatsApp clicks"],
  exportCsv: ["تصدير CSV", "Export CSV"], perAd: ["أداء كل إعلان", "Performance per ad"],
  reportNote: ["المشاهدات والتفاعل يأتيان من حسابات فيسبوك وإنستغرام وتيك توك المرتبطة بعد النشر، وضغطات واتساب من رابط التتبع.", "Views and engagement come from connected Facebook, Instagram and TikTok accounts after publishing; WhatsApp clicks come from the tracking link."],
  howConnect: ["كيف يعمل الربط؟", "How does connecting work?"],
  howConnectText: ["الربط يتم عبر تسجيل دخول رسمي في فيسبوك أو إنستغرام أو تيك توك (OAuth). لا نطلب كلمة مرورك أبدًا، ويمكنك قطع الربط في أي وقت، وتبقى المشاركة اليدوية متاحة دائمًا. نشر إنستغرام يحتاج حسابًا احترافيًا مرتبطًا بصفحة فيسبوك واعتماد مراجعة تطبيقات Meta.", "Connecting uses official Facebook, Instagram or TikTok sign-in (OAuth). We never ask for your password, you can disconnect anytime, and manual sharing always stays available. Instagram publishing needs a professional account linked to a Facebook Page and Meta App Review approval."],
  plans: ["الباقات", "Plans"], payBank: ["الدفع بتحويل بنكي", "Pay by bank transfer"], plan: ["الباقة", "Plan"], method: ["طريقة الدفع", "Payment method"],
  reference: ["رقم المعاملة / مرجع التحويل", "Transaction number / transfer reference"], sendRequest: ["إرسال طلب الاشتراك", "Send subscription request"], discountCode: ["كود الخصم (اختياري)", "Discount code (optional)"], applyDiscount: ["تطبيق", "Apply"],
  myRequests: ["طلباتي", "My requests"], supportTitle: ["الدعم الفني", "Support"], liveChat: ["💬 محادثة مباشرة مع الدعم", "💬 Live chat with support"],
  agencyProfile: ["بيانات الوكالة", "Agency profile"], save: ["حفظ", "Save"], team: ["فريق العمل", "Team"],
  inviteEmail: ["بريد عضو جديد", "New member email"], invite: ["دعوة", "Invite"],
  inviteNote: ["العضو المدعو يجب أن ينشئ حسابًا بنفس البريد ويؤكّد بريده قبل قبول الدعوة.", "The invited member must create an account with the same email and verify it before accepting the invite."],
  account: ["الحساب", "Account"], language: ["اللغة", "Language"], aboutApp: ["حول التطبيق", "About the app"], version: ["الإصدار", "Version"],
  aboutDesc: ["منصة إعلانات سفر للوكالات: أدخل عرض السفر مرة واحدة واحصل على منشور فيسبوك وإنستغرام وفيديو تيك توك عمودي، مع قوالب جاهزة وجدولة وتتبع ضغطات واتساب وتقارير.", "A travel ad platform for agencies: enter a travel offer once and get a Facebook and Instagram post and a vertical TikTok video, with ready templates, scheduling, WhatsApp click tracking and reports."],
  rightsSources: ["أسماء المنصات وشعاراتها ملك لأصحابها، والصور والموسيقى في المكتبات مرخصة تجاريًا ويظهر ترخيص كل عنصر بجانبه.", "Platform names and logos belong to their owners; library images and music are commercially licensed, with each item's license shown beside it."],
  deleteNote: ["حذف الحساب يتم من التطبيق أو بطلب عبر الدعم الفني.", "Account deletion is done from the app or by request through support."], verifyEmail: ["تأكيد البريد الإلكتروني", "Verify email"], notifs: ["الإشعارات", "Notifications"],
  featuresTitle: ["ماذا يفعل Rihla Post؟", "What does Rihla Post do?"], feat1t: ["٢٤ قالبًا جاهزًا", "24 ready templates"],
  feat1: ["قوالب مربعة وعمودية بحقول متخصصة لكل نوع عرض: طيران، باقات، تأشيرات، عمرة، فنادق وعروض خاصة.", "Square and vertical templates with specialized fields per offer type: flights, packages, visas, Umrah, hotels and special offers."],
  feat2t: ["جدولة ومراجعة", "Scheduling and review"],
  feat2: ["راجع فيسبوك وإنستغرام وتيك توك جنبًا إلى جنب، عدّل أو ألغِ المجدول، مع تنبيه للتحقق من السعر والتاريخ قبل الاعتماد.", "Review Facebook, Instagram and TikTok side by side, edit or cancel scheduled posts, with a price and date check warning before approval."],
  feat3t: ["نص ذكي وفيديو", "Smart caption and video"],
  feat3: ["نص إعلان بالذكاء الاصطناعي قابل للتعديل، وفيديو عمودي بصور متحركة وتعليق صوتي وموسيقى مرخصة.", "An editable AI caption, and a vertical video with animated images, voice-over and licensed music."],
  feat4t: ["تتبع وتقارير", "Tracking and reports"],
  feat4: ["رابط واتساب متتبَّع لكل إعلان، وتقارير مشاهدات وتفاعل واستفسارات اليوم والأسبوع.", "A tracked WhatsApp link per ad, with views, engagement and today and weekly inquiry reports."],
  footNote: ["منصة إعلانات سفر للوكالات: فيسبوك وإنستغرام وتيك توك من إدخال واحد.", "Travel ad platform for agencies: Facebook, Instagram and TikTok from one entry."],
  review: ["مراجعة المنصات", "Platform review"],
  tabCalendar: ["التقويم", "Calendar"], alerts: ["تنبيهات تحتاج انتباهك", "Alerts needing your attention"],
  expiresAt: ["ينتهي العرض في", "Offer expires on"], imageLibrary: ["🖼 مكتبة صور الوجهات المرخصة", "🖼 Licensed destination image library"],
  clearImage: ["إزالة صورة المكتبة", "Remove library image"], utmTitle: ["تتبع UTM ورمز QR", "UTM tracking and QR code"],
  makeQr: ["إنشاء رمز QR للرابط المتتبع", "Generate QR for tracked link"], copyLink: ["نسخ الرابط المتتبع", "Copy tracked link"],
  abTitle: ["اختبار A/B", "A/B test"], abOn: ["إنشاء نسختين A وB ومقارنة ضغطات واتساب", "Create variants A and B and compare WhatsApp clicks"],
  abCaption: ["نص النسخة B", "Variant B caption"],
  abTemplate: ["قالب النسخة B", "Variant B template"], abImage: ["صورة وجهة النسخة B", "Variant B destination image"],
  abNote: ["النسخة A هي إعداداتك الحالية. كل نسخة لها رابط متتبع وQR خاص، ويستهلك الاختبار إعلانين من رصيدك.", "Variant A is your current setup. Each variant gets its own tracked link and QR, and the test uses two ads of your quota."],
  calendarTitle: ["تقويم المحتوى", "Content calendar"], today: ["اليوم", "Today"],
  calNote: ["النقطة البرتقالية نشر مجدول، والحمراء انتهاء عرض. اضغط يومًا لعرض تفاصيله.", "Orange marks scheduled posts, red marks offer expiry. Tap a day for details."],
  expiryAlerts: ["تنبيهات انتهاء العروض", "Offer expiry alerts"],
  exportXls: ["تصدير Excel", "Export Excel"], exportPdf: ["طباعة / PDF", "Print / PDF"],
  abResults: ["نتائج اختبارات A/B", "A/B test results"],
  lowInquiry: ["إعلانات قليلة الاستفسارات واقتراح إعادة النشر", "Low-inquiry ads and repost suggestions"]
};
document.querySelectorAll("[data-i18n]").forEach((el) => { const v = I18N[el.dataset.i18n]; if (v) el.textContent = t(v[0], v[1]); });
document.title = t("Rihla Post — إعلان سفر واحد لفيسبوك وإنستغرام وتيك توك", "Rihla Post — One travel offer for Facebook, Instagram and TikTok");
$("fAdLang").value = en() ? "en" : "ar";

const TYPES = [
  { id: "flight", ar: "تذكرة طيران", en: "Flight ticket", icon: "✈️", fields: [["from", "من مدينة", "From city"], ["to", "إلى مدينة", "To city"], ["airline", "شركة الطيران", "Airline"], ["baggage", "الأمتعة", "Baggage"]] },
  { id: "package", ar: "باقة سياحية", en: "Tour package", icon: "🧳", fields: [["nights", "عدد الليالي", "Nights"], ["hotel", "الفندق", "Hotel"], ["meals", "الوجبات", "Meals"], ["transfers", "التنقلات", "Transfers"]] },
  { id: "visa", ar: "تأشيرة", en: "Visa", icon: "🛂", fields: [["country", "الدولة", "Country"], ["processing", "مدة الإصدار", "Processing time"], ["validity", "الصلاحية", "Validity"], ["entry", "نوع الدخول", "Entry type"]] },
  { id: "umrah", ar: "عمرة", en: "Umrah", icon: "🕋", fields: [["makkahNights", "ليالي مكة", "Makkah nights"], ["madinahNights", "ليالي المدينة", "Madinah nights"], ["hotelDistance", "بعد الفندق عن الحرم", "Hotel distance from Haram"], ["transport", "النقل", "Transport"]] },
  { id: "hotel", ar: "فندق", en: "Hotel", icon: "🏨", fields: [["city", "المدينة", "City"], ["stars", "التصنيف", "Stars"], ["room", "نوع الغرفة", "Room type"], ["breakfast", "الإفطار", "Breakfast"]] },
  { id: "special", ar: "عرض خاص", en: "Special offer", icon: "⭐", fields: [["headline", "عنوان العرض", "Offer headline"], ["terms", "الشروط", "Terms"], ["seats", "المقاعد المتبقية", "Seats left"]] }
];
const TEMPLATES = [
  { id: "classic", ar: "كلاسيك", en: "Classic", c1: "#060f3a", c2: "#ff6a00", layout: 0 },
  { id: "bold", ar: "جريء", en: "Bold", c1: "#7a1000", c2: "#ffb300", layout: 1 },
  { id: "minimal", ar: "بسيط", en: "Minimal", c1: "#f4f6fc", c2: "#0a1e5e", layout: 2 },
  { id: "split", ar: "مقسوم", en: "Split", c1: "#063a2e", c2: "#2ee6a8", layout: 3 },
  { id: "sunset", ar: "غروب", en: "Sunset", c1: "#3a0a4e", c2: "#ff5e7a", layout: 4 },
  { id: "royal", ar: "ملكي", en: "Royal", c1: "#101010", c2: "#d4a02a", layout: 5 },
  { id: "band", ar: "شريط سفلي", en: "Bottom band", c1: "#144a7a", c2: "#38e1c6", layout: 6 },
  { id: "corner", ar: "زاوية السعر", en: "Price corner", c1: "#5b3a8e", c2: "#ffb84d", layout: 7 },
  { id: "topbar", ar: "شريط علوي", en: "Top bar", c1: "#0b5d4b", c2: "#ffc24b", layout: 8 },
  { id: "frame", ar: "إطار رسمي", en: "Formal frame", c1: "#060f3a", c2: "#ff6a00", layout: 9 },
  { id: "ticket", ar: "تذكرة", en: "Ticket stub", c1: "#7a2e0e", c2: "#ffc24b", layout: 10 },
  { id: "arch", ar: "قوس", en: "Arch", c1: "#6b1d4a", c2: "#ff8fa3", layout: 11 },
  { id: "waves", ar: "موجات", en: "Waves", c1: "#073b6e", c2: "#2ee6c8", layout: 12 },
  { id: "diagonal", ar: "قطري", en: "Diagonal", c1: "#8a1c1c", c2: "#ffc24b", layout: 13 },
  { id: "circle", ar: "دائرة السعر", en: "Price circle", c1: "#0b5d4b", c2: "#ffd76e", layout: 14 },
  { id: "sidebar", ar: "شريط جانبي", en: "Side bar", c1: "#1c2541", c2: "#ff6a00", layout: 15 },
  { id: "grid", ar: "شبكة رسمية", en: "Formal grid", c1: "#f4f6fc", c2: "#144a7a", layout: 16 },
  { id: "ribbon", ar: "شريط مائل", en: "Ribbon", c1: "#3a0a4e", c2: "#2ee6a8", layout: 17 },
  { id: "sunrise", ar: "شروق", en: "Sunrise", c1: "#7a2e0e", c2: "#ffb36b", layout: 18 },
  { id: "passport", ar: "جواز سفر", en: "Passport", c1: "#10243e", c2: "#d4a02a", layout: 19 },
  { id: "stamp", ar: "ختم العرض", en: "Offer stamp", c1: "#5b3a8e", c2: "#ff8fa3", layout: 20 },
  { id: "doubleframe", ar: "إطار مزدوج", en: "Double frame", c1: "#063a2e", c2: "#ffc24b", layout: 21 },
  { id: "spotlight", ar: "إضاءة مركزية", en: "Spotlight", c1: "#101828", c2: "#38e1c6", layout: 22 },
  { id: "postcard", ar: "بطاقة بريدية", en: "Postcard", c1: "#fdf6e9", c2: "#c65d21", layout: 23 }
];

let user = null, acct = null, profile = null, agencyId = null;
let ads = [], clicks = [], notifs = [], plans = [], methods = [], connected = [], musicTracks = [], destImages = [];
let selectedImage = null, calCursor = new Date(); calCursor.setDate(1);
let photos = [], logoImg = null, template = "classic", editingId = null, busyRec = false, recStart = performance.now();
let agencyFallback = { agency: "", address: "", logo: "" };
let authMode = "in";
const v = (id) => $(id).value.trim();
const adLang = () => ($("fAdLang") && $("fAdLang").value === "en" ? "en" : $("fAdLang") && $("fAdLang").value === "ar" ? "ar" : en() ? "en" : "ar");
const at = (ar, enText) => (adLang() === "en" ? enText : ar);
const agencyData = () => ({
  agency: (profile && (profile.agency || profile.name)) || agencyFallback.agency || "",
  address: (profile && (profile.address || profile.city)) || agencyFallback.address || "",
  logo: (profile && profile.logo) || agencyFallback.logo || ""
});
const priceValue = () => { const n = Number(v("fPrice")); return v("fPrice") && Number.isFinite(n) && n > 0 ? n : null; };
const currencyText = () => adLang() === "en" ? ({ "ر.ع": "OMR", "ر.س": "SAR", "ج.س": "SDG", "د.إ": "AED" }[v("fCur")] || v("fCur")) : v("fCur");
function loadLogo(src) {
  logoImg = null;
  if (!src) { drawAll(10); return; }
  const img = new Image(); img.crossOrigin = "anonymous";
  img.onload = () => { logoImg = img; drawAll(10); };
  img.onerror = () => { logoImg = null; drawAll(10); };
  img.src = src;
}
function syncAdLang() {
  const lang = adLang();
  $("fCaption").dir = lang === "en" ? "ltr" : "rtl";
  $("abCaption").dir = lang === "en" ? "ltr" : "rtl";
}
const typeObj = () => TYPES.find((x) => x.id === $("fType").value) || TYPES[0];
const tplObj = () => TEMPLATES.find((x) => x.id === template) || TEMPLATES[0];
const googleLinked = () => !!(user && (user.providerData || []).some((x) => x.providerId === "google.com"));
const emailOk = () => !!(user && (user.emailVerified || googleLinked()));
const isActive = () => profile && profile.active && tsMs(profile.until) > Date.now();
function showSubscriptionRequired() {
  const sh = sheet(t("يتطلب الاشتراك", "Subscription required"),
    `<p style="text-align:center;font-size:2rem;margin:0">🔒</p><p class="muted" style="text-align:center">${t("يمكنك تصفح المنصة بحرية، وإنشاء الإعلانات متاح بعد الاشتراك في إحدى الباقات.", "You can browse the platform freely. Creating ads is available after subscribing to a plan.")}</p><div class="actions"><button type="button" class="btn accent" data-subscribe>${t("عرض الباقات والاشتراك", "View plans and subscribe")}</button><button type="button" class="btn ghost" data-browse>${t("متابعة التصفح", "Keep browsing")}</button></div>`);
  sh.body.querySelector("[data-subscribe]").onclick = () => { sh.close(); showTab("sub"); };
  sh.body.querySelector("[data-browse]").onclick = () => sh.close();
}
const planCache = (key, fallback) => profile && profile[key] !== undefined ? profile[key] : fallback;
const maxTemplates = () => { if (!profile) return 6; const n = Number(planCache("maxTemplates", 3)); return (profile.planId === "growth" || profile.planId === "business") && n === 12 ? TEMPLATES.length : Math.min(n, TEMPLATES.length); };
const customIdentity = () => !profile || planCache("customIdentity", false) === true;
const inquiryReports = () => planCache("inquiryReports", false) === true;
const isFreePlan = (plan) => !!plan && Number(plan.values.price) === 0;
function planCard(plan) {
  const price = isFreePlan(plan)
    ? `<strong>${t("تجربة مجانية", "Free trial")} <span class="pill ok">${t("مجاني", "Free")}</span></strong>`
    : `<strong>${esc(plan.values.price)} ${esc(plan.currency)} <small>${t("شهريًا", "per month")}</small></strong>`;
  return `<div class="stat">${price}<small>${esc(planName(plan))}</small><p class="small">${planFeatures(plan).map(esc).join(" • ")}</p><p class="small muted">${esc(planLimitsLine(plan))}</p></div>`;
}
async function renderPublicPlans() {
  plans = await loadPlans();
  $("publicPlans").innerHTML = plans.map(planCard).join("");
}
renderPublicPlans();
const nextAdId = () => agencyId + "_" + ((profile.used || 0) + 1);
const utmValues = (variant) => ({ source: v("uSource") || "facebook", medium: v("uMedium") || "social", campaign: v("uCampaign") || v("fDest").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || $("fType").value || "offer", content: (v("uContent") || template) + (variant ? "-variant-" + variant.toLowerCase() : "") });
const trackLink = (adId, variant) => { const u = utmValues(variant); const q = new URLSearchParams({ a: adId, p: digits(v("fPhone")), t: at("مرحبًا، أستفسر عن عرض", "Hello, I am asking about the offer") + (v("fDest") ? " " + v("fDest") : ""), utm_source: u.source, utm_medium: u.medium, utm_campaign: u.campaign, utm_content: u.content }); if (variant) q.set("v", variant); return new URL("go.html?" + q.toString(), location.href).href; };

function showTab(name) {
  document.querySelectorAll("#bottomNav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
  document.querySelectorAll("[data-pane]").forEach((p) => p.classList.toggle("hidden", p.dataset.pane !== name));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("#bottomNav button").forEach((b) => b.onclick = () => showTab(b.dataset.tab));
document.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => b.dataset.goto === "support" ? $("support").scrollIntoView({ behavior: "smooth" }) : b.dataset.goto === "create" && !isActive() ? showSubscriptionRequired() : showTab(b.dataset.goto));
function showBottomNav(on) { $("bottomNav").classList.toggle("hidden", !on); document.body.classList.toggle("hasbottom", !!on); }

function setAuthMode(mode) {
  authMode = mode;
  $("tabIn").classList.toggle("on", mode === "in");
  $("tabUp").classList.toggle("on", mode === "up");
  $("nameRow").classList.toggle("hidden", mode !== "up");
  $("termsRow").classList.toggle("hidden", mode !== "up");
  $("authReset").classList.toggle("hidden", mode === "up");
  $("authGo").textContent = mode === "up" ? t("حساب جديد", "Create account") : t("دخول", "Sign in");
  $("authPw").autocomplete = mode === "up" ? "new-password" : "current-password";
}
const markReturning = () => { try { localStorage.setItem("ardi-returning", "1"); } catch {} };
setAuthMode((() => { try { return localStorage.getItem("ardi-returning") ? "in" : "up"; } catch { return "up"; } })());
$("tabIn").onclick = () => setAuthMode("in");
$("tabUp").onclick = () => setAuthMode("up");
document.querySelectorAll(".authLink").forEach((a) => a.onclick = () => setAuthMode(a.dataset.authMode === "up" ? "up" : "in"));
function authError(e) {
  const code = (e && e.code) || "";
  if (code.includes("email-already-in-use")) return t("هذا البريد مسجل من قبل. سجّل الدخول بدلًا من إنشاء حساب.", "This email is already registered. Sign in instead of creating an account.");
  if (code.includes("weak-password")) return t("كلمة المرور قصيرة. استخدم 6 أحرف على الأقل.", "Password is too short. Use at least 6 characters.");
  if (code.includes("invalid-email")) return t("أدخل بريدًا إلكترونيًا صحيحًا.", "Enter a valid email address.");
  if (code.includes("popup-closed") || code.includes("cancelled")) return t("أُغلقت نافذة قوقل قبل إتمام الدخول.", "The Google window was closed before sign-in finished.");
  if (code.includes("network")) return t("لا اتصال بالإنترنت. تحقق من الاتصال وحاول مجددًا.", "No internet connection. Check your connection and try again.");
  return t("تعذر الدخول. تحقق من البريد وكلمة المرور.", "Sign-in failed. Check your email and password.");
}
function busy(btn, text) {
  const label = btn.innerHTML;
  btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = text;
  return () => { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.innerHTML = label; };
}
$("googleBtn").onclick = async () => {
  const done = busy($("googleBtn"), t("جارٍ فتح قوقل…", "Opening Google…"));
  $("authMsg").textContent = "";
  try { await authApi.signInWithGoogle(); }
  catch (e) { $("authMsg").className = "msg err"; $("authMsg").textContent = authError(e); }
  finally { done(); }
};
$("authGo").onclick = async () => {
  const email = v("authEmail").toLowerCase(), pw = $("authPw").value;
  $("authMsg").className = "msg";
  if (!email || !pw) { $("authMsg").className = "msg err"; $("authMsg").textContent = t("أدخل البريد الإلكتروني وكلمة المرور.", "Enter your email and password."); return; }
  if (authMode === "up" && !$("termsCheck").checked) { $("authMsg").className = "msg err"; $("authMsg").textContent = t("علّم دائرة الموافقة على الشروط والأحكام أولًا.", "Check the terms circle first."); return; }
  const done = busy($("authGo"), authMode === "up" ? t("جارٍ إنشاء الحساب…", "Creating your account…") : t("جارٍ تسجيل الدخول…", "Signing in…"));
  $("authMsg").textContent = "";
  try {
    if (authMode === "up" && (!v("authName") || !v("authAgency"))) { $("authMsg").className = "msg err"; $("authMsg").textContent = t("أدخل اسمك واسم الوكالة.", "Enter your name and the agency name."); return; }
    if (authMode === "up") {
      const cred = await authApi.signUp(email, pw);
      await setDoc(doc(db, "users", cred.user.uid), { email, agency: v("authAgency"), name: v("authName"), role: v("authRole"), phone: digits(v("authPhone")), city: v("authCity"), address: v("authAddress"), facebook: v("authFacebook"), instagram: v("authInstagram"), tiktok: v("authTiktok"), active: false, maxAds: 0, used: 0, maxUsers: 1, members: [], until: Timestamp.fromMillis(Date.now()), createdAt: serverTimestamp() });
      await call("activateFreePlan", { planId: "basic" }).catch((e) => console.warn(e));
      await authApi.verify(cred.user).catch(() => {});
      toast(t("تم إنشاء الحساب. أكّد بريدك من الرسالة المرسلة إليك.", "Account created. Verify your email from the message we sent."));
    } else await authApi.signIn(email, pw);
  } catch (e) { $("authMsg").className = "msg err"; $("authMsg").textContent = authError(e); }
  finally { done(); }
};
$("authReset").onclick = async () => {
  if (!v("authEmail")) return toast(t("أدخل بريدك أولًا.", "Enter your email first."), true);
  try { await authApi.reset(v("authEmail").toLowerCase()); toast(t("أرسلنا رابط إعادة تعيين كلمة المرور.", "Password reset link sent.")); }
  catch { toast(t("تعذر الإرسال. تحقق من البريد.", "Could not send. Check the email."), true); }
};

function verifyHtml() {
  if (!user || emailOk()) return "";
  return `<div class="notice">${t("بريدك غير مؤكَّد بعد. تأكيد البريد مطلوب لقبول دعوات الفريق واستعادة الحساب.", "Your email is not verified yet. Verification is required to accept team invites and recover your account.")} <button type="button" class="btn sm" data-verify>${t("إرسال رسالة التأكيد", "Send verification email")}</button> <button type="button" class="btn sm ghost" data-reload>${t("أكّدت، تحديث", "I verified, refresh")}</button></div>`;
}
function bindVerify(root) {
  root.querySelectorAll("[data-verify]").forEach((b) => b.onclick = async () => { try { await authApi.verify(user); toast(t("أُرسلت رسالة التأكيد.", "Verification email sent.")); } catch { toast(t("تعذر الإرسال، حاول بعد قليل.", "Could not send, try again shortly."), true); } });
  root.querySelectorAll("[data-reload]").forEach((b) => b.onclick = async () => { await user.reload(); location.reload(); });
}
async function renderInvite() {
  const box = $("inviteBox");
  box.innerHTML = "";
  if (!user || !user.email) return;
  try {
    const snap = await getDoc(doc(db, "invites", user.email.toLowerCase()));
    if (!snap.exists()) return;
    box.innerHTML = `<div class="notice">${t("لديك دعوة للانضمام إلى فريق وكالة.", "You have an invite to join an agency team.")} <button type="button" class="btn sm dark" id="acceptInviteBtn">${t("قبول الدعوة", "Accept invite")}</button></div>`;
    $("acceptInviteBtn").onclick = async () => {
      if (!emailOk()) return toast(t("أكّد بريدك الإلكتروني أولًا ثم اقبل الدعوة.", "Verify your email first, then accept the invite."), true);
      try { await call("acceptInvite", {}); toast(t("تم قبول الدعوة.", "Invite accepted.")); location.reload(); }
      catch (e) { toast(t("تعذر قبول الدعوة: ", "Could not accept invite: ") + t("حاول مرة أخرى.","Please try again."), true); }
    };
  } catch {}
}

function buildTypeFields() {
  $("fType").innerHTML = TYPES.map((x) => `<option value="${x.id}">${x.icon} ${t(x.ar, x.en)}</option>`).join("");
  renderSpecial();
}
function renderSpecial() {
  $("specialFields").innerHTML = `<div class="row">${typeObj().fields.map(([k, ar, enText]) => `<label><span>${t(ar, enText)}</span><input data-special="${k}"></label>`).join("")}</div>`;
  document.querySelectorAll("[data-special]").forEach((i) => i.oninput = () => { drawAll(10); });
}
$("fType").onchange = () => { renderSpecial(); suggest(); drawAll(10); };
$("fAdLang").onchange = () => { syncAdLang(); suggest(); buildTemplates(); drawAll(10); resetOk(); autosaveSoon(); };

function specialValues() {
  const out = {};
  document.querySelectorAll("[data-special]").forEach((i) => { if (i.value.trim()) out[i.dataset.special] = i.value.trim(); });
  return out;
}
function dateText(lang) {
  const fmt = (x) => new Date(x).toLocaleDateString((lang || adLang()) === "en" ? "en-GB" : "ar-EG", { dateStyle: "medium" });
  const f = v("fFrom"), to = v("fTo");
  if (f && to) return `${fmt(f)} – ${fmt(to)}`;
  return f ? fmt(f) : "";
}
function suggest() {
  const ty = typeObj(), sp = Object.values(specialValues()).join(" • "), price = priceValue();
  const link = agencyId && v("fPhone") ? trackLink(editingId || nextAdId()) : "";
  const lines = [
    `${ty.icon} ${at(ty.ar, ty.en)}${v("fDest") ? ": " + v("fDest") : ""}`,
    price ? `💰 ${at("السعر", "Price")}: ${v("fPrice")} ${currencyText()}` : "",
    dateText() ? `📅 ${dateText()}` : "",
    sp ? `✅ ${sp}` : "",
    v("fExtra") ? `✅ ${v("fExtra")}` : "",
    link ? `${at("للحجز عبر واتساب:", "Book on WhatsApp:")}\n${link}` : ""
  ].filter(Boolean);
  $("fCaption").value = lines.join("\n");
  const tag = (x) => "#" + x.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  $("fTags").value = [tag(at(ty.ar, ty.en)), v("fDest") ? tag(v("fDest")) : "", at("#سفر", "#travel")].filter((x) => x.length > 1).join(" ");
  syncAdLang();
}
$("suggestBtn").onclick = () => { suggest(); resetOk(); };
$("aiBtn").onclick = async () => {
  const btn = $("aiBtn"); btn.disabled = true;
  try {
    const res = await call("generateCaption", { type: $("fType").value, template, fields: collectFields(), lang: adLang(), language: adLang() });
    const aiCaption = res.caption || (adLang() === "en" ? res.captionEn : res.captionAr);
    if (aiCaption) $("fCaption").value = aiCaption;
    if (res.hashtags) $("fTags").value = Array.isArray(res.hashtags) ? res.hashtags.join(" ") : res.hashtags;
    if (res.usage) $("aiUsage").textContent = `${t("الاستخدام", "Usage")}: ${res.usage.used} / ${res.usage.limit}`;
    toast(t("تم توليد النص. راجعه وعدّله كما تشاء.", "Caption generated. Review and edit it freely."));
  } catch (e) {
    toast(t("خدمة الذكاء الاصطناعي غير متاحة الآن، استخدمنا الاقتراح المحلي.", "AI service is unavailable now; local suggestion used instead."), true);
    suggest();
  } finally { btn.disabled = false; resetOk(); }
};

{ const names = new Intl.DisplayNames(["ar"], { type: "currency" }), en = new Intl.DisplayNames(["en"], { type: "currency" });
  $("curList").innerHTML = Intl.supportedValuesOf("currency").map((c) => `<option value="${c}">${names.of(c)} - ${en.of(c)}</option>`).join(""); }
function collectFields() {
  const ag = agencyData(), price = priceValue();
  return {
    destination: v("fDest"), price, currency: price ? v("fCur") : "",
    dateFrom: v("fFrom"), dateTo: v("fTo"), dates: dateText(), details: v("fExtra"),
    agency: ag.agency, address: ag.address, logo: ag.logo, language: adLang(),
    phone: digits(v("fPhone")), color1: v("fColor1"), color2: v("fColor2"), color3: v("fColor3"),
    special: specialValues()
  };
}

function fitText(c, s, y, size, color, weight) {
  const W = c.canvas.width, max = W * 0.88;
  let sz = size;
  do { c.font = `${weight || 700} ${sz}px "IBM Plex Sans Arabic", sans-serif`; } while (c.measureText(s).width > max && (sz -= 3) > 18);
  c.fillStyle = color;
  c.fillText(s, W / 2, y);
  return sz;
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const base0 = (H, tall) => tall ? H * 0.55 : H * 0.60;
let brand = {}, brandUid = null;
async function startTrial(uid) {
  try {
    const ref = doc(db, "users", uid), data = (await getDoc(ref)).data();
    if (!data) return false;
    if (!data.active && !data.agencyId && !data.trialStartedAt) {
      await setDoc(ref, { active: true, used: 0, planId: "basic", maxAds: 30, maxUsers: 1,
        maxFacebookPages: 1, maxInstagramAccounts: 1, maxTiktokAccounts: 1,
        until: Timestamp.fromMillis(Date.now() + 30 * 864e5), trialStartedAt: serverTimestamp() }, { merge: true });
    }
  } catch { /* the rules refuse a second trial */ }
  return true;
}
let trialUid = null;
setInterval(async () => {
  if (user && trialUid !== user.uid && await startTrial(user.uid)) trialUid = user.uid;
}, 3000);
async function loadBrand() {
  if (!user || brandUid === user.uid) return;
  brandUid = user.uid; brand = {};
  try {
    const data = (await getDoc(doc(db, "brandFonts", user.uid))).data() || {};
    brand.palette = data.palette;
    if (data.google) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(data.google).replace(/%20/g, "+")}:wght@700`;
      document.head.append(link);
      brand.family = data.google;
    } else if (data.data) {
      document.fonts.add(await new FontFace("agencyFont", `url(data:font/ttf;base64,${data.data})`).load());
      brand.family = "agencyFont";
    }
    (brand.palette || []).slice(0, 2).forEach((n, i) => { $(`brand${i}`).value = "#" + (n & 0xffffff).toString(16).padStart(6, "0"); });
  } catch { brandUid = null; }
}
function drawAgency(c, W, H, d) {
  const hex = (n) => "#" + (n & 0xffffff).toString(16).padStart(6, "0");
  const p = brand.palette || [], navy = p.length ? hex(p[0]) : d.c1, gold = p.length > 1 ? hex(p[1]) : d.c2;
  const u = W / 1080, footer = 150 * u, arch = H * 0.3, top = H - footer - arch;
  const family = `"${brand.family || "IBM Plex Sans Arabic"}", sans-serif`;
  c.save();
  c.direction = d.language === "en" ? "ltr" : "rtl"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = navy; c.fillRect(0, 0, W, H);
  const say = (s, x, y, size, color = "#fff", max = W * 0.9) => {
    c.font = `700 ${size}px ${family}`; c.fillStyle = color; c.fillText(s || "", x, y, max);
  };
  const lines = String(d.details || Object.values(d.special || {}).join("\n")).split(/[\n•|]/).map((s) => s.trim()).filter(Boolean).slice(0, 7);
  const rows = [[d.agency, 60, gold], [d.destination, 110], [d.price, 80], [d.dates, 40, gold], ...lines.map((s) => [s, 36])].filter((r) => r[0]);
  const logo = d.logoImg ? 130 * u : 0;
  const total = rows.reduce((n, r) => n + r[1] * 1.4 * u, logo);
  const k = Math.min(1, (top - 30 * u) / total);
  let y = 20 * u;
  if (logo) { const w = d.logoImg.width * logo / d.logoImg.height; c.drawImage(d.logoImg, (W - w * k) / 2, y, w * k, logo * k); y += logo * k; }
  rows.forEach(([s, size, color]) => { const h = size * 1.4 * u * k; say(s, W / 2, y + h / 2, size * u * k, color); y += h; });
  const path = new Path2D(), base = H - footer;
  for (let i = 0; i < 4; i++) {
    const l = i * W / 4 + 12 * u, r = (i + 1) * W / 4 - 12 * u, m = (l + r) / 2;
    path.moveTo(l, base); path.lineTo(l, top + arch * 0.4);
    path.quadraticCurveTo(l, top + arch * 0.15, m, top);
    path.quadraticCurveTo(r, top + arch * 0.15, r, top + arch * 0.4);
    path.lineTo(r, base); path.closePath();
  }
  c.save(); c.clip(path); c.fillStyle = "#fff"; c.fillRect(0, top, W, arch);
  if (d.photo) {
    const s = Math.max(W / d.photo.width, arch / d.photo.height), w = d.photo.width * s, h = d.photo.height * s;
    c.drawImage(d.photo, (W - w) / 2, top + (arch - h) / 2, w, h);
  }
  c.restore();
  c.strokeStyle = "#f4ead2"; c.lineWidth = 12 * u; c.stroke(path);
  c.fillStyle = gold; c.fillRect(0, base, W, footer);
  say(`مع ${d.agency} أنت في السليم`, W / 2, base + 50 * u, 40 * u, navy);
  say([d.phone ? `\u2066+${d.phone}\u2069` : "", d.address].filter(Boolean).join("  •  "), W / 2, base + 108 * u, 30 * u, navy);
  c.restore();
}
$("sLogo").insertAdjacentHTML("afterend", '<span>ألوان الوكالة <input type="color" id="brand0" value="#0b1f6b"> <input type="color" id="brand1" value="#d4a437"></span>');
["brand0", "brand1"].forEach((id) => { $(id).onchange = async () => {
  if (!user) return;
  const palette = [0, 1].map((i) => 0xff000000 + parseInt($(`brand${i}`).value.slice(1), 16));
  brand.palette = palette;
  try { await setDoc(doc(db, "brandFonts", user.uid), { palette }, { merge: true }); toast(t("تم حفظ الألوان", "Colors saved")); }
  catch { toast(t("تعذر حفظ الألوان", "Could not save colors"), true); }
}; });
$("fImg").insertAdjacentHTML("afterend", '<button type="button" class="btn ghost" id="aiBg">توليد خلفية بالذكاء الاصطناعي</button>');
$("aiBg").onclick = async () => {
  const done = busy($("aiBg"), t("جارٍ التوليد…", "Generating…"));
  try {
    const key = (await getDoc(doc(db, "aiKeys", "main"))).data().apiKey;
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-image:generateContent", {
      method: "POST", headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: `Photorealistic wide travel poster background about: ${v("fDest")} ${v("fExtra")}. No text, letters or logos.` }] }] })
    });
    const part = (await res.json()).candidates[0].content.parts.find((p) => p.inlineData);
    const img = new Image();
    img.src = "data:image/png;base64," + part.inlineData.data;
    await img.decode();
    photos = [img];
  } catch { toast(t("تعذر التوليد", "Could not generate"), true); }
  finally { done(); }
};
function drawAd(cv, time) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, tall = H > W, u = W / 1080;
  const tpl = tplObj(), c1 = v("fColor1") || tpl.c1, c2 = v("fColor2") || tpl.c2, c3 = v("fColor3") || "#ffffff";
  const light = [2, 16, 23].includes(tpl.layout);
  const ink = light ? "#0b1438" : c3;
  loadBrand();
  if (tpl.layout === 0) {
    drawAgency(c, W, H, { ...collectFields(), price: priceValue() ? `${v("fPrice")} ${currencyText()}` : "",
      photo: photos[0], logoImg, c1, c2 });
    return;
  }
  c.direction = adLang() === "en" ? "ltr" : "rtl";
  c.textAlign = "center";
  c.fillStyle = c1; c.fillRect(0, 0, W, H);
  const img = photos.length ? photos[Math.floor(time / 2.7) % photos.length] : null;
  if (img) {
    const zoom = 1 + (time % 2.7) * 0.035;
    const s = Math.max(W / img.width, H / img.height) * zoom, w = img.width * s, h = img.height * s;
    c.save();
    if (tpl.layout === 3) { c.beginPath(); c.rect(0, 0, W, H * 0.52); c.clip(); }
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    c.restore();
  }
  if (tpl.layout === 1) { c.fillStyle = c2; c.fillRect(0, 0, W, 26 * u); c.fillRect(0, H - 26 * u, W, 26 * u); }
  if (tpl.layout === 4) {
    const g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(255,94,122,.45)"); g.addColorStop(1, "rgba(58,10,78,.55)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (tpl.layout === 5 || tpl.layout === 9) { c.strokeStyle = c2; c.lineWidth = (tpl.layout === 9 ? 10 : 6) * u; c.strokeRect(34 * u, 34 * u, W - 68 * u, H - 68 * u); }
  if (tpl.layout === 6) { c.fillStyle = c2; c.fillRect(0, H - 210 * u, W, 210 * u); }
  if (tpl.layout === 8) { c.fillStyle = "rgba(255,255,255,.96)"; roundRect(c, 40 * u, 40 * u, W - 80 * u, 150 * u, 28 * u); c.fill(); }
  if (tpl.layout === 10) { c.fillStyle = "rgba(255,255,255,.97)"; roundRect(c, 60 * u, H * 0.42, W - 120 * u, H * 0.34, 36 * u); c.fill(); c.strokeStyle = c2; c.setLineDash([14 * u, 12 * u]); c.lineWidth = 4 * u; c.beginPath(); c.moveTo(90 * u, H * 0.42 + H * 0.19); c.lineTo(W - 90 * u, H * 0.42 + H * 0.19); c.stroke(); c.setLineDash([]); }
  if (tpl.layout === 11) { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.moveTo(70 * u, H - 190 * u); c.lineTo(70 * u, H * 0.42); c.quadraticCurveTo(W / 2, H * 0.16, W - 70 * u, H * 0.42); c.lineTo(W - 70 * u, H - 190 * u); c.closePath(); c.fill(); c.strokeStyle = c2; c.lineWidth = 5 * u; c.stroke(); }
  if (tpl.layout === 12) { c.fillStyle = c2; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.35 + i * 0.2; c.beginPath(); c.moveTo(0, H * (0.30 + i * 0.07)); c.quadraticCurveTo(W * 0.25, H * (0.22 + i * 0.07), W * 0.5, H * (0.30 + i * 0.07)); c.quadraticCurveTo(W * 0.75, H * (0.38 + i * 0.07), W, H * (0.30 + i * 0.07)); c.lineTo(W, H * (0.36 + i * 0.07)); c.quadraticCurveTo(W * 0.75, H * (0.44 + i * 0.07), W * 0.5, H * (0.36 + i * 0.07)); c.quadraticCurveTo(W * 0.25, H * (0.28 + i * 0.07), 0, H * (0.36 + i * 0.07)); c.closePath(); c.fill(); } c.globalAlpha = 1; }
  if (tpl.layout === 13) { c.fillStyle = c2; c.save(); c.translate(W / 2, H * 0.30); c.rotate(-0.10); c.fillRect(-W * 0.65, -70 * u, W * 1.3, 140 * u); c.restore(); }
  if (tpl.layout === 14) { c.strokeStyle = c2; c.lineWidth = 10 * u; c.beginPath(); c.arc(W / 2, base0(H, tall), 300 * u, 0, Math.PI * 2); c.stroke(); }
  if (tpl.layout === 15) { c.fillStyle = c2; c.fillRect(0, 0, 92 * u, H); }
  if (tpl.layout === 16) { c.strokeStyle = c2; c.lineWidth = 3 * u; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(W * i / 4, 0); c.lineTo(W * i / 4, H); c.stroke(); } c.strokeRect(40 * u, 40 * u, W - 80 * u, H - 80 * u); }
  if (tpl.layout === 17) { c.fillStyle = c2; c.save(); c.translate(W * 0.82, H * 0.16); c.rotate(0.65); c.fillRect(-320 * u, -52 * u, 640 * u, 104 * u); c.restore(); }
  if (tpl.layout === 18) { const g2 = c.createRadialGradient(W / 2, H * 0.42, 60 * u, W / 2, H * 0.42, 560 * u); g2.addColorStop(0, "rgba(255,214,110,.95)"); g2.addColorStop(1, "rgba(255,214,110,0)"); c.fillStyle = g2; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd76e"; c.beginPath(); c.arc(W / 2, H * 0.42, 130 * u, Math.PI, 0); c.fill(); }
  if (tpl.layout === 19) { c.strokeStyle = c2; c.lineWidth = 6 * u; roundRect(c, 54 * u, 54 * u, W - 108 * u, H - 108 * u, 44 * u); c.stroke(); c.beginPath(); c.arc(W / 2, H * 0.30, 120 * u, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.ellipse(W / 2, H * 0.30, 52 * u, 120 * u, 0, 0, Math.PI * 2); c.stroke(); }
  if (tpl.layout === 20) { c.save(); c.translate(W * 0.80, H * 0.24); c.rotate(-0.22); c.strokeStyle = c2; c.lineWidth = 8 * u; roundRect(c, -190 * u, -74 * u, 380 * u, 148 * u, 26 * u); c.stroke(); c.fillStyle = c2; c.font = `800 ${54 * u}px "IBM Plex Sans Arabic", sans-serif`; c.fillText(at("عرض خاص", "SPECIAL"), 0, 20 * u); c.restore(); }
  if (tpl.layout === 21) { c.strokeStyle = c2; c.lineWidth = 8 * u; c.strokeRect(34 * u, 34 * u, W - 68 * u, H - 68 * u); c.lineWidth = 3 * u; c.strokeRect(62 * u, 62 * u, W - 124 * u, H - 124 * u); }
  if (tpl.layout === 22) { const g3 = c.createRadialGradient(W / 2, H * 0.52, 40 * u, W / 2, H * 0.52, 620 * u); g3.addColorStop(0, "rgba(255,255,255,.34)"); g3.addColorStop(1, "rgba(0,0,0,.55)"); c.fillStyle = g3; c.fillRect(0, 0, W, H); }
  if (tpl.layout === 23) { c.fillStyle = "#ffffff"; roundRect(c, 46 * u, 46 * u, W - 92 * u, H - 92 * u, 30 * u); c.fill(); c.strokeStyle = c2; c.setLineDash([16 * u, 12 * u]); c.lineWidth = 5 * u; roundRect(c, 76 * u, 76 * u, W - 152 * u, H - 152 * u, 22 * u); c.stroke(); c.setLineDash([]); }
  if (!light && tpl.layout !== 3) {
    const g = c.createLinearGradient(0, H * 0.28, 0, H);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.6, "rgba(0,0,0,.88)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const ag = agencyData();
  if (logoImg || ag.agency) {
    const ls = 150 * u, lx = W - ls - 44 * u, ly = 44 * u;
    c.save(); c.fillStyle = "rgba(255,255,255,.94)"; roundRect(c, lx, ly, ls, ls, 30 * u); c.fill(); c.clip();
    if (logoImg) c.drawImage(logoImg, lx, ly, ls, ls);
    else { c.fillStyle = c2; c.font = `800 ${72 * u}px "IBM Plex Sans Arabic", sans-serif`; c.fillText(ag.agency.trim().charAt(0), lx + ls / 2, ly + ls * 0.68); }
    c.restore();
  }
  const base = tall ? H * 0.55 : H * 0.60;
  const anim = (delay) => { const k = Math.min(1, Math.max(0, (time - delay) * 2)); c.globalAlpha = k; return (1 - k) * 60 * u; };
  let y = base, o = anim(0);
  fitText(c, `${typeObj().icon} ${at(typeObj().ar, typeObj().en)}`, y + o, 48 * u, light ? c2 : "#e3e8fb", 600);
  if (v("fDest")) { y += 112 * u; fitText(c, v("fDest"), y + o, tall ? 104 * u : 94 * u, ink, 800); }
  o = anim(0.9);
  if (priceValue()) {
    y += (v("fDest") ? 150 : 132) * u;
    const priceText = `${v("fPrice")} ${currencyText()}`;
    if ([1, 5, 7, 10, 13, 14, 17].includes(tpl.layout)) {
      c.globalAlpha = 1;
      const pw = Math.min(W * 0.8, 620 * u);
      c.fillStyle = c2; roundRect(c, (W - pw) / 2, y - 108 * u + o, pw, 150 * u, 36 * u); c.fill();
      fitText(c, priceText, y + o, 118 * u, tpl.layout === 5 ? "#101010" : "#ffffff", 800);
    } else fitText(c, priceText, y + o, 132 * u, c2, 800);
  }
  o = anim(1.8);
  if (dateText()) { y += 80 * u; fitText(c, `📅 ${dateText()}`, y + o, 47 * u, ink, 600); }
  const extra = v("fExtra") || Object.values(specialValues()).join(" • ");
  if (extra) { y += 62 * u; fitText(c, extra, y + o, 41 * u, light ? "#5d6685" : "#e3e8fb", 500); }
  c.globalAlpha = 1;
  const bottomInk = tpl.layout === 6 ? "#ffffff" : ink;
  const bottomLines = [
    ag.agency ? [ag.agency, 44, 800] : null,
    ag.address && ag.address !== ag.agency ? [ag.address, 38, 600] : null,
    v("fPhone") ? ["\u2066+" + digits(v("fPhone")) + "\u2069", 36, 600] : null
  ].filter(Boolean);
  let by = tall ? H * 0.97 : H - 20 * u;
  [...bottomLines].reverse().forEach(([text, size, weight], i) => {
    if (i) by -= 46 * u;
    fitText(c, text, by, size * u, bottomInk, weight);
  });
}
function drawAll(time) { drawAd($("cvFb"), 10); if ($("cvIg")) drawAd($("cvIg"), 10); drawAd($("cvTt"), time); }
function applyIdentityLock() {
  const locked = !customIdentity();
  ["sLogo", "fColor1", "fColor2", "fColor3", "sColor"].forEach((id) => { if ($(id)) $(id).disabled = locked; });
}
function buildTemplates() {
  applyIdentityLock();
  $("tplGrid").innerHTML = TEMPLATES.map((x, i) => `<button type="button" class="tpl ${x.id === template ? "on" : ""}" data-tpl="${x.id}" ${i >= maxTemplates() ? "disabled" : ""}><canvas width="270" height="270"></canvas>${t(x.ar, x.en)}${i >= maxTemplates() ? " 🔒" : ""}</button>`).join("");
  document.querySelectorAll("[data-tpl]").forEach((b) => {
    const keep = template;
    template = b.dataset.tpl;
    const keepC1 = $("fColor1").value, keepC2 = $("fColor2").value;
    $("fColor1").value = tplObj().c1; $("fColor2").value = tplObj().c2;
    drawAd(b.querySelector("canvas"), 10);
    $("fColor1").value = keepC1; $("fColor2").value = keepC2;
    template = keep;
    b.onclick = () => {
      template = b.dataset.tpl;
      $("fColor1").value = tplObj().c1; $("fColor2").value = tplObj().c2;
      $("fColor3").value = [2, 16, 23].includes(tplObj().layout) ? "#0b1438" : "#ffffff";
      buildTemplates(); drawAll(10); resetOk();
    };
  });
}
$("sizeSquare").onclick = () => { $("cvFb").scrollIntoView({ behavior: "smooth", block: "center" }); toast(t("المعاينة المربعة لفيسبوك 1080×1080.", "Square Facebook preview is 1080×1080.")); };
$("sizeVert").onclick = () => { $("cvTt").scrollIntoView({ behavior: "smooth", block: "center" }); toast(t("المعاينة العمودية لتيك توك 720×1280.", "Vertical TikTok preview is 720×1280.")); };
(function loop(now) {
  const time = ((now || recStart) - recStart) / 1000;
  if (!$("app").classList.contains("hidden")) {
    drawAd($("cvFb"), 10); if ($("cvIg")) drawAd($("cvIg"), 10);
    drawAd($("cvTt"), matchMedia("(prefers-reduced-motion: reduce)").matches && !busyRec ? 10 : busyRec ? time : time % 8);
  }
  requestAnimationFrame(loop);
})();

function loadImages(files, done) {
  const imgs = [];
  let left = files.length;
  if (!left) return done(imgs);
  files.forEach((f) => {
    const img = new Image();
    img.onload = () => { imgs.push(img); if (--left === 0) done(imgs); };
    img.onerror = () => { if (--left === 0) done(imgs); };
    img.src = URL.createObjectURL(f);
  });
}
$("fImg").onchange = (e) => loadImages([...e.target.files], (imgs) => { photos = imgs; buildTemplates(); drawAll(10); });
$("adForm").addEventListener("input", (e) => {
  if (!["fCaption", "abCaption", "fTags"].includes(e.target.id)) drawAll(10);
  resetOk(); renderWarnings(); autosaveSoon();
});
document.querySelectorAll("#pfFb,#pfIg,#pfTt,#fPage,#fIgAcct,#fAcct,#fTfb,#fTig,#fTtt").forEach((el) => el.addEventListener("input", () => { renderWarnings(); autosaveSoon(); }));
function resetOk() { $("fOk").checked = false; $("approveBtn").disabled = true; }
$("fOk").onchange = (e) => { $("approveBtn").disabled = !e.target.checked; };
let lightboxReturnFocus = null;
function openLightbox(canvasId) {
  const cv = $(canvasId);
  if (!cv) return;
  drawAd(cv, 10);
  try { $("adLightboxImg").src = cv.toDataURL("image/png"); }
  catch { return toast(t("تعذر تكبير المعاينة الآن.", "Could not enlarge the preview now."), true); }
  $("adLightboxTitle").textContent = { cvFb: "Facebook", cvIg: "Instagram", cvTt: "TikTok" }[canvasId] || "";
  $("adLightboxImg").alt = $("adLightboxTitle").textContent;
  lightboxReturnFocus = document.activeElement;
  $("adLightbox").classList.remove("hidden");
  $("adLightboxClose").focus();
}
function closeLightbox() {
  if ($("adLightbox").classList.contains("hidden")) return;
  $("adLightbox").classList.add("hidden");
  $("adLightboxImg").removeAttribute("src");
  if (lightboxReturnFocus && lightboxReturnFocus.focus) lightboxReturnFocus.focus();
}
document.querySelectorAll("[data-enlarge]").forEach((el) => {
  el.setAttribute("aria-label", t("🔍 تكبير المعاينة", "🔍 Enlarge preview"));
  el.title = t("🔍 تكبير", "🔍 Enlarge");
  el.addEventListener("click", () => openLightbox(el.dataset.enlarge));
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(el.dataset.enlarge); } });
});
$("adLightboxClose").onclick = closeLightbox;
$("adLightbox").addEventListener("click", (e) => { if (e.target === $("adLightbox")) closeLightbox(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

const saveBlob = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const canvasBlob = (cv) => new Promise((res) => cv.toBlob(res, "image/png"));
if ($("dlIg")) $("dlIg").onclick = async () => saveBlob(await canvasBlob($("cvIg")), "rihla-post-instagram.png");
$("dlImg").onclick = async () => saveBlob(await canvasBlob($("cvFb")), "rihla-post-facebook.png");
$("copyCap").onclick = () => navigator.clipboard.writeText(captionText()).then(() => toast(t("نُسخ النص.", "Caption copied.")), () => toast(t("انسخ النص من خانة نص الإعلان.", "Copy the caption from its field."), true));
function captionText() {
  return [v("fCaption"), v("fTags")].filter(Boolean).join("\n");
}
$("shareBtn").onclick = async () => {
  const blob = await canvasBlob($("cvFb"));
  const file = new File([blob], "rihla-post-facebook.png", { type: "image/png" });
  const s = sheet(t("مشاركة يدوية", "Manual share"), `
    <p class="muted">${t("انشر بنفسك على أي منصة: نزّل الصورة أو الفيديو، انسخ النص، ثم الصقه في منشورك. رابط واتساب في النص يتتبع الاستفسارات.", "Post it yourself anywhere: download the image or video, copy the caption, then paste it into your post. The WhatsApp link in the caption tracks inquiries.")}</p>
    <div class="actions">
      <button type="button" class="btn dark" data-share>${t("مشاركة عبر الجهاز", "Share via device")}</button>
      <a class="btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}">Facebook</a>
      <a class="btn" target="_blank" rel="noopener" href="https://www.tiktok.com/upload">TikTok</a>
      <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(captionText())}">WhatsApp</a>
    </div>`);
  s.body.querySelector("[data-share]").onclick = async () => {
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: captionText() });
      else if (navigator.share) await navigator.share({ text: captionText() });
      else toast(t("المشاركة المباشرة غير مدعومة هنا. نزّل الصورة وانسخ النص.", "Direct share is not supported here. Download the image and copy the caption."), true);
    } catch {}
  };
};


async function synthBuffer(ac, track) {
  const beat = 60 / (track.bpm || 96), dur = beat * 4 * track.chords.length;
  const off = new OfflineAudioContext(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const master = off.createGain(); master.gain.value = 0.5; master.connect(off.destination);
  track.chords.forEach((chord, ci) => {
    chord.forEach((freq) => {
      const o = off.createOscillator(), g = off.createGain();
      o.type = track.wave || "sine"; o.frequency.value = freq;
      const st = ci * beat * 4;
      g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(0.16, st + 0.08);
      g.gain.setValueAtTime(0.16, st + beat * 4 - 0.12); g.gain.linearRampToValueAtTime(0, st + beat * 4);
      o.connect(g).connect(master); o.start(st); o.stop(st + beat * 4);
    });
    for (let s = 0; s < 8; s++) {
      const o = off.createOscillator(), g = off.createGain();
      o.type = "sine"; o.frequency.value = chord[s % chord.length] * 2;
      const st = ci * beat * 4 + s * beat / 2;
      g.gain.setValueAtTime(0.10, st); g.gain.exponentialRampToValueAtTime(0.001, st + beat / 2);
      o.connect(g).connect(master); o.start(st); o.stop(st + beat / 2);
    }
  });
  return off.startRendering();
}
async function musicAudioBuffer(ac) {
  const file = $("fMusicFile").files[0];
  if (file) return ac.decodeAudioData(await file.arrayBuffer());
  const track = musicTracks.find((x) => x.id === $("fMusic").value);
  if (track && track.synth) return synthBuffer(ac, track);
  if (!track || !track.url) return null;
  const res = await fetch(track.url);
  if (!res.ok) throw new Error("music fetch failed");
  return ac.decodeAudioData(await res.arrayBuffer());
}
$("recBtn").onclick = async () => {
  if (!window.MediaRecorder || !$("cvTt").captureStream) return toast(t("متصفحك لا يدعم تسجيل الفيديو. جرّب Chrome.", "Your browser does not support video recording. Try Chrome."), true);
  const btn = $("recBtn"); btn.disabled = true;
  let ac = null;
  try {
    const stream = $("cvTt").captureStream(30);
    const needAudio = $("fMusicFile").files[0] || $("fMusic").value;
    if (needAudio) {
      ac = new AudioContext();
      const out = ac.createMediaStreamDestination();
      const music = await musicAudioBuffer(ac).catch(() => null);
      if (music) { const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = music; src.loop = true; g.gain.value = 0.28; src.connect(g).connect(out); src.start(); }
      if (out.stream.getAudioTracks().length) stream.addTrack(out.stream.getAudioTracks()[0]);
    }
    const type = ["video/mp4", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
    const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const parts = [];
    rec.ondataavailable = (e) => parts.push(e.data);
    rec.onstop = () => {
      saveBlob(new Blob(parts, { type: rec.mimeType }), "rihla-post-tiktok." + (rec.mimeType.includes("mp4") ? "mp4" : "webm"));
      busyRec = false; btn.disabled = false; if (ac) ac.close();
      toast(t("تم إنشاء الفيديو وتنزيله.", "Video created and downloaded."));
    };
    busyRec = true; recStart = performance.now();
    rec.start();
    setTimeout(() => rec.stop(), 8000);
  } catch (e) {
    busyRec = false; btn.disabled = false; if (ac) ac.close();
    toast(t("تعذر إنشاء الفيديو. تحقق من ملف الموسيقى وحاول مجددًا.", "Could not create the video. Check the music file and retry."), true);
  }
};

function platformsData() {
  return {
    facebook: { enabled: $("pfFb").checked, page: v("fPage"), scheduledAt: v("fTfb") ? Timestamp.fromDate(new Date(v("fTfb"))) : null, status: $("pfFb").checked ? "scheduled" : "off" },
    instagram: { enabled: $("pfIg").checked, account: v("fIgAcct"), scheduledAt: v("fTig") ? Timestamp.fromDate(new Date(v("fTig"))) : null, status: $("pfIg").checked ? "scheduled" : "off" },
    tiktok: { enabled: $("pfTt").checked, account: v("fAcct"), scheduledAt: v("fTtt") ? Timestamp.fromDate(new Date(v("fTtt"))) : null, status: $("pfTt").checked ? "scheduled" : "off" }
  };
}
function earliestSchedule() {
  const times = [v("fTfb"), v("fTig"), v("fTtt")].filter(Boolean).map((x) => new Date(x).getTime());
  return times.length ? Timestamp.fromMillis(Math.min(...times)) : null;
}
async function saveAd(status) {
  const msg = $("adMsg"); msg.className = "msg";
  if (v("fPrice") && !priceValue()) { msg.className = "msg err"; msg.textContent = t("السعر غير صحيح. أدخل سعرًا أكبر من صفر أو اتركه فارغًا.", "Invalid price. Enter a price above zero or leave it empty."); return; }
  if ([0, 3, 5].includes(Number($("fType").value)) && !v("fFrom")) { msg.className = "msg err"; msg.textContent = t("التاريخ إجباري لهذا العرض.", "A date is required for this offer."); return; }
  if (!editingId && !isActive()) { showSubscriptionRequired(); return; }
  if (TEMPLATES.findIndex((x) => x.id === template) >= maxTemplates() || ($("abOn").checked && TEMPLATES.findIndex((x) => x.id === v("abTemplate")) >= maxTemplates())) { msg.className = "msg err"; msg.textContent = t("هذا القالب غير متاح في باقتك. رقِّ الباقة لفتح قوالب إضافية.", "This template is not in your plan. Upgrade for extra templates."); return; }
  renderWarnings();
  const ab = $("abOn").checked && !editingId;
  if (!editingId && (profile.used || 0) + (ab ? 2 : 1) > (profile.maxAds || 0)) { msg.className = "msg err"; msg.textContent = t("انتهى رصيد الإعلانات في باقتك. جدّد الاشتراك أو رقِّ الباقة.", "Your plan ad credit is finished. Renew or upgrade your plan."); return; }
  if (ab && (profile.used || 0) + 2 > (profile.maxAds || 0)) { msg.className = "msg err"; msg.textContent = t("اختبار A/B يحتاج إعلانين متبقيين في رصيدك.", "An A/B test needs two ads left in your quota."); return; }
  if (status === "scheduled") {
    const times = [];
    if ($("pfFb").checked) times.push(v("fTfb"));
    if ($("pfIg").checked) times.push(v("fTig"));
    if ($("pfTt").checked) times.push(v("fTtt"));
    if (!times.length || times.some((x) => !x || new Date(x) <= new Date())) { msg.className = "msg err"; msg.textContent = t("اختر منصة واحدة على الأقل ووقتًا قادمًا لكل منصة مختارة.", "Pick at least one platform and a future time for each chosen platform."); return; }
    const warn = formWarnings();
    const summary = [v("fDest"), priceValue() ? `${v("fPrice")} ${currencyText()}` : "", dateText(en() ? "en" : "ar")].filter(Boolean).join(" — ");
    const ok = await confirmSheet(t("تأكيد الإعلان", "Confirm the ad"),
      `<div class="notice">${t("تحقق مرة أخيرة قبل الاعتماد:", "Check once more before approving:")}${summary ? `<br><strong>${esc(summary)}</strong>` : ""}${v("fExpires") ? "<br>" + t("ينتهي العرض", "Offer expires") + ": " + esc(fmtDay(v("fExpires"))) : ""}<br>${t("أي خطأ سيظهر للعملاء كما هو.", "Any mistake will be shown to customers as-is.")}${warn.length ? "<br>⚠️ " + warn.map(esc).join("<br>⚠️ ") : ""}</div>`,
      t("صحيح، اعتماد", "Correct, approve"));
    if (!ok) return;
  }
  const baseUsed = profile.used || 0;
  const adId = editingId || agencyId + "_" + (baseUsed + 1);
  const variantGroupId = ab ? "ab_" + agencyId + "_" + (baseUsed + 1) : (ads.find((a) => a.id === adId) || {}).variantGroupId || "";
  const buildData = (variant, overrides) => {
    const id = variant === "B" ? agencyId + "_" + (baseUsed + 2) : adId;
    const link = trackLink(id, ab || variant ? variant : "");
    const withLink = (caption) => caption.includes("go.html") ? caption : [caption, at("للحجز عبر واتساب:", "Book on WhatsApp:"), link].filter(Boolean).join("\n");
    const existing = ads.find((a) => a.id === id);
    const caption = withLink(overrides.caption ?? v("fCaption"));
    return {
      uid: agencyId, type: $("fType").value, template: overrides.template || template, fields: collectFields(),
      language: adLang(), caption,
      captionAr: adLang() === "ar" ? caption : "",
      captionEn: adLang() === "en" ? caption : "",
      hashtags: v("fTags"), status, scheduledAt: status === "scheduled" ? earliestSchedule() : null,
      platforms: platformsData(), clicks: existing ? existing.clicks || 0 : 0,
      utm: utmValues(ab || variant ? variant : ""), qrData: link,
      expiresAt: v("fExpires") ? Timestamp.fromDate(new Date(v("fExpires") + "T23:59:59")) : null,
      variantGroupId, variant: ab || variant ? variant : "",
      destinationImageId: overrides.destinationImageId ?? (selectedImage ? selectedImage.id : ""),
      license: overrides.license ?? (selectedImage ? selectedImage.license || "" : ""),
      destinationImageSource: overrides.destinationImageSource ?? (selectedImage ? selectedImage.source || "" : ""),
      imageUrl: overrides.imageUrl || (existing ? existing.imageUrl || "" : ""),
      videoUrl: existing ? existing.videoUrl || "" : "",
      updatedAt: serverTimestamp()
    };
  };
  let imageUrl = "";
  try { imageUrl = await uploadFile(`ads/${agencyId}/${adId}.png`, await canvasBlob($("cvFb"))).catch(() => ""); } catch {}
  const dataA = buildData(ab ? "A" : ((ads.find((a) => a.id === adId) || {}).variant || ""), { imageUrl });
  try {
    if (editingId) {
      await updateDoc(doc(db, "ads", adId), dataA);
      await saveVersion(adId, dataA, t("تعديل", "Edit"));
      toast(t("تم حفظ تعديل الإعلان.", "Ad changes saved."));
    } else {
      const batch = writeBatch(db);
      batch.set(doc(db, "ads", adId), { ...dataA, createdAt: serverTimestamp(), approvedBy: status === "scheduled" ? user.uid : "", approvedAt: status === "scheduled" ? serverTimestamp() : null });
      let dataB = null;
      if (ab) {
        const imgB = destImages.find((x) => x.id === v("abImage"));
        dataB = buildData("B", {
          template: v("abTemplate") || template,
          caption: v("abCaption") || v("fCaption"),
          destinationImageId: imgB ? imgB.id : dataA.destinationImageId,
          license: imgB ? imgB.license || "" : dataA.license,
          destinationImageSource: imgB ? imgB.source || "" : dataA.destinationImageSource,
          imageUrl: imgB ? imgB.url : imageUrl
        });
        batch.set(doc(db, "ads", agencyId + "_" + (baseUsed + 2)), { ...dataB, createdAt: serverTimestamp(), approvedBy: status === "scheduled" ? user.uid : "", approvedAt: status === "scheduled" ? serverTimestamp() : null });
      }
      batch.update(doc(db, "users", agencyId), { used: baseUsed + (ab ? 2 : 1), phone: digits(v("fPhone")), color: v("fColor1") });
      await batch.commit();
      profile.used = baseUsed + (ab ? 2 : 1);
      await saveVersion(adId, dataA, ab ? "A/B A" : t("إنشاء", "Created"));
      if (dataB) await saveVersion(agencyId + "_" + (baseUsed + 2), dataB, "A/B B");
      toast(ab ? t("تم إنشاء نسختي A وB. تابع النتائج في التقارير.", "Variants A and B created. Follow results in Reports.")
        : status === "scheduled" ? t("تمت الجدولة. انشر يدويًا في وقته أو عبر الحساب المرتبط.", "Scheduled. Post manually at that time or via the connected account.") : t("تم حفظ المسودة.", "Draft saved."));
    }
    await clearAutosave();
    cancelEdit();
    await loadData();
    showTab(ab ? "reports" : "ads");
  } catch (e) {
    msg.className = "msg err";
    msg.textContent = t("تعذر الحفظ: قد يكون رصيد الإعلانات أو الاشتراك منتهيًا.", "Not saved: ad limit or subscription may be over.");
  }
}
$("draftBtn").onclick = () => saveAd("draft");
$("approveBtn").onclick = () => saveAd("scheduled");
function cancelEdit() {
  editingId = null;
  agencyFallback = { agency: "", address: "", logo: "" };
  loadLogo(profile && profile.logo);
  $("editNotice").classList.add("hidden");
  $("cancelEditBtn").classList.add("hidden");
  resetOk();
}
$("cancelEditBtn").onclick = cancelEdit;

function statusPill(s) {
  const map = { draft: ["مسودة", "Draft", "warn"], scheduled: ["مجدول", "Scheduled", "info"], published: ["منشور", "Published", "ok"], cancelled: ["ملغي", "Cancelled", "bad"] };
  const m = map[s] || [s, s, ""];
  return `<span class="pill ${m[2]}">${t(m[0], m[1])}</span>`;
}
function adTitle(a) {
  const ty = TYPES.find((x) => x.id === a.type);
  return (a.fields && a.fields.destination) || a.dest || (ty ? `${ty.icon} ${t(ty.ar, ty.en)}` : a.id);
}
function adCaption(a) {
  if (a.caption) return a.caption;
  if (a.language === "en") return a.captionEn || a.captionAr || "";
  if (a.language === "ar") return a.captionAr || a.captionEn || a.text || "";
  return en() ? a.captionEn || a.captionAr || "" : a.captionAr || a.captionEn || a.text || "";
}
function renderAds() {
  const q = v("adsSearch").toLowerCase(), f = $("adsFilter").value;
  const list = ads.filter((a) => (!f || a.status === f) && (!q || JSON.stringify(a).toLowerCase().includes(q)));
  $("adsList").innerHTML = list.length ? list.map((a) => `<li class="item">
    <strong>${esc(adTitle(a))}</strong> ${statusPill(a.status || "scheduled")}
    <span class="pill">${esc(a.template || "classic")}</span>${a.variant ? ` <span class="pill info">${t("نسخة", "Variant")} ${esc(a.variant)}</span>` : ""}${adWarnings(a).map((w) => ` <span class="pill warn">⚠️ ${esc(w)}</span>`).join("")}
    <div class="small muted">${[a.fields && a.fields.price ? `${esc(a.fields.price)} ${esc(a.fields.currency || "")}` : "", a.fields && a.fields.dates ? esc(a.fields.dates) : "", `${t("ضغطات واتساب", "WhatsApp clicks")}: ${a.clicks || 0}`, a.scheduledAt ? fmtDate(a.scheduledAt) : ""].filter(Boolean).join(" • ")}</div>
    <div class="actions">
      <button type="button" class="btn sm" data-edit="${esc(a.id)}">${t("تعديل", "Edit")}</button>
      ${a.status === "scheduled" ? `<button type="button" class="btn sm" data-cancel="${esc(a.id)}">${t("إلغاء الجدولة", "Cancel schedule")}</button>` : ""}
      <button type="button" class="btn sm" data-copy="${esc(a.id)}">${t("نسخ النص", "Copy caption")}</button>
      <button type="button" class="btn sm" data-duplicate="${esc(a.id)}">${t("تكرار", "Duplicate")}</button>
      <button type="button" class="btn sm" data-history="${esc(a.id)}">${t("الإصدارات", "Versions")}</button>
      <button type="button" class="btn sm" data-qr="${esc(a.id)}">QR</button>
      ${a.imageUrl ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(a.imageUrl)}">${t("الصورة", "Image")}</a>` : ""}
      ${a.videoUrl ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(a.videoUrl)}">${t("الفيديو", "Video")}</a>` : ""}
    </div></li>`).join("") : `<li class="item muted">${t("لا إعلانات بعد. أنشئ أول إعلان من تبويب إنشاء إعلان.", "No ads yet. Create your first ad from the Create tab.")}</li>`;
  document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => editAd(b.dataset.edit));
  document.querySelectorAll("[data-duplicate]").forEach((b) => b.onclick = () => duplicateAd(b.dataset.duplicate, false));
  document.querySelectorAll("[data-history]").forEach((b) => b.onclick = () => showHistory(b.dataset.history));
  document.querySelectorAll("[data-qr]").forEach((b) => b.onclick = async () => {
    const a = ads.find((x) => x.id === b.dataset.qr);
    const link = a.qrData || trackLink(a.id, a.variant || "");
    try {
      await drawQr(link);
      const sh = sheet("QR — " + adTitle(a), `<div style="text-align:center"><img src="${$("qrCanvas").toDataURL("image/png")}" width="264" height="264" alt="QR" style="border-radius:14px"></div>
        <p class="small muted" dir="ltr" style="word-break:break-all">${esc(link)}</p>
        <div class="actions"><button type="button" class="btn dark" data-dlqr>${t("تنزيل QR", "Download QR")}</button></div>`);
      sh.body.querySelector("[data-dlqr]").onclick = async () => saveBlob(await canvasBlob($("qrCanvas")), "rihla-post-qr-" + a.id + ".png");
    } catch { toast(t("تعذر إنشاء QR الآن.", "Could not generate QR now."), true); }
  });
  document.querySelectorAll("[data-cancel]").forEach((b) => b.onclick = () => cancelAd(b.dataset.cancel));
  document.querySelectorAll("[data-copy]").forEach((b) => b.onclick = () => {
    const a = ads.find((x) => x.id === b.dataset.copy);
    navigator.clipboard.writeText([adCaption(a), a.hashtags].filter(Boolean).join("\n")).then(() => toast(t("نُسخ النص.", "Caption copied.")));
  });
}
$("adsSearch").oninput = renderAds;
$("adsFilter").onchange = renderAds;
function editAd(id) {
  const a = ads.find((x) => x.id === id);
  if (!a) return;
  editingId = id;
  const f = a.fields || {};
  $("fType").value = a.type || "flight";
  renderSpecial();
  document.querySelectorAll("[data-special]").forEach((i) => { i.value = (f.special || {})[i.dataset.special] || ""; });
  $("fDest").value = f.destination || a.dest || "";
  $("fPrice").value = (f.price ?? a.price) ? (f.price ?? a.price) : "";
  $("fCur").value = f.currency || a.cur || "USD";
  $("fFrom").value = f.dateFrom || ""; $("fTo").value = f.dateTo || "";
  $("fExtra").value = f.details || "";
  $("fExpires").value = a.expiresAt ? new Date(tsMs(a.expiresAt)).toISOString().slice(0, 10) : "";
  const utm = a.utm || {};
  $("uSource").value = utm.source || "facebook"; $("uMedium").value = utm.medium || "social";
  $("uCampaign").value = utm.campaign || ""; $("uContent").value = utm.content || "";
  selectedImage = destImages.find((x) => x.id === a.destinationImageId) || null;
  renderLibInfo();
  $("abOn").checked = false; $("abFields").classList.add("hidden");
  agencyFallback = { agency: f.agency || "", address: f.address || "", logo: f.logo || "" };
  loadLogo((profile && profile.logo) || agencyFallback.logo);
  $("fPhone").value = f.phone || profile.phone || "";
  if (f.color1) $("fColor1").value = f.color1;
  if (f.color2) $("fColor2").value = f.color2;
  if (f.color3) $("fColor3").value = f.color3;
  template = a.template || "classic";
  buildTemplates();
  $("fAdLang").value = a.language === "en" || a.language === "ar" ? a.language
    : a.captionEn && !a.captionAr && !a.text ? "en" : a.captionAr || a.text ? "ar" : en() ? "en" : "ar";
  $("fCaption").value = adCaption(a);
  $("abCaption").value = "";
  syncAdLang();
  $("fTags").value = a.hashtags || "";
  const p = a.platforms || {};
  $("pfFb").checked = !p.facebook || p.facebook.enabled !== false;
  $("pfIg").checked = !p.instagram || p.instagram.enabled !== false;
  $("pfTt").checked = !p.tiktok || p.tiktok.enabled !== false;
  $("fPage").value = (p.facebook || {}).page || a.page || "";
  $("fIgAcct").value = (p.instagram || {}).account || profile.instagram || "";
  $("fAcct").value = (p.tiktok || {}).account || a.acct || "";
  const toLocal = (ms) => { const d = new Date(ms); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  if (p.facebook && p.facebook.scheduledAt) $("fTfb").value = toLocal(tsMs(p.facebook.scheduledAt));
  if (p.tiktok && p.tiktok.scheduledAt) $("fTtt").value = toLocal(tsMs(p.tiktok.scheduledAt));
  $("editNotice").textContent = t("أنت تعدّل إعلانًا موجودًا. الحفظ لن يستهلك رصيد إعلان جديد، وراجع المعاينة قبل الاعتماد.", "You are editing an existing ad. Saving will not consume new ad credit; re-check the preview before approving.");
  $("editNotice").classList.remove("hidden");
  $("cancelEditBtn").classList.remove("hidden");
  drawAll(10); renderWarnings(); resetOk(); showTab("create");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
async function cancelAd(id) {
  const a = ads.find((x) => x.id === id);
  const ok = await confirmSheet(t("إلغاء الجدولة", "Cancel schedule"),
    `<p class="muted">${t("سيُلغى نشر", "Publishing will be cancelled for")} <strong>${esc(adTitle(a))}</strong>${a.scheduledAt ? " (" + fmtDate(a.scheduledAt) + ")" : ""}. ${t("يبقى الإعلان محفوظًا ويمكنك تعديله وجدولته من جديد.", "The ad stays saved and you can edit and reschedule it.")}</p>`,
    t("نعم، إلغاء الجدولة", "Yes, cancel schedule"), true);
  if (!ok) return;
  try {
    await updateDoc(doc(db, "ads", id), { status: "cancelled", scheduledAt: null, updatedAt: serverTimestamp(), "platforms.facebook.status": "cancelled", "platforms.instagram.status": "cancelled", "platforms.tiktok.status": "cancelled" });
    toast(t("أُلغيت الجدولة.", "Schedule cancelled."));
    await loadData();
  } catch { toast(t("تعذر الإلغاء.", "Could not cancel."), true); }
}

function dayKey(ms) { const d = new Date(ms); return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate(); }
function weekSeries() {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const next = d.getTime() + 864e5;
    out.push({ label: d.toLocaleDateString(en() ? "en-GB" : "ar-EG", { weekday: "short" }), count: clicks.filter((c) => tsMs(c.at) >= d.getTime() && tsMs(c.at) < next).length });
  }
  return out;
}
function renderBars(id) {
  const s = weekSeries(), max = Math.max(1, ...s.map((x) => x.count));
  $(id).innerHTML = s.map((x) => `<div><strong>${x.count}</strong><i style="height:${Math.max(4, x.count / max * 78)}%"></i><small>${esc(x.label)}</small></div>`).join("");
}
function renderHome() {
  const hour = new Date().getHours();
  const morning = hour >= 5 && hour < 12, afternoon = hour >= 12 && hour < 18;
  const person = (acct && acct.me && acct.me.name) || profile.name || profile.agency || "";
  $("greetIcon").textContent = morning ? "☀️" : afternoon ? "🌤️" : "🌙";
  $("greetTitle").textContent = (morning ? t("صباح الخير", "Good morning") : afternoon ? t("مساء الخير", "Good afternoon") : t("مساء الخير", "Good evening")) + (person ? "، " + person : "");
  $("greetSub").textContent = new Date().toLocaleDateString(en() ? "en-GB" : "ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + (profile.agency && profile.agency !== person ? " • " + profile.agency : "");
  const today = dayKey(Date.now());
  const todayClicks = clicks.filter((c) => dayKey(tsMs(c.at)) === today).length;
  const weekClicks = weekSeries().reduce((n, x) => n + x.count, 0);
  const scheduled = ads.filter((a) => a.status === "scheduled");
  const newAds = ads.filter((a) => tsMs(a.createdAt) > Date.now() - 7 * 864e5).length;
  $("homeStats").innerHTML = [
    inquiryReports() ? [todayClicks, t("استفسارات اليوم", "Inquiries today")] : [t("النمو والأعمال", "Growth & Business"), t("تقارير الاستفسارات", "Inquiry reports")],
    inquiryReports() ? [weekClicks, t("استفسارات الأسبوع", "Inquiries this week")] : [t("مقفل", "Locked"), t("تقارير الاستفسارات", "Inquiry reports")],
    [scheduled.length, t("منشورات مجدولة", "Scheduled posts")],
    [newAds, t("إعلانات جديدة (7 أيام)", "New ads (7 days)")],
    [`${profile.used || 0} / ${profile.maxAds || 0}`, t("الإعلانات المستخدمة", "Ads used")],
    [fmtDay(profile.until), t("ينتهي الاشتراك", "Subscription ends")]
  ].map(([n, label]) => `<div class="stat"><strong>${esc(n)}</strong><small>${esc(label)}</small></div>`).join("");
  const upcoming = scheduled.filter((a) => tsMs(a.scheduledAt) > Date.now()).sort((a, b) => tsMs(a.scheduledAt) - tsMs(b.scheduledAt)).slice(0, 6);
  $("upcomingList").innerHTML = upcoming.length ? upcoming.map((a) => `<li class="item"><strong>${esc(adTitle(a))}</strong><div class="small muted">${fmtDate(a.scheduledAt)} • ${[["facebook","Facebook"],["instagram","Instagram"],["tiktok","TikTok"]].filter(([k]) => a.platforms && a.platforms[k] && a.platforms[k].enabled).map(([,n]) => n).join(" • ")}</div></li>`).join("") : `<li class="item muted">${t("لا منشورات مجدولة قادمة.", "No upcoming scheduled posts.")}</li>`;
  $("homeNotifs").innerHTML = notifs.slice(0, 5).map(notifHtml).join("") || `<li class="item muted">${t("لا إشعارات.", "No notifications.")}</li>`;
  $("weekBars").innerHTML = inquiryReports() ? "" : `<p class="muted">${t("تقارير استفسارات واتساب متاحة في باقتي النمو والأعمال.", "WhatsApp inquiry reports are in the Growth and Business plans.")}</p>`;
  if (inquiryReports()) renderBars("weekBars");
  $("quotaLine").textContent = `${t("الإعلانات المستخدمة", "Ads used")}: ${profile.used || 0} / ${profile.maxAds || 0} • ${t("ينتهي الاشتراك", "Subscription ends")}: ${fmtDay(profile.until)}`;
}
function notifHtml(n) {
  return `<li class="item">${n.read ? "" : '<span class="pill bad">●</span> '}<strong>${esc(n.title || "")}</strong><div class="small muted">${esc(n.body || "")} ${n.at ? "• " + fmtDate(n.at) : ""}</div>${n.read ? "" : `<button type="button" class="btn sm" data-read="${esc(n.id)}">${t("تمت القراءة", "Mark read")}</button>`}</li>`;
}
function bindNotifButtons() {
  document.querySelectorAll("[data-read]").forEach((b) => b.onclick = async () => { await updateDoc(doc(db, "notifications", b.dataset.read), { read: true }).catch(() => {}); await loadData(); });
}
function renderReports() {
  if (!inquiryReports()) {
    $("reportStats").innerHTML = `<div class="stat"><strong>🔒</strong><small>${t("تقارير الاستفسارات في باقتي النمو والأعمال", "Inquiry reports are in the Growth and Business plans")}</small></div>`;
    $("reportBars").innerHTML = `<p class="muted">${t("رقِّ باقتك من تبويب الاشتراك لفتح تقارير استفسارات واتساب.", "Upgrade in the Subscription tab to unlock WhatsApp inquiry reports.")}</p>`;
    $("reportRows").innerHTML = "";
    ["csvBtn", "xlsBtn", "pdfBtn"].forEach((id) => { if ($(id)) $(id).disabled = true; });
    return;
  }
  ["csvBtn", "xlsBtn", "pdfBtn"].forEach((id) => { if ($(id)) $(id).disabled = false; });
  const views = ads.reduce((n, a) => n + platformStat(a, "views"), 0);
  const eng = ads.reduce((n, a) => n + platformStat(a, "engagement"), 0);
  const totalClicks = ads.reduce((n, a) => n + (a.clicks || 0), 0);
  $("reportStats").innerHTML = [
    [views, t("المشاهدات", "Views")], [eng, t("التفاعل", "Engagement")],
    [totalClicks, t("ضغطات واتساب", "WhatsApp clicks")], [ads.length, t("الإعلانات", "Ads")]
  ].map(([n, label]) => `<div class="stat"><strong>${esc(n)}</strong><small>${esc(label)}</small></div>`).join("");
  renderBars("reportBars");
  $("reportRows").innerHTML = ads.map((a) => `<tr><td>${esc(adTitle(a))}</td><td>${statusPill(a.status || "scheduled")}</td><td>${platformStat(a, "views")}</td><td>${platformStat(a, "engagement")}</td><td>${a.clicks || 0}</td></tr>`).join("");
}
function platformStat(a, key) {
  const p = a.platforms || {};
  return ["facebook", "instagram", "tiktok"].reduce((n, k) => {
    const s = p[k] || {};
    if (key === "views") return n + (Number(s.views) || 0);
    return n + (Number(s.likes) || 0) + (Number(s.comments) || 0) + (Number(s.shares) || 0) + (Number(s.engagement) || 0);
  }, 0);
}
$("csvBtn").onclick = () => {
  const rows = [REPORT_HEAD, ...reportRowsData()];
  saveBlob(new Blob(["\ufeff" + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }), "rihla-post-report.csv");
};

function renderAccounts() {
  $("accountsGrid").innerHTML = [["facebook", "Facebook", "📘"], ["instagram", "Instagram", "📷"], ["tiktok", "TikTok", "🎵"]].map(([platform, name, icon]) => {
    const c = connected.find((x) => x.platform === platform && x.status !== "disconnected");
    return `<div class="stat"><h3>${icon} ${name}</h3>
      ${c ? `<p><span class="pill ok">${t("مرتبط", "Connected")}</span> <strong>${esc(c.displayName || c.username || c.pageName || "")}</strong></p>
      <p class="small muted">${c.connectedAt ? t("منذ", "Since") + " " + fmtDay(c.connectedAt) : ""}${c.expiresAt ? " • " + t("ينتهي التفويض", "Authorization expires") + " " + fmtDay(c.expiresAt) : ""}</p>
      <div class="actions"><button type="button" class="btn sm danger" data-disconnect="${platform}">${t("قطع الربط", "Disconnect")}</button></div>`
      : `<p class="muted">${t("غير مرتبط. اربطه لنشر مجدول تلقائي وتقارير مشاهدات وتفاعل، أو تابع بالمشاركة اليدوية.", "Not connected. Connect for automatic scheduled publishing and views and engagement reports, or keep sharing manually.")}</p>
      <div class="actions"><button type="button" class="btn dark sm" data-connect="${platform}">${t("ربط", "Connect")} ${name}</button></div>`}
    </div>`;
  }).join("");
  document.querySelectorAll("[data-connect]").forEach((b) => b.onclick = async () => {
    const platformLimit = Number(b.dataset.connect === "facebook" ? planCache("maxFacebookPages", 1) : b.dataset.connect === "instagram" ? planCache("maxInstagramAccounts", 1) : planCache("maxTiktokAccounts", 1));
    if (platformLimit <= 0 || connected.filter((x) => x.platform === b.dataset.connect && x.status !== "disconnected").length > platformLimit) return toast(t("وصلت حد حسابات الإعلانات المرتبطة في باقتك.", "You reached your plan linked ad accounts limit."), true);
    b.disabled = true;
    try {
      const res = await call("getSocialConnectUrl", { platform: b.dataset.connect, redirectUri: location.origin + location.pathname });
      if (res && res.url) location.href = res.url;
      else throw new Error("no url");
    } catch { toast(t("خدمة الربط غير متاحة الآن. المشاركة اليدوية تعمل كالمعتاد.", "Connect service is unavailable now. Manual sharing works as usual."), true); b.disabled = false; }
  });
  document.querySelectorAll("[data-disconnect]").forEach((b) => b.onclick = async () => {
    const ok = await confirmSheet(t("قطع الربط", "Disconnect"), `<p class="muted">${t("سيتوقف النشر التلقائي وتحديث التقارير لهذه المنصة. إعلاناتك المحفوظة لا تتأثر.", "Automatic publishing and report updates stop for this platform. Your saved ads are unaffected.")}</p>`, t("نعم، قطع الربط", "Yes, disconnect"), true);
    if (!ok) return;
    try { await call("disconnectSocial", { platform: b.dataset.disconnect }); toast(t("تم قطع الربط.", "Disconnected.")); await loadData(); }
    catch { toast(t("تعذر قطع الربط الآن.", "Could not disconnect now."), true); }
  });
}

let appliedDiscount = null;
const discountErrors = { invalid: ["كود غير صحيح أو متوقف.", "Invalid or inactive code."], expired: ["انتهت صلاحية الكود.", "This code has expired."], "not-started": ["لم تبدأ صلاحية الكود بعد.", "This code is not active yet."], plan: ["الكود لا يشمل هذه الباقة.", "This code does not cover this plan."], "per-user": ["استنفدت مرات استخدام هذا الكود.", "You have used this code the maximum number of times."], "max-uses": ["اكتمل عدد مرات استخدام الكود.", "This code has reached its use limit."] };
function syncReqForm() {
  const plan = plans.find((x) => x.id === v("reqPlan"));
  const free = isFreePlan(plan);
  ["reqMethodWrap", "reqRefWrap", "reqReceiptWrap", "reqDiscountWrap", "reqDiscountMsg", "methodsList", "payTitle"].forEach((id) => { const el = $(id); if (el) el.classList.toggle("hidden", free); });
  const note = $("freeNote");
  if (note) { note.classList.toggle("hidden", !free); note.textContent = free ? t("تجربة مجانية: لا تحويل ولا إيصال ولا كود خصم. أرسل الطلب وستفعّله الإدارة بنقرة واحدة دون التحقق من تحويل.", "Free trial: no transfer, receipt or discount code. Send the request and the admin activates it in one click, with no transfer to verify.") : ""; }
  if ($("reqRef")) { $("reqRef").required = !free; $("reqRef").disabled = free; }
  if ($("reqMethod")) $("reqMethod").disabled = free;
  if ($("reqReceipt")) $("reqReceipt").disabled = free;
  if ($("reqDiscount")) $("reqDiscount").disabled = free;
  if ($("reqSubmit")) $("reqSubmit").textContent = free ? t("بدء التجربة المجانية", "Start free trial") : t("إرسال طلب الاشتراك", "Send subscription request");
  return free;
}
function renderReqPrice() {
  const plan = plans.find((x) => x.id === v("reqPlan"));
  const el = $("reqPrice");
  if (!plan || !el) return;
  if (syncReqForm()) { el.innerHTML = `${t("السعر", "Price")}: <strong>${t("تجربة مجانية", "Free trial")}</strong>`; return; }
  const d = discountedPrice(plan.values.price, appliedDiscount);
  el.innerHTML = appliedDiscount
    ? `${t("السعر", "Price")}: <s>${esc(d.originalPrice)}</s> <strong>${esc(d.price)} ${esc(plan.currency)}</strong> <span class="pill ok">${esc(appliedDiscount.code)} −${esc(d.discountAmount)} ${esc(plan.currency)}</span>`
    : `${t("السعر", "Price")}: <strong>${esc(d.price)} ${esc(plan.currency)}</strong>`;
}
async function applyDiscountCode() {
  const code = normalizeDiscountCode(v("reqDiscount"));
  const msg = $("reqDiscountMsg");
  if (!code) { appliedDiscount = null; msg.textContent = ""; renderReqPrice(); return null; }
  const plan = plans.find((x) => x.id === v("reqPlan"));
  if (!plan) throw new Error("invalid");
  appliedDiscount = await checkDiscount(code, plan.id);
  msg.className = "msg ok";
  msg.textContent = t("طُبِّق كود الخصم.", "Discount code applied.");
  renderReqPrice();
  return appliedDiscount;
}
$("reqDiscountBtn").onclick = async () => {
  try { await applyDiscountCode(); }
  catch (e) { appliedDiscount = null; const m = $("reqDiscountMsg"); m.className = "msg err"; m.textContent = t(...(discountErrors[e.message] || discountErrors.invalid)); renderReqPrice(); }
};
$("reqPlan").onchange = () => { appliedDiscount = null; $("reqDiscountMsg").textContent = ""; renderReqPrice(); };
function renderSub(requests) {
  const selectedPlan = v("reqPlan");
  $("plansGrid").innerHTML = plans.map(planCard).join("");
  $("publicPlans").innerHTML = plans.map(planCard).join("");
  $("reqPlan").innerHTML = plans.map((p) => `<option value="${esc(p.id)}">${esc(planName(p))} — ${isFreePlan(p) ? t("تجربة مجانية", "Free trial") : `${esc(p.values.price)} ${esc(p.currency)}`}</option>`).join("");
  if (plans.some((p) => p.id === selectedPlan)) $("reqPlan").value = selectedPlan;
  $("methodsList").innerHTML = methods.length ? methods.map((m) => `<li class="item"><strong>${esc(m.name)}</strong><div class="small muted" dir="auto">${esc(m.details || "")}${m.bank ? " • " + esc(m.bank) : ""}${m.iban ? " • IBAN: " + esc(m.iban) : ""}</div></li>`).join("") : `<li class="item muted">${t("لا طرق دفع معروضة الآن. تواصل مع الدعم.", "No payment methods listed now. Contact support.")}</li>`;
  $("reqMethod").innerHTML = methods.map((m) => `<option value="${esc(m.name)}">${esc(m.name)}</option>`).join("");
  renderReqPrice();
  $("myRequests").innerHTML = requests.length ? requests.map((r) => { const free = Number(r.price) === 0; return `<li class="item"><strong>${esc(r.planName || "")}</strong> — ${free ? `<span class="pill ok">${t("تجربة مجانية", "Free trial")}</span>` : `${esc(r.price)} ${esc(r.currency)}`}${r.discountCode ? ` <span class="pill ok">${esc(r.discountCode)} −${esc(Math.round(((Number(r.originalPrice) || 0) - (Number(r.price) || 0)) * 100) / 100)}</span>` : ""} ${statusPill(r.status === "approved" ? "published" : r.status === "rejected" ? "cancelled" : "draft")}<div class="small muted">${free ? t("بدون تحويل أو إيصال", "No transfer or receipt") : `${esc(r.method || "")} • ${esc(r.reference || "")}`}${r.createdAt ? " • " + fmtDate(r.createdAt) : ""}</div></li>`; }).join("") : `<li class="item muted">${t("لا طلبات بعد.", "No requests yet.")}</li>`;
}
$("reqForm").onsubmit = async (e) => {
  e.preventDefault();
  const p = plans.find((x) => x.id === v("reqPlan"));
  if (!p) return toast(t("اختر باقة أولًا.", "Choose a plan first."), true);
  try {
    const free = isFreePlan(p);
    const discount = !free && v("reqDiscount") ? await applyDiscountCode() : null;
    const priced = free ? { price: 0, originalPrice: 0 } : discountedPrice(p.values.price, discount);
    const receiptFile = free ? null : $("reqReceipt").files[0];
    const receipt = receiptFile ? await uploadFile("", receiptFile).catch(() => "") : "";
    const batch = writeBatch(db);
    batch.set(doc(collection(db, "requests")), { uid: agencyId, email: user.email, receipt, planId: p.id, planName: p.nameAr, price: priced.price, currency: p.currency, method: free ? "" : v("reqMethod"), reference: free ? "" : v("reqRef"), status: "pending", createdAt: serverTimestamp(), ...(discount ? { discountCode: discount.code, discountType: discount.type, discountValue: discount.value, originalPrice: priced.originalPrice } : {}) });
    if (discount) batch.update(doc(db, "discountCodes", discount.code), { usedCount: increment(1) });
    await batch.commit();
    appliedDiscount = null;
    $("reqMsg").className = "msg ok";
    $("reqMsg").textContent = free
      ? t("أُرسل طلب التجربة المجانية. ستفعّله الإدارة بنقرة واحدة، دون أي تحويل أو إيصال.", "Free-trial request sent. The admin activates it in one click, with no transfer or receipt.")
      : t("أُرسل طلبك. ستفعّل الإدارة الاشتراك بعد التحقق من التحويل.", "Request sent. The admin activates your subscription after verifying the transfer.");
    e.target.reset();
    $("reqPlan").value = p.id;
    await loadData();
  } catch (e) { $("reqMsg").className = "msg err"; $("reqMsg").textContent = discountErrors[e && e.message] ? t(...discountErrors[e.message]) : t("تعذر إرسال الطلب. حاول مجددًا.", "Could not send the request. Try again."); }
};

const SUPPORT_FAQ = [
  { q: ["كيف أربط فيسبوك وإنستغرام وتيك توك؟", "How do I connect Facebook, Instagram and TikTok?"], a: ["من قسم الحسابات المرتبطة، والربط يتم عبر تسجيل دخول رسمي (OAuth) دون طلب كلمة مرورك. نشر إنستغرام يحتاج حسابًا احترافيًا مرتبطًا بصفحة فيسبوك واعتماد مراجعة تطبيقات Meta.", "From Linked accounts, using official OAuth sign-in; we never ask for your password. Instagram publishing needs a professional account linked to a Facebook Page and Meta App Review approval."] },
  { q: ["ما الباقات والأسعار؟", "What are the plans and prices?"], a: ["الباقة الأساسية تجربة مجانية دون تحويل أو إيصال. والباقات المعروضة في قسم الباقات هي المتاحة حاليًا، بأسعارها وحدودها المحدَّثة من لوحة التحكم فورًا. إن كان لديك كود خصم لباقة مدفوعة فأدخله في نموذج طلب الاشتراك واضغط تطبيق.", "The Basic plan is a free trial with no transfer or receipt. The plans shown in the Packages section are the ones currently available, with prices and limits updated instantly from the control panel. If you have a discount code for a paid plan, enter it in the subscription request form and press Apply."] },
  { q: ["كيف أجدول إعلانًا لكل منصة؟", "How do I schedule an ad per platform?"], a: ["راجع المعاينة واعتمدها، ثم فعّل كل منصة واختر وقتها المستقل لفيسبوك وإنستغرام وتيك توك قبل الحفظ.", "Review and approve the preview, then enable each platform and pick its own independent time for Facebook, Instagram and TikTok before saving."] },
  { q: ["كم قالبًا متاحًا؟", "How many templates are there?"], a: ["٢٤ قالبًا، وكل قالب يُظهر اسم الوكالة وشعارها وعنوانها المأخوذة تلقائيًا من بيانات الوكالة في الإعدادات، فلا تُدخلها عند إنشاء الإعلان. السعر والوجهة اختياريان، وتختار لغة الإعلان عربية أو إنجليزية. الباقة الأساسية تشمل القوالب القياسية، والنمو والأعمال تشملان الكل.", "24 templates, and every template shows the agency name, logo and address taken automatically from the agency profile in Settings, so you do not enter them when creating an ad. Price and destination are optional, and you choose the ad language, Arabic or English. Basic includes the standard templates; Growth and Business include all of them."] },
  { q: ["هل الموسيقى والصور مرخصة؟", "Are music and images licensed?"], a: ["نعم، المكتبتان للمحتوى المرخص تجاريًا فقط، ويظهر اسم الترخيص بجانب كل عنصر. لا نستخدم أي موسيقى غير مرخصة.", "Yes, both libraries hold commercially licensed content only, with the license shown beside each item. We never use unlicensed music."] },
  { q: ["كيف أتابع استفسارات واتساب؟", "How do I track WhatsApp inquiries?"], a: ["من تقارير الاستفسارات في باقتي النمو والأعمال، مع ضغطات واتساب ومشاهدات المنصات المرتبطة.", "From inquiry reports on Growth and Business, with WhatsApp clicks and connected-platform views."] },
];
let supportContact = {};
let chatUnsub = null;
const chatPanelEl = () => $("chatPanel");
function closeChat() { if (chatUnsub) { chatUnsub(); chatUnsub = null; } chatPanelEl().hidden = true; chatPanelEl().innerHTML = ""; }
function chatHead(title, extra = "") {
  return `<div class="chathead"><span>${esc(title)}</span>${extra}<button type="button" data-chat-close aria-label="${t("إغلاق", "Close")}">✕</button></div>`;
}
function bindChatHead() { const b = chatPanelEl().querySelector("[data-chat-close]"); if (b) b.onclick = closeChat; }
async function loadSupportContact() {
  const snap = await getDoc(doc(db, "config", "support")).catch(() => null);
  supportContact = snap && snap.exists() ? snap.data() : {};
  const c = supportContact;
  if (c.hours) { $("supportHours").textContent = t("ساعات العمل: ", "Working hours: ") + c.hours; $("supportHours").hidden = false; }
  if (c.note) { $("supportNote").textContent = c.note; $("supportNote").hidden = false; }
  const rows = [];
  const row = (icon, title, sub, href) => `<a class="crow" href="${esc(href)}" target="_blank" rel="noopener noreferrer"><i>${icon}</i><div><b>${esc(title)}</b><span>${esc(sub)}</span></div></a>`;
  if (c.whatsapp) rows.push(row("💬", t("واتساب", "WhatsApp"), c.whatsapp, "https://wa.me/" + digits(c.whatsapp)));
  if (c.phone) rows.push(row("📞", t("اتصال هاتفي", "Phone call"), c.phone, "tel:" + String(c.phone).replace(/\s/g, "")));
  if (c.email) rows.push(row("✉️", t("البريد الإلكتروني", "Email"), c.email, "mailto:" + c.email));
  if (c.telegram) rows.push(row("✈️", t("تيليجرام", "Telegram"), c.telegram, /^https?:/i.test(c.telegram) ? c.telegram : "https://t.me/" + String(c.telegram).replace("@", "")));
  if (c.facebook) rows.push(row("📘", t("فيسبوك", "Facebook"), c.facebook, c.facebook));
  $("supportRows").innerHTML = rows.join("");
}
function faqSearch(q) {
  const words = (s) => String(s).toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").split(/[^a-z0-9؀-ۿ]+/).filter((w) => w.length > 2);
  const qw = words(q);
  return SUPPORT_FAQ.map((e) => {
    const text = words(t(e.q[0], e.q[1]) + " " + t(e.a[0], e.a[1]));
    const score = qw.filter((w) => text.some((x) => x.startsWith(w) || w.startsWith(x))).length;
    return { e, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.e);
}
function openBot() {
  if (chatUnsub) { chatUnsub(); chatUnsub = null; }
  const p = chatPanelEl(); p.hidden = false;
  p.innerHTML = chatHead(t("المساعد الآلي", "Assistant")) +
    `<div class="chatbody" id="chatBody" role="log" aria-live="polite"></div>` +
    (supportContact.chatEnabled !== false ? `<button type="button" class="btn ghost" id="chatHuman" style="margin:8px">${t("💬 الدردشة مع مشرف", "💬 Chat with an admin")}</button>` : "") +
    `<form class="chatform" id="chatForm"><input id="chatInput" maxlength="200" placeholder="${t("اكتب سؤالك…", "Type your question…")}" aria-label="${t("سؤالك", "Your question")}"><button class="btn accent">${t("إرسال", "Send")}</button></form>`;
  bindChatHead();
  const body = $("chatBody");
  const say = (cls, html) => { body.insertAdjacentHTML("afterbegin", `<div class="msg ${cls}">${html}</div>`); };
  const ask = (q) => {
    if (!q) return;
    say("me", esc(q)); $("chatInput").value = "";
    const found = faqSearch(q);
    if (!found.length) { say("them", t("لم أجد إجابة مناسبة. أعد صياغة السؤال أو تحدث مع مشرف.", "No matching answer. Rephrase or chat with an admin.")); return; }
    say("them", `<b>${esc(t(found[0].q[0], found[0].q[1]))}</b><br>${esc(t(found[0].a[0], found[0].a[1]))}` +
      found.slice(1).map((e) => `<br><button type="button" class="btn ghost sm" data-faq="${esc(t(e.q[0], e.q[1]))}">${esc(t(e.q[0], e.q[1]))}</button>`).join(""));
    body.querySelectorAll("[data-faq]").forEach((b) => b.onclick = () => ask(b.dataset.faq));
  };
  say("them", t("مرحبًا بك 👋 اكتب سؤالك وسأجيبك من الأسئلة الشائعة.", "Welcome 👋 Type your question and I will answer from the FAQs."));
  $("chatForm").onsubmit = (e) => { e.preventDefault(); ask($("chatInput").value.trim()); };
  const human = $("chatHuman"); if (human) human.onclick = openHuman;
  $("chatInput").focus();
}
function openHuman() {
  const p = chatPanelEl(); p.hidden = false;
  if (user && agencyId) return showSupportChat();
  p.innerHTML = chatHead(t("الدعم الفني", "Support")) +
    `<form class="chatauth" id="chatAuth"><p>${t("سجّل الدخول بحسابك في Rihla Post لنتابع معك. محادثتك تظهر أيضًا في التطبيق.", "Sign in with your Rihla Post account so we can follow up. Your chat also appears in the app.")}</p>` +
    `<p class="msg err" id="chatErr" role="alert" hidden></p>` +
    `<button type="button" class="btn ghost" id="chatGoogle">${t("🔐 المتابعة باستخدام Google", "🔐 Continue with Google")}</button><small>${t("أو بالبريد الإلكتروني", "or with email")}</small>` +
    `<input type="email" id="chatEmail" placeholder="${t("البريد الإلكتروني", "Email")}" autocomplete="username" dir="ltr" required>` +
    `<input type="password" id="chatPass" placeholder="${t("كلمة المرور", "Password")}" autocomplete="current-password" dir="ltr" required>` +
    `<button class="btn accent">${t("تسجيل الدخول", "Sign in")}</button></form>`;
  bindChatHead();
  const fail = () => { const e = $("chatErr"); e.textContent = t("تعذّر تسجيل الدخول، تحقق من بياناتك وحاول مرة أخرى.", "Sign-in failed. Check your details and try again."); e.hidden = false; };
  $("chatGoogle").onclick = async () => { try { await authApi.signInWithGoogle(); } catch { fail(); } };
  $("chatAuth").onsubmit = async (e) => { e.preventDefault(); try { await authApi.signIn($("chatEmail").value.trim(), $("chatPass").value); } catch { fail(); } };
}
function showSupportChat() {
  const p = chatPanelEl(); p.hidden = false;
  p.innerHTML = chatHead(t("محادثة الدعم الفني", "Support chat")) +
    `<div class="chatbody" id="chatBody" role="log" aria-live="polite"><p class="cnone">${t("جارٍ التحميل…", "Loading…")}</p></div>` +
    `<form class="chatform" id="chatForm"><input type="file" id="chatFile" accept="image/*" hidden>` +
    `<button type="button" class="btn ghost" id="chatClip" aria-label="${t("إرفاق صورة", "Attach image")}">📎</button>` +
    `<input id="chatInput" maxlength="1000" placeholder="${t("اكتب رسالتك…", "Type your message…")}" aria-label="${t("رسالتك", "Your message")}">` +
    `<button class="btn accent" id="chatSend">${t("إرسال", "Send")}</button></form>`;
  bindChatHead();
  const ref = doc(db, "supportChats", agencyId);
  if (chatUnsub) chatUnsub();
  chatUnsub = onSnapshot(query(collection(ref, "messages"), orderBy("createdAt", "desc"), limit(200)), (snap) => {
    const items = snap.docs.map((d) => d.data());
    $("chatBody").innerHTML = items.length ? items.map((m) =>
      `<div class="msg ${m.fromAdmin ? "them" : "me"}">${m.fromAdmin && m.adminName ? `<small>${esc(m.adminName)}</small>` : ""}` +
      (/^data:image\/jpeg;base64,/.test(m.image || "") ? `<img src="${m.image}" alt="" style="max-width:100%;border-radius:8px;display:block">` : "") +
      `${esc(m.text || "")}<small>${m.createdAt ? fmtDate(m.createdAt) : ""}</small></div>`).join("")
      : `<p class="cnone">${t("اكتب رسالتك وسيرد عليك فريق الدعم في أقرب وقت.", "Write your message and support will reply as soon as possible.")}</p>`;
    updateDoc(ref, { unreadUser: 0 }).catch(() => {});
  }, () => { $("chatBody").innerHTML = `<p class="cnone">${t("تعذّر تحميل المحادثة.", "Could not load the chat.")}</p>`; });
  $("chatClip").onclick = () => $("chatFile").click();
  $("chatFile").onchange = () => { $("chatClip").textContent = $("chatFile").files[0] ? "✅" : "📎"; };
  $("chatForm").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("chatInput").value.trim();
    const picked = $("chatFile").files[0];
    if (!text && !picked) return;
    $("chatSend").disabled = true;
    try {
      const image = picked ? await uploadFile("", picked) : "";
      const preview = text || t("📷 صورة", "📷 Image");
      const batch = writeBatch(db);
      batch.set(ref, { agencyId, uid: user.uid, userName: (profile && (profile.agency || profile.name)) || user.email || "", email: user.email || "", lastMessage: preview.slice(0, 300), lastFrom: "user", lastMessageAt: serverTimestamp(), status: "open", priority: planCache("prioritySupport", false) === true, unreadAdmin: increment(1), unreadUser: 0 }, { merge: true });
      batch.set(doc(collection(ref, "messages")), { senderId: user.uid, fromAdmin: false, text, ...(image ? { image } : {}), createdAt: serverTimestamp() });
      await batch.commit();
      $("chatInput").value = ""; $("chatFile").value = ""; $("chatClip").textContent = "📎";
    } catch {
      $("chatBody").insertAdjacentHTML("afterbegin", `<div class="msg them">${t("تعذّر الإرسال، تحقق من اتصالك ثم أعد المحاولة.", "Could not send. Check your connection and try again.")}</div>`);
    } finally { $("chatSend").disabled = false; $("chatInput").focus(); }
  };
  $("chatInput").focus();
}
$("chatOpen").onclick = openBot;
$("supportOpen").onclick = openBot;
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !chatPanelEl().hidden) closeChat(); });
loadSupportContact();

function renderSettings() {
  $("sAgency").value = profile.agency || "";
  $("sName").value = profile.name || "";
  $("sRole").value = profile.role || "";
  $("sPhone").value = profile.phone || "";
  $("sCity").value = profile.city || "";
  $("sAddress").value = profile.address || profile.city || "";
  $("sFacebook").value = profile.facebook || "";
  $("sInstagram").value = profile.instagram || "";
  $("sTiktok").value = profile.tiktok || "";
  if (profile.color) $("sColor").value = profile.color;
  applyIdentityLock();
  $("sAgencyNote").textContent = (!profile.agency || !(profile.address || profile.city) || !profile.logo)
    ? t("أكمل اسم الوكالة وعنوانها وشعارها هنا في الإعدادات؛ تظهر تلقائيًا في كل إعلاناتك دون إدخالها عند إنشاء الإعلان.", "Complete the agency name, address and logo here in Settings; they appear automatically in all your ads without entering them when creating an ad.")
    : t("اسم الوكالة وشعارها وعنوانها تظهر تلقائيًا في كل إعلاناتك.", "Your agency name, logo and address appear automatically in all your ads.");
  const members = profile.members || [];
  $("membersList").innerHTML = `<li class="item"><strong>${esc(profile.email || user.email)}</strong> <span class="pill info">${t("المالك", "Owner")}</span></li>` +
    members.map((m) => `<li class="item">${esc(m)}</li>`).join("");
  $("accountInfo").innerHTML = `<p><strong dir="ltr">${esc(user.email)}</strong></p>
    <p class="small muted">${emailOk() ? "✅ " + t("البريد مؤكَّد", "Email verified") : "⚠️ " + t("البريد غير مؤكَّد", "Email not verified")} • ${t("الاشتراك ينتهي", "Subscription ends")} ${fmtDay(profile.until)}</p>`;
  $("verifyBtn").classList.toggle("hidden", emailOk());
  $("linkGoogleBtn").classList.toggle("hidden", googleLinked());
  $("notifsList").innerHTML = notifs.map(notifHtml).join("") || `<li class="item muted">${t("لا إشعارات.", "No notifications.")}</li>`;
  const unread = notifs.filter((n) => !n.read).length;
  $("notifBadge").textContent = unread;
  $("notifBadge").classList.toggle("hidden", !unread);
  bindNotifButtons();
}
$("saveProfile").onclick = async () => {
  if (!v("sName") || !v("sAgency")) { $("profileMsg").className = "msg err"; $("profileMsg").textContent = t("أدخل اسمك الشخصي واسم الوكالة.", "Enter your personal name and the agency name."); return; }
  try {
    const logoFile = customIdentity() && $("sLogo").files[0];
    const logo = logoFile ? await uploadFile("", logoFile) : profile.logo || "";
    await updateDoc(doc(db, "users", agencyId), { agency: v("sAgency"), name: v("sName"), role: v("sRole"), phone: digits(v("sPhone")), city: v("sCity"), address: v("sAddress"), facebook: v("sFacebook"), instagram: v("sInstagram"), tiktok: v("sTiktok"), ...(customIdentity() ? { color: v("sColor"), logo } : {}) });
    Object.assign(profile, { agency: v("sAgency"), name: v("sName"), role: v("sRole"), phone: digits(v("sPhone")), city: v("sCity"), address: v("sAddress"), facebook: v("sFacebook"), instagram: v("sInstagram"), tiktok: v("sTiktok"), color: v("sColor"), logo });
    $("sLogo").value = "";
    $("fPhone").value = profile.phone;
    loadLogo(profile.logo);
    renderSettings();
    $("profileMsg").className = "msg ok"; $("profileMsg").textContent = t("تم الحفظ.", "Saved.");
    drawAll(10);
  } catch { $("profileMsg").className = "msg err"; $("profileMsg").textContent = t("تعذر الحفظ.", "Could not save."); }
};
$("inviteBtn").onclick = async () => {
  const email = v("inviteEmail").toLowerCase();
  if (!email.includes("@")) return toast(t("أدخل بريدًا صحيحًا.", "Enter a valid email."), true);
  if ((profile.members || []).length + 1 >= (profile.maxUsers || 1)) return toast(t("وصلت حد المستخدمين في باقتك.", "You reached your plan user limit."), true);
  try {
    await updateDoc(doc(db, "users", agencyId), { members: arrayUnion(email) });
    await setDoc(doc(db, "invites", email), { agencyId, email, invitedBy: user.uid, createdAt: serverTimestamp() });
    $("teamMsg").className = "msg ok";
    $("teamMsg").textContent = t("أُضيفت الدعوة. اطلب من العضو إنشاء حساب بنفس البريد وتأكيده ثم قبول الدعوة.", "Invite added. Ask the member to create an account with the same email, verify it, then accept the invite.");
    $("inviteEmail").value = "";
    await loadData();
  } catch { $("teamMsg").className = "msg err"; $("teamMsg").textContent = t("تعذرت الدعوة.", "Could not invite."); }
};
$("verifyBtn").onclick = async () => { try { await authApi.verify(user); toast(t("أُرسلت رسالة التأكيد.", "Verification email sent.")); } catch { toast(t("تعذر الإرسال.", "Could not send."), true); } };
$("linkGoogleBtn").onclick = async () => { try { await authApi.linkGoogle(user); await user.reload(); toast(t("تم ربط حساب Google، ولا حاجة لتأكيد البريد.", "Google linked; no email verification needed.")); location.reload(); } catch (e) { toast(authError(e), true); } };
$("settingsLogout").onclick = () => { markReturning(); authApi.signOut().then(() => location.reload()); };
$("settingsSupport").onclick = openBot;
document.querySelectorAll("[data-lang-choice]").forEach((b) => { b.classList.toggle("dark", (window.ArdiTheme && ArdiTheme.lang()) === b.dataset.langChoice); b.onclick = () => { try { localStorage.setItem("ardi-lang", b.dataset.langChoice); } catch {} location.reload(); }; });
async function loadMusic() {
  let stored = [], cfg = { disabledMusic: [] };
  try {
    const [snap, c] = await Promise.all([getDocs(collection(db, "musicTracks")).catch(() => ({ docs: [] })), loadLibraryConfig()]);
    stored = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.url && x.license && x.active !== false);
    cfg = c;
  } catch {}
  musicTracks = [...BUILTIN_MUSIC.filter((x) => !cfg.disabledMusic.includes(x.id)), ...stored];
  $("fMusic").innerHTML = `<option value="">${t("بدون موسيقى", "No music")}</option>` + musicTracks.map((x) => `<option value="${esc(x.id)}">${esc(en() ? x.titleEn || x.title : x.title || x.id)} — ${esc(x.license)}</option>`).join("");
  $("musicNote").textContent = musicTracks.length
    ? t("كل مقطع في القائمة مرخّص للاستخدام التجاري في إعلاناتك، ويظهر اسم ترخيصه بجانبه.", "Every track listed is licensed for commercial use in your ads, with its license named beside it.")
    : t("لا مقاطع مرخصة مهيأة في مكتبة المنصة بعد. يمكنك رفع ملف تملك ترخيصه بنفسك.", "No licensed tracks are configured in the platform library yet. You can upload a file you are licensed to use.");
}
async function loadData() {
  buildTemplates();
  $("abTemplate").innerHTML = TEMPLATES.map((x, i) => `<option value="${x.id}" ${i >= maxTemplates() ? "disabled" : ""}>${t(x.ar, x.en)}${i >= maxTemplates() ? " 🔒" : ""}</option>`).join("");
  const [adsSnap, clicksSnap, notifSnap, plansSnap, methodsSnap, reqSnap, connSnap, imgSnap] = await Promise.all([
    getDocs(query(collection(db, "ads"), where("uid", "==", agencyId))),
    getDocs(query(collection(db, "clicks"), where("agencyId", "==", agencyId))).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "notifications"), where("uid", "==", agencyId))).catch(() => ({ docs: [] })),
    loadPlans(),
    getDocs(query(collection(db, "methods"), where("active", "==", true))).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "requests"), where("uid", "==", agencyId))).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "connectedAccounts"), where("uid", "==", agencyId))).catch(() => ({ docs: [] })),
    getDocs(query(collection(db, "destinationImages"), where("active", "==", true))).catch(() => ({ docs: [] }))
  ]);
  ads = adsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt));
  clicks = clicksSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  notifs = notifSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => tsMs(b.at) - tsMs(a.at));
  plans = plansSnap;
  methods = methodsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  connected = connSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const libCfg = await loadLibraryConfig();
  destImages = [...BUILTIN_IMAGES.filter((x) => !libCfg.disabledImages.includes(x.id)),
    ...imgSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.active !== false && x.license)];
  $("abImage").innerHTML = `<option value="">—</option>` + destImages.map((x) => `<option value="${esc(x.id)}">${esc(en() ? x.titleEn || x.title : x.title)} (${esc(x.license || "")})</option>`).join("");
  renderHome(); renderAds(); renderReports(); renderAccounts();
  renderSub(reqSnap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt)));
  renderSettings(); bindNotifButtons();
  renderCalendar(); renderAlerts(); renderAbResults(); renderWarnings();
}

buildTypeFields();
buildTemplates();
$("abTemplate").innerHTML = TEMPLATES.map((x, i) => `<option value="${x.id}" ${i >= maxTemplates() ? "disabled" : ""}>${t(x.ar, x.en)}${i >= maxTemplates() ? " 🔒" : ""}</option>`).join("");
$("abTemplate").value = "bold";
const soon = new Date(Date.now() + 864e5);
const soonLocal = new Date(soon.getTime() - soon.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
$("fTfb").value = soonLocal; $("fTtt").value = soonLocal;
syncAdLang();
drawAll(10);

authApi.onUser(async (u) => {
  user = u;
  if (u) markReturning(); else showBottomNav(false);
  document.querySelectorAll(".navlinks .authLink").forEach((a) => a.classList.toggle("hidden", !!u));
  document.querySelectorAll("header.top, .legalbtn").forEach((x) => x.classList.toggle("hidden", !u));
  if (!u) { $("authCard").classList.remove("hidden"); $("app").classList.add("hidden"); return; }
  $("authCard").classList.add("hidden");
  acct = await loadAccount(u).catch(() => null);
  if (!acct) {
    await setDoc(doc(db, "users", u.uid), { email: u.email, name: "", agency: "", phone: "", active: false, maxAds: 0, used: 0, maxUsers: 1, members: [], until: Timestamp.fromMillis(Date.now()), createdAt: serverTimestamp() }).catch(() => {});
    acct = await loadAccount(u).catch(() => null);
    if (!acct) return toast(t("تعذر تحميل حسابك.", "Could not load your account."), true);
  }
  agencyId = acct.agencyId;
  const adminSnap = await getDoc(doc(db, "admins", u.uid)).catch(() => null);
  if (adminSnap && adminSnap.exists() && ['owner', 'super'].includes(adminSnap.data().role)) {
    acct.profile = { ...acct.profile, unlimited: true, active: true, until: Timestamp.fromMillis(Date.now() + 864e5 * 36500), maxAds: 999999, maxUsers: 9999, maxTemplates: 24, maxFacebookPages: 999, maxInstagramAccounts: 999, maxTiktokAccounts: 999, customIdentity: true, inquiryReports: true, prioritySupport: true };
  }
  if (!chatPanelEl().hidden && $("chatAuth")) showSupportChat();
  profile = acct.profile;
  if (profile.instagram) $("fIgAcct").value = profile.instagram;
  $("fPhone").value = profile.phone || "";
  if (profile.color) $("fColor1").value = profile.color;
  loadLogo(profile.logo);
  suggest(); drawAll(10); buildTemplates();
  const params = new URLSearchParams(location.search);
  if (params.get("connected")) toast(t("تم ربط الحساب بنجاح.", "Account connected successfully."));
  if (params.get("connect_error")) toast(t("لم يكتمل ربط الحساب.", "Account connection did not complete."), true);
  await loadMusic();
  $("app").classList.remove("hidden");
  showBottomNav(true);
  $("verifyBanner").innerHTML = verifyHtml();
  bindVerify($("verifyBanner"));
  await loadData();
  await renderInvite();
  await offerAutosaveRestore();
});

function expiryMs(a) { return tsMs(a && a.expiresAt) || (a && a.fields && a.fields.dateTo ? new Date(a.fields.dateTo).getTime() + 864e5 : 0); }
function formWarnings() {
  const out = [];
  const exp = v("fExpires") ? new Date(v("fExpires")).getTime() + 864e5 : v("fTo") ? new Date(v("fTo")).getTime() + 864e5 : 0;
  if (exp && exp < Date.now()) out.push(t("هذا العرض منتهٍ: تاريخ الانتهاء أو نهاية الرحلة في الماضي.", "This offer is expired: the expiry or trip end date is in the past."));
  else if (exp && exp < Date.now() + 3 * 864e5) out.push(t("العرض ينتهي خلال 3 أيام.", "The offer expires within 3 days."));
  const sched = [v("fTfb"), v("fTtt")].filter(Boolean).map((x) => new Date(x).getTime());
  if (exp && sched.some((x) => x > exp)) out.push(t("تعارض: وقت نشر مجدول بعد انتهاء العرض.", "Conflict: a scheduled post time is after the offer expires."));
  if (v("fFrom") && v("fTo") && v("fFrom") > v("fTo")) out.push(t("تعارض: تاريخ البداية بعد تاريخ النهاية.", "Conflict: the start date is after the end date."));
  const price = priceValue() || 0;
  const capNums = v("fCaption").replace(/go\.html\S+/g, "").match(/\d+(?:[.,]\d+)?/g) || [];
  if (price && capNums.length && !capNums.some((n) => Number(n.replace(",", ".")) === price))
    out.push(t(`تعارض سعر محتمل: السعر ${price} لا يظهر في نص الإعلان. راجع النص.`, `Possible price conflict: price ${price} does not appear in the caption. Review it.`));
  const clash = price && v("fDest") ? ads.find((a) => a.id !== editingId && a.status !== "cancelled" && a.type === $("fType").value
    && ((a.fields || {}).destination || "").trim().toLowerCase() === v("fDest").trim().toLowerCase()
    && Number((a.fields || {}).price) && Number((a.fields || {}).price) !== price && expiryMs(a) > Date.now()) : null;
  if (clash) out.push(t(`تعارض سعر: لديك إعلان نشط لنفس الوجهة بسعر ${(clash.fields || {}).price} ${(clash.fields || {}).currency}.`, `Price conflict: you have an active ad for the same destination at ${(clash.fields || {}).price} ${(clash.fields || {}).currency}.`));
  return out;
}
function renderWarnings() {
  const w = formWarnings();
  $("warnBox").innerHTML = w.length ? `<div class="warnlist"><strong>⚠️ ${t("تنبيهات قبل الحفظ", "Warnings before saving")}</strong><ul>${w.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
}
function adWarnings(a) {
  const out = [];
  const exp = expiryMs(a);
  if (a.status !== "cancelled" && exp && exp < Date.now()) out.push(t("منتهٍ", "Expired"));
  else if (a.status !== "cancelled" && exp && exp < Date.now() + 7 * 864e5) out.push(t("ينتهي قريبًا", "Expiring soon"));
  if (a.scheduledAt && exp && tsMs(a.scheduledAt) > exp) out.push(t("مجدول بعد الانتهاء", "Scheduled after expiry"));
  const clash = (a.fields || {}).destination && Number((a.fields || {}).price) ? ads.find((x) => x.id !== a.id && x.status !== "cancelled" && x.type === a.type
    && ((x.fields || {}).destination || "") === ((a.fields || {}).destination || "")
    && Number((x.fields || {}).price) && Number((x.fields || {}).price) !== Number((a.fields || {}).price) && expiryMs(x) > Date.now() && exp > Date.now()) : null;
  if (clash) out.push(t("تعارض سعر", "Price conflict"));
  return out;
}

let qrLibPromise = null;
function loadQrLib() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  if (!qrLibPromise) qrLibPromise = new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
    sc.onload = () => resolve(window.qrcode);
    sc.onerror = reject;
    document.head.append(sc);
  });
  return qrLibPromise;
}
async function drawQr(text) {
  const make = await loadQrLib();
  const qr = make(0, "M");
  qr.addData(text);
  qr.make();
  const cv = $("qrCanvas"), c = cv.getContext("2d"), n = qr.getModuleCount(), size = cv.width, cell = size / (n + 8);
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, size, size);
  c.fillStyle = "#060f3a";
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++)
    if (qr.isDark(r, col)) c.fillRect((col + 4) * cell, (r + 4) * cell, Math.ceil(cell), Math.ceil(cell));
  cv.classList.remove("hidden");
  return cv;
}
$("qrBtn").onclick = async () => {
  const link = trackLink(editingId || nextAdId(), $("abOn").checked ? "A" : "");
  $("qrInfo").textContent = link;
  try {
    await drawQr(link);
    const s = sheet(t("رمز QR للرابط المتتبع", "QR code for tracked link"), `
      <p class="muted">${t("اطبعه أو شاركه؛ كل مسح يُحسب استفسار واتساب لهذا الإعلان مع بيانات UTM.", "Print or share it; every scan counts as a WhatsApp inquiry for this ad with UTM data.")}</p>
      <div style="text-align:center"><img src="${$("qrCanvas").toDataURL("image/png")}" width="264" height="264" alt="QR" style="border-radius:14px"></div>
      <p class="small muted" dir="ltr" style="word-break:break-all">${esc(link)}</p>
      <div class="actions"><button type="button" class="btn dark" data-dlqr>${t("تنزيل QR", "Download QR")}</button></div>`);
    s.body.querySelector("[data-dlqr]").onclick = async () => saveBlob(await canvasBlob($("qrCanvas")), "rihla-post-qr.png");
  } catch { toast(t("تعذر تحميل مكتبة QR. انسخ الرابط المتتبع بدلًا من ذلك.", "Could not load the QR library. Copy the tracked link instead."), true); }
};
$("copyLink").onclick = () => {
  const link = trackLink(editingId || nextAdId(), $("abOn").checked ? "A" : "");
  $("qrInfo").textContent = link;
  navigator.clipboard.writeText(link).then(() => toast(t("نُسخ الرابط المتتبع.", "Tracked link copied.")));
};
$("abOn").onchange = (e) => { $("abFields").classList.toggle("hidden", !e.target.checked); autosaveSoon(); };

function renderLibInfo() {
  $("libInfo").textContent = selectedImage
    ? `${t("صورة المكتبة", "Library image")}: ${en() ? selectedImage.titleEn || selectedImage.title : selectedImage.title} • ${t("الترخيص", "License")}: ${selectedImage.license || ""}${selectedImage.attribution ? " • " + selectedImage.attribution : ""}`
    : "";
  $("libClear").classList.toggle("hidden", !selectedImage);
}
function pickLibraryImage(img) {
  selectedImage = img;
  const el = new Image();
  el.crossOrigin = "anonymous";
  el.onload = () => { photos = [el, ...photos.filter((p) => p !== el)]; buildTemplates(); drawAll(10); };
  el.onerror = () => toast(t("تعذر تحميل الصورة المختارة.", "Could not load the chosen image."), true);
  el.src = img.url;
  if (img.destination && !v("fDest")) $("fDest").value = img.destination;
  renderLibInfo(); autosaveSoon();
}
$("libClear").onclick = () => { selectedImage = null; photos = []; renderLibInfo(); buildTemplates(); drawAll(10); autosaveSoon(); };
$("libBtn").onclick = () => {
  const s = sheet(t("مكتبة صور الوجهات المرخصة", "Licensed destination image library"), `
    <label><span>${t("بحث بالوجهة أو العنوان", "Search destination or title")}</span><input id="libSearch"></label>
    <div class="imggrid" id="libGrid" style="margin-top:14px"></div>`);
  const draw = (q) => {
    const list = destImages.filter((x) => x.active !== false && (!q || JSON.stringify(x).toLowerCase().includes(q)));
    s.body.querySelector("#libGrid").innerHTML = list.length ? list.map((x) => `
      <button type="button" class="imgpick ${selectedImage && selectedImage.id === x.id ? "on" : ""}" data-lib="${esc(x.id)}">
        <img src="${esc(x.url)}" alt="" loading="lazy">
        <strong>${esc(en() ? x.titleEn || x.title : x.title)}</strong>
        <div class="small muted">${esc(x.destination || "")}<br>${t("الترخيص", "License")}: ${esc(x.license || "")}${x.source ? "<br>" + t("المصدر", "Source") + ": " + esc(x.source) : ""}${x.attribution ? "<br>" + esc(x.attribution) : ""}</div>
      </button>`).join("") : `<p class="muted">${t("لا صور مرخصة في المكتبة بعد. يضيفها المشرف من لوحة التحكم.", "No licensed images in the library yet. The admin adds them from the control panel.")}</p>`;
    s.body.querySelectorAll("[data-lib]").forEach((b) => b.onclick = () => {
      pickLibraryImage(destImages.find((x) => x.id === b.dataset.lib));
      s.close();
      toast(t("تم اختيار صورة الوجهة.", "Destination image selected."));
    });
  };
  draw("");
  s.body.querySelector("#libSearch").oninput = (e) => draw(e.target.value.trim().toLowerCase());
};

const FORM_IDS = ["fType", "fAdLang", "fDest", "fPrice", "fCur", "fFrom", "fTo", "fExpires", "fExtra", "fPhone", "fColor1", "fColor2", "fColor3", "fCaption", "fTags", "uSource", "uMedium", "uCampaign", "uContent", "abCaption", "abTemplate", "abImage", "fPage", "fIgAcct", "fAcct", "fTfb", "fTig", "fTtt"];
function formState() {
  const state = { template, editingId, abOn: $("abOn").checked, pfFb: $("pfFb").checked, pfIg: $("pfIg").checked, pfTt: $("pfTt").checked, special: specialValues(), selectedImageId: selectedImage ? selectedImage.id : "", savedAt: Date.now() };
  FORM_IDS.forEach((id) => { state[id] = $(id).value; });
  return state;
}
function applyFormState(state) {
  if (!state) return;
  template = state.template || "classic";
  $("fType").value = state.fType || "flight";
  renderSpecial();
  document.querySelectorAll("[data-special]").forEach((i) => { i.value = (state.special || {})[i.dataset.special] || ""; });
  FORM_IDS.forEach((id) => { if (id !== "fType" && state[id] !== undefined) $(id).value = state[id]; });
  if (state.fCaption === undefined && (state.fCaptionAr || state.fCaptionEn)) {
    $("fAdLang").value = state.fCaptionEn && !state.fCaptionAr ? "en" : "ar";
    $("fCaption").value = $("fAdLang").value === "en" ? state.fCaptionEn : state.fCaptionAr;
  }
  if (state.abCaption === undefined && (state.abCaptionAr || state.abCaptionEn))
    $("abCaption").value = adLang() === "en" ? state.abCaptionEn || "" : state.abCaptionAr || "";
  if (state.fAgency || state.fAddress) agencyFallback = { agency: state.fAgency || "", address: state.fAddress || "", logo: agencyFallback.logo };
  syncAdLang();
  $("abOn").checked = !!state.abOn;
  $("abFields").classList.toggle("hidden", !state.abOn);
  $("pfFb").checked = state.pfFb !== false;
  $("pfIg").checked = state.pfIg !== false;
  $("pfTt").checked = state.pfTt !== false;
  const img = destImages.find((x) => x.id === state.selectedImageId);
  if (img) pickLibraryImage(img);
  buildTemplates(); drawAll(10); renderWarnings(); resetOk();
}
let autosaveTimer = null;
function autosaveSoon() {
  if (!agencyId) return;
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(autosaveNow, 900);
}
async function autosaveNow() {
  if (!agencyId || !isActive()) return;
  const state = formState();
  try { localStorage.setItem("ardi-draft-" + agencyId, JSON.stringify(state)); } catch {}
  $("autosaveInfo").textContent = navigator.onLine
    ? t("حُفظت مسودة تلقائيًا محليًا وعلى الخادم.", "Draft autosaved locally and on the server.")
    : t("أنت دون اتصال: حُفظت المسودة محليًا وستُزامَن عند عودة الاتصال.", "You are offline: draft saved locally and will sync when back online.");
  if (navigator.onLine) {
    try { await setDoc(doc(db, "drafts", agencyId), { uid: agencyId, form: state, updatedAt: serverTimestamp() }); }
    catch { $("autosaveInfo").textContent = t("حُفظت المسودة محليًا فقط الآن.", "Draft saved locally only for now."); }
  }
}
window.addEventListener("online", () => autosaveNow());
async function offerAutosaveRestore() {
  let local = null, remote = null;
  try { local = JSON.parse(localStorage.getItem("ardi-draft-" + agencyId) || "null"); } catch {}
  try { const snap = await getDoc(doc(db, "drafts", agencyId)); if (snap.exists()) remote = snap.data().form; } catch {}
  const best = [local, remote].filter(Boolean).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))[0];
  if (!best || Date.now() - (best.savedAt || 0) > 14 * 864e5) return;
  const draftTitle = best.fDest || String(best.fCaption || best.fCaptionAr || best.fCaptionEn || "").split("\n")[0] || t("إعلان", "Ad");
  const box = $("autosaveNotice");
  box.innerHTML = `${t("لديك مسودة محفوظة تلقائيًا من", "You have an autosaved draft from")} ${fmtDate(best.savedAt)} — <strong>${esc(draftTitle)}</strong>
    <button type="button" class="btn sm dark" id="restoreDraft">${t("استعادتها", "Restore it")}</button>
    <button type="button" class="btn sm ghost" id="discardDraft">${t("تجاهلها", "Discard")}</button>`;
  box.classList.remove("hidden");
  $("restoreDraft").onclick = () => { applyFormState(best); box.classList.add("hidden"); showTab("create"); toast(t("تمت استعادة المسودة.", "Draft restored.")); };
  $("discardDraft").onclick = async () => {
    box.classList.add("hidden");
    try { localStorage.removeItem("ardi-draft-" + agencyId); } catch {}
    await deleteDoc(doc(db, "drafts", agencyId)).catch(() => {});
  };
}
async function clearAutosave() {
  try { localStorage.removeItem("ardi-draft-" + agencyId); } catch {}
  $("autosaveInfo").textContent = "";
  await deleteDoc(doc(db, "drafts", agencyId)).catch(() => {});
}

function clicksFor(ad, days) {
  return clicks.filter((c) => c.adId === ad.id && (!days || tsMs(c.at) > Date.now() - days * 864e5)).length;
}
function lowInquiryAds() {
  return ads.filter((a) => ["published", "scheduled"].includes(a.status)
    && tsMs(a.scheduledAt || a.createdAt) < Date.now() - 3 * 864e5
    && expiryMs(a) > Date.now() && clicksFor(a, 7) < 3);
}
function expiryAlerts() {
  return ads.filter((a) => a.status !== "cancelled" && expiryMs(a) && expiryMs(a) < Date.now() + 7 * 864e5)
    .sort((a, b) => expiryMs(a) - expiryMs(b));
}
function renderAlerts() {
  const items = [];
  expiryAlerts().forEach((a) => items.push({ a, text: expiryMs(a) < Date.now()
    ? t("عرض منتهٍ ما زال ظاهرًا في إعلاناتك", "Expired offer still in your ads")
    : t("عرض ينتهي خلال أسبوع", "Offer expires within a week") }));
  lowInquiryAds().forEach((a) => items.push({ a, text: t(`استفسارات قليلة (${clicksFor(a, 7)} في 7 أيام) — جرّب إعادة النشر بصورة أو نص جديد`, `Low inquiries (${clicksFor(a, 7)} in 7 days) — try reposting with a new image or caption`), repost: true }));
  ads.forEach((a) => adWarnings(a).filter((w) => w.includes("تعارض") || w.includes("Conflict")).forEach((w) => items.push({ a, text: w })));
  const html = items.length ? items.map(({ a, text, repost }) => `<li class="item"><strong>${esc(adTitle(a))}</strong>
    <div class="small muted">⚠️ ${esc(text)}${expiryMs(a) ? " • " + t("ينتهي", "Expires") + " " + fmtDay(expiryMs(a)) : ""}</div>
    <div class="actions"><button type="button" class="btn sm" data-alert-edit="${esc(a.id)}">${t("تعديل", "Edit")}</button>
    ${repost ? `<button type="button" class="btn sm accent" data-repost="${esc(a.id)}">${t("إعادة نشر مقترحة", "Suggested repost")}</button>` : ""}</div></li>`).join("")
    : `<li class="item muted">${t("لا تنبيهات. كل عروضك سارية وتستقبل استفسارات.", "No alerts. All your offers are valid and receiving inquiries.")}</li>`;
  $("homeAlerts").innerHTML = html;
  $("expiryList").innerHTML = expiryAlerts().length ? expiryAlerts().map((a) => `<li class="item"><strong>${esc(adTitle(a))}</strong>
    <span class="pill ${expiryMs(a) < Date.now() ? "bad" : "warn"}">${expiryMs(a) < Date.now() ? t("منتهٍ", "Expired") : t("ينتهي قريبًا", "Expiring soon")}</span>
    <div class="small muted">${t("ينتهي", "Expires")} ${fmtDay(expiryMs(a))} • ${statusPill(a.status || "scheduled")}</div>
    <div class="actions"><button type="button" class="btn sm" data-alert-edit="${esc(a.id)}">${t("تمديد أو تعديل", "Extend or edit")}</button>
    <button type="button" class="btn sm" data-duplicate="${esc(a.id)}">${t("تكرار بعرض جديد", "Duplicate as new offer")}</button></div></li>`).join("")
    : `<li class="item muted">${t("لا عروض تنتهي خلال أسبوع.", "No offers expiring within a week.")}</li>`;
  $("lowList").innerHTML = lowInquiryAds().length ? lowInquiryAds().map((a) => `<li class="item"><strong>${esc(adTitle(a))}</strong>
    <div class="small muted">${t("استفسارات 7 أيام", "Inquiries in 7 days")}: ${clicksFor(a, 7)} • ${t("إجمالي ضغطات واتساب", "Total WhatsApp clicks")}: ${a.clicks || 0}</div>
    <p class="small">${t("اقتراح: أعد النشر غدًا في وقت الذروة بصورة وجهة مختلفة أو قالب آخر، وجرّب اختبار A/B للنص.", "Suggestion: repost tomorrow at peak time with a different destination image or template, and try an A/B caption test.")}</p>
    <div class="actions"><button type="button" class="btn sm accent" data-repost="${esc(a.id)}">${t("إعادة نشر مقترحة", "Suggested repost")}</button></div></li>`).join("")
    : `<li class="item muted">${t("لا إعلانات قليلة الاستفسارات حاليًا.", "No low-inquiry ads right now.")}</li>`;
  document.querySelectorAll("[data-alert-edit]").forEach((b) => b.onclick = () => editAd(b.dataset.alertEdit));
  document.querySelectorAll("[data-repost]").forEach((b) => b.onclick = () => duplicateAd(b.dataset.repost, true));
  document.querySelectorAll("[data-duplicate]").forEach((b) => b.onclick = () => duplicateAd(b.dataset.duplicate, false));
}
function duplicateAd(id, repost) {
  if (!isActive()) { showSubscriptionRequired(); return; }
  const a = ads.find((x) => x.id === id);
  if (!a) return;
  editAd(id);
  editingId = null;
  $("cancelEditBtn").classList.add("hidden");
  $("editNotice").textContent = repost
    ? t("نسخة إعادة نشر: غيّر الصورة أو القالب أو النص ثم جدولها غدًا. الحفظ يستهلك إعلانًا جديدًا من رصيدك.", "Repost copy: change the image, template or caption, then schedule it tomorrow. Saving uses one new ad of your quota.")
    : t("نسخة مكررة من إعلانك. عدّل ما تشاء ثم احفظ؛ الحفظ يستهلك إعلانًا جديدًا من رصيدك.", "Duplicated copy of your ad. Edit anything, then save; saving uses one new ad of your quota.");
  const strip = (s) => (s || "").split("\n").filter((line) => !line.includes("go.html")).join("\n").trim();
  $("fCaption").value = strip($("fCaption").value);
  $("abOn").checked = false;
  $("abFields").classList.add("hidden");
  if (repost) {
    const tomorrow = new Date(Date.now() + 864e5);
    tomorrow.setHours(19, 0, 0, 0);
    const local = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    $("fTfb").value = local; $("fTtt").value = local;
  }
  drawAll(10); renderWarnings(); resetOk(); autosaveSoon();
}
async function saveVersion(adId, data, note) {
  try {
    const snap = { ...data };
    delete snap.clicks;
    await addDoc(collection(db, "adVersions"), { adId, uid: agencyId, note: note || "", savedBy: user.uid, at: serverTimestamp(), snapshot: JSON.parse(JSON.stringify(snap, (k, val) => val && typeof val.toMillis === "function" ? { __ts: val.toMillis() } : val)) });
  } catch {}
}
function reviveSnapshot(snap) {
  const out = {};
  Object.entries(snap || {}).forEach(([k, val]) => {
    if (val && typeof val === "object" && val.__ts) out[k] = Timestamp.fromMillis(val.__ts);
    else if (k === "platforms" && val) {
      out[k] = JSON.parse(JSON.stringify(val), (kk, vv) => vv && typeof vv === "object" && vv.__ts ? Timestamp.fromMillis(vv.__ts) : vv);
    } else out[k] = val;
  });
  return out;
}
async function showHistory(id) {
  const s = sheet(t("سجل إصدارات الإعلان", "Ad version history"), `<p class="muted">${t("جارٍ التحميل…", "Loading…")}</p>`);
  let versions = [];
  try {
    const snap = await getDocs(query(collection(db, "adVersions"), where("adId", "==", id)));
    versions = snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => tsMs(b.at) - tsMs(a.at));
  } catch {}
  s.body.innerHTML = versions.length ? `<ul class="plain">${versions.map((ver, i) => `<li class="item">
    <strong>${fmtDate(ver.at)}</strong> ${i === 0 ? `<span class="pill ok">${t("الأحدث", "Latest")}</span>` : ""}
    <div class="small muted">${[(ver.snapshot.fields || {}).destination || "", (ver.snapshot.fields || {}).price ? `${(ver.snapshot.fields || {}).price} ${(ver.snapshot.fields || {}).currency || ""}` : "", ver.snapshot.language || "", ver.snapshot.template || "", ver.snapshot.status || "", ver.note || ""].filter(Boolean).map(esc).join(" • ")}</div>
    <div class="actions"><button type="button" class="btn sm" data-rollback="${esc(ver.id)}">${t("استرجاع هذا الإصدار", "Roll back to this version")}</button></div></li>`).join("")}</ul>`
    : `<p class="muted">${t("لا إصدارات محفوظة بعد. يُحفظ إصدار عند كل حفظ أو تعديل.", "No saved versions yet. A version is saved on every save or edit.")}</p>`;
  s.body.querySelectorAll("[data-rollback]").forEach((b) => b.onclick = async () => {
    const ver = versions.find((x) => x.id === b.dataset.rollback);
    const ok = await confirmSheet(t("استرجاع إصدار", "Roll back version"),
      `<p class="muted">${t("سيعود الإعلان إلى إصدار", "The ad will return to the version from")} ${fmtDate(ver.at)}. ${t("إصدارك الحالي محفوظ في السجل ويمكنك الرجوع إليه.", "Your current version stays in history and you can return to it.")}</p>`,
      t("نعم، استرجاع", "Yes, roll back"));
    if (!ok) return;
    try {
      const data = reviveSnapshot(ver.snapshot);
      delete data.uid; delete data.createdAt; delete data.approvedBy; delete data.approvedAt;
      data.updatedAt = serverTimestamp();
      await updateDoc(doc(db, "ads", id), data);
      await saveVersion(id, { ...data, uid: agencyId }, t("استرجاع إصدار سابق", "Rolled back"));
      s.close();
      toast(t("تم استرجاع الإصدار.", "Version restored."));
      await loadData();
    } catch { toast(t("تعذر الاسترجاع.", "Could not roll back."), true); }
  });
}

function renderCalendar() {
  const year = calCursor.getFullYear(), month = calCursor.getMonth();
  $("calTitle").textContent = calCursor.toLocaleDateString(en() ? "en-GB" : "ar-EG", { month: "long", year: "numeric" });
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const eventsOn = (date) => {
    const key = dayKey(date.getTime());
    const evs = [];
    ads.forEach((a) => {
      if (a.scheduledAt && dayKey(tsMs(a.scheduledAt)) === key && a.status !== "cancelled") evs.push({ a, kind: "post" });
      if (expiryMs(a) && dayKey(expiryMs(a) - 1) === key && a.status !== "cancelled") evs.push({ a, kind: "exp" });
    });
    return evs;
  };
  const dows = en() ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"];
  let html = dows.map((d) => `<div class="dow">${d}</div>`).join("");
  for (let i = 0; i < startOffset; i++) html += `<div class="calday dim"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const evs = eventsOn(date);
    html += `<button type="button" class="calday ${dayKey(date.getTime()) === dayKey(Date.now()) ? "today" : ""}" data-calday="${date.getTime()}"><b>${d}</b>${evs.slice(0, 3).map((e) => `<span class="ev ${e.kind === "exp" ? "exp" : ""}">${e.kind === "exp" ? "⏳" : "📣"} ${esc(adTitle(e.a))}</span>`).join("")}${evs.length > 3 ? `<span class="ev">+${evs.length - 3}</span>` : ""}</button>`;
  }
  $("calGrid").innerHTML = html;
  document.querySelectorAll("[data-calday]").forEach((b) => b.onclick = () => {
    const date = new Date(Number(b.dataset.calday));
    const evs = eventsOn(date);
    const s = sheet(fmtDay(date.getTime()), evs.length ? `<ul class="plain">${evs.map((e) => `<li class="item"><strong>${esc(adTitle(e.a))}</strong>
      <span class="pill ${e.kind === "exp" ? "bad" : "info"}">${e.kind === "exp" ? t("انتهاء عرض", "Offer expiry") : t("نشر مجدول", "Scheduled post")}</span>
      <div class="small muted">${e.kind === "exp" ? fmtDay(expiryMs(e.a)) : fmtDate(e.a.scheduledAt)} • ${t("ضغطات واتساب", "WhatsApp clicks")}: ${e.a.clicks || 0}</div>
      <div class="actions"><button type="button" class="btn sm" data-cal-edit="${esc(e.a.id)}">${t("تعديل", "Edit")}</button></div></li>`).join("")}</ul>`
      : `<p class="muted">${t("لا منشورات أو انتهاءات في هذا اليوم.", "No posts or expiries on this day.")}</p>`);
    s.body.querySelectorAll("[data-cal-edit]").forEach((x) => x.onclick = () => { s.close(); editAd(x.dataset.calEdit); });
  });
}
$("calPrev").onclick = () => { calCursor.setMonth(calCursor.getMonth() - 1); renderCalendar(); };
$("calNext").onclick = () => { calCursor.setMonth(calCursor.getMonth() + 1); renderCalendar(); };
$("calToday").onclick = () => { calCursor = new Date(); calCursor.setDate(1); renderCalendar(); };

function abGroups() {
  const groups = {};
  ads.filter((a) => a.variantGroupId).forEach((a) => { (groups[a.variantGroupId] = groups[a.variantGroupId] || []).push(a); });
  return Object.entries(groups).map(([gid, list]) => ({ gid, list: list.sort((a, b) => String(a.variant).localeCompare(String(b.variant))) }));
}
function renderAbResults() {
  const groups = abGroups();
  $("abResults").innerHTML = groups.length ? groups.map(({ list }) => {
    const max = Math.max(...list.map((a) => a.clicks || 0));
    return `<div style="margin-bottom:16px"><strong>${esc(adTitle(list[0]))}</strong>
      <div class="scroll"><table><thead><tr><th>${t("النسخة", "Variant")}</th><th>${t("القالب", "Template")}</th><th>${t("الصورة", "Image")}</th><th>${t("ضغطات واتساب", "WhatsApp clicks")}</th><th>${t("ضغطات مسجلة", "Recorded clicks")}</th><th></th></tr></thead>
      <tbody>${list.map((a) => `<tr><td><strong>${esc(a.variant || "")}</strong></td><td>${esc(a.template || "")}</td>
        <td class="small">${esc(a.destinationImageId || "—")}</td><td><strong>${a.clicks || 0}</strong></td>
        <td>${clicks.filter((c) => c.adId === a.id && (!c.variant || c.variant === a.variant)).length}</td>
        <td>${(a.clicks || 0) === max && max > 0 ? `<span class="pill ok">🏆 ${t("الأفضل", "Winner")}</span>` : ""}</td></tr>`).join("")}</tbody></table></div></div>`;
  }).join("") : `<p class="muted">${t("لا اختبارات A/B بعد. فعّل اختبار A/B عند إنشاء إعلان لمقارنة نسختين.", "No A/B tests yet. Enable the A/B test when creating an ad to compare two variants.")}</p>`;
}
function reportRowsData() {
  return ads.map((a) => [adTitle(a), a.status || "", a.variant || "", platformStat(a, "views"), platformStat(a, "engagement"), a.clicks || 0, clicksFor(a, 7), expiryMs(a) ? new Date(expiryMs(a)).toISOString().slice(0, 10) : "", (a.utm || {}).campaign || ""]);
}
const REPORT_HEAD = ["ad", "status", "variant", "views", "engagement", "whatsapp_clicks", "clicks_7d", "expires", "utm_campaign"];
$("xlsBtn").onclick = () => {
  const rows = [REPORT_HEAD, ...reportRowsData()];
  const html = `<html><head><meta charset="utf-8"></head><body><table>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table></body></html>`;
  saveBlob(new Blob(["\ufeff" + html], { type: "application/vnd.ms-excel" }), "rihla-post-report.xls");
};
$("pdfBtn").onclick = () => {
  const rows = reportRowsData();
  const win = window.open("", "_blank");
  if (!win) return toast(t("اسمح بالنوافذ المنبثقة لفتح نسخة الطباعة.", "Allow pop-ups to open the print view."), true);
  win.document.write(`<!doctype html><html lang="${en() ? "en" : "ar"}" dir="${en() ? "ltr" : "rtl"}"><head><meta charset="utf-8"><title>Rihla Post report</title>
    <style>body{font-family:system-ui,sans-serif;padding:28px;color:#0b1438}table{width:100%;border-collapse:collapse}td,th{border:1px solid #dde2f0;padding:8px;text-align:start}th{background:#eef1fa}h1{font-size:1.4rem}</style></head>
    <body><h1>${t("تقرير Rihla Post", "Rihla Post report")} — ${esc(profile.agency || profile.name || "")}</h1><p>${fmtDate(Date.now())}</p>
    <table><thead><tr>${REPORT_HEAD.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <script>window.onload=function(){window.print()}<\/script></body></html>`);
  win.document.close();
};

[...$("fCur").options].forEach((o) => { o.textContent = en() ? ({ "ر.ع": "OMR", "ر.س": "SAR", "ج.س": "SDG", "د.إ": "AED" }[o.value] || o.value) : o.value; });
(async () => {
  try {
    const snap = await getDoc(doc(db, "config", "app"));
    if (!snap.exists()) return;
    const c = snap.data();
    if (c.enabled !== true) return;
    const build = 20270101;
    const outdated = Number(c.minBuild) > build;
    const newer = Number(c.latestBuild) > build;
    if (!outdated && !newer) return;
    const msg = (en() ? c.updateMessageEn : c.updateMessageAr) || t("يتوفر تحديث جديد لـRihla Post. حدّث التطبيق للمتابعة بأفضل تجربة.", "A new Rihla Post update is available. Update the app for the best experience.");
    const store = c.playStoreUrl || "https://play.google.com/store/apps/details?id=com.mz.ardi";
    $("updateBanner").innerHTML = `<div class="updatebanner" role="alert"><span>${esc(msg)}</span><span class="actions" style="margin:0"><a class="btn sm dark" target="_blank" rel="noopener" href="${esc(store)}">${t("تحديث التطبيق", "Update the app")}</a>${outdated && c.forceUpdate ? `<button type="button" class="btn sm" id="updateReload">${t("إعادة تحميل الموقع", "Reload website")}</button>` : `<button type="button" class="btn sm ghost" id="updateDismiss">${t("لاحقًا", "Later")}</button>`}</span></div>`;
    const reload = $("updateReload");
    if (reload) reload.onclick = () => location.reload();
    const dismiss = $("updateDismiss");
    if (dismiss) dismiss.onclick = () => { $("updateBanner").innerHTML = ""; };
    if (outdated && c.forceUpdate) { $("authCard").classList.add("hidden"); $("app").classList.add("hidden"); }
  } catch {}
})();
(async () => {
  try {
    const snap = await getDoc(doc(db, "config", "announcement"));
    if (!snap.exists()) return;
    const a = snap.data();
    if (a.enabled !== true) return;
    const title = en() ? a.titleEn || a.titleAr : a.titleAr || a.titleEn;
    const body = en() ? a.bodyEn || a.bodyAr : a.bodyAr || a.bodyEn;
    if (!title && !body) return;
    const key = "ardi-announce-" + (a.updatedAt && a.updatedAt.toMillis ? a.updatedAt.toMillis() : title);
    try { if (localStorage.getItem(key)) return; } catch {}
    const link = /^https:\/\//.test(a.linkUrl || "") ? `<a class="btn sm dark" target="_blank" rel="noopener" href="${esc(a.linkUrl)}">${esc((en() ? a.linkLabelEn : a.linkLabelAr) || t("المزيد", "More"))}</a>` : "";
    $("announceBanner").innerHTML = `<div class="updatebanner" role="status"><span><strong>${esc(title || "")}</strong>${body ? " — " + esc(body) : ""}</span><span class="actions" style="margin:0">${link}<button type="button" class="btn sm ghost" id="announceDismiss">${t("إغلاق", "Dismiss")}</button></span></div>`;
    $("announceDismiss").onclick = () => { try { localStorage.setItem(key, "1"); } catch {} $("announceBanner").innerHTML = ""; };
  } catch {}
})();

{ const dl = $("downloadApp"); if (dl) dl.onclick = async () => {
  try {
    const snap = await getDoc(doc(db, "config", "app"));
    const url = snap.exists() ? String(snap.data().playStoreUrl || "").trim() : "";
    if (/^https:\/\//.test(url)) { window.open(url, "_blank", "noopener"); return; }
  } catch {}
  toast(t("التطبيق قيد الإطلاق قريبًا، وسيظهر رابط تحميله هنا فور توفره.", "The app is launching soon; its download link will appear here as soon as it is available."));
}; }
window.__ardiReady = true;
try { sessionStorage.removeItem('ardi-retry'); } catch {}
{ const m = $("authMsg"); if (m && /could not load|Check your connection|تعذّر تحميل الخدمة|تحقق من اتصالك/.test(m.textContent)) { m.textContent = ""; m.className = "msg"; } }
