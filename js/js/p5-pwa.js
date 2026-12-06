/* احسب مكسبك — تثبيت الموقع كتطبيق + تحديث فوري.
   غيّر PWA_BUILD هنا وفي sw.js مع كل نسخة جديدة. */
(function () {
  var PWA_BUILD = '78';
  var DISMISS_KEY = 'e7seb_pwa_hint_v1';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
        .then(function (reg) {
          reg.update().catch(function () {});
          setInterval(function () { reg.update().catch(function () {}); }, 60 * 60 * 1000);
          reg.addEventListener('updatefound', function () {
            var nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', function () {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                try { nw.postMessage({ type: 'skip-waiting' }); } catch (e) {}
              }
            });
          });
        })
        .catch(function () {});
    });
  }

  function dismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }
  function setDismissed() {
    try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
  }
  function standalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var b = document.getElementById('pwa-install-btn');
    if (b) { b.style.display = 'inline-flex'; }
  });
  window.addEventListener('appinstalled', function () { setDismissed(); hideHint(); });

  function hideHint() {
    var el = document.getElementById('pwa-hint');
    if (el) el.remove();
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function render() {
    if (dismissed() || standalone()) return;
    var home = document.getElementById('page-home');
    if (!home || document.getElementById('pwa-hint')) return;

    var box = document.createElement('div');
    box.id = 'pwa-hint';
    box.setAttribute('role', 'note');
    box.style.cssText = [
      'display:flex', 'align-items:center', 'gap:10px', 'flex-wrap:wrap',
      'background:var(--brand-soft)', 'border:1px solid #cfe7e3', 'border-radius:14px',
      'padding:10px 14px', 'margin:0 0 16px', 'font-size:14px', 'color:var(--brand-dark)'
    ].join(';');

    var txt = document.createElement('span');
    txt.style.cssText = 'flex:1 1 200px; line-height:1.6;';
    txt.textContent = isIOS()
      ? 'تقدر تثبّت «احسب مكسبك» على شاشتك: اضغط زر المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية».'
      : 'تقدر تثبّت «احسب مكسبك» كتطبيق على شاشتك ويفتح ملء الشاشة.';

    var install = document.createElement('button');
    install.id = 'pwa-install-btn';
    install.type = 'button';
    install.className = 'btn btn-primary';
    install.textContent = 'ثبّت التطبيق';
    install.style.cssText = 'display:none; padding:8px 14px; font-size:14px;';
    install.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; hideHint(); })
        .catch(function () {});
    });

    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'إغلاق');
    close.textContent = '✕';
    close.style.cssText = 'border:0; background:none; cursor:pointer; font-size:16px; color:var(--brand-dark); padding:4px 6px;';
    close.addEventListener('click', function () { setDismissed(); hideHint(); });

    box.appendChild(txt);
    box.appendChild(install);
    box.appendChild(close);
    home.insertBefore(box, home.firstChild);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
