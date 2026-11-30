/* M97 apps site - reads apps.json, renders cards or list, handles the theme switch. */
(function () {
  'use strict';

  var THEMES = ['purple', 'burgundy', 'black', 'navy'];
  var ICON = {
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.8 12 15.3l4.5-4.5"/><path d="M5 19.5h14"/></svg>',
    card: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.6" y="4.6" width="7.2" height="6.4" rx="2"/><rect x="13.2" y="4.6" width="7.2" height="6.4" rx="2"/><rect x="3.6" y="13.4" width="7.2" height="6.4" rx="2"/><rect x="13.2" y="13.4" width="7.2" height="6.4" rx="2"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.4 4.4L19 6.6"/></svg>',
    box: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4l8.2 4.2v8.8L12 20.6l-8.2-4.2V7.6z"/><path d="M3.8 7.6 12 11.8l8.2-4.2M12 11.8v8.8"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.6 5.6 16 12l-6.4 6.4"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11.4 5.8 5.2 12l6.2 6.2"/></svg>'
  };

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

  function param(k) {
    try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; }
  }

  function initTheme() {
    applyTheme(param('theme') || store('m97-theme') || 'purple');
    document.querySelectorAll('.dot').forEach(function (b) {
      b.addEventListener('click', function () { applyTheme(b.getAttribute('data-set')); });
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
    if (app.size) bits.push(esc(app.size));
    return bits.join(' &middot; ');
  }

  function thumb(app) {
    if (app.comingSoon || !app.icon) return '<div class="thumb soon">' + ICON.box + '</div>';
    return '<div class="thumb sq"><span class="halo"></span><img src="' + esc(app.icon) + '" alt=""></div>';
  }

  function card(app) {
    if (app.comingSoon) {
      return '<div class="card glass soon">' + thumb(app) +
        '<div class="txt"><div class="nm">' + esc(app.name) + '</div>' +
        '<div class="mt">Coming soon</div></div></div>';
    }
    var url = 'app.html?id=' + encodeURIComponent(app.id);
    return '<div class="card glass">' + thumb(app) +
      '<div class="txt"><div class="nm">' + esc(app.name) + '</div>' +
      '<div class="mt">' + meta(app) + '</div></div>' +
      '<a class="btn sm" href="' + esc(app.apk) + '" download>' + ICON.download + 'Get</a>' +
      '<a class="open" href="' + url + '">' + esc(app.name) + '</a></div>';
  }

  function row(app) {
    if (app.comingSoon) {
      return '<div class="card glass soon rowapp">' + thumb(app) +
        '<div class="txt"><div class="top"><div class="nm">' + esc(app.name) + '</div></div>' +
        '<div class="mt">In the works</div></div></div>';
    }
    var url = 'app.html?id=' + encodeURIComponent(app.id);
    var line = app.short || app.description || '';
    return '<div class="card glass rowapp">' + thumb(app) +
      '<div class="txt">' +
        '<div class="top"><div class="nm">' + esc(app.name) + '</div>' +
        '<a class="btn sm" href="' + esc(app.apk) + '" download>' + ICON.download + 'Get</a></div>' +
        '<div class="mt">' + meta(app) + '</div>' +
        (line ? '<div class="desc">' + esc(line) + '</div>' : '') +
      '</div>' +
      '<a class="open" href="' + url + '">' + esc(app.name) + '</a></div>';
  }

  function render(data) {
    var apps = (data.apps || []);
    var list = document.getElementById('apps');
    var view = param('view') || store('m97-view') || 'cards';
    var draw = function (v) {
      list.innerHTML = apps.map(v === 'list' ? row : card).join('');
      document.querySelectorAll('.seg').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-view') === v ? 'true' : 'false');
      });
    };
    draw(view);
    document.querySelectorAll('.seg').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        store('m97-view', v);
        draw(v);
      });
    });
    var count = document.getElementById('count');
    if (count) count.textContent = apps.filter(function (a) { return !a.comingSoon; }).length + ' app' +
      (apps.filter(function (a) { return !a.comingSoon; }).length === 1 ? '' : 's');
    if (data.site) {
      var tag = document.getElementById('tagline');
      if (tag && data.site.tagline) tag.textContent = data.site.tagline;
      var foot = document.getElementById('foot');
      if (foot && data.site.footer) foot.innerHTML = esc(data.site.footer) + '<br>m97-project.github.io';
      if (data.site.name) document.title = data.site.name + ' - apps';
    }
  }

  function fail(msg) {
    var list = document.getElementById('apps');
    if (list) list.innerHTML = '<div class="card glass"><div class="txt"><div class="nm">Could not load the app list</div>' +
      '<div class="mt">' + esc(msg) + '</div></div></div>';
  }

  function load(cb) {
    fetch('apps.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('apps.json returned ' + r.status); return r.json(); })
      .then(cb)
      .catch(function (e) { fail(e.message); });
  }

  /* ---- app page ---- */
  function renderApp(data) {
    var id = new URLSearchParams(location.search).get('id');
    var app = (data.apps || []).filter(function (a) { return a.id === id; })[0];
    var root = document.getElementById('app');
    if (!app) {
      root.innerHTML = '<div class="p" style="margin-top:20px">This app is not on the site any more. ' +
        '<a href="index.html" style="color:var(--ac2)">See all apps</a>.</div>';
      return;
    }
    document.title = app.name + ' - M97';
    var details = [
      ['Version', app.version ? app.version + ' (beta)' : ''],
      ['Updated', app.updated],
      ['Size', app.size],
      ['Requires', app.requires],
      ['Package', app.package],
      ['Price', app.price]
    ].filter(function (r) { return r[1]; });

    root.innerHTML =
      '<div class="apphead">' +
        '<span class="iconwrap sq"><span class="halo"></span><img src="' + esc(app.icon || 'assets/logo.png') + '" alt=""></span>' +
        '<h1>' + esc(app.name) + '</h1>' +
        '<div class="mt">Version ' + esc(app.version) + ' &middot; ' + esc(app.size) + ' &middot; ' + esc(app.requires) + '</div>' +
        '<a class="btn wide" href="' + esc(app.apk) + '" download>' + ICON.download + 'Download APK</a>' +
        '<div class="free">Free &middot; no account &middot; no ads</div>' +
      '</div>' +
      '<div class="lbrow section-title"><span class="lb">About</span><span class="ln"></span></div>' +
      '<p class="p">' + esc(app.description) + '</p>' +
      '<div class="lbrow section-title"><span class="lb">Details</span><span class="ln"></span></div>' +
      '<div class="cardtable glass">' + details.map(function (r) {
        return '<div class="row2"><span class="k">' + esc(r[0]) + '</span><span class="v">' + esc(r[1]) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="lbrow section-title"><span class="lb">What&rsquo;s new</span><span class="ln"></span>' +
        '<span class="lb">' + esc(app.version) + '</span></div>' +
      '<div class="news glass">' + (app.changelog || []).map(function (t) {
        return '<div class="it">' + ICON.check + '<p>' + esc(t) + '</p></div>';
      }).join('') + '</div>' +
      '<a class="btn ghost wide" style="margin-top:16px" href="index.html#install">How to install</a>';
  }

  // A missing icon file falls back to the plain glyph instead of a broken image.
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.parentNode && t.parentNode.className.indexOf('thumb') === 0) {
      t.style.display = 'none';
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    var isApp = !!document.getElementById('app');
    load(isApp ? renderApp : render);
  });
})();
