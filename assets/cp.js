import { $, esc, t, en, tsMs, fmtDate, fmtDay, toast, sheet, confirmSheet, authApi, can, audit, ROLES, PERMS, loadPlans, plansToConfig, normalizeDiscountCode, planName, planFeatures, planLimitsLine, planEntitlement, BUILTIN_IMAGES, BUILTIN_MUSIC, loadLibraryConfig, db, doc, collection, getDoc, getDocs, addDoc, updateDoc, setDoc, deleteDoc, writeBatch, serverTimestamp, deleteField, Timestamp, query, where, onSnapshot, orderBy, limit, increment } from "../common.js?v=20270101-7";


const SECTIONS = [
  ["stats", "▦", "الإحصائيات", "Statistics", null],
  ["users", "♙", "المستخدمون والوكالات", "Users and agencies", "users_view"],
  ["requests", "◇", "طلبات الاشتراك", "Subscription requests", "requests"],
  ["plans", "▤", "الباقات", "Plans", "plans"],
  ["methods", "🏦", "طرق الدفع", "Payment methods", "methods"],
  ["support", "☏", "الدعم الفني", "Support", "support"],
  ["ads", "✈", "الإعلانات", "Ads", "ads"],
  ["images", "🖼", "صور الوجهات المرخصة", "Licensed destination images", "images"],
  ["ab", "⚖", "نتائج اختبارات A/B", "A/B test results", "ads"],
  ["admins", "♟", "المشرفون والأدوار", "Admins and roles", "admins"],
  ["logs", "≡", "سجل التدقيق", "Audit log", "logs"],
  ["settings", "⚙", "الإعدادات والموسيقى", "Settings and music", "settings"]
];
let user = null, admin = null, current = "stats";
let data = { users: [], ads: [], requests: [], plans: [], discounts: [], methods: [], supportChats: [], admins: [], clicks: [], logs: [], destinationImages: [], library: { disabledImages: [], disabledMusic: [] } };
const DAY = 864e5;
const roleLabel = (r) => ROLES[r] ? t(ROLES[r].ar, ROLES[r].en) : r || "";
const pill = (on, yes, no) => `<span class="pill ${on ? "ok" : "bad"}">${on ? yes : no}</span>`;

async function mutate(action, target, details, fn) {
  const result = await fn();
  await audit(admin, user, action, target, details || {}).catch(() => toast("Saved, but the audit log entry could not be written.", true));
  return result;
}
async function loadAll() {
  const wanted = [["users", "users_view"], ["ads", "ads"], ["requests", "requests"], ["methods", "methods"], ["supportChats", "support"], ["clicks", "ads"], ["destinationImages", "images"]];
  const names = wanted.filter(([n, perm]) => can(admin, perm) || (n === "users" && can(admin, "users"))).map(([n]) => n);
  wanted.forEach(([n]) => { if (!names.includes(n)) data[n] = []; });
  const snaps = await Promise.all(names.map((n) => getDocs(collection(db, n)).catch(() => ({ docs: [] }))));
  names.forEach((n, i) => { data[n] = snaps[i].docs.map((d) => ({ id: d.id, ...d.data() })); });
  data.plans = await loadPlans(true);
  data.library = await loadLibraryConfig();
  if (can(admin, "plans")) {
    try {
      const cfg = await getDoc(doc(db, "config", "plans"));
      if (!cfg.exists()) await setDoc(doc(db, "config", "plans"), plansToConfig(data.plans, data.plans[0].currency));
      const old = await getDocs(collection(db, "plans"));
      if (!old.empty) { const batch = writeBatch(db); old.docs.forEach((d) => batch.delete(d.ref)); await batch.commit(); }
    } catch {}
  }
  if (can(admin, "plans")) data.discounts = (await getDocs(collection(db, "discountCodes")).catch(() => ({ docs: [] }))).docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.id.localeCompare(b.id));
  else data.discounts = [];
  if (can(admin, "admins")) data.admins = (await getDocs(collection(db, "admins")).catch(() => ({ docs: [] }))).docs.map((d) => ({ id: d.id, ...d.data() }));
  if (can(admin, "logs")) data.logs = (await getDocs(collection(db, "auditLogs")).catch(() => ({ docs: [] }))).docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => tsMs(b.at) - tsMs(a.at)).slice(0, 300);
}
function buildNav() {
  $("sideNav").innerHTML = SECTIONS.filter((s) => !s[4] || can(admin, s[4]) || (s[0] === "users" && can(admin, "users")))
    .map((s) => `<button type="button" data-sec="${s[0]}" class="${s[0] === current ? "on" : ""}">${s[1]} ${t(s[2], s[3])}</button>`).join("");
  document.querySelectorAll("[data-sec]").forEach((b) => b.onclick = () => { current = b.dataset.sec; $("sidebar").classList.remove("open"); render(); });
  $("who").textContent = `${user.email} • ${roleLabel(admin.role)}`;
  $("sideFoot").textContent = t("كل إجراء إداري يُسجَّل في سجل التدقيق.", "Every admin action is audit-logged.");
}
$("hamb").onclick = () => $("sidebar").classList.toggle("open");
$("cpOut").onclick = () => authApi.signOut().then(() => location.reload());
$("cpSignIn").onclick = async () => {
  const email = $("cpEmail").value.trim().toLowerCase(), pw = $("cpPw").value;
  if (!email || !pw) { $("cpMsg").className = "msg err"; $("cpMsg").textContent = "Enter your email and password."; return; }
  const btn = $("cpSignIn"); btn.disabled = true;
  $("cpMsg").className = "msg"; $("cpMsg").textContent = "Signing in…";
  try { await authApi.signIn(email, pw); }
  catch { $("cpMsg").className = "msg err"; $("cpMsg").textContent = "Sign-in failed. Check your details."; }
  finally { btn.disabled = false; }
};
$("cpGoogle").onclick = async () => {
  const btn = $("cpGoogle"); btn.disabled = true;
  $("cpMsg").className = "msg"; $("cpMsg").textContent = "Opening Google sign-in…";
  try { await authApi.signInWithGoogle(); }
  catch { $("cpMsg").className = "msg err"; $("cpMsg").textContent = "Google sign-in failed. Try again."; }
  finally { btn.disabled = false; }
};

function table(headers, rows) {
  return `<section class="card scroll"><table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows || `<tr><td colspan="${headers.length}" class="muted">${t("لا بيانات.", "No data.")}</td></tr>`}</tbody></table></section>`;
}
function searchBar(id, placeholder) {
  return `<div class="actions" style="margin:0 0 16px"><input id="${id}" placeholder="${esc(placeholder)}" style="max-width:340px"></div>`;
}
function bindSearch(id, fn) { const el = $(id); if (el) el.oninput = () => fn(el.value.toLowerCase()); }

