import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";

import config from "./config.js?v=20270101-4";

export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export const app = initializeApp(config);
export const auth = A.getAuth(app);
export const db = F.getFirestore(app);
const fns = getFunctions(app);


export const $ = (i) => document.getElementById(i);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const en = () => document.documentElement.lang === "en";
export const t = (ar, enText) => (en() ? enText : ar);
export const tsMs = (v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v instanceof Date ? v.getTime() : typeof v === "number" ? v : v ? new Date(v).getTime() || 0 : 0);
export const fmtDate = (v) => { const ms = tsMs(v); return ms ? new Date(ms).toLocaleString(en() ? "en-GB" : "ar-EG", { dateStyle: "medium", timeStyle: "short" }) : "—"; };
export const fmtDay = (v) => { const ms = tsMs(v); return ms ? new Date(ms).toLocaleDateString(en() ? "en-GB" : "ar-EG", { dateStyle: "medium" }) : "—"; };
export const digits = (s) => String(s || "").replace(/\D/g, "").replace(/^00/, "");

export async function call(name, data) {
  const fn = httpsCallable(fns, name);
  const res = await fn(data || {});
  return res.data;
}

export async function compressImageData(file, maxDimension = 1280, targetBytes = 300000) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let quality = 0.82;
  let data = canvas.toDataURL('image/jpeg', quality);
  while (data.length > targetBytes * 1.37 && quality > 0.42) { quality -= 0.1; data = canvas.toDataURL('image/jpeg', quality); }
  return data;
}

export async function uploadFile(path, file) { return compressImageData(file); }

export function toast(text, isErr) {
  let box = document.querySelector(".toastbox");
  if (!box) { box = document.createElement("div"); box.className = "toastbox"; document.body.append(box); }
  const el = document.createElement("div");
  el.className = "toast" + (isErr ? " err" : "");
  el.textContent = text;
  box.append(el);
  setTimeout(() => el.remove(), 5200);
}

export function sheet(title, bodyHtml) {
  const bg = document.createElement("div");
  bg.className = "sheetbg";
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sheethead"><h3>${esc(title)}</h3><button class="xbtn" data-x aria-label="${t("إغلاق", "Close")}">✕</button></div><div data-body>${bodyHtml || ""}</div></div>`;
  const close = () => { bg.remove(); document.removeEventListener("keydown", escKey); };
  bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-x]")) close(); });
  function escKey(e) { if (e.key === "Escape") close(); }
  document.addEventListener("keydown", escKey);
  document.body.append(bg);
  return { bg, body: bg.querySelector("[data-body]"), close };
}

export function confirmSheet(title, bodyHtml, confirmLabel, danger) {
  return new Promise((resolve) => {
    const s = sheet(title, `${bodyHtml}<div class="actions"><button class="btn ${danger ? "danger" : "dark"}" data-yes>${esc(confirmLabel)}</button><button class="btn" data-no>${t("إلغاء", "Cancel")}</button></div>`);
    s.body.querySelector("[data-yes]").onclick = () => { s.close(); resolve(true); };
    s.body.querySelector("[data-no]").onclick = () => { s.close(); resolve(false); };
  });
}

export const ROLES = {
  owner: { ar: "المالك", en: "Owner", perms: ["*"] },
  super: { ar: "مشرف عام", en: "Super admin", perms: ["*"] },
  moderator: { ar: "مشرف", en: "Moderator", perms: ["users", "ads", "support", "logs", "images"] },
  finance: { ar: "مالية واشتراكات", en: "Finance", perms: ["requests", "plans", "methods", "users_view", "logs"] },
  support: { ar: "دعم فني", en: "Support", perms: ["support", "users_view"] },
  content: { ar: "مراجع محتوى", en: "Content reviewer", perms: ["ads", "support", "images"] },
  custom: { ar: "دور مخصص", en: "Custom role", perms: [] }
};
export const PERMS = ["users", "users_view", "requests", "plans", "methods", "support", "ads", "images", "admins", "logs", "settings"];
export function can(admin, perm) {
  if (!admin || admin.active === false) return false;
  if (admin.role === "owner" || admin.role === "super") return true;
  const list = Array.isArray(admin.permissions) && admin.permissions.length ? admin.permissions : (ROLES[admin.role] || {}).perms || [];
  return list.includes("*") || list.includes(perm);
}

export async function audit(admin, user, action, target, details) {
  await F.addDoc(F.collection(db, "auditLogs"), {
    adminUid: user.uid,
    adminEmail: user.email || "",
    role: admin.role || "",
    action,
    target: String(target || ""),
    details: details || {},
    at: F.serverTimestamp()
  });
}

