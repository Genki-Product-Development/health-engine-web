/* Health Engine (營養小火車) — Lightweight static interactions */
(function () {
  var STORAGE_KEY = 'he_lang';
  var DEFAULT_LANG = 'tc';
  var root = document.documentElement;

  function detectLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var urlLang = params.get('lang');
      if (urlLang === 'en' || urlLang === 'tc') {
        return urlLang;
      }
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'tc') {
        return stored;
      }
    } catch (_err) {
      // ignore storage errors in private browsing
    }
    return DEFAULT_LANG;
  }

  function applyLang(lang, updateUrl) {
    var safeLang = lang === 'en' ? 'en' : 'tc';
    root.setAttribute('data-lang', safeLang);
    root.setAttribute('lang', safeLang === 'en' ? 'en' : 'zh-Hant-HK');

    var titleAttr = safeLang === 'en' ? 'data-title-en' : 'data-title-tc';
    var nextTitle = document.body && document.body.getAttribute(titleAttr);
    if (nextTitle) {
      document.title = nextTitle;
    }

    var buttons = document.querySelectorAll('.lang-btn[data-set-lang]');
    buttons.forEach(function (btn) {
      var active = btn.getAttribute('data-set-lang') === safeLang;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, safeLang);
    } catch (_err) {
      // ignore
    }

    if (updateUrl && window.history && window.history.replaceState) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('lang', safeLang);
        window.history.replaceState({}, '', url.toString());
      } catch (_err) {
        // ignore
      }
    }
  }

  applyLang(detectLang(), false);

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(root.getAttribute('data-lang') || DEFAULT_LANG, false);

    // Language toggle buttons
    document.querySelectorAll('.lang-btn[data-set-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLang(btn.getAttribute('data-set-lang'), true);
      });
    });

    // Mobile navigation toggle
    var menuBtn = document.querySelector('.menu-toggle');
    var navLinks = document.querySelector('.nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', function () {
        var open = navLinks.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navLinks.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Interactive app screen showcase tabs
    var screenTabs = document.querySelectorAll('.screen-tab[data-screen-src]');
    var previewImg = document.getElementById('showcase-screen-img');
    var captionTc = document.getElementById('showcase-caption-tc');
    var captionEn = document.getElementById('showcase-caption-en');

    if (screenTabs.length && previewImg) {
      screenTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          screenTabs.forEach(function (other) {
            other.setAttribute('aria-selected', 'false');
          });
          tab.setAttribute('aria-selected', 'true');
          previewImg.setAttribute('src', tab.getAttribute('data-screen-src'));
          previewImg.setAttribute('alt', tab.getAttribute('data-screen-alt') || '');
          if (captionTc) {
            captionTc.textContent = tab.getAttribute('data-caption-tc') || '';
          }
          if (captionEn) {
            captionEn.textContent = tab.getAttribute('data-caption-en') || '';
          }
        });
      });
    }

    // Early access mailto handoff (honest static site — no fake backend submission)
    var waitlistForm = document.getElementById('waitlist-form');
    var waitlistStatus = document.getElementById('waitlist-status');
    if (waitlistForm) {
      waitlistForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var emailInput = document.getElementById('waitlist-email');
        var email = emailInput ? emailInput.value.trim() : '';
        var lang = root.getAttribute('data-lang') || DEFAULT_LANG;

        var subject =
          lang === 'en'
            ? 'Health Engine CNY 2027 Early Access Request'
            : '營養小火車 Health Engine — 2027 農曆新年上線通知登記';
        var body =
          lang === 'en'
            ? 'Hi Health Engine team,\n\nPlease notify me when Health Engine launches on iOS App Store and Google Play.\n\nEmail: ' +
              (email || '(please fill in)')
            : '你好：\n\n請於營養小火車 Health Engine 登陸 App Store 及 Google Play 時通知我。\n\n聯絡電郵：' +
              (email || '（請填寫）');

        var mailto =
          'mailto:support@healthengine.hk?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(body);

        if (waitlistStatus) {
          waitlistStatus.textContent =
            lang === 'en'
              ? 'Opening your email app to send the request to support@healthengine.hk.'
              : '正在開啟你的電郵程式，寄送登記電郵至 support@healthengine.hk。';
        }

        window.location.href = mailto;
      });
    }
  });
})();
