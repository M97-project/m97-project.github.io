/* M97 apps site - reads apps.json, renders cards or list, handles theme and language. */
(function () {
  'use strict';

  var THEMES = ['purple', 'burgundy', 'black', 'navy'];

  var T = {
    en: {
      hero: 'Apps by M97', cards: 'Cards', list: 'List', get: 'Get', download: 'Download APK',
      about: 'About', details: 'Details', whatsnew: "What's new", free: 'Free · no account · no ads',
      allapps: 'All apps', soon: 'Coming soon', works: 'In the works',
      version: 'Version', updated: 'Updated', size: 'Size', requires: 'Requires',
      package: 'Package', price: 'Price', beta: 'beta',
      loadfail: 'Could not load the app list', gone: 'This app is not on the site any more.',
      seeall: 'See all apps', count1: 'app', countN: 'apps',
      tagline: 'Small, private apps for your phone. No account, no ads.',
      footer: 'M97 · apps for Android', title: 'M97 project - M Browser 97 for Android'
    },
    ar: {
      hero: 'تطبيقات M97', cards: 'كروت', list: 'لستة', get: 'تحميل', download: 'تحميل APK',
      about: 'عن التطبيق', details: 'التفاصيل', whatsnew: 'الجديد', free: 'مجاني · من غير حساب · من غير إعلانات',
      allapps: 'كل التطبيقات', soon: 'قريبًا', works: 'تحت التطوير',
      version: 'الإصدار', updated: 'آخر تحديث', size: 'الحجم', requires: 'يتطلب',
      package: 'الحزمة', price: 'السعر', beta: 'بيتا',
      loadfail: 'مش قادرين نحمّل قائمة التطبيقات', gone: 'التطبيق ده مش موجود على الموقع خلاص.',
      seeall: 'شوف كل التطبيقات', count1: 'تطبيق', countN: 'تطبيقات',
      tagline: 'تطبيقات صغيرة وخاصة على موبايلك. من غير حساب ومن غير إعلانات.',
      footer: 'M97 · تطبيقات لأندرويد', title: 'M97 project - متصفح M Browser 97 لأندرويد'
    }
  };

  var ICON = {
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.8 12 15.3l4.5-4.5"/><path d="M5 19.5h14"/></svg>',
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="4.6" width="7.2" height="6.4" rx="2"/><rect x="13.2" y="4.6" width="7.2" height="6.4" rx="2"/><rect x="3.6" y="13.4" width="7.2" height="6.4" rx="2"/><rect x="13.2" y="13.4" width="7.2" height="6.4" rx="2"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.4 4.4L19 6.6"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4l8.2 4.2v8.8L12 20.6l-8.2-4.2V7.6z"/><path d="M3.8 7.6 12 11.8l8.2-4.2M12 11.8v8.8"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 5.6 16 12l-6.4 6.4"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11.4 5.8 5.2 12l6.2 6.2"/></svg>'
  };

  var lang = 'en';
  var data = null;

  function t(key) { return (T[lang] && T[lang][key]) || T.en[key] || ''; }

  /* an Arabic variant of a data field (name_ar, description_ar, ...) wins in Arabic */
  function pick(obj, key) {
    if (!obj) return '';
    var v = lang === 'ar' ? obj[key + '_ar'] : null;
    if (v === undefined || v === null || v === '') v = obj[key];
    return v;
  }

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { /* private mode: fall back to the default */ }
    return value;
  }

  function applyTheme(name) {
    if (THEMES.indexOf(name) < 0) name = 'purple';
    document.documentElement.setAttribute('data-theme', name);
    document.querySelectorAll('.dot').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set') === name ? 'true' : 'false');
    });
    store('m97-theme', name);
  }

  function applyLang(name) {
    lang = name === 'ar' ? 'ar' : 'en';
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('.langb').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    store('m97-lang', lang);
    draw();
  }

  function param(k) {
    try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; }
  }

  function initTheme() {
    applyTheme(param('theme') || store('m97-theme') || 'purple');
    document.querySelectorAll('.dot').forEach(function (b) {
      b.addEventListener('click', function () { applyTheme(b.getAttribute('data-set')); });
    });
  }

  function initLang() {
    var browser = (navigator.language || 'en').toLowerCase();
    var start = param('lang') || store('m97-lang') || (browser.indexOf('ar') === 0 ? 'ar' : 'en');
    applyLang(start);
    document.querySelectorAll('.langb').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function meta(app) {
    var bits = [];
    if (app.version) bits.push('<b>v' + esc(app.version) + '</b>');
    if (app.size) bits.push('<bdi>' + esc(app.size) + '</bdi>');
    return bits.join(' &middot; ');
  }

  function thumb(app) {
    if (app.comingSoon || !app.icon) return '<div class="thumb soon">' + ICON.box + '</div>';
    return '<div class="thumb sq"><span class="halo"></span><img src="' + esc(app.icon) + '" alt="' + esc(pick(app, 'name')) + ' app icon"></div>';
  }

  function card(app) {
    if (app.comingSoon) {
      return '<div class="card glass soon">' + thumb(app) +
        '<div class="txt"><div class="nm">' + esc(pick(app, 'name')) + '</div>' +
        '<div class="mt">' + esc(t('soon')) + '</div></div></div>';
    }
    var url = 'app.html?id=' + encodeURIComponent(app.id);
    return '<div class="card glass">' + thumb(app) +
      '<div class="txt"><div class="nm">' + esc(pick(app, 'name')) + '</div>' +
      '<div class="mt">' + meta(app) + '</div></div>' +
      '<a class="btn sm" href="' + esc(app.apk) + '" download>' + ICON.download + esc(t('get')) + '</a>' +
      '<a class="open" href="' + url + '">' + esc(pick(app, 'name')) + '</a></div>';
  }

  function row(app) {
    if (app.comingSoon) {
      return '<div class="card glass soon rowapp">' + thumb(app) +
        '<div class="txt"><div class="top"><div class="nm">' + esc(pick(app, 'name')) + '</div></div>' +
        '<div class="mt">' + esc(t('works')) + '</div></div></div>';
    }
    var url = 'app.html?id=' + encodeURIComponent(app.id);
    var line = pick(app, 'short') || pick(app, 'description') || '';
    return '<div class="card glass rowapp">' + thumb(app) +
      '<div class="txt">' +
        '<div class="top"><div class="nm">' + esc(pick(app, 'name')) + '</div>' +
        '<a class="btn sm" href="' + esc(app.apk) + '" download>' + ICON.download + esc(t('get')) + '</a></div>' +
        '<div class="mt">' + meta(app) + '</div>' +
        (line ? '<div class="desc">' + esc(line) + '</div>' : '') +
      '</div>' +
      '<a class="open" href="' + url + '">' + esc(pick(app, 'name')) + '</a></div>';
  }

  function render() {
    var apps = (data.apps || []);
    var list = document.getElementById('apps');
    if (!list) return;
    var view = param('view') || store('m97-view') || 'cards';
    var drawView = function (v) {
      list.innerHTML = apps.map(v === 'list' ? row : card).join('');
      document.querySelectorAll('.seg').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-view') === v ? 'true' : 'false');
      });
    };
    drawView(view);
    document.querySelectorAll('.seg').forEach(function (b) {
      if (b.getAttribute('data-bound')) return;
      b.setAttribute('data-bound', '1');
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        store('m97-view', v);
        drawView(v);
      });
    });
    var n = apps.filter(function (a) { return !a.comingSoon; }).length;
    var count = document.getElementById('count');
    if (count) count.textContent = n + ' ' + (n === 1 ? t('count1') : t('countN'));
    if (data.site) {
      var tag = document.getElementById('tagline');
      var tagline = pick(data.site, 'tagline') || t('tagline');
      if (tag) tag.textContent = tagline;
      var foot = document.getElementById('foot');
      var footer = pick(data.site, 'footer') || t('footer');
      if (foot) foot.innerHTML = esc(footer) + '<br>m97-project.github.io';
      document.title = t('title');
    }
  }

  /* The page ships with a static card for each app, so a failed fetch leaves
     something usable on screen instead of an empty page. */
  function fail(msg) {
    var list = document.getElementById('apps');
    if (!list || list.querySelector('.card')) return;
    list.innerHTML = '<div class="card glass"><div class="txt"><div class="nm">' + esc(t('loadfail')) + '</div>' +
      '<div class="mt">' + esc(msg) + '</div></div></div>';
  }

  function load(cb) {
    fetch('apps.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('apps.json returned ' + r.status); return r.json(); })
      .then(function (d) { data = d; cb(); })
      .catch(function (e) { fail(e.message); });
  }

  /* ---- app page ---- */
  function renderApp() {
    var id = param('id');
    var app = (data.apps || []).filter(function (a) { return a.id === id; })[0];
    var root = document.getElementById('app');
    if (!root) return;
    if (!app) {
      root.innerHTML = '<div class="p" style="margin-top:20px">' + esc(t('gone')) + ' ' +
        '<a href="index.html" style="color:var(--ac2)">' + esc(t('seeall')) + '</a>.</div>';
      return;
    }
    document.title = pick(app, 'name') + ' - free APK download | M97 project';
    var details = [
      [t('version'), app.version ? app.version + ' (' + t('beta') + ')' : ''],
      [t('updated'), app.updated],
      [t('size'), app.size],
      [t('requires'), pick(app, 'requires')],
      [t('package'), app.package],
      [t('price'), pick(app, 'price')]
    ].filter(function (r) { return r[1]; });
    var changelog = pick(app, 'changelog') || [];

    root.innerHTML =
      '<div class="apphead">' +
        '<span class="iconwrap sq"><span class="halo"></span><img src="' + esc(app.icon || 'assets/logo.png') + '" alt="' + esc(pick(app, 'name')) + ' app icon"></span>' +
        '<h1>' + esc(pick(app, 'name')) + '</h1>' +
        '<div class="mt">' + esc(t('version')) + ' <bdi>' + esc(app.version) + '</bdi> &middot; <bdi>' + esc(app.size) + '</bdi> &middot; ' + esc(pick(app, 'requires')) + '</div>' +
        '<a class="btn wide" href="' + esc(app.apk) + '" download>' + ICON.download + esc(t('download')) + '</a>' +
        '<div class="free">' + esc(t('free')) + '</div>' +
      '</div>' +
      '<div class="lbrow section-title"><span class="lb">' + esc(t('about')) + '</span><span class="ln"></span></div>' +
      '<p class="p">' + esc(pick(app, 'description')) + '</p>' +
      '<div class="lbrow section-title"><span class="lb">' + esc(t('details')) + '</span><span class="ln"></span></div>' +
      '<div class="cardtable glass">' + details.map(function (r) {
        return '<div class="row2"><span class="k">' + esc(r[0]) + '</span><span class="v"><bdi>' + esc(r[1]) + '</bdi></span></div>';
      }).join('') + '</div>' +
      '<div class="lbrow section-title"><span class="lb">' + esc(t('whatsnew')) + '</span><span class="ln"></span>' +
        '<span class="lb">' + esc(app.version) + '</span></div>' +
      '<div class="news glass">' + changelog.map(function (line) {
        return '<div class="it">' + ICON.check + '<p>' + esc(line) + '</p></div>';
      }).join('') + '</div>';
  }

  function draw() {
    if (!data) return;
    if (document.getElementById('app')) renderApp(); else render();
  }

  // A missing icon file falls back to the plain glyph instead of a broken image.
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el.tagName === 'IMG' && el.parentNode && String(el.parentNode.className).indexOf('thumb') === 0) {
      el.style.display = 'none';
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    try { initTheme(); } catch (e) { /* keep the default theme */ }
    try { initLang(); } catch (e) { /* keep the static page as written */ }
    try { load(draw); } catch (e) { /* the static fallback stays on screen */ }
  });
})();