export const authApi = {
  onUser: (cb) => A.onAuthStateChanged(auth, cb),
  signIn: (email, pw) => A.signInWithEmailAndPassword(auth, email, pw),
  signUp: (email, pw) => A.createUserWithEmailAndPassword(auth, email, pw), signInWithGoogle: async () => { const provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' }); return A.signInWithPopup(auth, provider); },
  linkGoogle: async (user) => { const provider = new A.GoogleAuthProvider(); provider.setCustomParameters({ prompt: 'select_account' }); return A.linkWithPopup(user, provider); },
  signOut: () => A.signOut(auth),
  reset: (email) => A.sendPasswordResetEmail(auth, email),
  verify: (user) => A.sendEmailVerification(user),
  reauth: (user, pw) => A.reauthenticateWithCredential(user, A.EmailAuthProvider.credential(user.email, pw))
};

export async function loadAccount(user) {
  const own = await F.getDoc(F.doc(db, "users", user.uid));
  if (!own.exists()) return null;
  const ownData = own.data();
  const agencyId = ownData.agencyId || user.uid;
  if (agencyId === user.uid) return { uid: user.uid, agencyId, me: ownData, profile: ownData };
  const agency = await F.getDoc(F.doc(db, "users", agencyId));
  return { uid: user.uid, agencyId, me: ownData, profile: agency.exists() ? agency.data() : ownData };
}

export const PLAN_DEFS = [
  { id: "basic", nameAr: "الأساسية", nameEn: "Basic", featuresAr: ["تجربة مجانية", "عدد محدود من الإعلانات شهريًا", "صفحة فيسبوك وحسابا إنستغرام وتيك توك", "قوالب قياسية"], featuresEn: ["Free trial", "A limited number of monthly ads", "One Facebook page and one Instagram and TikTok account", "Standard templates"], values: { price: 0, monthlyAds: 30, facebookPages: 1, instagramAccounts: 1, tiktokAccounts: 1, teamMembers: 1, templates: 3, customIdentity: false, inquiryReports: false, prioritySupport: false } },
  { id: "growth", nameAr: "النمو", nameEn: "Growth", featuresAr: ["إعلانات أكثر", "قوالب إضافية", "هوية بصرية مخصصة", "تقارير استفسارات"], featuresEn: ["More ads", "Extra templates", "Custom visual identity", "Inquiry reports"], values: { price: 5, monthlyAds: 90, facebookPages: 1, instagramAccounts: 1, tiktokAccounts: 1, teamMembers: 2, templates: 24, customIdentity: true, inquiryReports: true, prioritySupport: false } },
  { id: "business", nameAr: "الأعمال", nameEn: "Business", featuresAr: ["صفحات وحسابات متعددة", "مستخدمون إضافيون", "دعم أولوية"], featuresEn: ["Multiple pages and accounts", "Extra users", "Priority support"], values: { price: 10, monthlyAds: 300, facebookPages: 5, instagramAccounts: 5, tiktokAccounts: 5, teamMembers: 10, templates: 24, customIdentity: true, inquiryReports: true, prioritySupport: true } }
];
const PLAN_VALUE_KEYS = ["price", "monthlyAds", "facebookPages", "instagramAccounts", "tiktokAccounts", "teamMembers", "templates", "customIdentity", "inquiryReports", "prioritySupport"];
export function plansFromConfig(config, includeHidden) {
  const stored = (config && config.plans) || {};
  const currency = (config && config.currency) || "$";
  const ids = [...PLAN_DEFS.map((d) => d.id), ...Object.keys(stored).filter((id) => !PLAN_DEFS.some((d) => d.id === id))];
  const plans = ids.map((id, i) => {
    const def = PLAN_DEFS.find((d) => d.id === id);
    const raw = stored[id] && typeof stored[id] === "object" ? stored[id] : {};
    const values = { ...(def ? def.values : PLAN_DEFS[0].values) };
    PLAN_VALUE_KEYS.forEach((k) => { if (raw[k] !== undefined && raw[k] !== null && raw[k] !== "") values[k] = raw[k]; });
    values.price = Number.isFinite(Number(values.price)) ? Math.max(0, Number(values.price)) : (def ? def.values.price : 0);
    return {
      id, builtin: !!def, currency, values,
      nameAr: raw.nameAr || (def ? def.nameAr : id),
      nameEn: raw.nameEn || (def ? def.nameEn : id),
      featuresAr: Array.isArray(raw.featuresAr) ? raw.featuresAr : def ? def.featuresAr : [],
      featuresEn: Array.isArray(raw.featuresEn) ? raw.featuresEn : def ? def.featuresEn : [],
      hidden: raw.hidden === true || raw.visible === false || raw.show === false || raw.active === false,
      visible: !(raw.hidden === true || raw.visible === false || raw.show === false || raw.active === false),
      active: !(raw.hidden === true || raw.visible === false || raw.show === false || raw.active === false),
      order: Number.isFinite(Number(raw.order)) && raw.order !== undefined ? Number(raw.order) : i + 1
    };
  }).sort((a, b) => a.order - b.order || ids.indexOf(a.id) - ids.indexOf(b.id));
  return includeHidden ? plans : plans.filter((x) => x.visible);
}
export async function loadPlans(includeHidden) {
  const snap = await F.getDoc(F.doc(db, "config", "plans")).catch(() => null);
  return plansFromConfig(snap && snap.exists() ? snap.data() : null, includeHidden);
}
export const planToStored = (plan) => ({ nameAr: plan.nameAr, nameEn: plan.nameEn, featuresAr: plan.featuresAr, featuresEn: plan.featuresEn, hidden: plan.visible === false, active: plan.visible !== false, order: plan.order, ...plan.values });
export const plansToConfig = (plans, currency) => ({ currency, plans: Object.fromEntries(plans.map((x) => [x.id, planToStored(x)])), updatedAt: F.serverTimestamp() });
export const normalizeDiscountCode = (code) => String(code || "").trim().toUpperCase();
export function discountedPrice(price, discount) {
  const original = Number(price) || 0;
  if (!discount) return { originalPrice: original, discountAmount: 0, price: original };
  const value = Number(discount.value) || 0;
  const finalPrice = discount.type === "fixed" ? Math.max(0, original - value) : original * (100 - value) / 100;
  return { originalPrice: original, discountAmount: Math.round((original - finalPrice) * 100) / 100, price: finalPrice };
}
export async function checkDiscount(code, planId) {
  const key = normalizeDiscountCode(code);
  if (!/^[A-Z0-9_-]{3,32}$/.test(key)) throw new Error("invalid");
  const snap = await F.getDoc(F.doc(db, "discountCodes", key)).catch(() => null);
  const d = snap && snap.exists() ? snap.data() : null;
  if (!d || d.active !== true) throw new Error("invalid");
  if (d.expiresAt && tsMs(d.expiresAt) <= Date.now()) throw new Error("expired");
  const planIds = Array.isArray(d.planIds) ? d.planIds : [];
  if (planIds.length && !planIds.includes(planId)) throw new Error("plan");
  if (Number(d.maxUses) > 0 && (Number(d.usedCount) || 0) >= Number(d.maxUses)) throw new Error("max-uses");
  const type = ["fixed", "amount", "flat"].includes(String(d.type || "percent").toLowerCase()) ? "fixed" : "percent";
  const value = Number(d.value) || 0;
  if (value <= 0 || (type === "percent" && value > 100)) throw new Error("invalid");
  return { code: key, type, value };
}
export const planName = (plan) => t(plan.nameAr, plan.nameEn);
export const planFeatures = (plan) => (en() ? plan.featuresEn : plan.featuresAr);
export function planLimitsLine(plan) {
  const v = plan.values, yn = (x) => x ? t("نعم", "Yes") : t("لا", "No");
  return [`${t("إعلان شهريًا", "ads/month")}: ${v.monthlyAds}`, `Facebook: ${v.facebookPages}`, `Instagram: ${v.instagramAccounts}`, `TikTok: ${v.tiktokAccounts}`, `${t("المستخدمون", "Users")}: ${v.teamMembers}`, `${t("القوالب", "Templates")}: ${v.templates}`, `${t("هوية مخصصة", "Custom identity")}: ${yn(v.customIdentity)}`, `${t("تقارير الاستفسارات", "Inquiry reports")}: ${yn(v.inquiryReports)}`, `${t("دعم أولوية", "Priority support")}: ${yn(v.prioritySupport)}`].join(" • ");
}
export const planEntitlement = (plan) => ({ planId: plan.id, planName: plan.nameAr, maxAds: Number(plan.values.monthlyAds) || 0, maxUsers: Number(plan.values.teamMembers) || 1, maxFacebookPages: Number(plan.values.facebookPages) || 0, maxInstagramAccounts: Number(plan.values.instagramAccounts) || 0, maxTiktokAccounts: Number(plan.values.tiktokAccounts) || 0, maxTemplates: Number(plan.values.templates) || 0, customIdentity: plan.values.customIdentity === true, inquiryReports: plan.values.inquiryReports === true, prioritySupport: plan.values.prioritySupport === true });

export const LIBRARY_LICENSE = "Rihla Post Original Library — licensed for commercial use in Rihla Post ads";
const LIB = "https://3ardi.github.io/assets/library/";
export const BUILTIN_IMAGES = [
  ["beach","شاطئ مشمس","Sunny beach","شواطئ"],["island","جزيرة استوائية","Tropical island","جزر"],
  ["mountains","جبال خضراء","Green mountains","جبال"],["desert","كثبان صحراوية","Desert dunes","صحراء"],
  ["city","أفق مدينة حديثة","Modern city skyline","مدن"],["oldtown","مدينة قديمة","Old town","مدن تاريخية"],
  ["snow","قمم ثلجية","Snowy peaks","شتاء"],["waterfall","شلال طبيعي","Natural waterfall","طبيعة"],
  ["oasis","واحة نخيل","Palm oasis","واحات"],["harbor","ميناء وقوارب","Harbor and boats","بحر"],
  ["canyon","وادٍ صخري","Rocky canyon","طبيعة"],["aurora","شفق قطبي","Northern lights","شتاء"]
].map(([id,title,titleEn,destination]) => ({ id: "ardi-img-"+id, builtin: true, title, titleEn, destination, url: LIB+id+".svg", license: LIBRARY_LICENSE, source: "Created for Rihla Post (original illustration)", attribution: "Rihla Post", active: true }));
export const BUILTIN_MUSIC = [
  { id:"ardi-music-dawn", title:"نسيم الفجر", titleEn:"Dawn Breeze", bpm:84, wave:"sine", chords:[[261.63,329.63,392],[220,261.63,329.63],[174.61,220,261.63],[196,246.94,293.66]] },
  { id:"ardi-music-voyage", title:"رحلة سعيدة", titleEn:"Happy Voyage", bpm:112, wave:"triangle", chords:[[293.66,369.99,440],[246.94,293.66,369.99],[196,246.94,293.66],[220,277.18,329.63]] },
  { id:"ardi-music-coast", title:"ساحل هادئ", titleEn:"Calm Coast", bpm:72, wave:"sine", chords:[[220,277.18,329.63],[174.61,220,261.63],[196,246.94,329.63],[164.81,220,261.63]] },
  { id:"ardi-music-festival", title:"احتفال السفر", titleEn:"Travel Festival", bpm:126, wave:"square", chords:[[329.63,415.3,493.88],[261.63,329.63,392],[293.66,369.99,440],[246.94,311.13,369.99]] },
  { id:"ardi-music-desert", title:"ليالي الصحراء", titleEn:"Desert Nights", bpm:90, wave:"triangle", chords:[[293.66,349.23,440],[261.63,329.63,392],[233.08,293.66,349.23],[220,261.63,329.63]] },
  { id:"ardi-music-city", title:"أضواء المدينة", titleEn:"City Lights", bpm:104, wave:"sawtooth", chords:[[349.23,440,523.25],[293.66,369.99,440],[261.63,329.63,392],[329.63,392,493.88]] },
  { id:"ardi-music-garden", title:"حديقة صباحية", titleEn:"Morning Garden", bpm:96, wave:"sine", chords:[[392,493.88,587.33],[329.63,392,493.88],[349.23,440,523.25],[293.66,392,440]] },
  { id:"ardi-music-horizon", title:"أفق بعيد", titleEn:"Far Horizon", bpm:78, wave:"triangle", chords:[[196,293.66,392],[174.61,261.63,349.23],[220,329.63,440],[164.81,246.94,329.63]] }
].map((x) => ({ ...x, builtin: true, synth: true, url: "", license: LIBRARY_LICENSE, source: "Composed for Rihla Post (original loop)", attribution: "Rihla Post", active: true }));
export async function loadLibraryConfig() {
  const snap = await F.getDoc(F.doc(db, "config", "library")).catch(() => null);
  const d = snap && snap.exists() ? snap.data() : {};
  return { disabledImages: Array.isArray(d.disabledImages) ? d.disabledImages : [], disabledMusic: Array.isArray(d.disabledMusic) ? d.disabledMusic : [] };
}
