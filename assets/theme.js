(function () {
  var d = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var lang = d.dataset.forceLang === 'en' ? 'en' : get('ardi-lang') === 'en' ? 'en' : 'ar';
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { var v = get('ardi-theme'); return v === 'dark' || (v !== 'light' && !!(mq && mq.matches)); }
  function apply() {
    d.lang = lang;
    d.dir = lang === 'en' ? 'ltr' : 'rtl';
    d.setAttribute('data-theme', isDark() ? 'dark' : 'light');
    if (d.dataset.titleAr && d.dataset.titleEn) document.title = lang === 'en' ? d.dataset.titleEn : d.dataset.titleAr;
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.textContent = isDark() ? '☀' : '☾';
      b.setAttribute('aria-label', lang === 'en' ? 'Toggle theme' : 'تبديل المظهر');
    });
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) { b.textContent = lang === 'en' ? 'العربية' : 'English'; });
    document.querySelectorAll('[data-lang-block]').forEach(function (el) { el.hidden = el.getAttribute('data-lang-block') !== lang; });
    document.querySelectorAll('[data-ar]').forEach(function (el) { el.textContent = lang === 'en' ? el.dataset.en : el.dataset.ar; });
  }
  window.ArdiTheme = { lang: function () { return lang; }, apply: apply };
  apply();
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { set('ardi-theme', isDark() ? 'light' : 'dark'); apply(); });
    });
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { set('ardi-lang', lang === 'en' ? 'ar' : 'en'); location.reload(); });
    });
    apply();
    setTimeout(function () {
      if (window.__ardiReady) return;
      var retried = false;
      try { retried = sessionStorage.getItem('ardi-retry') === '1'; } catch (e) {}
      if (!retried) {
        try { sessionStorage.setItem('ardi-retry', '1'); } catch (e) {}
        var u = new URL(location.href);
        u.searchParams.set('v', Date.now().toString(36));
        location.replace(u.toString());
        return;
      }
      var boot = document.getElementById('boot');
      if (boot && !boot.classList.contains('hidden')) {
        boot.classList.add('hidden');
        var auth = document.getElementById('authScreen');
        if (auth) auth.classList.remove('hidden');
        var m = document.getElementById('cpMsg');
        if (m && !m.textContent) { m.className = 'msg err'; m.textContent = lang === 'en' ? 'Check your connection, then refresh the page.' : 'تحقق من اتصالك ثم حدّث الصفحة.'; }
      }
      var msg = document.getElementById('authMsg');
      if (msg && document.getElementById('authCard') && !msg.textContent) {
        msg.className = 'msg err';
        msg.textContent = lang === 'en' ? 'Check your connection, then refresh the page.' : 'تحقق من اتصالك ثم حدّث الصفحة.';
      }
    }, 20000);
  });
})();
