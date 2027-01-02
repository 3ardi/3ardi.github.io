const q = new URLSearchParams(location.search);
const phone = (q.get("p") || "").replace(/\D/g, "").replace(/^00/, "");
const en = document.documentElement.lang === "en";
document.getElementById("goMsg").textContent = en ? "Redirecting you to WhatsApp…" : "جارٍ تحويلك إلى واتساب…";
document.getElementById("manual").textContent = en ? "Open WhatsApp" : "فتح واتساب";
if (!phone) {
  document.getElementById("goMsg").textContent = en ? "This WhatsApp link is incomplete." : "رابط واتساب هذا غير مكتمل.";
  document.getElementById("manual").href = "./";
  document.getElementById("manual").textContent = en ? "Back to home" : "العودة إلى الرئيسية";
} else {
  const target = "https://wa.me/" + phone + "?text=" + encodeURIComponent(q.get("t") || "");
  document.getElementById("manual").href = target;
  let done = false;
  const go = () => { if (!done) { done = true; location.replace(target); } };
  setTimeout(go, 2500);
  try {
    const adId = q.get("a") || "";
    if (adId) {
      const v = "https://www.gstatic.com/firebasejs/10.12.2/";
      const { initializeApp } = await import(v + "firebase-app.js");
      const F = await import(v + "firebase-firestore.js");
      const config = (await import("../config.js")).default;
      const db = F.getFirestore(initializeApp(config));
      const adRef = F.doc(db, "ads", adId);
      const adSnap = await F.getDoc(adRef).catch(() => null);
      const agencyId = adSnap && adSnap.exists() ? adSnap.data().uid || "" : adId.split("_")[0] || "";
      const click = {
        adId,
        agencyId,
        at: F.serverTimestamp(),
        source: q.get("utm_source") || q.get("s") || "whatsapp",
        variant: q.get("v") || "",
        utm: {
          source: q.get("utm_source") || "",
          medium: q.get("utm_medium") || "",
          campaign: q.get("utm_campaign") || "",
          content: q.get("utm_content") || ""
        }
      };
      if (adSnap && adSnap.exists()) {
        const batch = F.writeBatch(db);
        batch.set(F.doc(F.collection(db, "clicks")), click);
        batch.update(adRef, { clicks: F.increment(1) });
        await batch.commit();
      } else {
        await F.addDoc(F.collection(db, "clicks"), click);
      }
    }
  } catch {}
  go();
}
