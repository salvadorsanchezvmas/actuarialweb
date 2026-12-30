/**
 * SAW — Actuarial Factor content admin.
 * Single-page app without a build step. Screens are generated from
 * GET /api/admin/schema (the same definitions the API validates against).
 *
 * Routes (hash):
 *   #/                 dashboard
 *   #/texts            website texts (i18n EN/ES)
 *   #/media            media library
 *   #/r/<resource>     table      ·  #/r/<resource>/new  ·  #/r/<resource>/<id>
 */
(function () {
  'use strict';

  var API = '/api';
  var state = { me: null, siteUrl: '', schema: [], byKey: {}, uploadMaxMb: 25, mediaTypes: [], features: {}, options: {}, list: {}, dirty: false };

  /* ======================================================================
     Helpers
     ====================================================================== */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var isIsoDate = function (v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v); };
  function formatDate(v, withTime) {
    var d = new Date(v);
    if (isNaN(d)) return '';
    var loc = window.SAW_I18N && SAW_I18N.lang === 'es' ? 'es-MX' : 'en-US';
    return d.toLocaleDateString(loc, { day: '2-digit', month: 'short', year: 'numeric' }) +
      (withTime === false ? '' : ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()));
  }
  function formatSize(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(0) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }
  var mediaUrl = function (p) { return p ? '/' + String(p).replace(/^\//, '') : ''; };
  var isImage = function (p, mime) { return mime ? /^image\//.test(mime) : /\.(jpe?g|png|webp|gif)$/i.test(p || ''); };
  function slugify(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 150);
  }
  function toLocalInput(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /** Spanish labels and badge colors for enum values */
  var LABELS = {
    draft: 'Borrador', published: 'Publicada', open: 'Abierta', closed: 'Cerrada', new: 'Nuevo', in_progress: 'En seguimiento',
    subscribed: 'Suscrito', unsubscribed: 'Dado de baja', admin: 'Administrador', editor: 'Editor', client: 'Cliente',
    active: 'Activo', disabled: 'Desactivado', pending: 'Pendiente de aprobación', sent: 'Enviado', failed: 'Fallido', en: 'Inglés', es: 'Español',
    meeting: 'Agendar reunión', pricing: 'Tarificación', reserving: 'Reservas', captive: 'Cautivas', mergers: 'Fusiones y adquisiciones', litigation: 'Soporte en litigios', other: 'Otro',
    uploader: 'Carga de archivos', onedrive: 'OneDrive', local: 'Servidor local',
    reserve: 'Reservas (ícono)', shield: 'Escudo (ícono)', merge: 'Fusión (ícono)'
  };
  var BADGE = { published: 'ok', open: 'ok', subscribed: 'ok', active: 'ok', sent: 'ok', closed: '', draft: 'warn', new: 'info', in_progress: 'warn', unsubscribed: 'bad', disabled: 'bad', failed: 'bad', pending: 'warn', admin: 'info' };
  var ICONS = { file: '✎', tag: '#', briefcase: '◆', users: '☺', star: '★', chart: '▲', pin: '⌖', badge: '✦', inbox: '✉', mail: '@', key: '⚿', send: '➤' };
  var label = function (v) { return LABELS[v] || v; };
  var badge = function (v) { return '<span class="saw-badge' + (BADGE[v] ? ' saw-badge--' + BADGE[v] : '') + '">' + esc(label(v)) + '</span>'; };

  /* ---------- API ---------- */
  function api(method, path, body) {
    var opts = { method: method, credentials: 'same-origin', headers: { Accept: 'application/json', 'X-Requested-With': 'fetch' } };
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    return fetch(API + path, opts).then(function (res) {
      if (res.status === 401) { goLogin(); throw { status: 401, message: 'Sesión expirada.' }; }
      return res.text().then(function (t) {
        var data = null;
        try { data = t ? JSON.parse(t) : null; } catch (e) { data = { message: t }; }
        if (!res.ok) throw { status: res.status, message: (data && data.message) || 'Error ' + res.status, errors: data && data.errors };
        return data;
      });
    }, function () { throw { status: 0, message: 'No se pudo conectar con el servidor.' }; });
  }
  function goLogin() {
    var site = state.siteUrl || '';
    window.location.href = site + '/login?next=' + encodeURIComponent('/SAW/');
  }

  /* ---------- Toasts / modals ---------- */
  function toast(msg, type) {
    var el = document.createElement('div');
    el.className = 'saw-toast' + (type ? ' saw-toast--' + type : '');
    el.textContent = msg;
    $('#saw-toasts').appendChild(el);
    setTimeout(function () { el.remove(); }, type === 'error' ? 7000 : 3500);
  }
  var errorToast = function (err) { toast(err && err.message ? err.message : 'Ocurrió un error.', 'error'); };

  function openModal(html, small) {
    var host = $('#saw-modal');
    host.innerHTML = '<div class="saw-modal__box' + (small ? ' saw-modal__box--sm' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    host.hidden = false;
    var prevFocus = document.activeElement;
    var box = host.firstElementChild;
    var close = function () { host.hidden = true; host.innerHTML = ''; document.removeEventListener('keydown', onKey); if (prevFocus) prevFocus.focus(); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    host.onclick = function (e) { if (e.target === host) close(); };
    $$('[data-close]', box).forEach(function (b) { b.addEventListener('click', close); });
    var first = box.querySelector('input, select, textarea, button:not([data-close])');
    if (first) first.focus();
    return { box: box, close: close };
  }

  function confirmDialog(title, message, okText, danger) {
    return new Promise(function (resolve) {
      var m = openModal(
        '<div class="saw-modal__head"><h2>' + esc(title) + '</h2></div>' +
        '<div class="saw-modal__body"><p>' + message + '</p></div>' +
        '<div class="saw-modal__foot"><button class="saw-btn saw-btn--ghost" type="button" data-close>Cancelar</button>' +
        '<button class="saw-btn' + (danger ? ' saw-btn--danger' : '') + '" type="button" data-ok>' + esc(okText || 'Aceptar') + '</button></div>', true);
      var done = false;
      $('[data-ok]', m.box).addEventListener('click', function () { done = true; m.close(); resolve(true); });
      var host = $('#saw-modal');
      var obs = new MutationObserver(function () { if (host.hidden) { obs.disconnect(); if (!done) resolve(false); } });
      obs.observe(host, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ======================================================================
     Shell: navigation, header, router
     ====================================================================== */
  function buildNav() {
    var repoLink = '<a href="#/repository" data-route="repository"><span class="saw-nav__icon">⇪</span>Repositorio de archivos</a>';
    var accountLink = '<a href="#/account" data-route="account"><span class="saw-nav__icon">☺</span>Mi cuenta</a>';
    // Users (uploader and client roles): only their files and their account
    if (!state.features.content) {
      $('#saw-nav').innerHTML = '<div class="saw-nav__group">Mi espacio</div>' +
        '<a href="#/repository" data-route="repository"><span class="saw-nav__icon">▤</span>Mis archivos</a>' + accountLink;
      return;
    }
    var groups = {};
    state.schema.forEach(function (r) { (groups[r.group] = groups[r.group] || []).push(r); });
    var link = function (r) {
      return '<a href="#/r/' + r.key + '" data-route="r/' + r.key + '"><span class="saw-nav__icon">' + (ICONS[r.icon] || '•') + '</span>' + esc(r.label) + '</a>';
    };
    // "Sitio web" = texts + media + the website resources; then the other groups
    var html = '<a href="#/" data-route="dashboard"><span class="saw-nav__icon">⌂</span>Inicio</a>' +
      '<div class="saw-nav__group">Sitio web</div>' +
      '<a href="#/texts" data-route="texts"><span class="saw-nav__icon">Aa</span>Textos del sitio</a>' +
      '<a href="#/media" data-route="media"><span class="saw-nav__icon">▣</span>Biblioteca de medios</a>' +
      (groups['Sitio web'] || []).map(link).join('');
    Object.keys(groups).filter(function (g) { return g !== 'Sitio web'; }).forEach(function (g) {
      html += '<div class="saw-nav__group">' + esc(g) + '</div>' + groups[g].map(link).join('');
      if (g === 'Formularios' && state.features.repository) html += '<div class="saw-nav__group">Archivos</div>' + repoLink;
    });
    $('#saw-nav').innerHTML = html + '<div class="saw-nav__group">Mi cuenta</div>' + accountLink;
  }

  function setActiveNav(route) {
    $$('#saw-nav a').forEach(function (a) {
      var r = a.getAttribute('data-route');
      a.classList.toggle('is-active', r === route || (route.indexOf(r + '/') === 0 && r !== 'dashboard'));
    });
  }
  function setTitle(t) { $('#saw-title').textContent = t; document.title = t + ' · SAW | Actuarial Factor'; }
  var view = function () { return $('#saw-view'); };

  function route() {
    var hash = (location.hash || '#/').slice(2);
    var parts = hash.split('?')[0].split('/').filter(Boolean);
    $('#saw-side').classList.remove('is-open');
    $('#saw-menu').setAttribute('aria-expanded', 'false');
    state.dirty = false;
    view().innerHTML = '<div class="saw-loading">Cargando…</div>';
    window.scrollTo(0, 0);

    if (parts[0] === 'account') { setActiveNav('account'); return accountView(parts[1]); }
    if (parts[0] === 'repository' && state.features.repository) { setActiveNav('repository'); return repositoryView(parts); }
    // Roles without website content only have the repository
    if (!state.features.content) { location.replace('#/repository'); return; }
    if (!parts.length) { setActiveNav('dashboard'); return dashboardView(); }
    if (parts[0] === 'texts') { setActiveNav('texts'); return textsView(); }
    if (parts[0] === 'media') { setActiveNav('media'); return mediaView(); }
    if (parts[0] === 'r' && state.byKey[parts[1]]) {
      setActiveNav('r/' + parts[1]);
      if (parts[2]) return formView(state.byKey[parts[1]], parts[2] === 'new' ? null : parts[2]);
      return listView(state.byKey[parts[1]]);
    }
    setTitle('No encontrado');
    view().innerHTML = '<div class="saw-card saw-empty">Esta sección no existe o no tiene permiso para verla. <a href="#/">Volver al inicio</a></div>';
  }

  // Warn before leaving a form with unsaved changes
  var lastHash = location.hash;
  window.addEventListener('hashchange', function () {
    if (state.dirty && !window.confirm(window.SAW_I18N ? SAW_I18N.t('Hay cambios sin guardar. ¿Salir de todos modos?') : 'Hay cambios sin guardar. ¿Salir de todos modos?')) {
      history.replaceState(null, '', lastHash);
      return;
    }
    lastHash = location.hash;
    route();
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-saw-lang]') && state.features) setTimeout(function () { if (!state.dirty) route(); }, 0);
  });
  window.addEventListener('beforeunload', function (e) { if (state.dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ======================================================================
     Dashboard
     ====================================================================== */
  function dashboardView() {
    setTitle('Inicio');
    api('GET', '/admin/dashboard').then(function (res) {
      var d = res.data;
      var kpi = function (value, text, href, alert) {
        return '<a class="saw-card saw-kpi' + (alert ? ' saw-kpi--alert' : '') + '" href="' + href + '"><div class="saw-kpi__value">' + value + '</div><div class="saw-kpi__label">' + text + '</div></a>';
      };
      var has = function (k) { return !!state.byKey[k]; };
      view().innerHTML =
        '<p class="saw-welcome">Hola, <strong data-no-i18n>' + esc(state.me.name) + '</strong>. Este es el resumen del sitio.</p>' +
        (d.pendingUsers > 0 ? '<a class="saw-card saw-pending" href="#/r/users"><strong>' + d.pendingUsers + (d.pendingUsers === 1 ? ' usuario pendiente' : ' usuarios pendientes') + ' de aprobación</strong><span>Registrados por un editor. Ábralos en Sistema › Usuarios y cambie su estado a «Activo» para darles acceso.</span></a>' : '') +
        '<div class="saw-kpis">' +
          (has('contact_requests') ? kpi(d.contactsNew, 'Contactos nuevos (' + d.contactsTotal + ' en total)', '#/r/contact_requests', d.contactsNew > 0) : '') +
          (has('newsletter_subscribers') ? kpi(d.subscribers, 'Suscriptores activos', '#/r/newsletter_subscribers') : '') +
          kpi(d.postsPublished, 'Publicaciones (' + d.postsDraft + ' borradores)', '#/r/posts') +
          kpi(d.mediaCount, 'Archivos en biblioteca', '#/media') +
          kpi(d.team, 'Integrantes del equipo', '#/r/team_members') +
        '</div>' +
        '<div class="saw-grid-2">' +
          '<section class="saw-card"><h2>Últimos contactos</h2>' + (d.recentContacts.length ? '<ul class="saw-list-plain">' + d.recentContacts.map(function (c) {
            return '<li><a data-no-i18n href="#/r/contact_requests/' + c.id + '">' + esc(c.name) + ' <span class="saw-muted">· ' + esc(c.company) + '</span></a><span>' + badge(c.status) + ' <span class="saw-muted">' + formatDate(c.created_at, false) + '</span></span></li>';
          }).join('') + '</ul>' : '<p class="saw-muted">Aún no hay contactos.</p>') + '</section>' +
          '<section class="saw-card"><h2>Suscriptores recientes</h2>' + (d.recentSubscribers.length ? '<ul class="saw-list-plain">' + d.recentSubscribers.map(function (s) {
            return '<li><span>' + esc(s.email) + '</span><span class="saw-muted">' + esc(label(s.lang)) + ' · ' + formatDate(s.created_at, false) + '</span></li>';
          }).join('') + '</ul>' : '<p class="saw-muted">Aún no hay suscriptores.</p>') + '</section>' +
        '</div>';
    }).catch(function (err) { view().innerHTML = '<div class="saw-card saw-empty">' + esc(err.message) + '</div>'; });
  }

  /* ======================================================================
     Generic list
     ====================================================================== */
  function loadOptions(resKey) {
    if (state.options[resKey]) return Promise.resolve(state.options[resKey]);
    return api('GET', '/admin/options/' + resKey).then(function (res) {
      state.options[resKey] = res.data;
      return res.data;
    }).catch(function () { return []; });
  }
  function refLabel(field, value) {
    var opts = state.options[field.ref.resource] || [];
    var o = opts.find(function (x) { return String(x.value) === String(value); });
    return o ? o.label : (value == null ? '' : '#' + value);
  }

  function cell(field, value) {
    if (value === null || value === undefined || value === '') return '<span class="saw-muted">—</span>';
    if (field.type === 'media') return isImage(value) ? '<img class="saw-thumb" src="' + esc(mediaUrl(value)) + '" alt="" loading="lazy">' : esc(value);
    if (field.type === 'bool') return Number(value) ? badge('active') : badge('disabled');
    if (field.type === 'enum' || field.values) return badge(value);
    if (field.type === 'ref') return esc(refLabel(field, value));
    if (field.type === 'datetime' || isIsoDate(value)) return esc(formatDate(value));
    return esc(String(value).replace(/<[^>]+>/g, ' ').slice(0, 140));
  }

  function listView(res) {
    setTitle(res.label);
    var st = state.list[res.key] = state.list[res.key] || { page: 1, q: '', sort: '', dir: 'desc', filter: {} };
    var listFields = res.fields.filter(function (f) { return f.list; });
    var refFields = res.fields.filter(function (f) { return f.type === 'ref'; });

    function filterControl(name) {
      var f = res.fields.find(function (x) { return x.name === name; });
      var opts = f.type === 'ref'
        ? (state.options[f.ref.resource] || []).map(function (o) { return [o.value, o.label]; })
        : (f.values || []).map(function (v) { return [v, label(v)]; });
      return '<select class="saw-select saw-select--auto" data-filter="' + name + '" aria-label="Filtrar por ' + esc(f.label) + '">' +
        '<option value="">' + esc(f.label) + ': todos</option>' +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(st.filter[name] || '') === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') +
        '</select>';
    }

    Promise.all(refFields.map(function (f) { return loadOptions(f.ref.resource); })).then(function () {
      view().innerHTML = (res.intro ? '<p class="saw-intro">' + esc(res.intro) + '</p>' : '') +
        '<div class="saw-toolbar">' +
          (res.searchable ? '<input class="saw-input saw-toolbar__grow" type="search" placeholder="Buscar…" value="' + esc(st.q) + '" data-search aria-label="Buscar">' : '<span class="saw-toolbar__grow"></span>') +
          res.filters.map(filterControl).join('') +
          (res.exportCsv ? '<button class="saw-btn saw-btn--ghost" type="button" data-export>Exportar CSV</button>' : '') +
          (res.readOnly || res.noCreate ? '' : '<a class="saw-btn saw-btn--gold" href="#/r/' + res.key + '/new">+ Agregar ' + esc(res.singular) + '</a>') +
        '</div>' +
        '<div class="saw-table-wrap"><table class="saw-table"><thead><tr>' +
          listFields.map(function (f) {
            var sorted = st.sort === f.name ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none';
            return '<th><button type="button" data-sort="' + f.name + '" aria-sort="' + sorted + '">' + esc(f.label) + '</button></th>';
          }).join('') +
        '</tr></thead><tbody data-rows><tr><td colspan="' + listFields.length + '" class="saw-loading">Cargando…</td></tr></tbody></table></div>' +
        '<div class="saw-pager" data-pager></div>';

      var timer;
      var search = $('[data-search]', view());
      if (search) search.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(function () { st.q = search.value; st.page = 1; load(); }, 300);
      });
      $$('[data-filter]', view()).forEach(function (s) {
        s.addEventListener('change', function () { st.filter[s.getAttribute('data-filter')] = s.value; st.page = 1; load(); });
      });
      $$('[data-sort]', view()).forEach(function (b) {
        b.addEventListener('click', function () {
          var name = b.getAttribute('data-sort');
          st.dir = st.sort === name && st.dir === 'desc' ? 'asc' : 'desc';
          st.sort = name;
          $$('[data-sort]', view()).forEach(function (x) { x.setAttribute('aria-sort', x === b ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none'); });
          load();
        });
      });
      var exp = $('[data-export]', view());
      if (exp) exp.addEventListener('click', function () { window.location.href = API + '/admin/r/' + res.key + '/export.csv?' + query(); });
      load();
    });

    function query() {
      var p = new URLSearchParams();
      p.set('page', st.page);
      if (st.q) p.set('q', st.q);
      if (st.sort) { p.set('sort', st.sort); p.set('dir', st.dir); }
      Object.keys(st.filter).forEach(function (k) { if (st.filter[k]) p.set('filter[' + k + ']', st.filter[k]); });
      return p.toString();
    }

    function load() {
      api('GET', '/admin/r/' + res.key + '?' + query()).then(function (out) {
        var tbody = $('[data-rows]', view());
        if (!tbody) return;
        tbody.innerHTML = out.data.length ? out.data.map(function (row) {
          return '<tr data-id="' + row.id + '" tabindex="0">' + listFields.map(function (f) { return '<td' + (f.values ? '' : ' data-no-i18n') + '>' + cell(f, row[f.name]) + '</td>'; }).join('') + '</tr>';
        }).join('') : '<tr><td colspan="' + listFields.length + '" class="saw-empty">No hay registros' + (st.q || Object.values(st.filter).some(Boolean) ? ' con estos filtros' : '') + '.</td></tr>';
        $$('tr[data-id]', tbody).forEach(function (tr) {
          var open = function () { location.hash = '#/r/' + res.key + '/' + tr.getAttribute('data-id'); };
          tr.addEventListener('click', open);
          tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
        });
        var m = out.meta;
        $('[data-pager]', view()).innerHTML = m.total + ' registro' + (m.total === 1 ? '' : 's') +
          (m.pages > 1 ? ' · página ' + m.page + ' de ' + m.pages +
            ' <button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-page="' + (m.page - 1) + '"' + (m.page <= 1 ? ' disabled' : '') + '>‹ Anterior</button>' +
            '<button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-page="' + (m.page + 1) + '"' + (m.page >= m.pages ? ' disabled' : '') + '>Siguiente ›</button>' : '');
        $$('[data-page]', view()).forEach(function (b) { b.addEventListener('click', function () { st.page = Number(b.getAttribute('data-page')); load(); }); });
      }).catch(errorToast);
    }
  }

  /* ======================================================================
     Generic form
     ====================================================================== */
  function fieldControl(f, value, isNew) {
    var id = 'f-' + f.name;
    var v = value == null ? '' : value;
    var max = f.max ? ' maxlength="' + f.max + '"' : '';
    var req = f.required ? ' required' : '';
    var readonly = f.type === 'readonly' || (f.createOnly && !isNew);
    if (readonly) {
      var shown = f.values ? label(v) : isIsoDate(v) ? formatDate(v) : v;
      return '<div class="saw-readonly" id="' + id + '"' + (f.values ? '' : ' data-no-i18n') + '>' + (shown === '' ? '<span class="saw-muted">—</span>' : esc(shown)) + '</div>';
    }
    switch (f.type) {
      case 'textarea': return '<textarea class="saw-textarea" id="' + id + '" name="' + f.name + '"' + max + req + '>' + esc(v) + '</textarea>';
      case 'html': return '<div data-editor="' + f.name + '"></div>';
      case 'richtext': return '<div data-richtext="' + f.name + '" id="' + id + '"></div>';
      case 'int': return '<input class="saw-input" type="number" step="1" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '"' + req + '>';
      case 'decimal': return '<input class="saw-input" type="number" step="0.1"' + (f.min != null ? ' min="' + f.min + '"' : '') + (f.max != null ? ' max="' + f.max + '"' : '') + ' id="' + id + '" name="' + f.name + '" value="' + esc(v) + '"' + req + '>';
      case 'bool': return '<label class="saw-switch"><input type="checkbox" id="' + id + '" name="' + f.name + '"' + (Number(v) || (isNew && v === '') ? ' checked' : '') + '> <span>Sí</span></label>';
      case 'enum':
        return '<select class="saw-select" id="' + id + '" name="' + f.name + '"' + req + '>' + (f.required ? '' : '<option value="">—</option>') +
          f.values.map(function (o) { return '<option value="' + esc(o) + '"' + (String(v) === o ? ' selected' : '') + '>' + esc(label(o)) + '</option>'; }).join('') + '</select>';
      case 'ref':
        return '<select class="saw-select" id="' + id + '" name="' + f.name + '"><option value="">— Ninguno —</option>' +
          (state.options[f.ref.resource] || []).map(function (o) { return '<option value="' + o.value + '"' + (String(v) === String(o.value) ? ' selected' : '') + '>' + esc(o.label) + '</option>'; }).join('') + '</select>';
      case 'date': return '<input class="saw-input" type="date" id="' + id + '" name="' + f.name + '" value="' + esc(v ? String(v).slice(0, 10) : '') + '"' + req + '>';
      case 'datetime': return '<input class="saw-input" type="datetime-local" id="' + id + '" name="' + f.name + '" value="' + esc(v ? toLocalInput(v) : '') + '"' + req + '>';
      case 'media':
        return '<div class="saw-mediafield" data-media="' + f.name + '"><input type="hidden" name="' + f.name + '" value="' + esc(v) + '">' +
          '<div class="saw-mediafield__preview" data-preview></div><span class="saw-mediafield__path" data-path></span>' +
          '<button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-pick>Elegir de la biblioteca</button>' +
          '<button class="saw-btn saw-btn--danger saw-btn--sm" type="button" data-clear>Quitar</button></div>';
      case 'password': return '<input class="saw-input" type="password" autocomplete="new-password" id="' + id + '" name="' + f.name + '"' + max + (isNew ? ' required' : '') + ' placeholder="' + (isNew ? 'Mínimo ' + (f.min || 8) + ' caracteres' : 'Dejar vacío para no cambiarla') + '">';
      case 'email': return '<input class="saw-input" type="email" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '"' + max + req + '>';
      case 'url': return '<input class="saw-input" type="url" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '"' + max + req + ' placeholder="https://">';
      default: return '<input class="saw-input" type="text" id="' + id + '" name="' + f.name + '" value="' + esc(v) + '"' + max + req + '>';
    }
  }

  function formView(res, id) {
    var isNew = !id;
    if (isNew && (res.readOnly || res.noCreate)) { location.hash = '#/r/' + res.key; return; }
    setTitle((isNew ? 'Agregar ' : 'Editar ') + res.singular);
    var refFields = res.fields.filter(function (f) { return f.type === 'ref'; });
    var editors = {};

    Promise.all([isNew ? Promise.resolve({ data: {} }) : api('GET', '/admin/r/' + res.key + '/' + id)]
      .concat(refFields.map(function (f) { return loadOptions(f.ref.resource); })))
      .then(function (out) {
        var row = out[0].data;
        var canEdit = !res.readOnly;
        view().innerHTML =
          '<a class="saw-back" href="#/r/' + res.key + '">‹ ' + esc(res.label) + '</a>' +
          (res.intro && isNew ? '<p class="saw-intro">' + esc(res.intro) + '</p>' : '') +
          '<form class="saw-card" novalidate data-form><div class="saw-form">' +
            res.fields.map(function (f) {
              return '<div class="saw-field' + (f.half ? ' saw-field--half' : '') + '" data-field="' + f.name + '">' +
                (f.type === 'html' || f.type === 'media' || f.type === 'readonly'
                  ? '<span class="saw-field__label">' + esc(f.label) + '</span>'
                  : '<label for="f-' + f.name + '">' + esc(f.label) + (f.required ? ' <span class="saw-field__req">*</span>' : '') + '</label>') +
                fieldControl(f, row[f.name], isNew) +
                (f.type === 'slug' ? '<span class="saw-field__help">Se usa en la URL. Solo minúsculas, números y guiones.</span>' : '') +
                (f.help ? '<span class="saw-field__help">' + esc(f.help) + '</span>' : '') +
                '<span class="saw-field__error" data-error></span></div>';
            }).join('') +
          '</div></form>' +
          '<div class="saw-form-actions">' +
            (canEdit ? '<button class="saw-btn saw-btn--gold" type="button" data-save>Guardar</button>' : '') +
            '<a class="saw-btn saw-btn--ghost" href="#/r/' + res.key + '">Volver</a>' +
            '<span class="saw-form-actions__spacer"></span>' +
            (!isNew && canEdit ? '<button class="saw-btn saw-btn--danger" type="button" data-delete>Eliminar</button>' : '') +
            (res.key === 'posts' && !isNew && row.status === 'published' ? '<a class="saw-btn saw-btn--ghost" target="_blank" rel="noopener" href="' + esc(state.siteUrl + '/post?slug=' + encodeURIComponent(row.slug)) + '">Ver en el sitio ↗</a>' : '') +
          '</div>';

        var form = $('[data-form]', view());
        // Rich text editors
        $$('[data-editor]', form).forEach(function (host) {
          var name = host.getAttribute('data-editor');
          editors[name] = createEditor(host, row[name] || '');
        });
        // Formatted texts with paragraphs (team bios): same editor as "Site texts"
        $$('[data-richtext]', form).forEach(function (host) {
          var name = host.getAttribute('data-richtext');
          var f = res.fields.filter(function (x) { return x.name === name; })[0];
          var ed = inlineEditor(row[name] || '', f ? f.label : name, function () { state.dirty = true; }, { paragraphs: true });
          host.appendChild(ed);
          editors[name] = ed;
        });
        // Media fields
        $$('[data-media]', form).forEach(function (box) {
          var input = $('input', box);
          var paint = function () {
            var p = input.value;
            $('[data-preview]', box).innerHTML = p ? (isImage(p) ? '<img src="' + esc(mediaUrl(p)) + '" alt="">' : 'Archivo') : 'Sin archivo';
            $('[data-path]', box).textContent = p || '';
            $('[data-clear]', box).hidden = !p;
          };
          paint();
          $('[data-pick]', box).addEventListener('click', function () {
            openMediaPicker().then(function (item) { if (item) { input.value = item.path; paint(); state.dirty = true; } });
          });
          $('[data-clear]', box).addEventListener('click', function () { input.value = ''; paint(); state.dirty = true; });
        });
        // Slug follows its source field until edited by hand
        res.fields.filter(function (f) { return f.type === 'slug' && f.from; }).forEach(function (f) {
          var slug = form.elements[f.name];
          var src = form.elements[f.from];
          if (!slug || !src) return;
          var manual = !isNew && !!slug.value;
          slug.addEventListener('input', function () { manual = true; });
          src.addEventListener('input', function () { if (!manual) slug.value = slugify(src.value); });
        });
        form.addEventListener('input', function () { state.dirty = true; });
        form.addEventListener('change', function () { state.dirty = true; });

        var saveBtn = $('[data-save]', view());
        if (saveBtn) saveBtn.addEventListener('click', function () { save(form, saveBtn); });
        form.addEventListener('keydown', function (e) {
          if ((e.ctrlKey || e.metaKey) && e.key === 's' && saveBtn) { e.preventDefault(); save(form, saveBtn); }
        });
        var del = $('[data-delete]', view());
        if (del) del.addEventListener('click', function () {
          confirmDialog('Eliminar ' + res.singular, '¿Seguro que desea eliminar este registro? Esta acción no se puede deshacer.', 'Eliminar', true).then(function (ok) {
            if (!ok) return;
            api('DELETE', '/admin/r/' + res.key + '/' + id).then(function () {
              state.dirty = false;
              delete state.options[res.key];
              toast('Registro eliminado.', 'ok');
              location.hash = '#/r/' + res.key;
            }).catch(errorToast);
          });
        });
      }).catch(function (err) { view().innerHTML = '<div class="saw-card saw-empty">' + esc(err.message) + ' <a href="#/r/' + res.key + '">Volver</a></div>'; });

    function collect(form) {
      var data = {};
      res.fields.forEach(function (f) {
        if (f.type === 'readonly' || (f.createOnly && !isNew)) return;
        if (f.type === 'html' || f.type === 'richtext') { data[f.name] = editors[f.name].getValue(); return; }
        var el = form.elements[f.name];
        if (!el) return;
        if (f.type === 'bool') data[f.name] = el.checked;
        else if (f.type === 'datetime') data[f.name] = el.value ? new Date(el.value).toISOString() : '';
        else if (f.type === 'password') { if (el.value) data[f.name] = el.value; }
        else data[f.name] = el.value;
      });
      return data;
    }

    function save(form, btn) {
      $$('.saw-field', form).forEach(function (fl) { fl.classList.remove('is-invalid'); $('[data-error]', fl).textContent = ''; });
      btn.disabled = true;
      btn.textContent = 'Guardando…';
      var req = isNew ? api('POST', '/admin/r/' + res.key, collect(form)) : api('PUT', '/admin/r/' + res.key + '/' + id, collect(form));
      req.then(function (out) {
        state.dirty = false;
        delete state.options[res.key];
        toast('Cambios guardados.', 'ok');
        if (isNew) location.hash = '#/r/' + res.key + '/' + out.data.id;
        else route();
      }).catch(function (err) {
        (err.errors || []).forEach(function (e) {
          var fl = $('[data-field="' + e.field + '"]', form);
          if (fl) { fl.classList.add('is-invalid'); $('[data-error]', fl).textContent = e.message; }
        });
        var firstBad = $('.is-invalid input, .is-invalid select, .is-invalid textarea, .is-invalid [contenteditable]', form);
        if (firstBad) firstBad.focus();
        errorToast(err);
      }).finally(function () { btn.disabled = false; btn.textContent = 'Guardar'; });
    }
  }

  /* ---------- Rich text editor (contenteditable, sanitized again by the API) ---------- */
  function createEditor(host, html) {
    host.className = 'saw-editor';
    host.innerHTML =
      '<div class="saw-editor__bar" role="toolbar" aria-label="Formato">' +
        '<button type="button" data-wrap="strong" title="Negrita (Ctrl+B)"><b>B</b></button>' +
        '<button type="button" data-wrap="em" title="Cursiva (Ctrl+I)"><i>I</i></button>' +
        '<button type="button" data-block="h2" title="Título">H2</button>' +
        '<button type="button" data-block="h3" title="Subtítulo">H3</button>' +
        '<button type="button" data-block="p" title="Párrafo">¶</button>' +
        '<button type="button" data-cmd="insertUnorderedList" title="Lista">• Lista</button>' +
        '<button type="button" data-cmd="insertOrderedList" title="Lista numerada">1. Lista</button>' +
        '<button type="button" data-link title="Enlace">Enlace</button>' +
        '<button type="button" data-cmd="unlink" title="Quitar enlace">Quitar enlace</button>' +
        '<button type="button" data-image title="Imagen de la biblioteca">Imagen</button>' +
        '<button type="button" data-source aria-pressed="false" title="Ver HTML">&lt;/&gt;</button>' +
      '</div>' +
      '<div class="saw-editor__area" contenteditable="true" role="textbox" aria-multiline="true"></div>' +
      '<textarea class="saw-editor__source" hidden spellcheck="false" aria-label="Código HTML"></textarea>';
    var area = $('.saw-editor__area', host);
    var source = $('.saw-editor__source', host);
    area.innerHTML = html;
    var exec = function (cmd, val) { area.focus(); document.execCommand(cmd, false, val); state.dirty = true; };

    $$('[data-cmd]', host).forEach(function (b) { b.addEventListener('click', function () { exec(b.getAttribute('data-cmd')); }); });
    $$('[data-block]', host).forEach(function (b) { b.addEventListener('click', function () { exec('formatBlock', '<' + b.getAttribute('data-block') + '>'); }); });
    $('[data-link]', host).addEventListener('click', function () {
      var sel = window.getSelection();
      var range = sel.rangeCount ? sel.getRangeAt(0) : null;
      var url = window.prompt(window.SAW_I18N ? SAW_I18N.t('URL del enlace (https://…, mailto:…)') : 'URL del enlace (https://…, mailto:…)');
      if (!url) return;
      if (!/^(https?:\/\/|mailto:|tel:|\/)/i.test(url)) { toast('El enlace debe iniciar con https://, mailto:, tel: o /', 'error'); return; }
      if (range) { sel.removeAllRanges(); sel.addRange(range); }
      exec('createLink', url);
    });
    $('[data-image]', host).addEventListener('click', function () {
      var sel = window.getSelection();
      var range = sel.rangeCount && area.contains(sel.anchorNode) ? sel.getRangeAt(0) : null;
      openMediaPicker('image').then(function (item) {
        if (!item) return;
        area.focus();
        if (range) { sel.removeAllRanges(); sel.addRange(range); }
        exec('insertHTML', '<img src="' + esc(mediaUrl(item.path)) + '" alt="' + esc(item.alt_es || item.alt_en || '') + '">');
      });
    });
    var srcBtn = $('[data-source]', host);
    srcBtn.addEventListener('click', function () {
      var showing = !source.hidden;
      if (showing) area.innerHTML = source.value; else source.value = area.innerHTML;
      source.hidden = showing; area.hidden = !showing;
      srcBtn.setAttribute('aria-pressed', String(!showing));
    });
    // Paste as plain text (avoids Word/Docs styles)
    area.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text);
    });
    area.addEventListener('input', function () { state.dirty = true; });
    return { getValue: function () { return source.hidden ? area.innerHTML : source.value; } };
  }

  /* ======================================================================
     Media library
     ====================================================================== */
  function uploadFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    if (!list.length) return Promise.resolve([]);
    var tooBig = list.filter(function (f) { return f.size > state.uploadMaxMb * 1048576; });
    if (tooBig.length) { toast('Archivo demasiado grande (máx. ' + state.uploadMaxMb + ' MB): ' + tooBig.map(function (f) { return f.name; }).join(', '), 'error'); }
    list = list.filter(function (f) { return f.size <= state.uploadMaxMb * 1048576; });
    if (!list.length) return Promise.resolve([]);
    var fd = new FormData();
    list.forEach(function (f) { fd.append('files', f); });
    toast('Subiendo ' + list.length + ' archivo' + (list.length > 1 ? 's' : '') + '…');
    return api('POST', '/admin/media', fd).then(function (out) {
      if (out.saved.length) toast(out.saved.length + ' archivo(s) subido(s).', 'ok');
      (out.rejected || []).forEach(function (r) { toast(r.name + ': ' + r.message, 'error'); });
      return out.saved;
    }).catch(function (err) { errorToast(err); return []; });
  }

  function mediaCard(m, selected) {
    var thumb = isImage(m.path, m.mime_type)
      ? '<img class="saw-media-item__img" src="' + esc(mediaUrl(m.path)) + '" alt="' + esc(m.alt_es || m.alt_en || '') + '" loading="lazy">'
      : '<span class="saw-media-item__img">' + (m.mime_type === 'application/pdf' ? 'PDF' : 'VIDEO') + '</span>';
    return '<button type="button" class="saw-media-item' + (selected ? ' is-selected' : '') + '" data-media-id="' + m.id + '">' + thumb +
      '<span class="saw-media-item__meta"><span class="saw-media-item__name">' + esc(m.original_name) + '</span><span class="saw-media-item__size">' + formatSize(m.size_bytes) + '</span></span></button>';
  }

  /** Reusable library browser (full page or inside the picker modal) */
  function mediaBrowser(host, opts) {
    var st = { q: '', type: opts.type || '', page: 1, items: [] };
    host.innerHTML =
      '<label class="saw-drop" data-drop><input type="file" multiple hidden data-file accept="' + state.mediaTypes.join(',') + '">' +
        '<strong>Arrastre archivos aquí</strong> o haga clic para elegirlos<br><span class="saw-muted">JPG, PNG, WebP, GIF, PDF o MP4 · máximo ' + state.uploadMaxMb + ' MB por archivo</span></label>' +
      '<div class="saw-toolbar"><input class="saw-input saw-toolbar__grow" type="search" placeholder="Buscar por nombre o texto alternativo…" data-q aria-label="Buscar archivos">' +
        '<select class="saw-select saw-select--auto" data-type aria-label="Tipo de archivo"><option value="">Todos los tipos</option><option value="image">Imágenes</option><option value="document">PDF</option><option value="video">Video</option></select></div>' +
      '<div class="saw-media-grid" data-grid></div><div class="saw-pager" data-pager></div>';
    $('[data-type]', host).value = st.type;
    var drop = $('[data-drop]', host);
    var fileInput = $('[data-file]', host);
    fileInput.addEventListener('change', function () { uploadFiles(fileInput.files).then(function () { fileInput.value = ''; st.page = 1; load(); }); });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) { uploadFiles(e.dataTransfer.files).then(function () { st.page = 1; load(); }); });
    var t;
    $('[data-q]', host).addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { st.q = e.target.value; st.page = 1; load(); }, 300); });
    $('[data-type]', host).addEventListener('change', function (e) { st.type = e.target.value; st.page = 1; load(); });

    function load() {
      var p = new URLSearchParams({ page: st.page, limit: opts.limit || 40 });
      if (st.q) p.set('q', st.q);
      if (st.type) p.set('type', st.type);
      api('GET', '/admin/media?' + p).then(function (out) {
        st.items = out.data;
        var grid = $('[data-grid]', host);
        grid.innerHTML = out.data.length ? out.data.map(function (m) { return mediaCard(m); }).join('') : '<p class="saw-muted">No hay archivos.</p>';
        $$('[data-media-id]', grid).forEach(function (b) {
          b.addEventListener('click', function () {
            var item = st.items.find(function (m) { return String(m.id) === b.getAttribute('data-media-id'); });
            opts.onSelect(item, load);
          });
        });
        var m = out.meta;
        $('[data-pager]', host).innerHTML = m.total + ' archivo' + (m.total === 1 ? '' : 's') + (m.pages > 1
          ? ' <button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-p="' + (m.page - 1) + '"' + (m.page <= 1 ? ' disabled' : '') + '>‹</button> ' + m.page + ' / ' + m.pages +
            ' <button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-p="' + (m.page + 1) + '"' + (m.page >= m.pages ? ' disabled' : '') + '>›</button>' : '');
        $$('[data-p]', host).forEach(function (b) { b.addEventListener('click', function () { st.page = Number(b.getAttribute('data-p')); load(); }); });
      }).catch(errorToast);
    }
    load();
    return { reload: load };
  }

  function mediaView() {
    setTitle('Biblioteca de medios');
    view().innerHTML = '<div data-browser></div>';
    mediaBrowser($('[data-browser]', view()), { onSelect: function (item, reload) { mediaDetail(item, reload); } });
  }

  function mediaDetail(m, reload) {
    var url = mediaUrl(m.path);
    var abs = state.siteUrl + url;
    var preview = isImage(m.path, m.mime_type) ? '<img src="' + esc(url) + '" alt="">' : /^video\//.test(m.mime_type) ? '<video src="' + esc(url) + '" controls muted></video>' : '<a class="saw-btn" href="' + esc(url) + '" target="_blank" rel="noopener">Abrir PDF ↗</a>';
    var modal = openModal(
      '<div class="saw-modal__head"><h2>' + esc(m.original_name) + '</h2><button class="saw-icon-btn" type="button" data-close aria-label="Cerrar">✕</button></div>' +
      '<div class="saw-modal__body"><div class="saw-media-detail"><div class="saw-media-detail__preview">' + preview + '</div><div>' +
        '<dl><dt>Tipo</dt><dd>' + esc(m.mime_type) + '</dd><dt>Tamaño</dt><dd>' + formatSize(m.size_bytes) + '</dd><dt>Subido</dt><dd>' + formatDate(m.created_at) + '</dd><dt>Ruta</dt><dd><code>' + esc(m.path) + '</code></dd></dl>' +
        '<div class="saw-form"><div class="saw-field"><label for="alt-en">Texto alternativo (EN)</label><input class="saw-input" id="alt-en" maxlength="255" value="' + esc(m.alt_en || '') + '"></div>' +
        '<div class="saw-field"><label for="alt-es">Texto alternativo (ES)</label><input class="saw-input" id="alt-es" maxlength="255" value="' + esc(m.alt_es || '') + '"></div></div>' +
      '</div></div></div>' +
      '<div class="saw-modal__foot"><button class="saw-btn saw-btn--danger" type="button" data-del>Eliminar</button><span class="saw-form-actions__spacer"></span>' +
        '<button class="saw-btn saw-btn--ghost" type="button" data-copy>Copiar URL</button><button class="saw-btn saw-btn--gold" type="button" data-save>Guardar</button></div>');
    $('[data-copy]', modal.box).addEventListener('click', function () {
      (navigator.clipboard ? navigator.clipboard.writeText(abs) : Promise.reject()).then(function () { toast('URL copiada.', 'ok'); }, function () { window.prompt(window.SAW_I18N ? SAW_I18N.t('Copie la URL:') : 'Copie la URL:', abs); });
    });
    $('[data-save]', modal.box).addEventListener('click', function () {
      api('PUT', '/admin/media/' + m.id, { alt_en: $('#alt-en').value, alt_es: $('#alt-es').value })
        .then(function () { toast('Archivo actualizado.', 'ok'); modal.close(); reload(); }).catch(errorToast);
    });
    $('[data-del]', modal.box).addEventListener('click', function () {
      var remove = function (force) {
        return api('DELETE', '/admin/media/' + m.id + (force ? '?force=1' : '')).then(function () { toast('Archivo eliminado.', 'ok'); modal.close(); reload(); });
      };
      remove(false).catch(function (err) {
        if (err.status !== 409) return errorToast(err);
        var where = (err.errors || []).map(function (u) { return esc((state.byKey[u.resource] || {}).label || u.resource) + ': ' + esc(u.label); }).join('<br>');
        modal.close();
        confirmDialog('Archivo en uso', 'Este archivo se usa en:<br>' + where + '<br><br>Si lo elimina, esas imágenes dejarán de verse. ¿Eliminar de todos modos?', 'Eliminar', true)
          .then(function (ok) { if (ok) remove(true).catch(errorToast); });
      });
    });
  }

  /** Modal to choose a file; resolves with the media item or null */
  function openMediaPicker(type) {
    return new Promise(function (resolve) {
      var chosen = null;
      var modal = openModal(
        '<div class="saw-modal__head"><h2>Elegir archivo</h2><button class="saw-icon-btn" type="button" data-close aria-label="Cerrar">✕</button></div>' +
        '<div class="saw-modal__body" data-browser></div>');
      mediaBrowser($('[data-browser]', modal.box), {
        type: type || 'image', limit: 24,
        onSelect: function (item) { chosen = item; modal.close(); }
      });
      var host = $('#saw-modal');
      var obs = new MutationObserver(function () { if (host.hidden) { obs.disconnect(); resolve(chosen); } });
      obs.observe(host, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ======================================================================
     Website texts (i18n)
     ====================================================================== */
  /* ---------- Inline rich editor for site texts (no HTML for the user) ----------
     Bold, italic, link, line break and "bold second line" (the <span> of the site's titles).
     The output is cleaned to the same tags the API accepts. */
  var INLINE_TAGS = { STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', A: 'a', BR: 'br', SPAN: 'span', SMALL: 'small', SUP: 'sup' };
  // Links: web, mail, phone, or a page of the site (privacy-policy.html, contact.html#schedule, /insights)
  function safeHref(href) {
    if (!href || /\s/.test(href)) return false;
    var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
    return scheme ? /^(https?|mailto|tel)$/i.test(scheme[1]) : true;
  }
  function cleanInline(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    function walk(node) {
      var out = '';
      Array.prototype.forEach.call(node.childNodes, function (n, i) {
        if (n.nodeType === 3) { out += esc(n.nodeValue.replace(/ /g, ' ')); return; }
        if (n.nodeType !== 1) return;
        var tag = INLINE_TAGS[n.tagName];
        var inner = walk(n);
        if (n.tagName === 'DIV' || n.tagName === 'P') { out += (out && i ? '<br>' : '') + inner; return; } // Enter in some browsers
        if (!tag) { out += inner; return; }
        if (tag === 'br') { out += '<br>'; return; }
        if (!inner.replace(/<br>/g, '').trim()) return; // empty formatting
        // Keep the site's own markers: CSS classes (e.g. anniversary__gold, link-arrow) and the auto-updated year
        var cls = (tag === 'a' || tag === 'span') && /^[\w\s-]+$/.test(n.getAttribute('class') || '') ? ' class="' + n.getAttribute('class').trim() + '"' : '';
        if (tag === 'a') {
          var href = (n.getAttribute('href') || '').trim();
          if (!safeHref(href)) { out += inner; return; }
          out += '<a' + cls + ' href="' + esc(href) + '"' + (/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>';
          return;
        }
        if (tag === 'span' && n.hasAttribute('data-year')) { out += '<span data-year="">' + inner + '</span>'; return; }
        out += '<' + tag + (tag === 'span' ? cls : '') + '>' + inner + '</' + tag + '>';
      });
      return out;
    }
    return walk(tpl.content).replace(/(<br>\s*)+$/, '').replace(/\s+/g, ' ').trim();
  }

  /* opts.plain: text that can't carry formatting (SEO, attributes, system messages) — same editor, no format buttons.
     opts.history: array kept by the caller so "Undo" survives re-renders of the list. */
  function plainText(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  /* Multi-paragraph texts (team bios): stored as <p>…</p>. Older bios are plain text with blank lines between paragraphs. */
  function toParagraphs(value) {
    var v = String(value || '');
    if (/<p[\s>]/i.test(v)) return v;
    var paras = v.split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    return paras.length ? paras.map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('') : '<p><br></p>';
  }
  function cleanParagraphs(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    var out = [], buffer = '';
    var flush = function () { var c = cleanInline(buffer); if (c.replace(/<br>/g, '').trim()) out.push(c); buffer = ''; };
    Array.prototype.forEach.call(tpl.content.childNodes, function (n) {
      if (n.nodeType === 1 && /^(P|DIV|H[1-6]|LI|BLOCKQUOTE)$/.test(n.tagName)) { flush(); buffer = n.innerHTML; flush(); }
      else if (n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName)) { flush(); Array.prototype.forEach.call(n.children, function (li) { buffer = li.innerHTML; flush(); }); }
      else buffer += n.nodeType === 1 ? n.outerHTML : esc(n.nodeValue || '');
    });
    flush();
    return out.map(function (p) { return '<p>' + p + '</p>'; }).join('');
  }
  function inlineEditor(value, label, onChange, opts) {
    opts = opts || {};
    var plain = !!opts.plain;
    var paras = !plain && !!opts.paragraphs; // Enter = new paragraph, Shift+Enter = line break
    var history = opts.history || [];
    var box = document.createElement('div');
    box.className = 'saw-inline' + (plain ? ' saw-inline--plain' : '') + (paras ? ' saw-inline--doc' : '');
    box.innerHTML =
      '<div class="saw-inline__bar" role="toolbar" aria-label="Formato">' +
        (plain ? '<span class="saw-inline__note">Texto simple (sin formato)</span>' :
        '<button type="button" data-wrap="strong" title="Negrita (Ctrl+B)"><b>B</b></button>' +
        '<button type="button" data-wrap="em" title="Cursiva (Ctrl+I)"><i>I</i></button>' +
        (paras ? '' : '<button type="button" data-span title="Segunda línea en negritas (títulos)">2ª línea</button>') +
        '<button type="button" data-br title="' + (paras ? 'Salto de línea (Mayús+Enter)' : 'Salto de línea') + '">↵</button>' +
        '<button type="button" data-link title="Enlace">Enlace</button>' +
        '<button type="button" data-cmd="unlink" title="Quitar enlace">Quitar enlace</button>' +
        '<button type="button" data-clear title="Quitar formato">Quitar formato</button>') +
        '<button type="button" class="saw-inline__undo" data-undo title="Deshacer (Ctrl+Z)">↶ Deshacer</button>' +
      '</div>' +
      '<div class="saw-inline__area" data-no-i18n contenteditable="true" role="textbox" aria-multiline="' + !plain + '" aria-label="' + esc(label) + '"></div>';
    var area = $('.saw-inline__area', box);
    var undoBtn = $('[data-undo]', box);
    if (plain) area.textContent = value; else area.innerHTML = paras ? toParagraphs(value) : value;

    var output = function () { return plain ? plainText(area.textContent) : paras ? cleanParagraphs(area.innerHTML) : cleanInline(area.innerHTML); };
    var refreshUndo = function () { undoBtn.disabled = !history.length; };
    var changed = function () { refreshUndo(); onChange(output()); };
    // History: one snapshot before each toolbar action, and one per burst of typing
    var typing = null;
    var snapshot = function () {
      var s = area.innerHTML;
      if (history[history.length - 1] !== s) history.push(s);
      if (history.length > 100) history.shift();
    };
    var exec = function (cmd, val) { snapshot(); area.focus(); document.execCommand(cmd, false, val); changed(); };
    var undo = function () {
      clearTimeout(typing); typing = null;
      if (!history.length) return;
      area.innerHTML = history.pop();
      changed();
    };
    area.addEventListener('beforeinput', function (e) {
      if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); if (e.inputType === 'historyUndo') undo(); return; }
      if (!typing) snapshot();
      clearTimeout(typing);
      typing = setTimeout(function () { typing = null; }, 800);
    });
    area.addEventListener('keydown', function (e) {
      var mod = e.ctrlKey || e.metaKey;
      if (mod && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); undo(); return; }
      if (mod && (e.key === 'y' || e.key === 'Y' || (e.shiftKey && (e.key === 'z' || e.key === 'Z')))) { e.preventDefault(); return; } // no native redo: it would desync the history
      if (e.key === 'Enter') {
        e.preventDefault();
        if (paras && !e.shiftKey) { document.execCommand('defaultParagraphSeparator', false, 'p'); exec('insertParagraph'); }
        else if (!plain) lineBreak(); // a line break, never a new paragraph
      }
      if (mod && /^[biu]$/i.test(e.key)) { // native shortcuts would bypass the history and the allowed tags
        e.preventDefault();
        if (!plain && /^[bi]$/i.test(e.key)) wrapInline(/^b$/i.test(e.key) ? 'strong' : 'em');
      }
    });
    area.addEventListener('paste', function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData('text/plain');
      if (!paras) { exec('insertText', text.replace(/\s*\n\s*/g, ' ')); return; }
      // Pasted paragraphs (blank lines) stay paragraphs
      snapshot();
      document.execCommand('defaultParagraphSeparator', false, 'p');
      text.split(/\n\s*\n/).forEach(function (p, i) {
        if (i) document.execCommand('insertParagraph');
        document.execCommand('insertText', false, p.replace(/\s*\n\s*/g, ' ').trim());
      });
      changed();
    });
    area.addEventListener('drop', function (e) { e.preventDefault(); });
    area.addEventListener('input', changed);

    // Keep the selection when a toolbar button is pressed
    $$('button', box).forEach(function (b) { b.addEventListener('mousedown', function (e) { e.preventDefault(); }); });
    undoBtn.addEventListener('click', undo);
    refreshUndo();
    box.getValue = output;

    /* Line break done by hand: a <br> at the very end of a block is invisible, so the browser moves the caret
       to the next paragraph. A second, placeholder <br> keeps it on the new line (trailing <br>s are dropped on save). */
    function lineBreak() {
      var sel = window.getSelection();
      if (!sel.rangeCount || !area.contains(sel.anchorNode)) { area.focus(); sel = window.getSelection(); if (!sel.rangeCount) return; }
      snapshot();
      var range = sel.getRangeAt(0);
      range.deleteContents();
      var br = document.createElement('br');
      range.insertNode(br);
      var next = br.nextSibling;
      while (next && next.nodeType === 3 && !next.nodeValue.length) next = next.nextSibling;
      if (!next) br.parentNode.appendChild(document.createElement('br'));
      var after = document.createRange();
      after.setStartAfter(br); after.collapse(true);
      sel.removeAllRanges(); sel.addRange(after);
      changed();
    }

    // Bold / italic done by hand (execCommand adds inline styles and fights the editor's CSS): toggles <strong>/<em>
    function unwrap(n) { n.replaceWith.apply(n, Array.prototype.slice.call(n.childNodes)); }
    function selected(msg) {
      var sel = window.getSelection();
      if (!sel.rangeCount || sel.isCollapsed || !area.contains(sel.anchorNode)) { toast(msg, 'error'); return null; }
      return sel;
    }
    function wrapInline(tag) {
      var sel = selected('Seleccione el texto al que quiere dar formato.');
      if (!sel) return;
      var match = tag === 'strong' ? 'strong, b' : 'em, i';
      var range = sel.getRangeAt(0);
      var anc = range.commonAncestorContainer;
      var existing = (anc.nodeType === 1 ? anc : anc.parentNode).closest(match);
      snapshot();
      if (existing && area.contains(existing)) unwrap(existing);
      else {
        var frag = range.extractContents();
        Array.prototype.forEach.call(frag.querySelectorAll(match), unwrap);
        var el = document.createElement(tag);
        el.appendChild(frag);
        range.insertNode(el);
        var r = document.createRange(); r.selectNodeContents(el);
        sel.removeAllRanges(); sel.addRange(r);
      }
      area.normalize();
      changed();
    }
    if (plain) return box;

    $$('[data-cmd]', box).forEach(function (b) { b.addEventListener('click', function () { exec(b.getAttribute('data-cmd')); }); });
    $$('[data-wrap]', box).forEach(function (b) { b.addEventListener('click', function () { wrapInline(b.getAttribute('data-wrap')); }); });
    $('[data-br]', box).addEventListener('click', function () { lineBreak(); });
    $('[data-clear]', box).addEventListener('click', function () {
      var sel = selected('Seleccione el texto al que quiere quitar el formato.');
      if (!sel) return;
      exec('removeFormat');
      // removeFormat doesn't touch spans or links: unwrap them too
      Array.prototype.forEach.call(area.querySelectorAll('span, a'), function (s) { if (sel.containsNode(s, true)) s.replaceWith.apply(s, Array.prototype.slice.call(s.childNodes)); });
      changed();
    });
    if (!paras) $('[data-span]', box).addEventListener('click', function () {
      var sel = selected('Seleccione el texto que irá en la segunda línea en negritas.');
      if (!sel) return;
      snapshot();
      var range = sel.getRangeAt(0);
      var span = document.createElement('span');
      try { range.surroundContents(span); } catch (e) { span.appendChild(range.extractContents()); range.insertNode(span); }
      sel.removeAllRanges();
      changed();
    });
    $('[data-link]', box).addEventListener('click', function () {
      var sel = selected('Seleccione el texto que será el enlace.');
      if (!sel) return;
      var range = sel.getRangeAt(0);
      var url = window.prompt(window.SAW_I18N ? SAW_I18N.t('URL del enlace (https://…, mailto:…)') : 'URL del enlace (https://…, mailto:…)');
      if (!url) return;
      url = url.trim();
      if (!safeHref(url)) { toast('Enlace no válido. Use https://…, mailto:…, tel:… o una página del sitio (ej. contact.html).', 'error'); return; }
      sel.removeAllRanges(); sel.addRange(range);
      exec('createLink', url);
    });
    return box;
  }

  function textsView() {
    setTitle('Textos del sitio');
    var changes = {};
    var st = { group: 'Textos del sitio', q: '' };
    api('GET', '/admin/texts').then(function (out) {
      var all = out.data;
      var groups = ['Textos del sitio', 'SEO / Meta', 'Mensajes del sistema'];
      view().innerHTML =
        '<p class="saw-welcome">Edite los textos en inglés y español. Los cambios se ven en el sitio al recargar la página.</p>' +
        '<p class="saw-intro">Seleccione el texto y use B (negritas), I (cursiva), «2ª línea» (segunda línea en negritas de los títulos), ↵ (salto de línea) o «Enlace». No necesita escribir etiquetas HTML. «Deshacer» (o Ctrl+Z) revierte el último cambio de cada campo. Los textos de SEO, mensajes del sistema y textos alternativos son texto simple.</p>' +
        '<div class="saw-toolbar"><div class="saw-tabs" role="group" aria-label="Sección">' + groups.map(function (g) {
          return '<button type="button" class="saw-tab" data-group="' + esc(g) + '" aria-pressed="' + (g === st.group) + '">' + esc(g) + '</button>';
        }).join('') + '</div><input class="saw-input saw-toolbar__grow" type="search" placeholder="Buscar texto en inglés o español…" data-q aria-label="Buscar texto"></div>' +
        '<div class="saw-texts" data-rows></div>' +
        '<div class="saw-savebar"><button class="saw-btn saw-btn--gold" type="button" data-save disabled>Guardar cambios</button></div>';

      var rowsEl = $('[data-rows]', view());
      var saveBtn = $('[data-save]', view());
      var byKey = {};
      var histories = {}; // per field, so Undo survives filtering and tab changes
      all.forEach(function (t) { byKey[t.key] = t; var cl = t.html ? cleanInline : plainText; t.enClean = cl(t.en); t.esClean = cl(t.es); });
      function refreshSave() {
        var n = Object.keys(changes).length;
        saveBtn.disabled = !n;
        saveBtn.textContent = n ? 'Guardar cambios (' + n + ')' : 'Guardar cambios';
        state.dirty = n > 0;
      }
      function track(key, lang, value) {
        var t = byKey[key];
        var c = changes[key] || { key: key, en: t.en, es: t.es };
        c[lang] = value;
        var same = (c.en === t.enClean || c.en === t.en) && (c.es === t.esClean || c.es === t.es);
        if (same) delete changes[key]; else changes[key] = c;
        var row = rowsEl.querySelector('[data-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
        if (row) row.classList.toggle('is-dirty', !!changes[key]);
        refreshSave();
      }
      function render() {
        var q = st.q.toLowerCase();
        var plain = function (s) { return String(s || '').replace(/<[^>]+>/g, ' ').toLowerCase(); };
        var rows = all.filter(function (t) {
          return q ? (t.key + ' ' + plain(t.en) + ' ' + plain(t.es)).indexOf(q) !== -1 : t.group === st.group;
        }).slice(0, 400);
        rowsEl.innerHTML = rows.length ? '' : '<div class="saw-card saw-empty">Sin resultados.</div>';
        rows.forEach(function (t) {
          var c = changes[t.key] || {};
          var row = document.createElement('div');
          row.className = 'saw-text-row' + (changes[t.key] ? ' is-dirty' : '') + (t.html ? ' saw-text-row--rich' : '');
          row.setAttribute('data-key', t.key);
          row.innerHTML = '<div><code data-no-i18n>' + esc(t.key) + '</code></div><div data-col="en"><span class="saw-text-row__lang">EN</span></div><div data-col="es"><span class="saw-text-row__lang">ES</span></div>';
          ['en', 'es'].forEach(function (lang) {
            var value = c[lang] != null ? c[lang] : t[lang];
            var cell = $('[data-col="' + lang + '"]', row);
            var hk = t.key + '|' + lang;
            cell.appendChild(inlineEditor(value, t.key + (lang === 'en' ? ' inglés' : ' español'), function (v) { track(t.key, lang, v); },
              { plain: !t.html, history: histories[hk] || (histories[hk] = []) }));
          });
          rowsEl.appendChild(row);
        });
      }
      $$('[data-group]', view()).forEach(function (b) {
        b.addEventListener('click', function () {
          st.group = b.getAttribute('data-group'); st.q = ''; $('[data-q]', view()).value = '';
          $$('[data-group]', view()).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          render();
        });
      });
      var tm;
      $('[data-q]', view()).addEventListener('input', function (e) { clearTimeout(tm); tm = setTimeout(function () { st.q = e.target.value.trim(); render(); }, 250); });
      saveBtn.addEventListener('click', function () {
        var list = Object.keys(changes).map(function (k) { return changes[k]; });
        saveBtn.disabled = true;
        api('PUT', '/admin/texts', { changes: list }).then(function () {
          return api('GET', '/admin/texts');
        }).then(function (fresh) {
          all = fresh.data; byKey = {};
          all.forEach(function (t) { byKey[t.key] = t; var cl = t.html ? cleanInline : plainText; t.enClean = cl(t.en); t.esClean = cl(t.es); });
          changes = {}; histories = {};
          refreshSave();
          render();
          toast('Textos guardados. Recargue el sitio para verlos.', 'ok');
        }).catch(function (err) {
          (err.errors || []).forEach(function (e) { toast(e.field + ': ' + e.message, 'error'); });
          errorToast(err);
          refreshSave();
        });
      });
      render();
    }).catch(function (err) { view().innerHTML = '<div class="saw-card saw-empty">' + esc(err.message) + '</div>'; });
  }

  /* ======================================================================
     File repository (OneDrive) — roles admin, editor, uploader, client
     ====================================================================== */

  function fileTypeBadge(f) {
    var ext = (f.file_name.split('.').pop() || '').toLowerCase();
    var kind = /^(pdf)$/.test(ext) ? 'pdf' : /^(docx?)$/.test(ext) ? 'doc' : /^(xlsx?|csv)$/.test(ext) ? 'xls' : /^(pptx?)$/.test(ext) ? 'ppt' : /^(txt)$/.test(ext) ? 'txt' : '';
    return '<span class="saw-filetype' + (kind ? ' saw-filetype--' + kind : '') + '">' + esc(ext.toUpperCase().slice(0, 4)) + '</span>';
  }
  var repoFileUrl = function (f, inline) { return API + '/admin/repository/' + f.id + '/download' + (inline ? '?inline=1' : ''); };

  /** Upload with progress (fetch has no upload progress) */
  function xhrUpload(url, formData, onProgress) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open('POST', url);
      xhr.withCredentials = true;
      xhr.setRequestHeader('X-Requested-With', 'fetch');
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      xhr.onload = function () {
        var data = null;
        try { data = JSON.parse(xhr.responseText); } catch (e) { data = { message: xhr.responseText }; }
        if (xhr.status === 401) { goLogin(); return reject({ status: 401, message: 'Sesión expirada.' }); }
        if (xhr.status >= 200 && xhr.status < 300) resolve(data);
        else reject({ status: xhr.status, message: (data && data.message) || 'Error ' + xhr.status, errors: data && data.errors, data: data });
      };
      xhr.onerror = function () { reject({ status: 0, message: 'No se pudo conectar con el servidor.' }); };
      xhr.send(formData);
    });
  }

  /* ----------------------------------------------------------------------
     Repository (client review, Nov 2026)
     · Users (uploader / client): only their own folder; they just add files (no title, tags or language).
     · Admin / editor: one folder per user (#/repository), open a folder to see and add its files.
     ---------------------------------------------------------------------- */
  var isOwnFilesUser = function () { return !state.features.content; };

  /** Tabs shown to users at the top of Files and My account (as in the client's reference) */
  function userTabs(active) {
    if (!isOwnFilesUser()) return '';
    return '<nav class="saw-tabs" aria-label="Secciones">' +
      '<a class="saw-tabs__tab' + (active === 'files' ? ' is-active' : '') + '" href="#/repository">Archivos</a>' +
      '<a class="saw-tabs__tab' + (active === 'account' ? ' is-active' : '') + '" href="#/account">Mi cuenta</a></nav>';
  }

  function repositoryView(parts) {
    var flag = new URLSearchParams((location.hash.split('?')[1] || '')).get('onedrive');
    if (flag) {
      var msgs = { connected: ['Cuenta de OneDrive conectada.', 'ok'], denied: ['Se canceló la conexión con OneDrive.', 'error'], state: ['La solicitud de conexión expiró. Intente de nuevo.', 'error'], error: ['No se pudo conectar OneDrive. Revise las credenciales de la app.', 'error'] };
      if (msgs[flag]) toast(msgs[flag][0], msgs[flag][1]);
      history.replaceState(null, '', '#/repository');
    }
    if (isOwnFilesUser()) return folderView(null);
    if (parts && parts[1] === 'u' && parts[2]) return folderView(Number(parts[2]));
    return foldersView();
  }

  /* ---- storage status card (admin / editor) ---- */
  function statusCard(root, onChange) {
    var box = $('[data-status]', root);
    if (!box) return;
    api('GET', '/admin/repository/status').then(function (res) {
      var info = res.data;
      var dot = info.connected ? 'is-ok' : info.configured ? 'is-bad' : '';
      var where = info.driver === 'onedrive' ? 'OneDrive' + (info.rootFolder ? ' · carpeta «' + info.rootFolder + '»' : '') : 'Servidor local';
      var quota = info.quota && info.quota.total ? ' · espacio usado ' + formatSize(info.quota.used) + ' de ' + formatSize(info.quota.total) : '';
      var btns = '';
      if (state.features.repositorySettings && info.driver === 'onedrive') {
        if (info.auth === 'delegated' && info.configured && !info.connected) btns += '<button class="saw-btn saw-btn--gold" type="button" data-connect>Conectar OneDrive</button>';
        if (info.auth === 'delegated' && info.connected) btns += '<button class="saw-btn saw-btn--ghost" type="button" data-disconnect>Desconectar</button>';
        if (info.connected) btns += '<button class="saw-btn saw-btn--ghost" type="button" data-root>Cambiar carpeta</button>';
        if (info.connected) btns += '<button class="saw-btn saw-btn--ghost" type="button" data-sync>Sincronizar con OneDrive</button>';
      }
      box.innerHTML = '<div class="saw-repo-status__main"><span class="saw-repo-status__dot ' + dot + '"></span><div><strong>' + esc(where) + '</strong>' +
        (info.account ? ' <span class="saw-muted">(' + esc(info.account) + ')</span>' : '') +
        '<div class="saw-repo-status__meta">' + esc(info.message) + ' · ' + info.files + ' archivo' + (info.files === 1 ? '' : 's') + ' (' + formatSize(info.bytes) + ')' + esc(quota) + '</div></div></div>' + btns;
      var c = $('[data-connect]', box);
      if (c) c.addEventListener('click', function () { api('POST', '/admin/repository/onedrive/connect').then(function (r) { window.location.href = r.url; }).catch(errorToast); });
      var d = $('[data-disconnect]', box);
      if (d) d.addEventListener('click', function () {
        confirmDialog('Desconectar OneDrive', 'Los archivos permanecen en OneDrive, pero no se podrán subir ni descargar hasta volver a conectar la cuenta.', 'Desconectar', true).then(function (ok) {
          if (ok) api('DELETE', '/admin/repository/onedrive/connection').then(function () { toast('OneDrive desconectado.', 'ok'); statusCard(root, onChange); }).catch(errorToast);
        });
      });
      var r = $('[data-root]', box);
      if (r) r.addEventListener('click', function () {
        folderPicker(info.rootFolder, function () { statusCard(root, onChange); if (onChange) onChange(); });
      });
      var s = $('[data-sync]', box);
      if (s) s.addEventListener('click', function () {
        s.disabled = true; s.textContent = 'Sincronizando…';
        api('POST', '/admin/repository/sync').then(function (r) {
          toast('Sincronizado: ' + r.data.added + ' nuevos, ' + r.data.updated + ' actualizados, ' + r.data.missing + ' no encontrados.', 'ok');
          statusCard(root, onChange); if (onChange) onChange();
        }).catch(errorToast).finally(function () { s.disabled = false; s.textContent = 'Sincronizar con OneDrive'; });
      });
    }).catch(function (err) { box.innerHTML = '<span class="saw-repo-status__dot is-bad"></span> ' + esc(err.message); });
  }

  /* ---- Admin: choose the OneDrive folder that holds the repository ---- */
  function folderPicker(currentRoot, onDone) {
    var parentOf = function (p) { var i = p.lastIndexOf('/'); return i < 0 ? '' : p.slice(0, i); };
    var same = function (a, b) { return a.toLowerCase() === b.toLowerCase(); };
    var inside = function (a, b) { return a.toLowerCase().indexOf(b.toLowerCase() + '/') === 0; };
    var path = parentOf(currentRoot || '');
    var m = openModal(
      '<div class="saw-modal__head"><h2>Carpeta del repositorio</h2><button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-close>Cerrar</button></div>' +
      '<div class="saw-modal__body saw-picker">' +
        '<p class="saw-picker__current">Carpeta actual: <strong>' + esc(currentRoot || '—') + '</strong></p>' +
        '<nav class="saw-crumbs saw-picker__crumbs" aria-label="Ruta" data-crumbs></nav>' +
        '<div class="saw-picker__list" data-list aria-live="polite"></div>' +
        '<div class="saw-picker__new"><input class="saw-input" type="text" maxlength="120" placeholder="Nombre de la nueva carpeta" aria-label="Nombre de la nueva carpeta" data-new>' +
          '<button class="saw-btn saw-btn--ghost" type="button" data-create>Crear carpeta aquí</button></div>' +
        '<label class="saw-picker__move"><input type="checkbox" data-move checked> <span>Mover los archivos y subcarpetas de la carpeta actual a la nueva</span></label>' +
        '<p class="saw-field__help" data-help></p>' +
      '</div>' +
      '<div class="saw-modal__foot"><button class="saw-btn saw-btn--ghost" type="button" data-close>Cancelar</button>' +
        '<button class="saw-btn" type="button" data-use>Usar esta carpeta</button></div>');
    var box = m.box, list = $('[data-list]', box), crumbs = $('[data-crumbs]', box), use = $('[data-use]', box), move = $('[data-move]', box), help = $('[data-help]', box);
    var helpText = function () {
      help.textContent = move.checked
        ? 'Los archivos conservan sus enlaces y aparecen en la nueva carpeta. En OneDrive, la carpeta anterior queda vacía.'
        : 'Los archivos actuales se quedan en la carpeta anterior y, al sincronizar, aparecerán como «no encontrados» en el SAW.';
    };
    move.addEventListener('change', helpText); helpText();
    var refreshUse = function () {
      var bad = !path || same(path, currentRoot || '') || inside(path, currentRoot || '') || inside(currentRoot || '', path);
      use.disabled = bad;
      use.title = !path ? 'Entre a una carpeta para elegirla.' : same(path, currentRoot || '') ? 'Esa ya es la carpeta del repositorio.' : bad ? 'No puede estar dentro de la carpeta actual (ni al revés).' : '';
    };
    function load(p) {
      list.innerHTML = '<p class="saw-muted">Cargando…</p>';
      api('GET', '/admin/repository/onedrive/folders?path=' + encodeURIComponent(p)).then(function (res) {
        path = res.data.path;
        var parts = path ? path.split('/') : [];
        crumbs.innerHTML = '<a href="#" data-go="">OneDrive</a>' + parts.map(function (name, i) {
          var to = parts.slice(0, i + 1).join('/');
          return '<span>/</span>' + (i === parts.length - 1 ? '<span>' + esc(name) + '</span>' : '<a href="#" data-go="' + esc(to) + '">' + esc(name) + '</a>');
        }).join('');
        var rows = res.data.folders.map(function (fo) {
          var isCurrent = same(fo.path, currentRoot || '');
          return '<button class="saw-picker__item' + (isCurrent ? ' is-current' : '') + '" type="button" data-go="' + esc(fo.path) + '">' + FOLDER_ICON +
            '<span class="saw-picker__name">' + esc(fo.name) + '</span>' +
            (isCurrent ? '<span class="saw-picker__tag">Actual</span>' : '') +
            '<span class="saw-picker__count">' + fo.children + ' elemento' + (fo.children === 1 ? '' : 's') + '</span></button>';
        }).join('');
        list.innerHTML = (path ? '<button class="saw-picker__item saw-picker__up" type="button" data-go="' + esc(parentOf(path)) + '">↑ <span class="saw-picker__name">Subir un nivel</span></button>' : '') +
          (rows || '<p class="saw-muted">Esta carpeta no tiene subcarpetas.</p>');
        use.textContent = path ? 'Usar «' + path + '»' : 'Usar esta carpeta';
        refreshUse();
      }).catch(function (err) { list.innerHTML = '<p class="saw-field__error">' + esc(err.message) + '</p>'; });
    }
    box.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]');
      if (go) { e.preventDefault(); load(go.getAttribute('data-go')); }
    });
    $('[data-create]', box).addEventListener('click', function () {
      var input = $('[data-new]', box), name = input.value.trim();
      if (!name) { input.focus(); return; }
      api('POST', '/admin/repository/onedrive/folders', { parent: path, name: name }).then(function (res) {
        input.value = ''; toast('Carpeta creada.', 'ok'); load(res.data.path);
      }).catch(errorToast);
    });
    use.addEventListener('click', function () {
      use.disabled = true; use.textContent = move.checked ? 'Moviendo archivos…' : 'Guardando…';
      api('PUT', '/admin/repository/onedrive/root', { path: path, moveFiles: move.checked }).then(function (res) {
        var d = res.data;
        toast('Carpeta del repositorio: «' + d.rootFolder + '».' + (move.checked ? ' Elementos movidos: ' + d.moved + '.' : ''), 'ok');
        (d.failed || []).forEach(function (msg) { toast('No se pudo mover: ' + msg, 'error'); });
        if (d.sync && d.sync.error) toast(d.sync.error, 'error');
        m.close(); if (onDone) onDone();
      }).catch(function (err) { errorToast(err); use.disabled = false; use.textContent = 'Usar «' + path + '»'; });
    });
    load(path);
  }

  var FOLDER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l2 2h8.4A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" fill="currentColor"/></svg>';

  /* ---- Admin / editor: one folder per user ---- */
  function foldersView() {
    setTitle('Repositorio de archivos');
    view().innerHTML =
      '<section class="saw-card saw-repo-status" data-status><div class="saw-loading">Verificando almacenamiento…</div></section>' +
      '<section class="saw-card saw-files">' +
        '<div class="saw-files__bar"><nav class="saw-crumbs" aria-label="Ruta"><span class="saw-crumbs__home" aria-hidden="true">⌂</span><span>Inicio</span></nav>' +
          '<div class="saw-files__tools"><input class="saw-input saw-input--sm" type="search" placeholder="Buscar usuario o correo…" data-q aria-label="Buscar carpeta">' +
          '<button class="saw-icon-btn" type="button" data-refresh aria-label="Actualizar" title="Actualizar">↻</button></div></div>' +
        '<div class="saw-folders" data-folders><div class="saw-loading">Cargando…</div></div>' +
      '</section>';
    var root = view();
    var all = [];
    statusCard(root, load);
    function render(q) {
      var list = all.filter(function (f) { return !q || (f.name + ' ' + f.email).toLowerCase().indexOf(q) !== -1; });
      $('[data-folders]', root).innerHTML = list.length ? list.map(function (f) {
        return '<a class="saw-folder" href="#/repository/u/' + f.id + '">' + FOLDER_ICON +
          '<span class="saw-folder__text" data-no-i18n><strong>' + esc(f.name) + '</strong><span>' + esc(f.email) + '</span></span>' +
          '<span class="saw-folder__count" title="' + formatSize(f.bytes) + '">' + f.files + '</span></a>';
      }).join('') : '<p class="saw-empty">' + (q ? 'Ninguna carpeta coincide con la búsqueda.' : 'Todavía no hay usuarios con carpeta. Cree usuarios con el rol «Carga de archivos» o «Cliente» en Sistema › Usuarios.') + '</p>';
    }
    function load() {
      api('GET', '/admin/repository/folders').then(function (res) { all = res.data; render(($('[data-q]', root).value || '').trim().toLowerCase()); }).catch(errorToast);
    }
    $('[data-q]', root).addEventListener('input', function (e) { render(e.target.value.trim().toLowerCase()); });
    $('[data-refresh]', root).addEventListener('click', load);
    load();
  }

  /* ---- Toolbar icons (files grid) ---- */
  var ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 10.5 12 4l8.5 6.5V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sort: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16M12 4v16M18 4v16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4" y="13" width="4" height="3" rx="1" fill="currentColor"/><rect x="10" y="7" width="4" height="3" rx="1" fill="currentColor"/><rect x="16" y="15" width="4" height="3" rx="1" fill="currentColor"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M5 3v4h4M19 21v-4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor"/></svg>',
  };
  var tr = function (s) { return window.SAW_I18N ? SAW_I18N.t(s) : s; };

  /* Small dropdown menu anchored to a button: items = [{ label, checked, run }] */
  function popMenu(btn, items) {
    var old = document.querySelector('.saw-menu');
    if (old) { var same = old._btn === btn; old._close(); if (same) return; }
    var menu = document.createElement('div');
    menu.className = 'saw-menu';
    menu.setAttribute('role', 'menu');
    menu.innerHTML = items.map(function (it, i) {
      return '<button type="button" role="menuitem" data-i="' + i + '"' + (it.checked ? ' aria-checked="true" class="is-checked"' : '') + '>' + esc(it.label) + '</button>';
    }).join('');
    document.body.appendChild(menu);
    var r = btn.getBoundingClientRect();
    menu.style.top = (r.bottom + window.scrollY + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(r.right + window.scrollX - menu.offsetWidth, document.documentElement.clientWidth - menu.offsetWidth - 8)) + 'px';
    btn.setAttribute('aria-expanded', 'true');
    var close = function () {
      menu.remove(); btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('mousedown', outside, true); document.removeEventListener('keydown', key, true);
      window.removeEventListener('hashchange', close);
    };
    var outside = function (e) { if (!menu.contains(e.target) && !btn.contains(e.target)) close(); };
    var key = function (e) { if (e.key === 'Escape') { close(); btn.focus(); } };
    menu._btn = btn; menu._close = close;
    document.addEventListener('mousedown', outside, true); document.addEventListener('keydown', key, true);
    window.addEventListener('hashchange', close);
    $$('[data-i]', menu).forEach(function (b) { b.addEventListener('click', function () { close(); items[Number(b.getAttribute('data-i'))].run(); }); });
    var first = $('button', menu); if (first) first.focus();
  }

  var FILE_SORTS = [
    { label: 'Más recientes', sort: 'created_at', dir: 'desc' },
    { label: 'Más antiguos', sort: 'created_at', dir: 'asc' },
    { label: 'Nombre (A–Z)', sort: 'file_name', dir: 'asc' },
    { label: 'Nombre (Z–A)', sort: 'file_name', dir: 'desc' },
    { label: 'Tamaño (mayor primero)', sort: 'size_bytes', dir: 'desc' },
    { label: 'Tamaño (menor primero)', sort: 'size_bytes', dir: 'asc' },
  ];

  /* ---- One folder: the user's own (ownerId null, card grid) or, for admin, a given user's (table) ---- */
  function folderView(ownerId) {
    var mine = ownerId === null;
    var owner = null;
    var info = null;
    setTitle(mine ? 'Mis archivos' : 'Carpeta');
    var tools = mine
      ? '<div class="saw-files__tools saw-files__tools--icons">' +
          '<input class="saw-input saw-input--sm saw-files__search" type="search" placeholder="Buscar archivo…" data-q aria-label="Buscar archivo" hidden>' +
          '<button class="saw-tool" type="button" data-search-toggle aria-label="Buscar" title="Buscar">' + ICONS.search + '</button>' +
          '<button class="saw-tool" type="button" data-sort aria-label="Ordenar" title="Ordenar" aria-haspopup="menu" aria-expanded="false">' + ICONS.sort + '</button>' +
          '<button class="saw-tool" type="button" data-more aria-label="Más opciones" title="Más opciones" aria-haspopup="menu" aria-expanded="false">' + ICONS.more + '</button>' +
          '<button class="saw-tool" type="button" data-refresh aria-label="Actualizar" title="Actualizar">' + ICONS.refresh + '</button>' +
        '</div>'
      : '<div class="saw-files__tools"><input class="saw-input saw-input--sm" type="search" placeholder="Buscar archivo…" data-q aria-label="Buscar archivo">' +
          '<button class="saw-icon-btn" type="button" data-refresh aria-label="Actualizar" title="Actualizar">↻</button></div>';
    view().innerHTML = userTabs('files') +
      (mine ? '' : '<section class="saw-card saw-repo-status" data-status><div class="saw-loading">Verificando almacenamiento…</div></section>') +
      '<section class="saw-card saw-files' + (mine ? ' saw-files--grid' : '') + '">' +
        '<div class="saw-files__bar"><nav class="saw-crumbs" aria-label="Ruta">' +
          (mine ? '<span class="saw-crumbs__home" aria-hidden="true">' + ICONS.home + '</span><span aria-hidden="true">›</span><span>Mi carpeta</span>'
                : '<a href="#/repository" class="saw-crumbs__home" aria-label="Todas las carpetas">⌂</a><a href="#/repository">Inicio</a><span aria-hidden="true">›</span><span data-owner data-no-i18n>…</span>') +
        '</nav>' + tools + '</div>' +
        (mine
          ? '<div class="saw-fgrid" data-rows aria-live="polite"><div class="saw-loading">Cargando…</div></div>'
          : '<div class="saw-table-wrap saw-table-wrap--flat"><table class="saw-table"><thead><tr><th>Archivo</th><th>Tamaño</th><th>Fecha</th><th class="sr-only">Acciones</th></tr></thead>' +
            '<tbody data-rows><tr><td colspan="4" class="saw-loading">Cargando…</td></tr></tbody></table></div>') +
        '<div class="saw-pager" data-pager></div>' +
      '</section>' +
      '<section class="saw-card saw-addfiles" data-drop>' +
        '<input type="file" multiple hidden data-file>' +
        '<input type="file" multiple hidden webkitdirectory data-folder>' +
        '<div><h2>Agregar archivos</h2>' +
          (mine
            ? '<p><button type="button" class="saw-link" data-pick-folder>O seleccione una carpeta</button></p><p class="saw-muted saw-addfiles__hint">También puede arrastrar archivos aquí. <span data-limits></span></p>'
            : '<p class="saw-muted">Arrastre los archivos aquí o <button type="button" class="saw-link" data-pick>elija desde su equipo</button>. <span data-limits></span></p>') +
        '<div class="saw-progress" data-progress hidden><span></span></div></div>' +
        '<button class="saw-addfiles__btn" type="button" data-pick aria-label="Agregar archivos" title="Agregar archivos">+</button>' +
      '</section>';
    var root = view();
    var st = { q: '', page: 1, sort: 'created_at', dir: 'desc' };
    var fileInput = $('[data-file]', root);
    var folderInput = $('[data-folder]', root);
    var drop = $('[data-drop]', root);
    if (!mine) statusCard(root, load);

    api('GET', '/admin/repository/status').then(function (res) {
      info = res.data;
      fileInput.setAttribute('accept', info.extensions.join(','));
      $('[data-limits]', root).textContent = info.extensions.map(function (e) { return e.slice(1).toUpperCase(); }).join(', ') + ' · máximo ' + info.maxMb + ' MB por archivo.';
    }).catch(function () {});
    if (!mine) {
      api('GET', '/admin/repository/folders').then(function (res) {
        owner = res.data.filter(function (f) { return f.id === ownerId; })[0];
        var label = owner ? owner.name + ' (' + owner.email + ')' : 'Usuario #' + ownerId;
        $('[data-owner]', root).textContent = label;
        setTitle(owner ? owner.name : 'Carpeta');
      }).catch(errorToast);
    }

    /* upload: files only, straight into the folder; sent in batches of 10 (the API's limit per request),
       so a whole folder can be added at once */
    function upload(list) {
      var max = info ? info.maxMb : 100;
      var exts = info ? info.extensions : null;
      var files = [], skipped = [];
      Array.prototype.forEach.call(list, function (f) {
        if (/^\./.test(f.name)) return; // hidden system files inside folders (.DS_Store…)
        var ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
        if (exts && exts.indexOf(ext) === -1) return skipped.push(tr('Tipo no permitido:') + ' ' + f.name);
        if (f.size > max * 1048576) return skipped.push(tr('Demasiado grande (máx.') + ' ' + max + ' MB): ' + f.name);
        files.push(f);
      });
      if (skipped.length === 1) toast(skipped[0], 'error');
      else if (skipped.length > 1) toast(skipped.length + ' archivos omitidos (tipo no permitido o demasiado grandes).', 'error');
      if (!files.length) return;
      var batches = [];
      for (var i = 0; i < files.length; i += 10) batches.push(files.slice(i, i + 10));
      var total = files.reduce(function (s, f) { return s + f.size; }, 0) || 1;
      var done = 0, saved = 0;
      var bar = $('[data-progress]', root);
      bar.hidden = false;
      drop.classList.add('is-busy');
      batches.reduce(function (chain, batch) {
        return chain.then(function () {
          var fd = new FormData();
          if (!mine) fd.append('owner', String(ownerId));
          batch.forEach(function (f) { fd.append('files', f); });
          var size = batch.reduce(function (s, f) { return s + f.size; }, 0);
          return xhrUpload(API + '/admin/repository', fd, function (p) { $('span', bar).style.width = Math.round((done + p * size) / total * 100) + '%'; })
            .then(function (out) { return out; }, function (err) { if (err.data && err.data.saved) return err.data; throw err; })
            .then(function (out) {
              done += size; saved += out.saved.length;
              (out.rejected || []).forEach(function (r) { toast(r.name + ': ' + r.message, 'error'); });
            });
        });
      }, Promise.resolve())
        .catch(errorToast)
        .finally(function () {
          if (saved) toast(saved + ' archivo' + (saved > 1 ? 's agregados.' : ' agregado.'), 'ok');
          st.page = 1; load(); if (!mine) statusCard(root, load);
          drop.classList.remove('is-busy');
          setTimeout(function () { bar.hidden = true; $('span', bar).style.width = '0'; }, 600);
        });
    }
    var pickFiles = function () { fileInput.click(); };
    var pickFolder = function () { folderInput.click(); };
    $$('[data-pick]', root).forEach(function (b) { b.addEventListener('click', pickFiles); });
    $$('[data-pick-folder]', root).forEach(function (b) { b.addEventListener('click', pickFolder); });
    fileInput.addEventListener('change', function () { upload(fileInput.files); fileInput.value = ''; });
    folderInput.addEventListener('change', function () { upload(folderInput.files); folderInput.value = ''; });
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
    drop.addEventListener('drop', function (e) { upload(e.dataTransfer.files); });

    var t;
    var q = $('[data-q]', root);
    q.addEventListener('input', function (e) { clearTimeout(t); t = setTimeout(function () { st.q = e.target.value; st.page = 1; load(); }, 300); });
    $('[data-refresh]', root).addEventListener('click', function () { load(); });
    if (mine) {
      var toggle = $('[data-search-toggle]', root);
      toggle.addEventListener('click', function () {
        if (q.hidden) { q.hidden = false; toggle.classList.add('is-on'); q.focus(); }
        else if (!q.value) { q.hidden = true; toggle.classList.remove('is-on'); }
        else q.focus();
      });
      q.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { q.value = ''; q.hidden = true; toggle.classList.remove('is-on'); toggle.focus(); if (st.q) { st.q = ''; st.page = 1; load(); } }
      });
      $('[data-sort]', root).addEventListener('click', function (e) {
        popMenu(e.currentTarget, FILE_SORTS.map(function (o) {
          return { label: tr(o.label), checked: o.sort === st.sort && o.dir === st.dir, run: function () { st.sort = o.sort; st.dir = o.dir; st.page = 1; load(); } };
        }));
      });
      $('[data-more]', root).addEventListener('click', function (e) {
        popMenu(e.currentTarget, [
          { label: tr('Subir archivos'), run: pickFiles },
          { label: tr('Subir una carpeta'), run: pickFolder },
        ]);
      });
    }

    function load() {
      var p = new URLSearchParams({ page: st.page, sort: st.sort, dir: st.dir, limit: mine ? 50 : 25 });
      if (st.q) p.set('q', st.q);
      if (!mine) p.set('owner', String(ownerId));
      api('GET', '/admin/repository?' + p).then(function (out) {
        var rows = $('[data-rows]', root);
        if (!rows) return;
        var byId = {};
        out.data.forEach(function (f) { byId[f.id] = f; });
        var icon = function (f) {
          return /^image\//.test(f.mime_type) && (f.storage === 'local' || !f.storage)
            ? '<img class="saw-thumb" src="' + esc(repoFileUrl(f, true)) + '" alt="" loading="lazy">' : fileTypeBadge(f);
        };
        var empty = st.q ? 'Ningún archivo coincide con la búsqueda.' : 'Esta carpeta todavía no tiene archivos. Agréguelos abajo.';
        if (mine) {
          rows.innerHTML = out.data.length ? out.data.map(function (f) {
            return '<div class="saw-fcard' + (f.is_missing ? ' is-missing' : '') + '">' +
              '<a class="saw-fcard__main" href="' + esc(repoFileUrl(f)) + '" target="_blank" rel="noopener" title="' + esc(f.file_name) + '">' + icon(f) +
                '<span class="saw-fcard__text" data-no-i18n><strong>' + esc(f.file_name) + '</strong>' +
                '<span>' + formatSize(Number(f.size_bytes)) + ' · ' + esc(formatDate(f.created_at)) + '</span></span></a>' +
              '<button class="saw-fcard__info" type="button" data-info="' + f.id + '" title="' + esc(tr('Detalles')) + '" aria-label="' + esc(tr('Detalles') + ': ' + f.file_name) + '">' + ICONS.info + '</button>' +
            '</div>';
          }).join('') : '<p class="saw-empty">' + empty + '</p>';
          $$('[data-info]', rows).forEach(function (b) { b.addEventListener('click', function () { details(byId[b.getAttribute('data-info')]); }); });
        } else {
          rows.innerHTML = out.data.length ? out.data.map(function (f) {
            return '<tr class="is-static">' +
              '<td data-no-i18n><div class="saw-file-cell">' + icon(f) + '<span class="saw-file-cell__text"><span class="saw-file-cell__title">' + esc(f.file_name) +
                (f.is_missing ? ' <span class="saw-badge saw-badge--bad">No disponible</span>' : '') + '</span>' +
                (f.uploaded_by_name ? '<span class="saw-file-cell__name">Subido por ' + esc(f.updated_by_name || f.uploaded_by_name) + '</span>' : '') + '</span></div></td>' +
              '<td>' + formatSize(Number(f.size_bytes)) + '</td>' +
              '<td>' + esc(formatDate(f.created_at)) + '</td>' +
              '<td class="saw-actions-cell"><div class="saw-row-actions">' +
                '<a class="saw-btn saw-btn--ghost saw-btn--sm" href="' + esc(repoFileUrl(f)) + '" target="_blank" rel="noopener">Descargar</a>' +
                '<button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-rename="' + f.id + '">Renombrar</button>' +
                '<button class="saw-btn saw-btn--danger saw-btn--sm" type="button" data-del="' + f.id + '">Eliminar</button>' +
              '</div></td></tr>';
          }).join('') : '<tr><td colspan="4" class="saw-empty">' + empty + '</td></tr>';
          $$('[data-rename]', rows).forEach(function (b) { b.addEventListener('click', function () { renameFile(byId[b.getAttribute('data-rename')]); }); });
          $$('[data-del]', rows).forEach(function (b) { b.addEventListener('click', function () { deleteFile(byId[b.getAttribute('data-del')]); }); });
        }
        var m = out.meta;
        $('[data-pager]', root).innerHTML = m.total + ' archivo' + (m.total === 1 ? '' : 's') + (m.pages > 1
          ? ' · página ' + m.page + ' de ' + m.pages +
            ' <button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-p="' + (m.page - 1) + '"' + (m.page <= 1 ? ' disabled' : '') + '>‹ Anterior</button>' +
            '<button class="saw-btn saw-btn--ghost saw-btn--sm" type="button" data-p="' + (m.page + 1) + '"' + (m.page >= m.pages ? ' disabled' : '') + '>Siguiente ›</button>' : '');
        $$('[data-p]', root).forEach(function (b) { b.addEventListener('click', function () { st.page = Number(b.getAttribute('data-p')); load(); }); });
      }).catch(errorToast);
    }

    /* ⓘ on a card: file details and its actions */
    function details(f) {
      var ext = (f.file_name.split('.').pop() || '').toUpperCase();
      var modal = openModal(
        '<div class="saw-modal__head"><h2 data-no-i18n>' + esc(f.file_name) + '</h2><button class="saw-icon-btn" type="button" data-close aria-label="Cerrar">✕</button></div>' +
        '<div class="saw-modal__body"><div class="saw-fdetails">' + fileTypeBadge(f) +
          '<dl>' +
            '<dt>Tipo de archivo</dt><dd data-no-i18n>' + esc(ext) + '</dd>' +
            '<dt>Tamaño</dt><dd data-no-i18n>' + formatSize(Number(f.size_bytes)) + '</dd>' +
            '<dt>Subido</dt><dd data-no-i18n>' + esc(formatDate(f.created_at)) + '</dd>' +
            (f.is_missing ? '<dt>Estado</dt><dd><span class="saw-badge saw-badge--bad">No disponible</span></dd>' : '') +
          '</dl></div></div>' +
        '<div class="saw-modal__foot"><button class="saw-btn saw-btn--danger" type="button" data-del>Eliminar</button><span class="saw-form-actions__spacer"></span>' +
          '<button class="saw-btn saw-btn--ghost" type="button" data-rename>Renombrar</button>' +
          '<a class="saw-btn saw-btn--gold" href="' + esc(repoFileUrl(f)) + '" target="_blank" rel="noopener">Descargar</a></div>', true);
      $('[data-rename]', modal.box).addEventListener('click', function () { modal.close(); renameFile(f); });
      $('[data-del]', modal.box).addEventListener('click', function () { modal.close(); deleteFile(f); });
    }

    function renameFile(f) {
      var modal = openModal(
        '<div class="saw-modal__head"><h2>Renombrar archivo</h2><button class="saw-icon-btn" type="button" data-close aria-label="Cerrar">✕</button></div>' +
        '<div class="saw-modal__body"><form class="saw-form" data-edit-form novalidate>' +
          '<div class="saw-field" data-field="file_name"><label for="e-name">Nombre del archivo</label><input class="saw-input" id="e-name" name="file_name" maxlength="200" value="' + esc(f.file_name) + '"><span class="saw-field__help">La extensión se conserva.</span><span class="saw-field__error" data-error></span></div>' +
        '</form></div>' +
        '<div class="saw-modal__foot"><span class="saw-form-actions__spacer"></span><button class="saw-btn saw-btn--ghost" type="button" data-close>Cancelar</button><button class="saw-btn saw-btn--gold" type="button" data-save>Guardar</button></div>');
      var form = $('[data-edit-form]', modal.box);
      var input = form.elements.file_name;
      input.focus(); input.setSelectionRange(0, Math.max(f.file_name.lastIndexOf('.'), 0) || f.file_name.length);
      function save() {
        var btn = $('[data-save]', modal.box);
        var fl = $('[data-field="file_name"]', form);
        fl.classList.remove('is-invalid'); $('[data-error]', fl).textContent = '';
        btn.disabled = true; btn.textContent = 'Guardando…';
        api('PUT', '/admin/repository/' + f.id, { file_name: input.value }).then(function () {
          toast('Archivo renombrado.', 'ok'); modal.close(); load();
        }).catch(function (err) {
          (err.errors || []).forEach(function (e) { if (e.field === 'file_name') { fl.classList.add('is-invalid'); $('[data-error]', fl).textContent = e.message; } });
          errorToast(err);
        }).finally(function () { btn.disabled = false; btn.textContent = 'Guardar'; });
      }
      $('[data-save]', modal.box).addEventListener('click', save);
      form.addEventListener('submit', function (e) { e.preventDefault(); save(); });
    }

    function deleteFile(f) {
      confirmDialog('Eliminar archivo', '¿Eliminar <strong>' + esc(f.file_name) + '</strong>? Esta acción no se puede deshacer desde aquí.', 'Eliminar', true).then(function (ok) {
        if (!ok) return;
        api('DELETE', '/admin/repository/' + f.id).then(function () { toast('Archivo eliminado.', 'ok'); load(); if (!mine) statusCard(root, load); }).catch(errorToast);
      });
    }

    load();
  }

  /* ----------------------------------------------------------------------
     My account (every role): name, email and password
     ---------------------------------------------------------------------- */
  function accountView(section) {
    setTitle('Mi cuenta');
    section = section === 'password' ? 'password' : 'account';
    var initials = (state.me.name || '?').split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase();
    view().innerHTML = userTabs('account') +
      '<section class="saw-card saw-account">' +
        '<aside class="saw-account__side">' +
          '<div class="saw-account__avatar" aria-hidden="true">' + esc(initials) + '</div>' +
          '<strong class="saw-account__name" data-me-name data-no-i18n>' + esc(state.me.name) + '</strong>' +
          '<span class="saw-muted">' + esc(label(state.me.role)) + '</span>' +
          '<nav class="saw-account__menu">' +
            '<a href="#/account" class="' + (section === 'account' ? 'is-active' : '') + '">Cuenta<span aria-hidden="true">›</span></a>' +
            '<a href="#/account/password" class="' + (section === 'password' ? 'is-active' : '') + '">Cambiar contraseña<span aria-hidden="true">›</span></a>' +
          '</nav>' +
        '</aside>' +
        '<div class="saw-account__main" data-main><div class="saw-loading">Cargando…</div></div>' +
      '</section>';
    var main = $('[data-main]', view());
    var field = function (name, labelText, type, value, extra) {
      return '<div class="saw-field" data-field="' + name + '"><label for="a-' + name + '">' + labelText + '</label>' +
        '<input class="saw-input" id="a-' + name + '" name="' + name + '" type="' + type + '" value="' + esc(value || '') + '"' + (extra || '') + '>' +
        '<span class="saw-field__error" data-error></span></div>';
    };
    function showErrors(form, err) {
      (err.errors || []).forEach(function (e) { var fl = $('[data-field="' + e.field + '"]', form); if (fl) { fl.classList.add('is-invalid'); $('[data-error]', fl).textContent = e.message; } });
      errorToast(err);
    }
    function clearErrors(form) { $$('.saw-field', form).forEach(function (fl) { fl.classList.remove('is-invalid'); var e = $('[data-error]', fl); if (e) e.textContent = ''; }); }

    if (section === 'account') {
      api('GET', '/admin/account').then(function (res) {
        var u = res.data;
        main.innerHTML = '<h2>Cuenta</h2><form class="saw-form" data-form novalidate>' +
          field('name', 'Nombre', 'text', u.name, ' maxlength="120" required autocomplete="name"') +
          field('email', 'Correo electrónico', 'email', u.email, ' maxlength="160" required autocomplete="email"') +
          '<p class="saw-muted">Último acceso: ' + esc(u.last_login_at ? formatDate(u.last_login_at) : '—') + '</p>' +
          '<div class="saw-form-actions"><button class="saw-btn saw-btn--gold" type="submit">Actualizar cuenta</button></div></form>';
        var form = $('[data-form]', main);
        form.addEventListener('submit', function (e) {
          e.preventDefault(); clearErrors(form);
          var btn = $('[type="submit"]', form); btn.disabled = true;
          api('PUT', '/admin/account', { name: form.elements.name.value, email: form.elements.email.value }).then(function (r) {
            state.me.name = r.data.name; state.me.email = r.data.email;
            $('#saw-user').textContent = state.me.name + ' · ' + label(state.me.role);
            $('[data-me-name]', view()).textContent = state.me.name;
            toast('Cuenta actualizada.', 'ok');
          }).catch(function (err) { showErrors(form, err); }).finally(function () { btn.disabled = false; });
        });
      }).catch(errorToast);
    } else {
      main.innerHTML = '<h2>Cambiar contraseña</h2><form class="saw-form" data-form novalidate>' +
        field('current', 'Contraseña actual', 'password', '', ' autocomplete="current-password" required') +
        field('password', 'Nueva contraseña', 'password', '', ' autocomplete="new-password" minlength="10" required') +
        field('confirm', 'Confirmar nueva contraseña', 'password', '', ' autocomplete="new-password" required') +
        '<p class="saw-muted">Mínimo 10 caracteres.</p>' +
        '<div class="saw-form-actions"><button class="saw-btn saw-btn--gold" type="submit">Actualizar contraseña</button></div></form>';
      var form = $('[data-form]', main);
      form.addEventListener('submit', function (e) {
        e.preventDefault(); clearErrors(form);
        if (form.elements.password.value !== form.elements.confirm.value) {
          return showErrors(form, { message: 'Las contraseñas no coinciden.', errors: [{ field: 'confirm', message: 'Las contraseñas no coinciden.' }] });
        }
        var btn = $('[type="submit"]', form); btn.disabled = true;
        api('PUT', '/admin/account/password', { current: form.elements.current.value, password: form.elements.password.value }).then(function () {
          form.reset(); toast('Contraseña actualizada.', 'ok');
        }).catch(function (err) { showErrors(form, err); }).finally(function () { btn.disabled = false; });
      });
    }
  }

  /* ======================================================================
     Boot
     ====================================================================== */
  $('#saw-menu').addEventListener('click', function () {
    var side = $('#saw-side');
    var open = !side.classList.contains('is-open');
    side.classList.toggle('is-open', open);
    this.setAttribute('aria-expanded', String(open));
  });
  $('#saw-logout').addEventListener('click', function () {
    api('POST', '/auth/logout').catch(function () {}).then(function () { state.dirty = false; window.location.href = (state.siteUrl || '') + '/login'; });
  });

  Promise.all([api('GET', '/admin/me'), api('GET', '/admin/schema')]).then(function (out) {
    state.me = out[0].data;
    state.siteUrl = (out[0].siteUrl || '').replace(/\/$/, '');
    state.schema = out[1].data;
    state.uploadMaxMb = out[1].uploadMaxMb;
    state.mediaTypes = out[1].mediaTypes;
    state.features = out[1].features || {};
    state.schema.forEach(function (r) { state.byKey[r.key] = r; });
    $('#saw-user').textContent = state.me.name + ' · ' + label(state.me.role);
    $('#saw-site').href = state.siteUrl + '/';
    // Sidebar label: the role, not always "Administrador"
    var brandRole = $('.saw-side__brand span');
    if (brandRole) brandRole.textContent = state.features.content ? 'Administrador' : 'Mi espacio';
    buildNav();
    route();
  }).catch(function (err) {
    if (err.status !== 401) view().innerHTML = '<div class="saw-card saw-empty">' + esc(err.message) + '</div>';
  });
})();