function renderStats() {
  const totalClicks = data.ads.reduce((n, a) => n + (a.clicks || 0), 0);
  const pending = data.requests.filter((r) => r.status === "pending").length;
  const openSupport = data.supportChats.filter((s) => (s.unreadAdmin || 0) > 0).length;
  const weekClicks = data.clicks.filter((c) => tsMs(c.at) > Date.now() - 7 * DAY).length;
  const byStatus = {};
  data.ads.forEach((a) => { byStatus[a.status || "scheduled"] = (byStatus[a.status || "scheduled"] || 0) + 1; });
  const byType = {};
  data.ads.forEach((a) => { byType[a.type || "?"] = (byType[a.type || "?"] || 0) + 1; });
  const byTemplate = {};
  data.ads.forEach((a) => { if (a.template) byTemplate[a.template] = (byTemplate[a.template] || 0) + 1; });
  const byPlan = {};
  data.users.forEach((u) => { if (u.planId) byPlan[u.planId] = (byPlan[u.planId] || 0) + 1; });
  const activeSubs = data.users.filter((u) => u.active && tsMs(u.until) > Date.now()).length;
  const expiring = data.users.filter((u) => u.active && tsMs(u.until) > Date.now() && tsMs(u.until) < Date.now() + 7 * DAY).length;
  const revenue = data.requests.filter((r) => r.status === "approved").reduce((n, r) => n + (Number(r.price) || 0), 0);
  const topTemplates = Object.entries(byTemplate).sort((a, b) => b[1] - a[1]).slice(0, 8);
  $("content").innerHTML = `
    <div class="stats">
      ${[[data.users.length, t("الوكالات والمستخدمون", "Agencies and users")], [data.ads.length, t("الإعلانات", "Ads")],
        [totalClicks, t("ضغطات واتساب", "WhatsApp clicks")], [weekClicks, t("استفسارات 7 أيام", "Inquiries, 7 days")],
        [pending, t("طلبات اشتراك معلقة", "Pending subscription requests")], [openSupport, t("رسائل دعم بلا رد", "Unanswered support")],
        [activeSubs, t("اشتراكات سارية", "Active subscriptions")], [expiring, t("تنتهي خلال 7 أيام", "Expiring within 7 days")],
        [revenue, t("إيراد الطلبات المقبولة", "Approved-request revenue")], [BUILTIN_IMAGES.length + data.destinationImages.length + " / " + BUILTIN_MUSIC.length, t("صور / مقاطع المكتبة", "Library images / tracks")]]
        .map(([n, l]) => `<div class="stat"><strong>${esc(n)}</strong><small>${esc(l)}</small></div>`).join("")}
    </div>
    <div class="grid">
      <section class="card"><h2>${t("الإعلانات حسب الحالة", "Ads by status")}</h2><ul class="plain">${Object.entries(byStatus).map(([k, n]) => `<li class="item">${esc(k)} <strong>${n}</strong></li>`).join("") || `<li class="item muted">—</li>`}</ul></section>
      <section class="card"><h2>${t("الإعلانات حسب النوع", "Ads by type")}</h2><ul class="plain">${Object.entries(byType).map(([k, n]) => `<li class="item">${esc(k)} <strong>${n}</strong></li>`).join("") || `<li class="item muted">—</li>`}</ul></section>
    </div>
      <section class="card"><h2>${t("أكثر القوالب استخدامًا", "Most used templates")}</h2><ul class="plain">${topTemplates.map(([k, n]) => `<li class="item">${esc(k)} <strong>${n}</strong></li>`).join("") || `<li class="item muted">—</li>`}</ul></section>
      <section class="card"><h2>${t("المستخدمون حسب الباقة", "Users by plan")}</h2><ul class="plain">${Object.entries(byPlan).map(([k, n]) => `<li class="item">${esc(planName(data.plans.find((x) => x.id === k) || { nameAr: k, nameEn: k }))} <strong>${n}</strong></li>`).join("") || `<li class="item muted">—</li>`}</ul></section>
    </div>
    <div class="actions"><button type="button" class="btn" id="exportBtn">${t("تصدير تقرير المستخدمين CSV", "Export users report CSV")}</button><button type="button" class="btn" id="exportAdsBtn">${t("تصدير تقرير الإعلانات CSV", "Export ads report CSV")}</button></div>`;
  $("exportBtn").onclick = async () => {
    const rows = [["email", "agency", "active", "used", "maxAds", "until"], ...data.users.map((u) => [u.email || "", u.agency || u.name || "", !!u.active, u.used || 0, u.maxAds || 0, u.until ? new Date(tsMs(u.until)).toISOString().slice(0, 10) : ""])];
    const blob = new Blob(["\ufeff" + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "rihla-post-users.csv"; a.click();
    await audit(admin, user, "export_users", "", { count: data.users.length }).catch(() => {});
  };
  $("exportAdsBtn").onclick = async () => {
    const rows = [["destination", "agency", "type", "template", "status", "clicks", "scheduledAt"], ...data.ads.map((a) => { const o = data.users.find((u) => u.id === a.uid) || {}; return [(a.fields || {}).destination || "", o.agency || o.email || a.uid || "", a.type || "", a.template || "", a.status || "", a.clicks || 0, a.scheduledAt ? new Date(tsMs(a.scheduledAt)).toISOString() : ""]; })];
    const blob = new Blob(["\ufeff" + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "rihla-post-ads.csv"; a.click();
    await audit(admin, user, "export_ads", "", { count: data.ads.length }).catch(() => {});
  };
}

function renderUsers(filter) {
  const editable = can(admin, "users");
  const list = data.users.filter((u) => !filter || JSON.stringify(u).toLowerCase().includes(filter));
  $("content").innerHTML = (editable ? `<div class="actions" style="margin:0 0 16px"><button type="button" class="btn accent" id="grantBtn">${t("🎁 منح باقة", "🎁 Grant a package")}</button></div>` : "") + searchBar("uSearch", t("بحث بالبريد أو الوكالة…", "Search email or agency…")) +
    table([t("الوكالة", "Agency"), t("البريد", "Email"), t("مفعّل", "Active"), t("الإعلانات", "Ads"), t("ضغطات واتساب", "WhatsApp clicks"), t("ينتهي", "Ends"), ""],
      list.map((u) => {
        const clicks = data.ads.filter((a) => a.uid === u.id).reduce((n, a) => n + (a.clicks || 0), 0);
        return `<tr><td><strong>${esc(u.agency || u.name || "—")}</strong><div class="small muted">${esc(u.phone || "")}</div></td>
        <td dir="ltr">${esc(u.email || "")}</td><td>${pill(!!u.active && tsMs(u.until) > Date.now(), t("مفعّل", "Active"), t("غير مفعّل", "Inactive"))}</td>
        <td>${u.used || 0} / ${u.maxAds || 0}</td><td>${clicks}</td><td>${fmtDay(u.until)}</td>
        <td>${editable ? `<button type="button" class="btn sm" data-edit-user="${esc(u.id)}">${t("تعديل", "Edit")}</button> <button type="button" class="btn sm" data-notify="${esc(u.id)}">${t("إشعار", "Notify")}</button> <button type="button" class="btn sm dark" data-grant="${esc(u.id)}">${t("منح باقة", "Grant package")}</button>` : ""}</td></tr>`;
      }).join(""));
  bindSearch("uSearch", (q) => { renderUsers(q); const el = $("uSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  document.querySelectorAll("[data-edit-user]").forEach((b) => b.onclick = () => editUser(b.dataset.editUser));
  document.querySelectorAll("[data-notify]").forEach((b) => b.onclick = () => notifyUser(b.dataset.notify));
  document.querySelectorAll("[data-grant]").forEach((b) => b.onclick = () => grantPackage(b.dataset.grant));
  const gb = $("grantBtn"); if (gb) gb.onclick = () => grantPackage("");
}
function grantPackage(userId) {
  const s = sheet(t("منح باقة", "Grant a package"), `
    <label><span>${t("الوكالة / المستخدم", "Agency / user")}</span><select id="gUser">${data.users.map((u) => `<option value="${esc(u.id)}" ${u.id === userId ? "selected" : ""}>${esc(u.agency || u.name || "—")} — ${esc(u.email || "")}</option>`).join("")}</select></label>
    <label><span>${t("الباقة", "Package")}</span><select id="gPlan">${data.plans.map((plan) => `<option value="${esc(plan.id)}">${esc(planName(plan))}${plan.visible ? "" : t(" (مخفية)", " (hidden)")} — ${Number(plan.values.price) === 0 ? t("تجربة مجانية", "Free trial") : `${esc(plan.values.price)} ${esc(plan.currency)}`} • ${esc(planLimitsLine(plan))}</option>`).join("")}</select></label>
    <label><span>${t("المدة", "Duration")}</span><select id="gDays"><option value="30">${t("شهر (30 يومًا)", "1 month (30 days)")}</option><option value="90">${t("3 أشهر (90 يومًا)", "3 months (90 days)")}</option><option value="180">${t("6 أشهر (180 يومًا)", "6 months (180 days)")}</option><option value="365">${t("سنة (365 يومًا)", "1 year (365 days)")}</option></select></label>
    <label><span>${t("أو مدة مخصصة بالأيام", "Or custom duration in days")}</span><input id="gCustom" type="number" min="1" placeholder="30"></label>
    <p class="small muted">${t("تُفعَّل الباقة فورًا بحدودها كاملة، وتُضاف المدة إلى نهاية الاشتراك الحالي إن كان ساريًا، ويُصفَّر عدّاد الإعلانات المستخدمة.", "The package activates immediately with its full limits; the duration extends a current subscription, and the used-ads counter resets.")}</p>
    <div class="actions"><button type="button" class="btn dark" id="gSave">${t("منح وتفعيل الآن", "Grant and activate now")}</button></div>`);
  s.body.querySelector("#gSave").onclick = async () => {
    const uid = s.body.querySelector("#gUser").value;
    const plan = data.plans.find((x) => x.id === s.body.querySelector("#gPlan").value) || data.plans[0];
    const days = Number(s.body.querySelector("#gCustom").value) || Number(s.body.querySelector("#gDays").value) || 30;
    const u = data.users.find((x) => x.id === uid) || {};
    if (!uid || !plan) return toast(t("اختر وكالة وباقة أولًا.", "Choose an agency and a package first."), true);
    const until = Timestamp.fromMillis(Math.max(Date.now(), tsMs(u.until)) + days * DAY);
    try {
      await mutate("grant_package", uid, { plan: plan.id, days, until: until.toMillis() }, async () => {
        const batch = writeBatch(db);
        batch.update(doc(db, "users", uid), { active: true, used: 0, ...planEntitlement(plan), maxAccounts: deleteField(), aiLimit: deleteField(), aiUsed: deleteField(), until });
        batch.set(doc(collection(db, "notifications")), { uid, title: t("تم منحك باقة", "A package was granted to you"), body: planName(plan), read: false, at: serverTimestamp(), from: user.uid });
        await batch.commit();
      });
      s.close(); toast(t("تم منح الباقة وتفعيلها فورًا.", "Package granted and activated immediately.")); await refresh();
    } catch { toast(t("تعذر منح الباقة.", "Could not grant the package."), true); }
  };
}
function editUser(id) {
  const u = data.users.find((x) => x.id === id);
  const s = sheet(t("تعديل وكالة", "Edit agency"), `
    <p class="muted" dir="ltr">${esc(u.email || "")}</p>
    <div class="row"><label><span>${t("الاسم الشخصي", "Personal name")}</span><input id="euName" value="${esc(u.name || "")}"></label>
    <label><span>${t("اسم الوكالة", "Agency name")}</span><input id="euAgency" value="${esc(u.agency || "")}"></label></div>
    <div class="row"><label><span>${t("واتساب", "WhatsApp")}</span><input id="euPhone" dir="ltr" value="${esc(u.phone || "")}"></label>
    <label><span>${t("الدولة والمدينة", "Country and city")}</span><input id="euCity" value="${esc(u.city || "")}"></label></div>
    <label><span>${t("عنوان الوكالة", "Agency address")}</span><input id="euAddress" value="${esc(u.address || "")}"></label>
    <label class="check" style="margin-top:12px"><input type="checkbox" id="euActive" ${u.active ? "checked" : ""}><span>${t("مفعّل", "Active")}</span></label>
    <div class="row">
      <label><span>${t("إضافة أيام من اليوم", "Add days from today")}</span><input id="euDays" type="number" min="0" placeholder="0"></label>
      <label><span>${t("المستخدم من الإعلانات", "Ads used")}</span><input id="euUsed" type="number" min="0" value="${u.used || 0}"></label>
    </div>
    <div class="actions"><button type="button" class="btn dark" id="euSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#euSave").onclick = async () => {
    const patch = { name: s.body.querySelector("#euName").value.trim(), agency: s.body.querySelector("#euAgency").value.trim(), phone: s.body.querySelector("#euPhone").value.replace(/\D/g, ""), city: s.body.querySelector("#euCity").value.trim(), address: s.body.querySelector("#euAddress").value.trim(), active: s.body.querySelector("#euActive").checked, used: Number(s.body.querySelector("#euUsed").value) || 0 };
    const days = Number(s.body.querySelector("#euDays").value) || 0;
    if (days) patch.until = Timestamp.fromMillis(Math.max(Date.now(), tsMs(u.until)) + days * DAY);
    try {
      await mutate("edit_user", id, { ...patch, until: patch.until ? patch.until.toMillis() : undefined }, () => updateDoc(doc(db, "users", id), patch));
      s.close(); toast(t("تم الحفظ.", "Saved.")); await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}
function notifyUser(id) {
  const s = sheet(t("إرسال إشعار", "Send notification"), `
    <label><span>${t("العنوان", "Title")}</span><input id="nTitle"></label>
    <label><span>${t("النص", "Body")}</span><textarea id="nBody" rows="3"></textarea></label>
    <div class="actions"><button type="button" class="btn dark" id="nSend">${t("إرسال", "Send")}</button></div>`);
  s.body.querySelector("#nSend").onclick = async () => {
    const title = s.body.querySelector("#nTitle").value.trim(), body = s.body.querySelector("#nBody").value.trim();
    if (!title) return toast(t("أدخل عنوانًا.", "Enter a title."), true);
    try {
      await mutate("send_notification", id, { title }, () => addDoc(collection(db, "notifications"), { uid: id, title, body, read: false, at: serverTimestamp(), from: user.uid }));
      s.close(); toast(t("أُرسل الإشعار.", "Notification sent."));
    } catch { toast(t("تعذر الإرسال.", "Could not send."), true); }
  };
}

function renderRequests() {
  const list = [...data.requests].sort((a, b) => tsMs(b.createdAt) - tsMs(a.createdAt));
  $("content").innerHTML = table([t("البريد", "Email"), t("الباقة", "Plan"), t("المبلغ", "Amount"), t("الطريقة والمرجع", "Method and reference"), t("الحالة", "Status"), t("التاريخ", "Date"), ""],
    list.map((r) => { const free = Number(r.price) === 0; return `<tr><td dir="ltr">${esc(r.email || "")}</td><td>${esc(r.planName || "")}</td>
      <td>${free ? `<span class="pill ok">${t("تجربة مجانية", "Free trial")}</span>` : `${esc(r.price)} ${esc(r.currency)}`}${r.discountCode ? `<div class="small muted">${esc(r.discountCode)}: ${esc(r.originalPrice)} ← ${esc(r.price)}</div>` : ""}</td><td>${free ? t("بدون تحويل — لا تحقق مطلوب", "No transfer — no verification needed") : `${esc(r.method || "")}<div class="small muted">${esc(r.reference || "")}</div>`}</td>
      <td><span class="pill ${r.status === "approved" ? "ok" : r.status === "rejected" ? "bad" : "warn"}">${esc(r.status || "pending")}</span></td>
      <td>${fmtDate(r.createdAt)}</td>
      <td>${r.status === "pending" ? `<button type="button" class="btn sm dark" data-approve="${esc(r.id)}">${free ? t("تفعيل بنقرة واحدة", "Activate in one click") : t("قبول وتفعيل", "Approve and activate")}</button> <button type="button" class="btn sm danger" data-reject="${esc(r.id)}">${t("رفض", "Reject")}</button>` : ""}</td></tr>`; }).join(""));
  document.querySelectorAll("[data-approve]").forEach((b) => b.onclick = async () => {
    const r = data.requests.find((x) => x.id === b.dataset.approve);
    const free = Number(r.price) === 0;
    const ok = await confirmSheet(free ? t("تفعيل التجربة المجانية", "Activate free trial") : t("قبول طلب اشتراك", "Approve subscription request"),
      free
        ? `<p class="muted">${t("تجربة مجانية: لا تحويل ولا إيصال ولا تحقق من دفع. التفعيل بنقرة واحدة.", "Free trial: no transfer, receipt or payment verification. One-click activation.")}<br><strong dir="ltr">${esc(r.email || "")}</strong> — ${esc(r.planName || "")}</p>`
        : `<p class="muted">${t("تأكد من وصول التحويل البنكي أولًا.", "Verify the bank transfer arrived first.")}<br><strong dir="ltr">${esc(r.email || "")}</strong> — ${esc(r.planName || "")} — ${esc(r.price)} ${esc(r.currency)}${r.discountCode ? ` (${t("كود", "code")} ${esc(r.discountCode)}: ${esc(r.originalPrice)} ← ${esc(r.price)})` : ""}<br>${esc(r.method || "")} • ${esc(r.reference || "")}</p>`,
      free ? t("تفعيل الآن", "Activate now") : t("وصل التحويل، تفعيل", "Transfer received, activate"));
    if (!ok) return;
    const u = data.users.find((x) => x.id === r.uid) || {};
    try {
      await mutate("approve_request", r.id, { uid: r.uid, plan: r.planName, price: r.price, currency: r.currency }, async () => {
        const batch = writeBatch(db);
        const plan = data.plans.find((x) => x.id === r.planId) || data.plans[0];
        batch.update(doc(db, "users", r.uid), { active: true, used: 0, ...planEntitlement(plan), maxAccounts: deleteField(), aiLimit: deleteField(), aiUsed: deleteField(), until: Timestamp.fromMillis(Math.max(Date.now(), tsMs(u.until)) + 30 * DAY) });
        batch.update(doc(db, "requests", r.id), { status: "approved", reviewedBy: user.uid, reviewedAt: serverTimestamp() });
        batch.set(doc(collection(db, "notifications")), { uid: r.uid, title: t("تم تفعيل اشتراكك", "Your subscription is active"), body: r.planName || "", read: false, at: serverTimestamp(), from: user.uid });
        await batch.commit();
      });
      toast(t("تم التفعيل.", "Activated.")); await refresh();
    } catch { toast(t("تعذر التفعيل.", "Could not activate."), true); }
  });
  document.querySelectorAll("[data-reject]").forEach((b) => b.onclick = async () => {
    const r = data.requests.find((x) => x.id === b.dataset.reject);
    const ok = await confirmSheet(t("رفض الطلب", "Reject request"), `<p class="muted">${esc(r.email || "")} — ${esc(r.planName || "")}</p>`, t("نعم، رفض", "Yes, reject"), true);
    if (!ok) return;
    try {
      await mutate("reject_request", r.id, { uid: r.uid }, () => updateDoc(doc(db, "requests", r.id), { status: "rejected", reviewedBy: user.uid, reviewedAt: serverTimestamp() }));
      toast(t("تم الرفض.", "Rejected.")); await refresh();
    } catch { toast(t("تعذر الرفض.", "Could not reject."), true); }
  });
}

async function savePlansConfig(plans, currency, action, target) {
  await mutate(action, target || "config/plans", { plans: plans.map((x) => x.id) }, () =>
    setDoc(doc(db, "config", "plans"), plansToConfig(plans, currency)));
}
function renderPlans() {
  const currency = data.plans[0] ? data.plans[0].currency : "$";
  $("content").innerHTML = `
    <div class="actions" style="margin:0 0 16px"><button type="button" class="btn accent" id="addPlan">${t("＋ باقة جديدة", "＋ New package")}</button></div>
    <p class="small muted">${t("الباقة المخفية لا تظهر في الموقع ولا التطبيق، ويبقى المشتركون الحاليون عليها بحدودهم كما هي، ويمكن منحها يدويًا من المستخدمين.", "A hidden package does not appear on the website or in the app; current subscribers keep it with their limits unchanged, and it can still be granted manually from Users.")}</p>
    <div class="grid2">${data.plans.map((plan) => `
    <section class="card"><h2>${esc(planName(plan))} ${plan.visible ? `<span class="pill ok">${t("ظاهرة", "Visible")}</span>` : `<span class="pill bad">${t("مخفية", "Hidden")}</span>`}</h2>
    <p>${Number(plan.values.price) === 0 ? `<strong>${t("تجربة مجانية", "Free trial")}</strong> <span class="pill ok">${t("مجاني", "Free")}</span>` : `<strong>${esc(plan.values.price)} ${esc(plan.currency)}</strong> ${t("شهريًا", "per month")}`}</p>
    <p class="small">${planFeatures(plan).map(esc).join(" • ")}</p>
    <p class="small muted">${esc(planLimitsLine(plan))}</p>
    <div class="actions"><button type="button" class="btn sm dark" data-edit-plan="${esc(plan.id)}">${t("تعديل", "Edit")}</button>
    <button type="button" class="btn sm" data-toggle-plan="${esc(plan.id)}">${plan.visible ? t("إخفاء", "Hide") : t("إظهار", "Show")}</button>
    ${plan.builtin ? "" : `<button type="button" class="btn sm danger" data-del-plan="${esc(plan.id)}">${t("حذف", "Delete")}</button>`}</div></section>`).join("")}</div>
    <section class="card" style="margin-top:16px"><h2>${t("أكواد الخصم", "Discount codes")}</h2>
    <div class="actions" style="margin:0 0 12px"><button type="button" class="btn dark" id="addDiscount">${t("＋ كود خصم جديد", "＋ New discount code")}</button></div>
    <ul class="plain">${data.discounts.length ? data.discounts.map((d) => {
      const uses = Number(d.usedCount) || 0;
      const value = d.type === "fixed" ? `${esc(d.value)} ${esc(currency)}` : `${esc(d.value)}%`;
      return `<li class="item"><strong dir="ltr">${esc(d.id)}</strong> — ${value} ${d.active ? `<span class="pill ok">${t("مفعّل", "Active")}</span>` : `<span class="pill bad">${t("موقوف", "Off")}</span>`}
      <div class="small muted">${t("ينتهي", "Expires")}: ${d.expiresAt ? fmtDay(d.expiresAt) : "∞"} • ${t("الاستخدامات", "Uses")}: ${uses}/${Number(d.maxUses) > 0 ? esc(d.maxUses) : "∞"} • ${t("الباقات", "Plans")}: ${Array.isArray(d.planIds) && d.planIds.length ? d.planIds.map((id) => esc(planName(data.plans.find((x) => x.id === id) || { nameAr: id, nameEn: id }))).join("، ") : t("الكل", "All")}</div>
      <div class="actions"><button type="button" class="btn sm" data-edit-discount="${esc(d.id)}">${t("تعديل", "Edit")}</button>
      <button type="button" class="btn sm" data-toggle-discount="${esc(d.id)}">${d.active ? t("إيقاف", "Disable") : t("تفعيل", "Enable")}</button>
      <button type="button" class="btn sm danger" data-del-discount="${esc(d.id)}">${t("حذف", "Delete")}</button></div></li>`;
    }).join("") : `<li class="item muted">${t("لا أكواد خصم بعد.", "No discount codes yet.")}</li>`}</ul></section>`;
  $("addPlan").onclick = () => editPlan(null);
  document.querySelectorAll("[data-edit-plan]").forEach((b) => b.onclick = () => editPlan(data.plans.find((x) => x.id === b.dataset.editPlan)));
  document.querySelectorAll("[data-toggle-plan]").forEach((b) => b.onclick = async () => {
    const plan = data.plans.find((x) => x.id === b.dataset.togglePlan);
    const updated = data.plans.map((x) => x.id === plan.id ? { ...x, visible: !x.visible } : x);
    try {
      await savePlansConfig(updated, currency, plan.visible ? "hide_plan" : "show_plan", plan.id);
      toast(plan.visible ? t("أُخفيت الباقة؛ المشتركون الحاليون لم يتأثروا.", "Package hidden; current subscribers are unaffected.") : t("أُظهرت الباقة.", "Package shown."));
      await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  });
  document.querySelectorAll("[data-del-plan]").forEach((b) => b.onclick = async () => {
    const plan = data.plans.find((x) => x.id === b.dataset.delPlan);
    const ok = await confirmSheet(t("حذف باقة", "Delete package"), `<p class="muted">${esc(planName(plan))} — ${t("يبقى المشتركون الحاليون بحدودهم، ولن تظهر الباقة لأي طلب جديد.", "Current subscribers keep their limits; the package will not appear for any new request.")}</p>`, t("نعم، حذف", "Yes, delete"), true);
    if (!ok) return;
    try {
      await savePlansConfig(data.plans.filter((x) => x.id !== plan.id), currency, "delete_plan", plan.id);
      toast(t("حُذفت الباقة.", "Package deleted.")); await refresh();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
  $("addDiscount").onclick = () => editDiscount(null);
  document.querySelectorAll("[data-edit-discount]").forEach((b) => b.onclick = () => editDiscount(data.discounts.find((x) => x.id === b.dataset.editDiscount)));
  document.querySelectorAll("[data-toggle-discount]").forEach((b) => b.onclick = async () => {
    const d = data.discounts.find((x) => x.id === b.dataset.toggleDiscount);
    try {
      await mutate("toggle_discount", d.id, { active: !d.active }, () => updateDoc(doc(db, "discountCodes", d.id), { active: !d.active, updatedAt: serverTimestamp() }));
      await refresh();
    } catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  document.querySelectorAll("[data-del-discount]").forEach((b) => b.onclick = async () => {
    const d = data.discounts.find((x) => x.id === b.dataset.delDiscount);
    const ok = await confirmSheet(t("حذف كود خصم", "Delete discount code"), `<p class="muted" dir="ltr">${esc(d.id)}</p>`, t("نعم، حذف", "Yes, delete"), true);
    if (!ok) return;
    try {
      await mutate("delete_discount", d.id, {}, () => deleteDoc(doc(db, "discountCodes", d.id)));
      await refresh();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
}
function editDiscount(d) {
  const day = (v, fallback) => new Date(tsMs(v) || fallback).toISOString().slice(0, 10);
  const s = sheet(d ? t("تعديل كود خصم", "Edit discount code") : t("كود خصم جديد", "New discount code"), `
    <label><span>${t("الكود (حروف إنجليزية وأرقام)", "Code (letters and numbers)")}</span><input id="dCode" dir="ltr" maxlength="32" value="${esc(d ? d.id : "")}" ${d ? "readonly" : ""}></label>
    <div class="row">
      <label><span>${t("نوع الخصم", "Discount type")}</span><select id="dType"><option value="percent" ${!d || d.type !== "fixed" ? "selected" : ""}>${t("نسبة مئوية %", "Percent %")}</option><option value="fixed" ${d && d.type === "fixed" ? "selected" : ""}>${t("مبلغ ثابت", "Fixed amount")}</option></select></label>
      <label><span>${t("القيمة", "Value")}</span><input id="dValue" type="number" min="0" step="any" value="${esc(d ? d.value : 10)}"></label>
      <label><span>${t("ينتهي في", "Expires on")}</span><input id="dExpires" type="date" value="${day(d && d.expiresAt, Date.now() + 30 * DAY)}"></label>
      <label><span>${t("أقصى مرات استخدام (0 = بلا حد)", "Max uses (0 = unlimited)")}</span><input id="dMaxUses" type="number" min="0" value="${esc(d ? d.maxUses ?? 0 : 0)}"></label>
    </div>
    <h3 style="margin-top:14px">${t("الباقات المشمولة (بدون تحديد = الكل)", "Included packages (none selected = all)")}</h3>
    <div class="row">${data.plans.map((plan) => `<label class="check"><input type="checkbox" data-dplan="${esc(plan.id)}" ${d && Array.isArray(d.planIds) && d.planIds.includes(plan.id) ? "checked" : ""}><span>${esc(planName(plan))}</span></label>`).join("")}</div>
    <label class="check" style="margin-top:14px"><input type="checkbox" id="dActive" ${!d || d.active ? "checked" : ""}><span>${t("مفعّل", "Active")}</span></label>
    <div class="actions"><button type="button" class="btn dark" id="dSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#dSave").onclick = async () => {
    const g = (id) => s.body.querySelector(id);
    const code = normalizeDiscountCode(g("#dCode").value);
    const type = g("#dType").value;
    const value = Number(g("#dValue").value) || 0;
    const expiresAt = g("#dExpires").value ? Timestamp.fromDate(new Date(g("#dExpires").value + "T23:59:59")) : null;
    const maxUses = Math.floor(Number(g("#dMaxUses").value) || 0);
    if (!/^[A-Z0-9_-]{3,32}$/.test(code) || !expiresAt || maxUses < 0
      || (type === "percent" ? value < 1 || value > 100 : value <= 0)) return toast(t("تحقق من الكود والقيم والتاريخ.", "Check the code, values and date."), true);
    const payload = {
      code, type, value, active: g("#dActive").checked, expiresAt, maxUses,
      usedCount: d ? Number(d.usedCount) || 0 : 0,
      planIds: [...s.body.querySelectorAll("[data-dplan]:checked")].map((x) => x.dataset.dplan)
    };
    try {
      await mutate("save_discount", code, { type, value }, async () => {
        if (!d && (await getDoc(doc(db, "discountCodes", code))).exists()) throw new Error("exists");
        await setDoc(doc(db, "discountCodes", code), payload, { merge: true });
      });
      s.close(); toast(t("حُفظ كود الخصم.", "Discount code saved.")); await refresh();
    } catch (e) { toast(e && e.message === "exists" ? t("الكود موجود مسبقًا.", "This code already exists.") : t("تعذر الحفظ.", "Could not save."), true); }
  };
}
function editPlan(plan) {
  const isNew = !plan;
  const base = plan || { id: "", nameAr: "", nameEn: "", featuresAr: [], featuresEn: [], visible: true, order: data.plans.length + 1, currency: data.plans[0] ? data.plans[0].currency : "OMR", values: { price: 0, monthlyAds: 30, facebookPages: 1, instagramAccounts: 1, tiktokAccounts: 1, teamMembers: 1, templates: 3, customIdentity: false, inquiryReports: false, prioritySupport: false } };
  const v = base.values;
  const num = (id, ar, enText, value) => `<label><span>${t(ar, enText)}</span><input id="${id}" type="number" min="0" step="any" value="${esc(value)}"></label>`;
  const check = (id, ar, enText, value) => `<label class="check" style="margin-top:12px"><input type="checkbox" id="${id}" ${value ? "checked" : ""}><span>${t(ar, enText)}</span></label>`;
  const s = sheet(isNew ? t("باقة جديدة", "New package") : t("تعديل باقة", "Edit plan") + " " + planName(base), `
    <div class="row">
      <label><span>${t("الاسم بالعربية", "Arabic name")}</span><input id="pNameAr" value="${esc(base.nameAr)}"></label>
      <label><span>${t("الاسم بالإنجليزية", "English name")}</span><input id="pNameEn" dir="ltr" value="${esc(base.nameEn)}"></label>
      ${num("pPrice", "السعر الشهري", "Monthly price", v.price)}
      <label><span>${t("العملة", "Currency")}</span><input id="pCurrency" value="${esc(base.currency)}"></label>
      ${num("pMonthlyAds", "عدد الإعلانات الشهرية", "Monthly ads", v.monthlyAds)}
      ${num("pFacebookPages", "صفحات فيسبوك", "Facebook pages", v.facebookPages)}
      ${num("pInstagramAccounts", "حسابات إنستغرام", "Instagram accounts", v.instagramAccounts)}
      ${num("pTiktokAccounts", "حسابات تيك توك", "TikTok accounts", v.tiktokAccounts)}
      ${num("pTeamMembers", "عدد المستخدمين", "Team members", v.teamMembers)}
      ${num("pTemplates", "عدد القوالب المتاحة", "Templates available", v.templates)}
      ${num("pOrder", "ترتيب الظهور", "Display order", base.order)}
    </div>
    <p class="small muted">${t("السعر 0 يعني تجربة مجانية: لا طريقة دفع ولا مرجع تحويل ولا إيصال ولا كود خصم، ويُفعَّل الطلب من طلبات الاشتراك بنقرة واحدة دون التحقق من تحويل. حفظ الباقة هنا يكتب السعر في config/plans فيحل محل الافتراضي.", "Price 0 means a free trial: no payment method, transfer reference, receipt or discount code, and the request is activated from Subscription requests in one click with no transfer verification. Saving the plan here writes the price to config/plans, overriding the default.")}</p>
    <label><span>${t("المزايا بالعربية (سطر لكل ميزة)", "Arabic features (one per line)")}</span><textarea id="pFeaturesAr" rows="3">${esc(base.featuresAr.join("\n"))}</textarea></label>
    <label><span>${t("المزايا بالإنجليزية (سطر لكل ميزة)", "English features (one per line)")}</span><textarea id="pFeaturesEn" rows="3" dir="ltr">${esc(base.featuresEn.join("\n"))}</textarea></label>
    ${check("pVisible", "ظاهرة في الموقع والتطبيق", "Visible on website and in app", base.visible)}
    ${check("pCustomIdentity", "هوية بصرية مخصصة", "Custom visual identity", v.customIdentity)}
    ${check("pInquiryReports", "تقارير استفسارات", "Inquiry reports", v.inquiryReports)}
    ${check("pPrioritySupport", "دعم أولوية", "Priority support", v.prioritySupport)}
    <div class="actions"><button type="button" class="btn dark" id="pSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#pSave").onclick = async () => {
    const g = (id) => s.body.querySelector(id);
    const nameAr = g("#pNameAr").value.trim(), nameEn = g("#pNameEn").value.trim();
    const currency = g("#pCurrency").value.trim();
    if (!nameAr || !nameEn || !currency) return toast(t("اكتب الاسمين والعملة.", "Enter both names and the currency."), true);
    let id = base.id;
    if (isNew) {
      id = nameEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "plan";
      if (data.plans.some((x) => x.id === id)) id = id + "-" + Date.now().toString(36);
    }
    const values = {
      price: Number.isFinite(Number(g("#pPrice").value)) ? Math.max(0, Number(g("#pPrice").value)) : 0,
      monthlyAds: Math.floor(Number(g("#pMonthlyAds").value) || 0),
      facebookPages: Math.floor(Number(g("#pFacebookPages").value) || 0),
      instagramAccounts: Math.floor(Number(g("#pInstagramAccounts").value) || 0),
      tiktokAccounts: Math.floor(Number(g("#pTiktokAccounts").value) || 0),
      teamMembers: Math.max(1, Math.floor(Number(g("#pTeamMembers").value) || 1)),
      templates: Math.min(24, Math.floor(Number(g("#pTemplates").value) || 0)),
      customIdentity: g("#pCustomIdentity").checked,
      inquiryReports: g("#pInquiryReports").checked,
      prioritySupport: g("#pPrioritySupport").checked
    };
    const lines = (id2) => g(id2).value.split("\n").map((x) => x.trim()).filter(Boolean);
    const edited = { ...base, id, nameAr, nameEn, currency, values, visible: g("#pVisible").checked, order: Number(g("#pOrder").value) || base.order, featuresAr: lines("#pFeaturesAr"), featuresEn: lines("#pFeaturesEn") };
    const updated = (isNew ? [...data.plans, edited] : data.plans.map((x) => x.id === id ? edited : x)).map((x) => ({ ...x, currency }));
    try {
      await mutate(isNew ? "create_plan" : "save_plans", "config/plans", { plan: id }, async () => {
        await setDoc(doc(db, "config", "plans"), plansToConfig(updated, currency));
        if (!isNew) {
          const users = await getDocs(query(collection(db, "users"), where("planId", "==", id)));
          for (let i = 0; i < users.docs.length; i += 400) {
            const batch = writeBatch(db);
            users.docs.slice(i, i + 400).forEach((d) => batch.update(d.ref, { ...planEntitlement(edited), maxAccounts: deleteField(), aiLimit: deleteField(), aiUsed: deleteField() }));
            await batch.commit();
          }
        }
      });
      s.close(); toast(t("حُفظت الباقة وانعكست فورًا.", "Package saved and applied.")); await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}
function crudSection(kind) {
  const list = data[kind];
  $("content").innerHTML = `<div class="actions" style="margin:0 0 16px"><button type="button" class="btn dark" id="addItem">${t("إضافة", "Add")} ${t("طريقة دفع", "payment method")}</button></div>` +
    table([t("الاسم", "Name"), t("التفاصيل", "Details"), t("مفعّلة", "Active"), ""],
      list.map((x) => `<tr><td><strong>${esc(x.name)}</strong></td><td dir="auto">${esc(x.details || "")}${x.bank ? " • " + esc(x.bank) : ""}${x.iban ? " • IBAN: " + esc(x.iban) : ""}</td><td>${pill(!!x.active, t("مفعّلة", "Active"), t("موقوفة", "Off"))}</td><td>${itemActions(kind, x)}</td></tr>`).join(""));
  $("addItem").onclick = () => editItem(kind, null);
  document.querySelectorAll("[data-edit-item]").forEach((b) => b.onclick = () => editItem(kind, data[kind].find((x) => x.id === b.dataset.editItem)));
  document.querySelectorAll("[data-toggle-item]").forEach((b) => b.onclick = async () => {
    const x = data[kind].find((y) => y.id === b.dataset.toggleItem);
    try {
      await mutate((x.active ? "disable_" : "enable_") + kind.slice(0, -1), x.id, { name: x.name }, () => updateDoc(doc(db, kind, x.id), { active: !x.active }));
      await refresh();
    } catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  document.querySelectorAll("[data-del-item]").forEach((b) => b.onclick = async () => {
    const x = data[kind].find((y) => y.id === b.dataset.delItem);
    const ok = await confirmSheet(t("حذف", "Delete"), `<p class="muted">${esc(x.name)}</p>`, t("نعم، حذف", "Yes, delete"), true);
    if (!ok) return;
    try {
      await mutate("delete_" + kind.slice(0, -1), x.id, { name: x.name }, () => deleteDoc(doc(db, kind, x.id)));
      await refresh();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
}
function itemActions(kind, x) {
  return `<button type="button" class="btn sm" data-edit-item="${esc(x.id)}">${t("تعديل", "Edit")}</button>
    <button type="button" class="btn sm" data-toggle-item="${esc(x.id)}">${x.active ? t("إيقاف", "Disable") : t("تفعيل", "Enable")}</button>
    <button type="button" class="btn sm danger" data-del-item="${esc(x.id)}">${t("حذف", "Delete")}</button>`;
}
function editItem(kind, x) {
  const s = sheet((x ? t("تعديل", "Edit") : t("إضافة", "Add")) + " " + t("طريقة دفع", "payment method"), `
    <label><span>${t("الاسم", "Name")}</span><input id="iName" value="${esc(x ? x.name : "")}" placeholder="${t("تحويل بنكي", "Bank transfer")}"></label>
    <label><span>${t("البنك", "Bank")}</span><input id="iBank" value="${esc(x ? x.bank || "" : "")}"></label>
    <label><span>${t("رقم الحساب", "Account number")}</span><input id="iDetails" dir="ltr" value="${esc(x ? x.details || "" : "")}"></label>
    <label><span>IBAN</span><input id="iIban" dir="ltr" value="${esc(x ? x.iban || "" : "")}"></label>
    <div class="actions"><button type="button" class="btn dark" id="iSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#iSave").onclick = async () => {
    const g = (id) => s.body.querySelector(id).value.trim();
    const payload = { name: g("#iName"), bank: g("#iBank"), details: g("#iDetails"), iban: g("#iIban"), active: x ? !!x.active : true };
    if (!payload.name) return toast(t("أدخل اسمًا.", "Enter a name."), true);
    try {
      await mutate((x ? "edit_" : "add_") + kind.slice(0, -1), x ? x.id : "", { name: payload.name }, () =>
        x ? updateDoc(doc(db, kind, x.id), payload) : addDoc(collection(db, kind), payload));
      s.close(); toast(t("تم الحفظ.", "Saved.")); await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}

let supportChatUnsub = null;
let supportFilter = "all";
function renderSupport(q) {
  if (supportChatUnsub) { supportChatUnsub(); supportChatUnsub = null; }
  const list = [...data.supportChats]
    .filter((s) => supportFilter === "all" || (supportFilter === "unread" ? (s.unreadAdmin || 0) > 0 : supportFilter === "closed" ? s.status === "closed" : s.status !== "closed"))
    .filter((s) => !q || JSON.stringify(s).toLowerCase().includes(q))
    .sort((a, b) => (b.priority === true) - (a.priority === true) || tsMs(b.lastMessageAt) - tsMs(a.lastMessageAt));
  $("content").innerHTML = `<div class="actions" style="margin:0 0 14px">${[["all", t("الكل", "All")], ["unread", t("بلا رد", "Unanswered")], ["open", t("مفتوحة", "Open")], ["closed", t("مغلقة", "Closed")]].map(([k, l]) => `<button type="button" class="btn sm ${supportFilter === k ? "dark" : ""}" data-sup-filter="${k}">${l}</button>`).join("")}</div>`
    + searchBar("supSearch", t("بحث بالاسم أو البريد أو الرسالة…", "Search name, email or message…"))
    + `<section class="card"><ul class="plain">${list.length ? list.map((s) => `<li class="item">
    ${s.priority ? `<span class="pill bad">${t("أولوية", "Priority")}</span> ` : ""}<strong>${esc(s.userName || s.email || s.id)}</strong> <span class="small muted">${fmtDate(s.lastMessageAt)}</span>
    ${s.unreadAdmin ? `<span class="pill warn">${s.unreadAdmin} ${t("غير مقروءة", "unread")}</span>` : ""}
    <p>${esc(s.lastMessage || "")}</p>
    <div class="actions"><button type="button" class="btn sm" data-chat="${esc(s.id)}">${t("فتح المحادثة", "Open chat")}</button>
    ${s.status !== "closed" ? `<button type="button" class="btn sm" data-close-sup="${esc(s.id)}">${t("إغلاق", "Close")}</button>` : `<span class="pill">${t("مغلقة", "Closed")}</span> <button type="button" class="btn sm" data-reopen-sup="${esc(s.id)}">${t("إعادة فتح", "Reopen")}</button>`}</div>
    </li>`).join("") : `<li class="item muted">${t("لا محادثات دعم.", "No support chats.")}</li>`}</ul></section>`;
  document.querySelectorAll("[data-chat]").forEach((b) => b.onclick = () => {
    const chat = data.supportChats.find((x) => x.id === b.dataset.chat);
    const ref = doc(db, "supportChats", chat.id);
    const sh = sheet(t("محادثة الدعم", "Support chat") + " — " + (chat.userName || chat.email || chat.id),
      `<div class="chatbody" id="cpChatBody" style="border-radius:14px"></div>
       <form class="chatform" id="cpChatForm"><input id="cpChatInput" maxlength="1000" placeholder="${t("اكتب ردك…", "Type your reply…")}"><button class="btn dark">${t("إرسال", "Send")}</button></form>`);
    supportChatUnsub = onSnapshot(query(collection(ref, "messages"), orderBy("createdAt", "desc"), limit(200)), (snap) => {
      const body = sh.body.querySelector("#cpChatBody");
      if (!body) return;
      body.innerHTML = snap.docs.map((d) => { const m = d.data(); return `<div class="msg ${m.fromAdmin ? "me" : "them"}">${/^data:image\/jpeg;base64,/.test(m.image || "") ? `<img src="${m.image}" alt="" style="max-width:100%;border-radius:8px;display:block">` : ""}${esc(m.text || "")}<small>${m.createdAt ? fmtDate(m.createdAt) : ""}</small></div>`; }).join("") || `<p class="cnone">${t("لا رسائل بعد.", "No messages yet.")}</p>`;
      updateDoc(ref, { unreadAdmin: 0 }).catch(() => {});
    });
    sh.body.querySelector("#cpChatForm").onsubmit = async (e) => {
      e.preventDefault();
      const reply = sh.body.querySelector("#cpChatInput").value.trim();
      if (!reply) return;
      try {
        await mutate("support_reply", chat.id, {}, async () => {
          const batch = writeBatch(db);
          batch.set(doc(collection(ref, "messages")), { senderId: user.uid, fromAdmin: true, adminName: t("الدعم الفني", "Support"), text: reply, createdAt: serverTimestamp() });
          batch.set(ref, { lastMessage: reply.slice(0, 300), lastFrom: "admin", lastMessageAt: serverTimestamp(), status: "open", unreadUser: increment(1), unreadAdmin: 0 }, { merge: true });
          await batch.commit();
        });
        sh.body.querySelector("#cpChatInput").value = "";
      } catch { toast(t("تعذر الإرسال.", "Could not send."), true); }
    };
  });
  document.querySelectorAll("[data-sup-filter]").forEach((b) => b.onclick = () => { supportFilter = b.dataset.supFilter; renderSupport(""); });
  bindSearch("supSearch", (v) => { renderSupport(v); const el = $("supSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  document.querySelectorAll("[data-reopen-sup]").forEach((b) => b.onclick = async () => {
    try { await mutate("support_reopen", b.dataset.reopenSup, {}, () => updateDoc(doc(db, "supportChats", b.dataset.reopenSup), { status: "open" })); await refresh(); }
    catch { toast(t("تعذرت إعادة الفتح.", "Could not reopen."), true); }
  });
  document.querySelectorAll("[data-close-sup]").forEach((b) => b.onclick = async () => {
    try {
      await mutate("support_close", b.dataset.closeSup, {}, () => updateDoc(doc(db, "supportChats", b.dataset.closeSup), { status: "closed" }));
      await refresh();
    } catch { toast(t("تعذر الإغلاق.", "Could not close."), true); }
  });
}

function renderAds(filter) {
  const list = data.ads.filter((a) => !filter || JSON.stringify(a).toLowerCase().includes(filter));
  $("content").innerHTML = searchBar("aSearch", t("بحث في الإعلانات…", "Search ads…")) +
    table([t("الوجهة", "Destination"), t("الوكالة", "Agency"), t("النوع والقالب", "Type and template"), t("الحالة", "Status"), t("المجدول", "Scheduled"), t("ضغطات واتساب", "WhatsApp clicks"), ""],
      list.map((a) => {
        const owner = data.users.find((u) => u.id === a.uid) || {};
        return `<tr><td><strong>${esc((a.fields || {}).destination || a.dest || a.type || a.id)}</strong><div class="small muted">${a.fields && a.fields.price ? esc(a.fields.price) + " " + esc(a.fields.currency || "") : ""}</div></td>
        <td>${esc(owner.agency || owner.email || a.uid)}</td><td>${esc(a.type || "")} • ${esc(a.template || "")}</td>
        <td><span class="pill info">${esc(a.status || "scheduled")}</span></td><td>${fmtDate(a.scheduledAt)}</td><td>${a.clicks || 0}</td>
        <td><button type="button" class="btn sm" data-view-ad="${esc(a.id)}">${t("عرض", "View")}</button>
        ${a.status === "scheduled" ? `<button type="button" class="btn sm" data-cancel-ad="${esc(a.id)}">${t("إلغاء الجدولة", "Cancel schedule")}</button>` : ""}
        <button type="button" class="btn sm danger" data-del-ad="${esc(a.id)}">${t("حذف", "Delete")}</button></td></tr>`;
      }).join(""));
  bindSearch("aSearch", (q) => { renderAds(q); const el = $("aSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  document.querySelectorAll("[data-view-ad]").forEach((b) => b.onclick = () => {
    const a = data.ads.find((x) => x.id === b.dataset.viewAd);
    sheet(t("تفاصيل الإعلان", "Ad details"), `
      ${a.imageUrl ? `<img src="${esc(a.imageUrl)}" alt="" style="border-radius:16px;margin-bottom:12px">` : ""}
      <p><strong>${esc((a.fields || {}).destination || a.type || a.id)}</strong> • ${esc(a.type || "")} • ${esc(a.template || "")} • ${esc(a.status || "")}${a.language ? " • " + esc(a.language) : ""}${a.fields && a.fields.price ? " • " + esc(a.fields.price) + " " + esc(a.fields.currency || "") : ""}</p>
      <p class="small muted">${t("أُنشئ", "Created")} ${fmtDate(a.createdAt)} • ${t("المجدول", "Scheduled")} ${fmtDate(a.scheduledAt)} • ${t("ضغطات واتساب", "WhatsApp clicks")} ${a.clicks || 0}</p>
      <h3 style="margin-top:14px">${t("نص الإعلان", "Ad caption")}</h3><p style="white-space:pre-wrap" dir="${a.language === "en" ? "ltr" : "auto"}">${esc(a.caption || (a.language === "en" ? a.captionEn : a.captionAr) || a.captionAr || a.captionEn || a.text || "")}</p>
      <p class="small muted">${esc(a.hashtags || "")}</p>
      ${a.videoUrl ? `<div class="actions"><a class="btn sm" target="_blank" rel="noopener" href="${esc(a.videoUrl)}">${t("الفيديو", "Video")}</a></div>` : ""}`);
  });
  document.querySelectorAll("[data-cancel-ad]").forEach((b) => b.onclick = async () => {
    const ok = await confirmSheet(t("إلغاء جدولة إعلان", "Cancel ad schedule"), `<p class="muted">${esc(b.dataset.cancelAd)}</p>`, t("نعم، إلغاء", "Yes, cancel"), true);
    if (!ok) return;
    try {
      await mutate("cancel_ad", b.dataset.cancelAd, {}, () => updateDoc(doc(db, "ads", b.dataset.cancelAd), { status: "cancelled", scheduledAt: null, updatedAt: serverTimestamp() }));
      await refresh();
    } catch { toast(t("تعذر الإلغاء.", "Could not cancel."), true); }
  });
  document.querySelectorAll("[data-del-ad]").forEach((b) => b.onclick = async () => {
    const ok = await confirmSheet(t("حذف إعلان نهائيًا", "Delete ad permanently"), `<p class="muted">${esc(b.dataset.delAd)}</p>`, t("نعم، حذف", "Yes, delete"), true);
    if (!ok) return;
    try {
      await mutate("delete_ad", b.dataset.delAd, {}, () => deleteDoc(doc(db, "ads", b.dataset.delAd)));
      await refresh();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
}

function renderAdmins() {
  $("content").innerHTML = `<div class="notice">${t("المشرف يُعرَّف بمعرّف حسابه (UID) في admins. المالك والمشرف العام لهما كل الصلاحيات تلقائيًا، والمالك لا يُحذف ولا يُعدَّل.", "An admin is defined by their account UID in admins. The owner and super admins have all permissions automatically; the owner cannot be edited or removed. Other roles grant default permissions that can be customized per admin.")}</div>
    <div class="actions" style="margin:0 0 16px"><button type="button" class="btn dark" id="addAdmin">${t("إضافة مشرف", "Add admin")}</button></div>` +
    table([t("الاسم", "Name"), t("البريد", "Email"), t("الدور", "Role"), t("الصلاحيات", "Permissions"), t("مفعّل", "Active"), ""],
      data.admins.map((a) => `<tr><td><strong>${esc(a.name || "—")}</strong><div class="small muted" dir="ltr">${esc(a.id)}</div></td>
        <td dir="ltr">${esc(a.email || "")}</td><td><span class="pill info">${esc(roleLabel(a.role))}</span></td>
        <td class="small">${esc(a.role === "owner" || a.role === "super" ? t("الكل", "All") : (Array.isArray(a.permissions) && a.permissions.length ? a.permissions : (ROLES[a.role] || {}).perms || []).join(", "))}</td>
        <td>${pill(a.active !== false, t("مفعّل", "Active"), t("موقوف", "Off"))}</td>
        <td>${a.role === "owner" ? `<span class="pill info">${t("المالك", "Owner")}</span>` : `<button type="button" class="btn sm" data-edit-admin="${esc(a.id)}">${t("تعديل", "Edit")}</button>
        ${a.id !== user.uid ? `<button type="button" class="btn sm danger" data-del-admin="${esc(a.id)}">${t("إزالة", "Remove")}</button>` : ""}`}</td></tr>`).join(""));
  $("addAdmin").onclick = () => editAdmin(null);
  document.querySelectorAll("[data-edit-admin]").forEach((b) => b.onclick = () => editAdmin(data.admins.find((a) => a.id === b.dataset.editAdmin)));
  document.querySelectorAll("[data-del-admin]").forEach((b) => b.onclick = async () => {
    const a = data.admins.find((x) => x.id === b.dataset.delAdmin);
    if (a.role === "owner") return toast("The owner cannot be removed.", true);
    const ok = await confirmSheet(t("إزالة مشرف", "Remove admin"), `<p class="muted">${esc(a.name || a.email || a.id)}</p>`, t("نعم، إزالة", "Yes, remove"), true);
    if (!ok) return;
    try {
      await mutate("remove_admin", a.id, { email: a.email || "", role: a.role || "" }, () => deleteDoc(doc(db, "admins", a.id)));
      await refresh();
    } catch { toast(t("تعذرت الإزالة.", "Could not remove."), true); }
  });
}
function editAdmin(a) { if (a?.role === 'owner') { toast(t('لا يمكن تعديل المالك.', 'Owner cannot be edited.'), true); return; }
  const perms = a && Array.isArray(a.permissions) ? a.permissions : [];
  const s = sheet(a ? t("تعديل مشرف", "Edit admin") : t("إضافة مشرف", "Add admin"), `
    <label><span>UID</span><input id="adUid" dir="ltr" value="${esc(a ? a.id : "")}" ${a ? "readonly" : ""}></label>
    <label><span>${t("الاسم", "Name")}</span><input id="adName" value="${esc(a ? a.name || "" : "")}"></label>
    <label><span>${t("البريد", "Email")}</span><input id="adEmail" type="email" dir="ltr" value="${esc(a ? a.email || "" : "")}"></label>
    <label><span>${t("الدور", "Role")}</span><select id="adRole">${Object.keys(ROLES).filter((r) => r !== "owner" || admin.role === "owner").map((r) => `<option value="${r}" ${a && a.role === r ? "selected" : ""}>${roleLabel(r)}</option>`).join("")}</select></label>
    <h3 style="margin-top:16px">${t("صلاحيات مخصصة (تتجاوز افتراضيات الدور عند اختيار أي منها)", "Custom permissions (override role defaults when any are chosen)")}</h3>
    <div class="row">${PERMS.map((p) => `<label class="check"><input type="checkbox" data-perm="${p}" ${perms.includes(p) ? "checked" : ""}><span dir="ltr">${p}</span></label>`).join("")}</div>
    <label class="check" style="margin-top:14px"><input type="checkbox" id="adActive" ${!a || a.active !== false ? "checked" : ""}><span>${t("مفعّل", "Active")}</span></label>
    <div class="actions"><button type="button" class="btn dark" id="adSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#adSave").onclick = async () => {
    const uid = s.body.querySelector("#adUid").value.trim();
    if (!uid) return toast(t("أدخل UID المشرف.", "Enter the admin UID."), true);
    if (s.body.querySelector("#adRole").value === "owner" && admin.role !== "owner") return toast("Only the owner can assign the owner role.", true);
    const payload = {
      name: s.body.querySelector("#adName").value.trim(),
      email: s.body.querySelector("#adEmail").value.trim().toLowerCase(),
      role: s.body.querySelector("#adRole").value,
      permissions: ['owner','super'].includes(s.body.querySelector("#adRole").value) ? deleteField() : [...s.body.querySelectorAll("[data-perm]:checked")].map(x => x.dataset.perm),
      active: s.body.querySelector("#adActive").checked,
      updatedAt: serverTimestamp()
    };
    try {
      await mutate(a ? "edit_admin" : "add_admin", uid, { role: payload.role, permissions: payload.permissions, active: payload.active },
        () => setDoc(doc(db, "admins", uid), payload, { merge: true }));
      s.close(); toast(t("تم الحفظ.", "Saved.")); await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}

function renderLogs() {
  $("content").innerHTML = table([t("الوقت", "Time"), t("المشرف", "Admin"), t("الدور", "Role"), t("الإجراء", "Action"), t("الهدف", "Target"), t("التفاصيل", "Details")],
    data.logs.map((l) => `<tr><td>${fmtDate(l.at)}</td><td dir="ltr">${esc(l.adminEmail || l.adminUid || "")}</td><td>${esc(roleLabel(l.role))}</td>
      <td dir="ltr"><strong>${esc(l.action || "")}</strong></td><td dir="ltr" class="small">${esc(l.target || "")}</td>
      <td class="small" dir="ltr">${esc(JSON.stringify(l.details || {}))}</td></tr>`).join(""));
}

async function renderUpdateGate() {
  const el = id => document.getElementById(id);
  let c = {};
  try { const snap = await getDoc(doc(db, 'config', 'app')); if (snap.exists()) c = snap.data(); } catch {}
  const v = (k, d) => esc(c[k] ?? d);
  el('content').insertAdjacentHTML('beforeend', '<section class="card"><h2>' + t('تحديث التطبيق', 'App update') + '</h2>' +
    '<label><span>' + t('تفعيل بوابة التحديث', 'Enable update gate') + '</span><input id="ugEnabled" type="checkbox"' + (c.enabled === true ? ' checked' : '') + '></label>' +
    '<label><span>' + t('تحديث إجباري', 'Force update') + '</span><input id="ugForce" type="checkbox"' + (c.forceUpdate ? ' checked' : '') + '></label>' +
    '<div class="row"><label><span>' + t('أدنى إصدار', 'Minimum version') + '</span><input id="ugMinVersion" dir="ltr" value="' + v('minVersion', '2027.01.01') + '"></label>' +
    '<label><span>' + t('أدنى رقم بناء', 'Minimum build') + '</span><input id="ugMinBuild" type="number" dir="ltr" value="' + v('minBuild', '20270101') + '"></label></div>' +
    '<div class="row"><label><span>' + t('أحدث إصدار', 'Latest version') + '</span><input id="ugLatestVersion" dir="ltr" value="' + v('latestVersion', '2027.01.01') + '"></label>' +
    '<label><span>' + t('أحدث رقم بناء', 'Latest build') + '</span><input id="ugLatestBuild" type="number" dir="ltr" value="' + v('latestBuild', '20270101') + '"></label></div>' +
    '<label><span>' + t('رسالة التحديث بالعربية', 'Update message Arabic') + '</span><input id="ugMessageAr" value="' + v('updateMessageAr', '') + '"></label>' +
    '<label><span>' + t('رسالة التحديث بالإنجليزية', 'Update message English') + '</span><input id="ugMessageEn" dir="ltr" value="' + v('updateMessageEn', '') + '"></label>' +
    '<label><span>' + t('رابط تحميل التطبيق (Google Play)', 'App download link (Google Play)') + '</span><input id="ugStoreUrl" dir="ltr" value="' + v('playStoreUrl', 'https://play.google.com/store/apps/details?id=com.mz.ardi') + '"></label>' +
    '<div class="actions"><button type="button" class="btn dark" id="saveUpdateGate">' + t('حفظ', 'Save') + '</button></div></section>');
  el('saveUpdateGate').onclick = async () => {
    const payload = { enabled: el('ugEnabled').checked, forceUpdate: el('ugForce').checked, minVersion: el('ugMinVersion').value.trim(), minBuild: Number(el('ugMinBuild').value) || 0, latestVersion: el('ugLatestVersion').value.trim(), latestBuild: Number(el('ugLatestBuild').value) || 0, updateMessageAr: el('ugMessageAr').value.trim(), updateMessageEn: el('ugMessageEn').value.trim(), playStoreUrl: el('ugStoreUrl').value.trim(), updatedAt: serverTimestamp() };
    try { await mutate('save_app_update', 'config/app', payload, () => setDoc(doc(db, 'config', 'app'), payload, { merge: true })); toast(t('تم الحفظ.', 'Saved.')); } catch { toast(t('تعذر الحفظ.', 'Could not save.'), true); }
  };
}
async function renderSettings() {
  let tracks = [], aiLimit = ""; var announcement = {}, supportContact = {};
  try {
    const snap = await getDocs(collection(db, "musicTracks"));
    tracks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const ai = await getDoc(doc(db, "config", "ai"));
    if (ai.exists()) aiLimit = ai.data().dailyCaptionLimit ?? "";
    const sup = await getDoc(doc(db, "config", "support")).catch(() => null);
    var supportContact = sup && sup.exists() ? sup.data() : {};
    const ann = await getDoc(doc(db, "config", "announcement")).catch(() => null);
    var announcement = ann && ann.exists() ? ann.data() : {};
  } catch {}
  $("content").innerHTML = `
    <section class="card"><h2>${t("إعلان عام للمستخدمين", "Announcement for users")}</h2>
    <p class="muted small">${t("يظهر شريطًا أعلى الموقع (والتطبيق عند قراءته نفس الإعداد)، ويمكن إرساله أيضًا إشعارًا لكل الوكالات.", "Shows as a banner at the top of the website (and in the app when it reads the same config); it can also be sent as a notification to all agencies.")}</p>
    <label class="check"><input type="checkbox" id="annEnabled" ${announcement.enabled === true ? "checked" : ""}><span>${t("إظهار الإعلان", "Show announcement")}</span></label>
    <div class="row"><label><span>${t("العنوان بالعربية", "Arabic title")}</span><input id="annTitleAr" value="${esc(announcement.titleAr || "")}"></label>
    <label><span>${t("العنوان بالإنجليزية", "English title")}</span><input id="annTitleEn" dir="ltr" value="${esc(announcement.titleEn || "")}"></label></div>
    <div class="row"><label><span>${t("النص بالعربية", "Arabic body")}</span><input id="annBodyAr" value="${esc(announcement.bodyAr || "")}"></label>
    <label><span>${t("النص بالإنجليزية", "English body")}</span><input id="annBodyEn" dir="ltr" value="${esc(announcement.bodyEn || "")}"></label></div>
    <div class="row"><label><span>${t("رابط اختياري", "Optional link")}</span><input id="annLink" dir="ltr" placeholder="https://…" value="${esc(announcement.linkUrl || "")}"></label>
    <label><span>${t("نص الرابط بالعربية / بالإنجليزية", "Link label Arabic / English")}</span><input id="annLinkAr" value="${esc(announcement.linkLabelAr || "")}"><input id="annLinkEn" dir="ltr" value="${esc(announcement.linkLabelEn || "")}" style="margin-top:8px"></label></div>
    <div class="actions"><button type="button" class="btn dark" id="saveAnnouncement">${t("حفظ الإعلان", "Save announcement")}</button>
    <button type="button" class="btn" id="broadcastAnnouncement">${t("إرساله إشعارًا لكل الوكالات", "Send as notification to all agencies")}</button></div></section>
    <section class="card"><h2>${t("مكتبة الموسيقى المرخصة", "Licensed music library")}</h2>
    <p class="muted small">${t("أضف فقط مقاطع تملك ترخيص استخدام تجاري لها. يظهر اسم الترخيص للمستخدمين بجانب كل مقطع. لا تُرفع أي مقاطع غير مرخصة مع الموقع.", "Add only tracks you hold a commercial-use license for. The license name is shown to users beside each track. No unlicensed tracks are bundled with the site.")}</p>
    <ul class="plain">${tracks.length ? tracks.map((x, i) => `<li class="item"><strong>${esc(x.title || x.id)}</strong> — ${esc(x.license || "")}<div class="small muted" dir="ltr">${esc(x.url || "")}</div>
      <div class="actions"><button type="button" class="btn sm" data-edit-track="${i}">${t("تعديل", "Edit")}</button><button type="button" class="btn sm" data-toggle-track="${i}">${x.active === false ? t("إظهار", "Show") : t("إخفاء", "Hide")}</button><button type="button" class="btn sm danger" data-del-track="${i}">${t("حذف", "Delete")}</button></div></li>`).join("") : `<li class="item muted">${t("لا مقاطع مضافة بعد.", "No added tracks yet.")}</li>`}</ul>
    <h3 style="margin-top:18px">${t("مقاطع Rihla Post الأصلية", "Rihla Post original tracks")} (${BUILTIN_MUSIC.length})</h3>
    <p class="muted small">${t("مقاطع مؤلفة خصيصًا لـRihla Post ومرخصة للاستخدام التجاري في إعلانات الوكالات. الإخفاء يزيلها من مكتبة المستخدمين فورًا.", "Tracks composed for Rihla Post, licensed for commercial use in agency ads. Hiding removes them from the user library immediately.")}</p>
    <ul class="plain">${BUILTIN_MUSIC.map((x) => { const hidden = data.library.disabledMusic.includes(x.id); return `<li class="item ${hidden ? "dim" : ""}"><strong>${esc(en() ? x.titleEn : x.title)}</strong> — ${esc(x.license)}<div class="small muted">${esc(x.source)}</div><div class="actions"><button type="button" class="btn sm" data-toggle-builtin-music="${esc(x.id)}">${hidden ? t("إظهار", "Show") : t("إخفاء", "Hide")}</button></div></li>`; }).join("")}</ul>
    <div class="row">
      <label><span>${t("عنوان المقطع", "Track title")}</span><input id="trTitle"></label>
      <label><span>${t("الترخيص", "License")}</span><input id="trLicense" placeholder="CC BY 4.0 / Pixabay License"></label>
    </div>
    <label><span>${t("رابط الملف الصوتي", "Audio file URL")}</span><input id="trUrl" dir="ltr" placeholder="https://…"></label>
    <label><span>${t("نسب العمل (إن اشترطه الترخيص)", "Attribution (if the license requires it)")}</span><input id="trAttr"></label>
    <div class="actions"><button type="button" class="btn dark" id="addTrack">${t("إضافة مقطع مرخص", "Add licensed track")}</button></div></section>
    <section class="card"><h2>${t("حد توليد النص بالذكاء الاصطناعي", "AI caption limit")}</h2>
    <label><span>${t("الحد اليومي لكل وكالة", "Daily limit per agency")}</span><input id="aiLimit" type="number" min="0" value="${esc(aiLimit)}"></label>
    <div class="actions"><button type="button" class="btn dark" id="saveAi">${t("حفظ", "Save")}</button></div>
    <p class="small muted">${t("يُطبَّق الحد في دالة generateCaption على الخادم ويُعرض للمستخدم استخدامه الحالي.", "The limit is enforced in the generateCaption server function and current usage is shown to the user.")}</p></section>
    <section class="card"><h2>${t("بيانات تواصل الدعم", "Support contact details")}</h2>
    <div class="row"><label><span>${t("واتساب", "WhatsApp")}</span><input id="supWhatsapp" dir="ltr" value="${esc(supportContact.whatsapp || "")}"></label>
    <label><span>${t("الهاتف", "Phone")}</span><input id="supPhone" dir="ltr" value="${esc(supportContact.phone || "")}"></label></div>
    <div class="row"><label><span>${t("البريد الإلكتروني", "Email")}</span><input id="supEmail" dir="ltr" value="${esc(supportContact.email || "")}"></label>
    <label><span>${t("تيليجرام", "Telegram")}</span><input id="supTelegram" dir="ltr" value="${esc(supportContact.telegram || "")}"></label></div>
    <label><span>${t("فيسبوك", "Facebook")}</span><input id="supFacebook" dir="ltr" value="${esc(supportContact.facebook || "")}"></label>
    <div class="row"><label><span>${t("ساعات العمل", "Working hours")}</span><input id="supHours" value="${esc(supportContact.hours || "")}"></label>
    <label><span>${t("ملاحظة", "Note")}</span><input id="supNote" value="${esc(supportContact.note || "")}"></label></div>
    <label class="check"><input type="checkbox" id="supChat" ${supportContact.chatEnabled !== false ? "checked" : ""}><span>${t("تفعيل محادثة المشرف", "Enable admin chat")}</span></label>
    <div class="actions"><button type="button" class="btn dark" id="saveSupportContact">${t("حفظ", "Save")}</button></div></section>`;
  $("addTrack").onclick = async () => {
    const title = $("trTitle").value.trim(), license = $("trLicense").value.trim(), url = $("trUrl").value.trim();
    if (!title || !license || !url.startsWith("https://")) return toast(t("أكمل العنوان والترخيص ورابط https.", "Fill title, license and an https URL."), true);
    const track = { id: "track_" + Date.now().toString(36), title, license, url, attribution: $("trAttr").value.trim() };
    try {
      await mutate("add_music_track", track.id, { title, license }, () => setDoc(doc(db, "musicTracks", track.id), { ...track, active: true, updatedAt: serverTimestamp() }));
      toast(t("أُضيف المقطع.", "Track added.")); renderSettings();
    } catch { toast(t("تعذرت الإضافة.", "Could not add."), true); }
  };
  document.querySelectorAll("[data-del-track]").forEach((b) => b.onclick = async () => {
    const track = tracks[Number(b.dataset.delTrack)];
    try {
      await mutate("delete_music_track", track.id || "", {}, () => deleteDoc(doc(db, "musicTracks", track.id)));
      renderSettings();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
  $("saveSupportContact").onclick = async () => {
    const payload = { whatsapp: $("supWhatsapp").value.trim(), phone: $("supPhone").value.trim(), email: $("supEmail").value.trim(), telegram: $("supTelegram").value.trim(), facebook: $("supFacebook").value.trim(), hours: $("supHours").value.trim(), note: $("supNote").value.trim(), chatEnabled: $("supChat").checked, updatedAt: serverTimestamp() };
    try { await mutate("save_support_contact", "config/support", {}, () => setDoc(doc(db, "config", "support"), payload, { merge: true })); toast(t("تم الحفظ.", "Saved.")); }
    catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
  document.querySelectorAll("[data-toggle-builtin-music]").forEach((b) => b.onclick = async () => {
    const id = b.dataset.toggleBuiltinMusic;
    const next = data.library.disabledMusic.includes(id) ? data.library.disabledMusic.filter((x) => x !== id) : [...data.library.disabledMusic, id];
    try { await mutate("toggle_builtin_music", id, { hidden: next.includes(id) }, () => setDoc(doc(db, "config", "library"), { disabledMusic: next, updatedAt: serverTimestamp() }, { merge: true })); data.library.disabledMusic = next; renderSettings(); }
    catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  document.querySelectorAll("[data-toggle-track]").forEach((b) => b.onclick = async () => {
    const track = tracks[Number(b.dataset.toggleTrack)];
    try { await mutate("toggle_music_track", track.id, { active: track.active === false }, () => updateDoc(doc(db, "musicTracks", track.id), { active: track.active === false, updatedAt: serverTimestamp() })); renderSettings(); }
    catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  document.querySelectorAll("[data-edit-track]").forEach((b) => b.onclick = () => {
    const track = tracks[Number(b.dataset.editTrack)];
    const s = sheet(t("تعديل مقطع مرخص", "Edit licensed track"), `
      <label><span>${t("عنوان المقطع", "Track title")}</span><input id="etTitle" value="${esc(track.title || "")}"></label>
      <label><span>${t("الترخيص", "License")}</span><input id="etLicense" value="${esc(track.license || "")}"></label>
      <label><span>${t("رابط الملف الصوتي", "Audio file URL")}</span><input id="etUrl" dir="ltr" value="${esc(track.url || "")}"></label>
      <label><span>${t("نسب العمل", "Attribution")}</span><input id="etAttr" value="${esc(track.attribution || "")}"></label>
      <label class="check" style="margin-top:12px"><input type="checkbox" id="etActive" ${track.active !== false ? "checked" : ""}><span>${t("مفعّل في المكتبة", "Active in library")}</span></label>
      <div class="actions"><button type="button" class="btn dark" id="etSave">${t("حفظ", "Save")}</button></div>`);
    s.body.querySelector("#etSave").onclick = async () => {
      const g = (id) => s.body.querySelector(id).value.trim();
      if (!g("#etTitle") || !g("#etLicense") || !g("#etUrl").startsWith("https://")) return toast(t("أكمل العنوان والترخيص ورابط https.", "Fill title, license and an https URL."), true);
      try {
        await mutate("edit_music_track", track.id, { title: g("#etTitle"), license: g("#etLicense") }, () => updateDoc(doc(db, "musicTracks", track.id), { title: g("#etTitle"), license: g("#etLicense"), url: g("#etUrl"), attribution: g("#etAttr"), active: s.body.querySelector("#etActive").checked, updatedAt: serverTimestamp() }));
        s.close(); toast(t("تم الحفظ.", "Saved.")); renderSettings();
      } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
    };
  });
  const annPayload = () => ({ enabled: $("annEnabled").checked, titleAr: $("annTitleAr").value.trim(), titleEn: $("annTitleEn").value.trim(), bodyAr: $("annBodyAr").value.trim(), bodyEn: $("annBodyEn").value.trim(), linkUrl: $("annLink").value.trim(), linkLabelAr: $("annLinkAr").value.trim(), linkLabelEn: $("annLinkEn").value.trim(), updatedAt: serverTimestamp() });
  $("saveAnnouncement").onclick = async () => {
    try { await mutate("save_announcement", "config/announcement", { enabled: $("annEnabled").checked }, () => setDoc(doc(db, "config", "announcement"), annPayload(), { merge: true })); toast(t("تم الحفظ.", "Saved.")); }
    catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
  $("broadcastAnnouncement").onclick = async () => {
    const a = annPayload();
    if (!a.titleAr && !a.titleEn) return toast(t("أدخل عنوان الإعلان أولًا.", "Enter an announcement title first."), true);
    const ok = await confirmSheet(t("إرسال إشعار لكل الوكالات", "Notify all agencies"), `<p class="muted">${esc(a.titleAr || a.titleEn)} — ${data.users.length} ${t("وكالة", "agencies")}</p>`, t("نعم، إرسال", "Yes, send"), false);
    if (!ok) return;
    try {
      await mutate("broadcast_announcement", "notifications", { count: data.users.length, title: a.titleAr || a.titleEn }, async () => {
        for (let i = 0; i < data.users.length; i += 400) {
          const batch = writeBatch(db);
          data.users.slice(i, i + 400).forEach((u) => batch.set(doc(collection(db, "notifications")), { uid: u.id, title: a.titleAr || a.titleEn, body: a.bodyAr || a.bodyEn, read: false, at: serverTimestamp(), from: user.uid }));
          await batch.commit();
        }
      });
      toast(t("أُرسل الإشعار لكل الوكالات.", "Notification sent to all agencies."));
    } catch { toast(t("تعذر الإرسال.", "Could not send."), true); }
  };
  renderUpdateGate();document.getElementById('saveAi').onclick = async () => {
    const limit = Number($("aiLimit").value) || 0;
    try {
      await mutate("save_ai_limit", "config/ai", { dailyCaptionLimit: limit }, () => setDoc(doc(db, "config", "ai"), { dailyCaptionLimit: limit, updatedAt: serverTimestamp() }, { merge: true }));
      toast(t("تم الحفظ.", "Saved."));
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}

function render() {
  const allowed = SECTIONS.filter((s) => !s[4] || can(admin, s[4]) || (s[0] === "users" && can(admin, "users")));
  if (!allowed.some((s) => s[0] === current)) current = "stats";
  buildNav();
  const sec = SECTIONS.find((s) => s[0] === current);
  $("pageTitle").textContent = sec ? t(sec[2], sec[3]) : "";
  if (current === "stats") renderStats();
  else if (current === "users") renderUsers("");
  else if (current === "requests") renderRequests();
  else if (current === "plans") renderPlans();
  else if (current === "methods") crudSection("methods");
  else if (current === "support") renderSupport();
  else if (current === "ads") renderAds("");
  else if (current === "images") renderImages("");
  else if (current === "ab") renderAb();
  else if (current === "admins") renderAdmins();
  else if (current === "logs") renderLogs();
  else if (current === "settings") renderSettings();
}
async function refresh() { await loadAll(); render(); }

authApi.onUser(async (u) => {
  $("boot").classList.add("hidden");
  if (!u) { $("authScreen").classList.remove("hidden"); $("shell").classList.add("hidden"); return; }
  user = u;
  const snap = await getDoc(doc(db, "admins", u.uid)).catch(() => null);
  if (!snap || !snap.exists() || snap.data().active === false) {
    $("authScreen").classList.remove("hidden");
    $("cpMsg").className = "msg err";
    $("cpMsg").textContent = t("هذا الحساب ليس مشرفًا مصرّحًا له.", "This account is not an authorized admin.");
    return;
  }
  admin = snap.data();
  $("authScreen").classList.add("hidden");
  $("shell").classList.remove("hidden");
  await loadAll();
  render();
});

function renderImages(filter) {
  const list = data.destinationImages.filter((x) => !filter || JSON.stringify(x).toLowerCase().includes(filter));
  $("content").innerHTML = `<div class="notice">${t("أضف فقط صورًا تملك ترخيص استخدام تجاري لها. يظهر الترخيص والمصدر ونسب العمل للمستخدمين عند الاختيار، ويُحفظ مع كل إعلان يستخدم الصورة.", "Add only images you hold a commercial-use license for. License, source and attribution are shown to users when picking, and saved with every ad that uses the image.")}</div>
    <div class="actions" style="margin:0 0 16px"><button type="button" class="btn dark" id="addImage">${t("إضافة صورة مرخصة", "Add licensed image")}</button></div>` +
    searchBar("imgSearch", t("بحث بالوجهة أو الترخيص…", "Search destination or license…")) +
    `<div class="imggrid">${list.length ? list.map((x) => `<div class="imgpick ${x.active === false ? "dim" : ""}">
      <img src="${esc(x.url)}" alt="" loading="lazy">
      <strong>${esc(en() ? x.titleEn || x.title : x.title)}</strong>
      <div class="small muted">${esc(x.destination || "")}<br>${t("الترخيص", "License")}: ${esc(x.license || "")}${x.source ? "<br>" + t("المصدر", "Source") + ": " + esc(x.source) : ""}${x.attribution ? "<br>" + esc(x.attribution) : ""}<br>${t("مستخدمة في", "Used in")} ${data.ads.filter((a) => a.destinationImageId === x.id).length} ${t("إعلان", "ads")}</div>
      <div class="actions">
        <button type="button" class="btn sm" data-edit-image="${esc(x.id)}">${t("تعديل", "Edit")}</button>
        <button type="button" class="btn sm" data-toggle-image="${esc(x.id)}">${x.active === false ? t("تفعيل", "Enable") : t("إيقاف", "Disable")}</button>
        <button type="button" class="btn sm danger" data-del-image="${esc(x.id)}">${t("حذف", "Delete")}</button>
      </div></div>`).join("") : `<p class="muted">${t("لا صور في المكتبة بعد.", "No images in the library yet.")}</p>`}</div>`;
  $("content").insertAdjacentHTML("beforeend", `<section class="card" style="margin-top:16px"><h2>${t("صور Rihla Post الأصلية", "Rihla Post original images")} (${BUILTIN_IMAGES.length})</h2>
    <p class="muted small">${t("صور مرسومة خصيصًا لـRihla Post ومرخصة للاستخدام التجاري في إعلانات الوكالات. الإخفاء يزيلها من مكتبة المستخدمين فورًا.", "Illustrations created for Rihla Post, licensed for commercial use in agency ads. Hiding removes them from the user library immediately.")}</p>
    <div class="imggrid">${BUILTIN_IMAGES.map((x) => { const hidden = data.library.disabledImages.includes(x.id); return `<div class="imgpick ${hidden ? "dim" : ""}"><img src="${esc(x.url)}" alt="" loading="lazy"><strong>${esc(en() ? x.titleEn : x.title)}</strong><div class="small muted">${esc(x.destination)}<br>${t("الترخيص", "License")}: ${esc(x.license)}<br>${t("المصدر", "Source")}: ${esc(x.source)}</div><div class="actions"><button type="button" class="btn sm" data-toggle-builtin-image="${esc(x.id)}">${hidden ? t("إظهار", "Show") : t("إخفاء", "Hide")}</button></div></div>`; }).join("")}</div></section>`);
  document.querySelectorAll("[data-toggle-builtin-image]").forEach((b) => b.onclick = async () => {
    const id = b.dataset.toggleBuiltinImage;
    const next = data.library.disabledImages.includes(id) ? data.library.disabledImages.filter((x) => x !== id) : [...data.library.disabledImages, id];
    try { await mutate("toggle_builtin_image", id, { hidden: next.includes(id) }, () => setDoc(doc(db, "config", "library"), { disabledImages: next, updatedAt: serverTimestamp() }, { merge: true })); data.library.disabledImages = next; renderImages(filter || ""); }
    catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  bindSearch("imgSearch", (q) => { renderImages(q); const el = $("imgSearch"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  $("addImage").onclick = () => editImage(null);
  document.querySelectorAll("[data-edit-image]").forEach((b) => b.onclick = () => editImage(data.destinationImages.find((x) => x.id === b.dataset.editImage)));
  document.querySelectorAll("[data-toggle-image]").forEach((b) => b.onclick = async () => {
    const x = data.destinationImages.find((y) => y.id === b.dataset.toggleImage);
    try {
      await mutate((x.active === false ? "enable" : "disable") + "_destination_image", x.id, { title: x.title, license: x.license }, () => updateDoc(doc(db, "destinationImages", x.id), { active: x.active === false, updatedAt: serverTimestamp() }));
      await refresh();
    } catch { toast(t("تعذر التعديل.", "Could not update."), true); }
  });
  document.querySelectorAll("[data-del-image]").forEach((b) => b.onclick = async () => {
    const x = data.destinationImages.find((y) => y.id === b.dataset.delImage);
    const used = data.ads.filter((a) => a.destinationImageId === x.id).length;
    const ok = await confirmSheet(t("حذف صورة من المكتبة", "Delete library image"),
      `<p class="muted">${esc(x.title)}${used ? "<br>" + t("مستخدمة في", "Used in") + " " + used + " " + t("إعلان؛ ستبقى نسخ الإعلانات المنشورة كما هي.", "ads; published ad copies stay as they are.") : ""}</p>`,
      t("نعم، حذف", "Yes, delete"), true);
    if (!ok) return;
    try {
      await mutate("delete_destination_image", x.id, { title: x.title, license: x.license }, () => deleteDoc(doc(db, "destinationImages", x.id)));
      await refresh();
    } catch { toast(t("تعذر الحذف.", "Could not delete."), true); }
  });
}
function editImage(x) {
  const s = sheet(x ? t("تعديل صورة مرخصة", "Edit licensed image") : t("إضافة صورة مرخصة", "Add licensed image"), `
    <label><span>${t("العنوان بالعربية", "Arabic title")}</span><input id="imTitle" value="${esc(x ? x.title : "")}"></label>
    <label><span>${t("العنوان بالإنجليزية", "English title")}</span><input id="imTitleEn" value="${esc(x ? x.titleEn || "" : "")}"></label>
    <label><span>${t("الوجهة", "Destination")}</span><input id="imDest" value="${esc(x ? x.destination || "" : "")}"></label>
    <label><span>${t("رابط الصورة", "Image URL")}</span><input id="imUrl" dir="ltr" placeholder="https://…" value="${esc(x ? x.url : "")}"></label>
    <div class="row">
      <label><span>${t("الترخيص", "License")}</span><input id="imLicense" placeholder="CC BY 4.0 / Pexels License" value="${esc(x ? x.license || "" : "")}"></label>
      <label><span>${t("المصدر", "Source")}</span><input id="imSource" placeholder="Pexels / Unsplash / Own" value="${esc(x ? x.source || "" : "")}"></label>
    </div>
    <label><span>${t("نسب العمل", "Attribution")}</span><input id="imAttr" value="${esc(x ? x.attribution || "" : "")}"></label>
    <label class="check" style="margin-top:14px"><input type="checkbox" id="imActive" ${!x || x.active !== false ? "checked" : ""}><span>${t("مفعّلة في المكتبة", "Active in library")}</span></label>
    <div class="actions"><button type="button" class="btn dark" id="imSave">${t("حفظ", "Save")}</button></div>`);
  s.body.querySelector("#imSave").onclick = async () => {
    const g = (id) => s.body.querySelector(id).value.trim();
    const payload = { title: g("#imTitle"), titleEn: g("#imTitleEn"), destination: g("#imDest"), url: g("#imUrl"), license: g("#imLicense"), source: g("#imSource"), attribution: g("#imAttr"), active: s.body.querySelector("#imActive").checked, updatedAt: serverTimestamp() };
    if (!payload.title || !payload.url.startsWith("https://") || !payload.license)
      return toast(t("أكمل العنوان ورابط https والترخيص.", "Fill title, https URL and license."), true);
    try {
      await mutate(x ? "edit_destination_image" : "add_destination_image", x ? x.id : "", { title: payload.title, license: payload.license, source: payload.source }, () =>
        x ? updateDoc(doc(db, "destinationImages", x.id), payload) : addDoc(collection(db, "destinationImages"), { ...payload, createdAt: serverTimestamp() }));
      s.close(); toast(t("تم الحفظ.", "Saved.")); await refresh();
    } catch { toast(t("تعذر الحفظ.", "Could not save."), true); }
  };
}
function renderAb() {
  const groups = {};
  data.ads.filter((a) => a.variantGroupId).forEach((a) => { (groups[a.variantGroupId] = groups[a.variantGroupId] || []).push(a); });
  const entries = Object.entries(groups);
  $("content").innerHTML = entries.length ? entries.map(([gid, list]) => {
    const sorted = list.sort((a, b) => String(a.variant).localeCompare(String(b.variant)));
    const owner = data.users.find((u) => u.id === sorted[0].uid) || {};
    const max = Math.max(...sorted.map((a) => a.clicks || 0));
    return `<section class="card"><h2>${esc((sorted[0].fields || {}).destination || gid)}</h2>
      <p class="small muted">${esc(owner.agency || owner.email || sorted[0].uid)} • ${esc(gid)}</p>
      <div class="scroll"><table><thead><tr><th>${t("النسخة", "Variant")}</th><th>${t("القالب", "Template")}</th><th>${t("صورة الوجهة", "Destination image")}</th><th>UTM</th><th>${t("ضغطات واتساب", "WhatsApp clicks")}</th><th>${t("ضغطات مسجلة", "Recorded clicks")}</th><th></th></tr></thead>
      <tbody>${sorted.map((a) => `<tr><td><strong>${esc(a.variant || "")}</strong></td><td>${esc(a.template || "")}</td>
        <td class="small">${esc(a.destinationImageId || "—")}${a.license ? "<br>" + esc(a.license) : ""}</td>
        <td class="small" dir="ltr">${esc((a.utm || {}).campaign || "")} / ${esc((a.utm || {}).content || "")}</td>
        <td><strong>${a.clicks || 0}</strong></td>
        <td>${data.clicks.filter((c) => c.adId === a.id && (!c.variant || c.variant === a.variant)).length}</td>
        <td>${(a.clicks || 0) === max && max > 0 ? `<span class="pill ok">🏆 ${t("الأفضل", "Winner")}</span>` : ""}</td></tr>`).join("")}</tbody></table></div></section>`;
  }).join("") : `<section class="card"><p class="muted">${t("لا اختبارات A/B بعد.", "No A/B tests yet.")}</p></section>`;
}

window.__ardiReady = true;
try { sessionStorage.removeItem('ardi-retry'); } catch {}
{ const m = $("cpMsg"); if (m && /could not load|Check your connection|تعذّر تحميل الخدمة|تحقق من اتصالك/.test(m.textContent)) { m.textContent = ""; m.className = "msg"; } }
