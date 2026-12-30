/**
 * Insights (News): carousel of posts (AF.initCarousel), newest first.
 * Endpoint: GET /posts?limit=&category=
 */
(function (AF, api, cfg) {
  'use strict';

  var t = function (k, v) { return window.AF_I18N ? window.AF_I18N.t(k, v) : k; };
  var grid = AF.$('#posts');
  var filters = AF.$('#post-filters');
  var carousel = AF.$('#posts-carousel');
  if (!grid) return;

  var state = { category: new URLSearchParams(location.search).get('category') || '' };

  function skeletons(n) {
    var html = '';
    for (var i = 0; i < n; i++) html += '<div class="skeleton" aria-hidden="true"></div>';
    return html;
  }

  function load() {
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = skeletons(3);
    api.endpoints.posts({ page: 1, limit: cfg.POSTS_IN_CAROUSEL, category: state.category })
      .then(function (res) {
        var list = (res && res.data) || [];
        grid.innerHTML = list.length ? list.map(function (p, i) { return AF.postCard(p, i, { slide: true }); }).join('') : '<p class="lead">' + t('js.no_posts') + '</p>';
        grid.scrollLeft = 0;
      })
      .catch(function (err) {
        grid.innerHTML = '<p class="lead">' + AF.escape(err.message) + '</p>';
      })
      .finally(function () {
        grid.removeAttribute('aria-busy');
        if (carousel) AF.initCarousel(carousel);
      });
  }

  function loadCategories() {
    if (!filters) return;
    api.endpoints.categories().then(function (res) {
      var cats = (res && res.data) || [];
      filters.innerHTML = '<button type="button" class="chip' + (!state.category ? ' is-active' : '') + '" data-category="">' + t('js.all_posts') + '</button>' +
        cats.map(function (c) {
          return '<button type="button" class="chip' + (state.category === c.slug ? ' is-active' : '') + '" data-category="' + AF.escape(c.slug) + '">' + AF.escape(c.name) + '</button>';
        }).join('');
    }).catch(function () { /* keep "All posts" only */ });
  }
  loadCategories();

  if (filters) {
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-category]');
      if (!btn) return;
      AF.$$('.chip', filters).forEach(function (c) { c.classList.toggle('is-active', c === btn); });
      state.category = btn.getAttribute('data-category');
      load();
    });
  }

  // Reload translated content when the language changes
  document.addEventListener('af:langchange', function (e) { if (e.detail.changed) { loadCategories(); load(); } });

  load();
})(window.AF, window.AF_API, window.AF_CONFIG);
