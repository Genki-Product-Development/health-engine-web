/* Health Engine (營養小火車) — Lightweight static interactions & Appwrite public config sync */
(function () {
  var STORAGE_KEY = 'he_lang';
  var DEFAULT_LANG = 'tc';
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var root = document.documentElement;

  var overrides = (typeof window !== 'undefined' && window.HEALTH_ENGINE_CONFIG) || {};
  var PUBLIC_CONFIG_DEFAULTS = {
    endpoint: overrides.endpoint || 'https://sgp.cloud.appwrite.io/v1',
    projectId: overrides.projectId || '6b308003002c8f349048',
    functionId: overrides.functionId || 'profile_api',
    route: overrides.route || 'config/public',
    configUrl: overrides.configUrl || '',
    fallbackSupportEmail: overrides.fallbackSupportEmail || 'support@healthengine.hk',
  };
  var activeSupportEmail = PUBLIC_CONFIG_DEFAULTS.fallbackSupportEmail;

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

  function applySupportEmail(email) {
    if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
      return;
    }
    activeSupportEmail = email.trim();

    document.querySelectorAll('[data-support-email]').forEach(function (el) {
      el.textContent = activeSupportEmail;
    });

    document.querySelectorAll('[data-support-mailto]').forEach(function (link) {
      var subject = link.getAttribute('data-mailto-subject');
      var href = 'mailto:' + activeSupportEmail;
      if (subject) {
        href += '?subject=' + encodeURIComponent(subject);
      }
      link.setAttribute('href', href);
    });
  }

  function loadSupportEmailFromAppwrite() {
    if (typeof window.fetch !== 'function') {
      return;
    }
    var urlParams = null;
    try {
      urlParams = new URLSearchParams(window.location.search);
    } catch (_err) {
      urlParams = null;
    }
    var configUrl = (urlParams && urlParams.get('configUrl')) || PUBLIC_CONFIG_DEFAULTS.configUrl;
    var projectId = (urlParams && urlParams.get('projectId')) || PUBLIC_CONFIG_DEFAULTS.projectId;
    var endpoint = PUBLIC_CONFIG_DEFAULTS.endpoint.replace(/\/+$/, '');

    var requestPromise;
    if (configUrl) {
      requestPromise = window.fetch(configUrl, { method: 'GET' }).then(function (resp) {
        if (!resp.ok) {
          return null;
        }
        return resp.json();
      });
    } else {
      var execUrl =
        endpoint + '/functions/' + encodeURIComponent(PUBLIC_CONFIG_DEFAULTS.functionId) + '/executions';
      requestPromise = window
        .fetch(execUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Appwrite-Project': projectId,
          },
          body: JSON.stringify({
            body: JSON.stringify({ route: PUBLIC_CONFIG_DEFAULTS.route }),
            async: false,
          }),
        })
        .then(function (resp) {
          if (!resp.ok) {
            return null;
          }
          return resp.json();
        })
        .then(function (execution) {
          if (!execution || typeof execution.responseBody !== 'string' || !execution.responseBody.trim()) {
            return null;
          }
          return JSON.parse(execution.responseBody);
        });
    }

    requestPromise
      .then(function (payload) {
        if (payload && payload.success && payload.config && payload.config.supportEmail) {
          applySupportEmail(payload.config.supportEmail);
        }
      })
      .catch(function () {
        // Offline or Web Platform CORS not registered yet in Appwrite Console — keep fallback email.
      });
  }

  applyLang(detectLang(), false);

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(root.getAttribute('data-lang') || DEFAULT_LANG, false);
    applySupportEmail(activeSupportEmail);
    loadSupportEmailFromAppwrite();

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

    // Early access mailto handoff (honest static site — reads support email from Appwrite public config)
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
          'mailto:' +
          activeSupportEmail +
          '?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(body);

        if (waitlistStatus) {
          waitlistStatus.textContent =
            lang === 'en'
              ? 'Opening your email app to send the request to ' + activeSupportEmail + '.'
              : '正在開啟你的電郵程式，寄送登記電郵至 ' + activeSupportEmail + '。';
        }

        window.location.href = mailto;
      });
    }
  });
})();
