/**
 * Single post: post.html?slug=my-post  →  GET /posts/:slug
 * Updates title/description/OG tags client-side (crawlers that don't run JS
 * use the defaults; for per-post social cards render server-side or prerender).
 */
(function (AF, api) {
  'use strict';

  var t = function (k, v) { return window.AF_I18N ? window.AF_I18N.t(k, v) : k; };
  var slug = new URLSearchParams(location.search).get('slug');
  var body = AF.$('#post-body');
  var title = AF.$('#post-title');
  var meta = AF.$('#post-meta');
  if (!body) return;

  var more = AF.$('#more-posts');
  var moreGrid = AF.$('#more-posts-grid');
  var crumb = AF.$('.breadcrumb [aria-current="page"]');

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute('content', value);
  }

  // Without a post there is nothing to show: back to the list
  if (!slug) { location.replace('insights.html'); return; }

  function render() {
    api.endpoints.post(slug).then(function (res) {
      var p = res && res.data;
      if (!p) throw new Error('Post not found');
      document.title = p.title + ' | Actuarial Factor';
      document.querySelector('title').removeAttribute('data-i18n');
      setMeta('meta[name="description"]', p.excerpt);
      setMeta('meta[property="og:title"]', p.title);
      setMeta('meta[property="og:description"]', p.excerpt);
      if (p.cover_image) setMeta('meta[property="og:image"]', new URL(p.cover_image, location.href).href);
      var url = window.AF_CONFIG.SITE_URL + '/post?slug=' + encodeURIComponent(p.slug);
      setMeta('meta[property="og:url"]', url);
      var canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', url);

      title.removeAttribute('data-i18n');
      title.textContent = p.title;
      if (crumb) { crumb.removeAttribute('data-i18n'); crumb.textContent = p.category_name || t('js.insights'); }
      meta.innerHTML = '<span>' + AF.escape(p.category_name || t('js.insights')) + '</span> · <time datetime="' + AF.escape(p.published_at) + '">' + AF.postDate(p.published_at) + '</time>' +
        (p.author_name ? ' · ' + AF.escape(p.author_name) : '');
      // Content is authored in the CMS/admin and stored as sanitized HTML by the API
      body.innerHTML = (p.cover_image ? '<figure class="post-static__cover post-static__cover--contain"><img src="' + AF.escape(p.cover_image) + '" alt=""></figure>' : '') + p.content_html;
    }).catch(function (err) {
      title.textContent = t('js.post_not_found');
      body.innerHTML = '<p>' + AF.escape(err.message) + '</p>';
    });
  }

  /* Two other recent posts */
  function renderMore() {
    if (!more || !moreGrid) return;
    api.endpoints.posts({ page: 1, limit: 3 }).then(function (res) {
      var list = ((res && res.data) || []).filter(function (p) { return p.slug !== slug; }).slice(0, 2);
      more.hidden = !list.length;
      moreGrid.innerHTML = list.map(function (p, i) { return AF.postCard(p, i, { compact: true }); }).join('');
      AF.observeReveal(more);
    }).catch(function () { more.hidden = true; });
  }

  render();
  renderMore();
  document.addEventListener('af:langchange', function (e) { if (e.detail.changed) { render(); renderMore(); } });
})(window.AF, window.AF_API);
