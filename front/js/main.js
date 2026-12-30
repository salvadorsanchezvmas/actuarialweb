/**
 * Actuarial Factor — shared UI behaviour (all pages)
 * Loader, sticky/discreet header, right side navigation, reveal on scroll,
 * counters, flip cards, back-to-top and API-connected forms.
 */
(function (window, document) {
  'use strict';

  var cfg = window.AF_CONFIG;
  var api = window.AF_API;
  var i18n = window.AF_I18N;
  var t = function (key, vars) { return i18n ? i18n.t(key, vars) : key; };
  var root = document.documentElement;
  root.classList.remove('no-js');

  /* ---------- Helpers (exposed as window.AF) ---------- */
  var AF = window.AF = {
    $: function (sel, ctx) { return (ctx || document).querySelector(sel); },
    $$: function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); },
    escape: function (str) {
      return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    formatDate: function (value) {
      var d = new Date(value);
      var locale = window.AF_I18N && window.AF_I18N.lang === 'es' ? 'es-MX' : 'en-US';
      return isNaN(d) ? '' : d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
    },
    /* Posts dated January 1st (UTC) only have a known year: show the year alone */
    postDate: function (value) {
      var d = new Date(value);
      if (isNaN(d)) return '';
      return /-01-01T/.test(d.toISOString()) ? String(d.getUTCFullYear()) : this.formatDate(value);
    },
    /* Post card shared by Insights and the post page (o.compact: no image or excerpt; o.slide: inside a carousel) */
    postCard: function (p, i, o) {
      var t = function (k) { return window.AF_I18N ? window.AF_I18N.t(k) : k; };
      var url = 'post.html?slug=' + encodeURIComponent(p.slug);
      var compact = o && o.compact;
      return (o && o.slide ? '<article class="card post-card" role="group" aria-roledescription="slide">'
        : '<article class="card post-card reveal"' + (i % 3 ? ' data-delay="' + (i % 3) + '"' : '') + '>') +
        (!compact && p.cover_image ? '<a class="post-card__img post-card__img--contain" href="' + url + '" tabindex="-1" aria-hidden="true"><img src="' + this.escape(p.cover_image) + '" alt="" loading="lazy" width="640" height="360"></a>' : '') +
        '<div class="post-card__body">' +
        '<div class="post-card__meta"><span>' + this.escape(p.category_name || t('js.insights')) + '</span><time datetime="' + this.escape(p.published_at) + '">' + this.postDate(p.published_at) + '</time></div>' +
        '<h3><a href="' + url + '">' + this.escape(p.title) + '</a></h3>' +
        (!compact && p.excerpt ? '<p class="post-card__excerpt">' + this.escape(p.excerpt) + '</p>' : '') +
        '<a class="link-arrow" href="' + url + '">' + t('js.read_more') + '</a>' +
        '</div></article>';
    },
    observeReveal: function (ctx) { AF.$$('.reveal:not(.is-visible)', ctx).forEach(function (el) { revealObserver ? revealObserver.observe(el) : el.classList.add('is-visible'); }); }
  };

  /* ---------- Loader screen ---------- */
  var loader = AF.$('#loader');
  var start = Date.now();
  function hideLoader() {
    if (!loader) return;
    var wait = Math.max(0, cfg.LOADER_MIN_MS - (Date.now() - start));
    setTimeout(function () {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
    }, wait);
  }
  var pageLoaded = new Promise(function (resolve) {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve);
  });
  Promise.all([pageLoaded, i18n ? i18n.ready : null]).then(hideLoader, hideLoader);
  setTimeout(hideLoader, 5000); // safety net if a resource hangs

  /* ---------- Header: compact on scroll, always visible ---------- */
  var header = AF.$('.header');
  var toTop = AF.$('.to-top');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', y > 60); // stays visible: the header is always fixed
    }
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Right side navigation ---------- */
  var sidenav = AF.$('#sidenav');
  var overlay = AF.$('.sidenav-overlay');
  var openers = AF.$$('[data-sidenav-open]');
  var lastFocus = null;

  function setSidenav(open) {
    if (!sidenav) return;
    sidenav.classList.toggle('is-open', open);
    overlay && overlay.classList.toggle('is-open', open);
    sidenav.setAttribute('aria-hidden', String(!open));
    sidenav.inert = !open;
    openers.forEach(function (b) { b.setAttribute('aria-expanded', String(open)); });
    document.body.classList.toggle('is-locked', open);
    if (open) {
      lastFocus = document.activeElement;
      var first = AF.$('.sidenav__close', sidenav);
      first && first.focus();
    } else if (lastFocus) {
      lastFocus.focus();
    }
  }
  if (sidenav) {
    sidenav.inert = true;
    openers.forEach(function (b) { b.addEventListener('click', function () { setSidenav(true); }); });
    AF.$$('[data-sidenav-close]').forEach(function (b) { b.addEventListener('click', function () { setSidenav(false); }); });
    overlay && overlay.addEventListener('click', function () { setSidenav(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidenav.classList.contains('is-open')) setSidenav(false);
      // Keep focus inside the drawer while open
      if (e.key === 'Tab' && sidenav.classList.contains('is-open')) {
        var f = AF.$$('a, button', sidenav).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    // Accordion sub-menus
    AF.$$('.sidenav__toggle', sidenav).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sub = document.getElementById(btn.getAttribute('aria-controls'));
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        sub && sub.classList.toggle('is-open', !expanded);
      });
    });
    // Close drawer when following an in-page anchor
    AF.$$('a', sidenav).forEach(function (a) { a.addEventListener('click', function () { setSidenav(false); }); });
  }

  /* ---------- Active link highlighting ---------- */
  var page = document.body.getAttribute('data-page');
  if (page) {
    AF.$$('[data-nav="' + page + '"]').forEach(function (a) { a.setAttribute('aria-current', 'page'); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  AF.observeReveal();

  /* ---------- Animated counters ---------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var duration = 1600;
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  AF.initCounters = function (ctx) {
    var counters = AF.$$('[data-count]', ctx);
    if (!('IntersectionObserver' in window)) { counters.forEach(function (c) { c.textContent = c.getAttribute('data-count'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCounter(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { io.observe(c); });
  };
  AF.initCounters();

  /* ---------- Flip cards: tap support on touch devices ---------- */
  AF.$$('.flip').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (window.matchMedia('(hover: none)').matches) card.classList.toggle('is-flipped');
    });
    card.addEventListener('keydown', function (e) {
      if (e.target.closest('a')) return; // Enter opens the link
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('is-flipped'); }
    });
  });

  /* ---------- Carousel (reviews and news): scroll-snap track + dots + optional arrows + autoplay ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  AF.initCarousel = function (root) {
    var track = AF.$('.reviews__track', root);
    var dotsWrap = AF.$('.reviews__dots', root);
    if (!track) return;
    if (root._afCarousel) root._afCarousel.destroy();

    var timer = null;
    var paused = false;
    var page = 0;
    var arrows = AF.$$('[data-carousel-step]', root);
    var dotLabel = root.getAttribute('data-dot-label') || 'js.carousel_goto';

    function slides() { return AF.$$('.review, .post-card', track); }
    function perView() {
      var s = slides();
      if (!s.length) return 1;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return Math.max(1, Math.round((track.clientWidth + gap) / (s[0].offsetWidth + gap)));
    }
    function pages() { return Math.max(1, Math.ceil(slides().length / perView())); }

    function renderDots() {
      var n = pages();
      arrows.forEach(function (b) { b.hidden = n < 2; });
      if (!dotsWrap) return;
      var html = '';
      for (var i = 0; i < n; i++) {
        html += '<button type="button" role="tab" aria-label="' + t(dotLabel, { n: i + 1, total: n }) + '" aria-selected="' + (i === page) + '" data-page="' + i + '"></button>';
      }
      dotsWrap.innerHTML = n > 1 ? html : '';
    }
    function setActive(i) {
      page = i;
      AF.$$('button', dotsWrap).forEach(function (b, idx) { b.setAttribute('aria-selected', String(idx === i)); });
    }
    function goTo(i) {
      var n = pages();
      i = (i + n) % n;
      var target = slides()[i * perView()];
      if (target) track.scrollTo({ left: target.offsetLeft - track.offsetLeft - (parseFloat(getComputedStyle(track).paddingLeft) || 0), behavior: reduceMotion ? 'auto' : 'smooth' });
      setActive(i);
    }
    // Time on screen grows with the text: 6 s minimum, about 4 words per second, 30 s at most
    function readingTime() {
      var fixed = Number(root.getAttribute('data-interval')); // cards are scanned, not read in full
      if (fixed) return fixed;
      var per = perView();
      var words = slides().slice(page * per, page * per + per).reduce(function (n, s) {
        return n + (s.textContent.trim().split(/\s+/).length || 0);
      }, 0);
      return Math.min(Math.max(6000, words * 250), 30000);
    }
    function play() {
      stop();
      if (reduceMotion || pages() < 2) return;
      timer = setTimeout(function tick() {
        if (!paused) goTo(page + 1);
        timer = setTimeout(tick, paused ? 1000 : readingTime());
      }, readingTime());
    }
    function stop() { if (timer) clearTimeout(timer); timer = null; }

    var scrollT;
    function onScroll() {
      clearTimeout(scrollT);
      scrollT = setTimeout(function () {
        var s = slides();
        if (!s.length) return;
        var step = s[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
        var i = Math.round(track.scrollLeft / (step * perView()));
        // Reaching the end counts as the last page even if it is partial
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) i = pages() - 1;
        setActive(Math.min(i, pages() - 1));
      }, 120);
    }
    function onDot(e) { var b = e.target.closest('[data-page]'); if (b) { goTo(Number(b.getAttribute('data-page'))); play(); } }
    function onArrow(e) { goTo(page + Number(e.currentTarget.getAttribute('data-carousel-step'))); play(); }
    // Slides with links: dragging never opens them
    var dragged = false;
    function onClick(e) { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }
    function onNativeDrag(e) { e.preventDefault(); }
    function pause() { paused = true; }
    function resume() { paused = false; }
    var touchT;
    function onTouchStart() { clearTimeout(touchT); paused = true; }
    function onTouchEnd() { clearTimeout(touchT); touchT = setTimeout(function () { paused = false; play(); }, 4000); }
    function onKey(e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(page + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(page - 1); }
    }
    var onResize = function () { renderDots(); setActive(Math.min(page, pages() - 1)); };

    // Mouse drag (desktop), like swiping on touch screens: past 60px moves one page
    var drag = null;
    var snapT;
    function onDragStart(e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      clearTimeout(snapT);
      dragged = false;
      drag = { x: e.clientX, left: track.scrollLeft, moved: false };
      track.classList.add('is-dragging');
      e.preventDefault();
    }
    function onDragMove(e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) { drag.moved = true; dragged = true; }
      track.scrollLeft = drag.left - dx;
    }
    function onDragEnd(e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      drag = null;
      var target = Math.abs(dx) > 60 ? page + (dx < 0 ? 1 : -1) : page;
      goTo(Math.min(Math.max(target, 0), pages() - 1));
      // Snap points come back once the smooth scroll has landed
      snapT = setTimeout(function () { track.classList.remove('is-dragging'); }, 500);
      play();
    }

    arrows.forEach(function (b) { b.addEventListener('click', onArrow); });
    track.addEventListener('click', onClick, true);
    track.addEventListener('dragstart', onNativeDrag);
    track.addEventListener('pointerdown', onDragStart);
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
    track.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('keydown', onKey);
    dotsWrap && dotsWrap.addEventListener('click', onDot);
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', resume);
    root.addEventListener('focusin', pause);
    root.addEventListener('focusout', resume);
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('af:langchange', onResize);

    renderDots();
    play();

    root._afCarousel = {
      destroy: function () {
        stop();
        clearTimeout(snapT);
        arrows.forEach(function (b) { b.removeEventListener('click', onArrow); });
        track.removeEventListener('click', onClick, true);
        track.removeEventListener('dragstart', onNativeDrag);
        track.removeEventListener('pointerdown', onDragStart);
        window.removeEventListener('pointermove', onDragMove);
        window.removeEventListener('pointerup', onDragEnd);
        track.removeEventListener('scroll', onScroll);
        track.removeEventListener('keydown', onKey);
        dotsWrap && dotsWrap.removeEventListener('click', onDot);
        root.removeEventListener('mouseenter', pause);
        root.removeEventListener('mouseleave', resume);
        root.removeEventListener('focusin', pause);
        root.removeEventListener('focusout', resume);
        clearTimeout(touchT);
        root.removeEventListener('touchstart', onTouchStart);
        root.removeEventListener('touchend', onTouchEnd);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('af:langchange', onResize);
      }
    };
  };
  AF.$$('[data-carousel]').forEach(AF.initCarousel);

  /* ---------- Parallax backgrounds: <div data-parallax="0.25"> inside a clipped box ----------
     The element is oversized in CSS (inset: -18% 0) and shifted vertically
     according to how far its container has travelled through the viewport. */
  var parallaxEls = reduceMotion ? [] : AF.$$('[data-parallax]');
  if (parallaxEls.length) {
    var pTicking = false;
    var updateParallax = function () {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return; // off screen
        // -1 when the box enters from the bottom, +1 when it leaves at the top
        var progress = (vh - box.top) / (vh + box.height) * 2 - 1;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.25;
        el.style.transform = 'translate3d(0,' + (progress * speed * box.height * -0.6).toFixed(1) + 'px,0)';
      });
      pTicking = false;
    };
    var requestParallax = function () {
      if (!pTicking) { window.requestAnimationFrame(updateParallax); pTicking = true; }
    };
    window.addEventListener('scroll', requestParallax, { passive: true });
    window.addEventListener('resize', requestParallax);
    updateParallax();
  }

  /* ---------- Hero background video: always looping; paused only while off screen (battery) ---------- */
  var heroVideo = AF.$('[data-hero-video]');
  if (heroVideo) {
    // Pick the file for this screen before loading anything (one download only)
    var mobileVideo = window.matchMedia('(max-width: 767px)').matches && heroVideo.getAttribute('data-src-mobile');
    heroVideo.src = mobileVideo || heroVideo.getAttribute('data-src');
    heroVideo.preload = 'auto';
    heroVideo.muted = true; // iOS only autoplays muted videos (set as property too)
    var playHero = function () {
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked (e.g. iPhone Low Power Mode): poster stays visible */ });
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) playHero(); else heroVideo.pause();
      }, { threshold: 0.1 }).observe(heroVideo);
    }
  }

  /* ---------- No dragging images (Firefox ignores -webkit-user-drag) ---------- */
  document.addEventListener('dragstart', function (e) {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO')) e.preventDefault();
  });

  /* ---------- Current year ---------- */
  function fillYear() { AF.$$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); }); }
  fillYear();
  // Translations replace markup that contains the year: refill after each change
  document.addEventListener('af:langchange', fillYear);

  /* ==========================================================================
     Forms connected to the API
     <form data-api-form="contact|newsletter|login|forgot"> ... </form>
     ========================================================================== */
  var validators = {
    required: function (v) { return v.trim() !== ''; },
    email: function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); },
    phone: function (v) { return v === '' || /^[+()\d\s-]{7,20}$/.test(v); }
  };
  var messages = {
    get required() { return t('js.required'); },
    get email() { return t('js.email_invalid'); },
    get phone() { return t('js.phone_invalid'); },
    get consent() { return t('js.consent'); }
  };

  function setFieldError(input, msg) {
    var field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    var err = AF.$('.field__error', field);
    if (err) err.textContent = msg || '';
  }

  function validateForm(form) {
    var valid = true;
    AF.$$('input, select, textarea', form).forEach(function (input) {
      if (input.type === 'hidden' || input.classList.contains('hp-input')) return;
      var msg = fieldMessage(input);
      setFieldError(input, msg);
      if (msg && valid) { valid = false; input.focus(); }
    });
    return valid;
  }

  /** Error message for one field ('' when it is valid) */
  function fieldMessage(input) {
    if (input.type === 'checkbox') return input.required && !input.checked ? messages.consent : '';
    var v = input.value || '';
    if (input.required && !validators.required(v)) return messages.required;
    if (input.type === 'email' && !validators.email(v)) return messages.email;
    if (input.type === 'tel' && !validators.phone(v)) return messages.phone;
    if (input.hasAttribute('data-date-input')) return AF.dates.check(v);
    return '';
  }

  function serialize(form) {
    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = typeof value === 'string' ? value.trim() : value; });
    AF.$$('input[type="checkbox"]', form).forEach(function (c) { data[c.name] = c.checked; });
    // Dates are typed/shown as MM/DD/YYYY; the API expects YYYY-MM-DD
    AF.$$('[data-date-input]', form).forEach(function (i) { var d = AF.dates.parse(i.value); data[i.name] = d ? AF.dates.iso(d) : ''; });
    return data;
  }

  function setStatus(form, type, text) {
    var box = AF.$('.form__status', form);
    if (!box) return;
    box.className = 'form__status' + (type ? ' is-' + type : '');
    box.textContent = text || '';
  }

  var handlers = {
    contact: function (data) { return api.endpoints.contact(data).then(function () { return t('js.contact_success'); }); },
    newsletter: function (data) { return api.endpoints.subscribe(data).then(function () { return t('js.newsletter_success'); }); },
    forgot: function (data) { return api.endpoints.forgotPassword(data).then(function () { return t('js.forgot_success'); }); },
    reset: function (data) {
      if (data.password !== data.password_confirm) return Promise.reject(new api.ApiError(t('js.passwords_mismatch'), 422));
      return api.endpoints.resetPassword({ token: data.token, password: data.password }).then(function () { return t('js.reset_success'); });
    },
    login: function (data) {
      return api.endpoints.login({ email: data.email, password: data.password }).then(function (r) {
        // The API sets an HttpOnly session cookie and says where this role goes
        // (admin/editor → content admin SAW). A ?next= is only honored for
        // same-site paths outside the admin.
        var next = new URLSearchParams(window.location.search).get('next');
        var safeNext = next && /^\/(?!\/)/.test(next) && next.indexOf('/SAW') !== 0 ? next : null;
        window.location.href = safeNext || (r && r.redirect) || 'index.html';
        return t('js.signed_in');
      });
    }
  };

  AF.$$('form[data-api-form]').forEach(function (form) {
    var type = form.getAttribute('data-api-form');
    var submit = AF.$('[type="submit"]', form);

    AF.$$('input, select, textarea', form).forEach(function (input) {
      // After a failed send, leaving a marked field re-checks only that field (focus stays where the visitor put it)
      input.addEventListener('blur', function () { if (input.getAttribute('aria-invalid') === 'true') setFieldError(input, fieldMessage(input)); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus(form);
      if (!validateForm(form)) return;
      var data = serialize(form);
      if (data.website) return; // honeypot filled → silently drop
      delete data.website;
      data.source = data.source || window.location.pathname;

      var original = submit ? submit.innerHTML : ''; // current language label
      if (submit) { submit.disabled = true; submit.textContent = t('js.sending'); }
      (handlers[type] || handlers.contact)(data)
        .then(function (msg) {
          setStatus(form, 'success', msg);
          if (type !== 'login') form.reset();
        })
        .catch(function (err) {
          if (err.details && Array.isArray(err.details)) {
            err.details.forEach(function (d) {
              var input = form.elements[d.field];
              if (input) setFieldError(input, d.message);
            });
          }
          setStatus(form, 'error', err.message || t('js.generic_error'));
        })
        .finally(function () { if (submit) { submit.disabled = false; submit.innerHTML = original; } });
    });
  });

  /* ==========================================================================
     Date field (contact form, client request Nov 2026): always MM/DD/YYYY, with a
     calendar pop-up. The API still receives YYYY-MM-DD (see serialize()).
     Markup: <div class="datefield" data-datepicker><input data-date-input …><button class="datefield__btn" …></div>
     ========================================================================== */
  var DATE_RE_US = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var todayStart = function () { var d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  var sameDay = function (a, b) { return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
  AF.dates = {
    /** "MM/DD/YYYY" → Date (local) or null when it is not a real day */
    parse: function (v) {
      var m = DATE_RE_US.exec(String(v || '').trim());
      if (!m) return null;
      var d = new Date(+m[3], +m[1] - 1, +m[2]);
      return d.getMonth() === +m[1] - 1 && d.getDate() === +m[2] ? d : null;
    },
    format: function (d) { return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + '/' + d.getFullYear(); },
    iso: function (d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); },
    /** '' when empty or valid; otherwise the error message */
    check: function (v) {
      if (!String(v || '').trim()) return '';
      var d = AF.dates.parse(v);
      if (!d) return t('js.date_invalid');
      if (d < todayStart()) return t('js.date_past');
      return '';
    }
  };

  var CAL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
  var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

  AF.$$('[data-datepicker]').forEach(function (wrap) {
    var input = AF.$('[data-date-input]', wrap);
    var btn = AF.$('.datefield__btn', wrap);
    if (!input || !btn) return;
    var pop = null, view = null, focusDay = null;
    var locale = function () { return (window.AF_I18N && AF_I18N.lang === 'es') ? 'es-MX' : 'en-US'; };

    // Typing: digits only, slashes added automatically (MM/DD/YYYY)
    input.addEventListener('input', function () {
      var digits = input.value.replace(/\D/g, '').slice(0, 8);
      var out = digits.slice(0, 2);
      if (digits.length > 2) out += '/' + digits.slice(2, 4);
      if (digits.length > 4) out += '/' + digits.slice(4);
      if (out !== input.value) input.value = out;
      if (pop && AF.dates.parse(out)) { view = AF.dates.parse(out); view.setDate(1); render(); }
    });

    function label(d) { return d.toLocaleDateString(locale(), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); }

    function render() {
      var min = todayStart();
      var selected = AF.dates.parse(input.value);
      var first = new Date(view.getFullYear(), view.getMonth(), 1);
      var start = new Date(first); start.setDate(1 - first.getDay()); // weeks start on Sunday
      var title = first.toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
      var weekdays = [];
      for (var w = 0; w < 7; w++) {
        var wd = new Date(2023, 0, 1 + w); // a Sunday
        weekdays.push('<th scope="col" abbr="' + AF.escape(wd.toLocaleDateString(locale(), { weekday: 'long' })) + '">' +
          AF.escape(wd.toLocaleDateString(locale(), { weekday: 'short' }).replace('.', '').slice(0, 2)) + '</th>');
      }
      if (!focusDay || focusDay.getMonth() !== view.getMonth() || focusDay.getFullYear() !== view.getFullYear()) {
        focusDay = selected && selected.getMonth() === view.getMonth() && selected.getFullYear() === view.getFullYear() ? new Date(selected)
          : (min.getMonth() === view.getMonth() && min.getFullYear() === view.getFullYear() ? new Date(min) : new Date(first));
      }
      if (focusDay < min) focusDay = new Date(min);
      var rows = '';
      for (var i = 0; i < 42; i++) {
        var d = new Date(start); d.setDate(start.getDate() + i);
        if (i % 7 === 0) rows += '<tr>';
        var out = d.getMonth() !== view.getMonth();
        var past = d < min;
        rows += '<td>' + (out ? '' : '<button type="button" class="datepicker__day' + (sameDay(d, min) ? ' is-today' : '') + '"' +
          ' data-day="' + AF.dates.iso(d) + '" aria-label="' + AF.escape(label(d)) + '"' +
          (sameDay(d, selected) ? ' aria-pressed="true"' : ' aria-pressed="false"') +
          (sameDay(d, min) ? ' aria-current="date"' : '') +
          (past ? ' disabled' : '') + ' tabindex="' + (sameDay(d, focusDay) ? '0' : '-1') + '">' + d.getDate() + '</button>') + '</td>';
        if (i % 7 === 6) rows += '</tr>';
      }
      var prevDisabled = view.getFullYear() === min.getFullYear() && view.getMonth() <= min.getMonth();
      pop.innerHTML =
        '<div class="datepicker__head">' +
          '<button type="button" class="datepicker__nav" data-nav="-1" aria-label="' + AF.escape(t('js.prev_month')) + '"' + (prevDisabled ? ' disabled' : '') + '>' + CHEVRON + '</button>' +
          '<div class="datepicker__title" aria-live="polite">' + AF.escape(title.charAt(0).toUpperCase() + title.slice(1)) + '</div>' +
          '<button type="button" class="datepicker__nav datepicker__nav--next" data-nav="1" aria-label="' + AF.escape(t('js.next_month')) + '">' + CHEVRON + '</button>' +
        '</div>' +
        '<table class="datepicker__grid" role="grid"><thead><tr>' + weekdays.join('') + '</tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="datepicker__foot"><button type="button" data-today>' + AF.escape(t('js.today')) + '</button><button type="button" data-clear>' + AF.escape(t('js.clear')) + '</button></div>';
    }

    function open(focusGrid) {
      if (!pop) {
        pop = document.createElement('div');
        pop.className = 'datepicker';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', t('js.choose_date'));
        wrap.appendChild(pop);
        pop.addEventListener('mousedown', function (e) { e.preventDefault(); }); // keep focus where it is while clicking
        pop.addEventListener('click', onClick);
        pop.addEventListener('keydown', onKey);
      }
      var sel = AF.dates.parse(input.value);
      view = sel && sel >= todayStart() ? new Date(sel) : todayStart();
      view.setDate(1);
      focusDay = null;
      render();
      pop.hidden = false;
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      document.addEventListener('mousedown', outside, true);
      if (focusGrid) focusCurrent();
    }
    function close(returnFocus) {
      if (!pop || pop.hidden) return;
      pop.hidden = true;
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.removeEventListener('mousedown', outside, true);
      if (returnFocus) input.focus();
    }
    function outside(e) { if (!wrap.contains(e.target)) close(false); }
    function focusCurrent() { var b = AF.$('.datepicker__day[tabindex="0"]', pop); if (b) b.focus(); }
    function choose(d) {
      input.value = AF.dates.format(d);
      setFieldError(input, '');
      input.dispatchEvent(new Event('change', { bubbles: true }));
      close(true);
    }
    function moveTo(d) {
      var min = todayStart();
      if (d < min) d = min;
      focusDay = d;
      if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) { view = new Date(d.getFullYear(), d.getMonth(), 1); }
      render();
      focusCurrent();
    }
    function onClick(e) {
      var day = e.target.closest('[data-day]');
      if (day && !day.disabled) { var p = day.getAttribute('data-day').split('-'); return choose(new Date(+p[0], +p[1] - 1, +p[2])); }
      var nav = e.target.closest('[data-nav]');
      if (nav && !nav.disabled) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.getAttribute('data-nav')), 1); focusDay = null; render(); return; }
      if (e.target.closest('[data-today]')) return choose(todayStart());
      if (e.target.closest('[data-clear]')) { input.value = ''; setFieldError(input, ''); close(true); }
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (!e.target.closest('[data-day]')) return;
      var d = new Date(focusDay), handled = true;
      switch (e.key) {
        case 'ArrowLeft': d.setDate(d.getDate() - 1); break;
        case 'ArrowRight': d.setDate(d.getDate() + 1); break;
        case 'ArrowUp': d.setDate(d.getDate() - 7); break;
        case 'ArrowDown': d.setDate(d.getDate() + 7); break;
        case 'Home': d.setDate(d.getDate() - d.getDay()); break;
        case 'End': d.setDate(d.getDate() + 6 - d.getDay()); break;
        case 'PageUp': d.setMonth(d.getMonth() - 1); break;
        case 'PageDown': d.setMonth(d.getMonth() + 1); break;
        case 'Enter': case ' ': choose(focusDay); return e.preventDefault();
        default: handled = false;
      }
      if (handled) { e.preventDefault(); moveTo(d); }
    }

    input.addEventListener('click', function () { if (!pop || pop.hidden) open(false); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || (e.altKey && e.key === 'ArrowDown')) { e.preventDefault(); open(true); }
      else if (e.key === 'Escape') close(false);
      else if (e.key === 'Tab') close(false);
    });
    btn.innerHTML = CAL_ICON;
    btn.addEventListener('click', function () { if (pop && !pop.hidden) close(true); else open(true); });
    // close when focus leaves the field and its pop-up (keeps it open while moving between them)
    wrap.addEventListener('focusout', function () {
      setTimeout(function () { if (pop && !pop.hidden && !wrap.contains(document.activeElement)) close(false); }, 0);
    });
    document.addEventListener('af:langchange', function () {
      if (pop) pop.setAttribute('aria-label', t('js.choose_date'));
      btn.setAttribute('aria-label', t('js.choose_date'));
      if (pop && !pop.hidden) render();
    });
    btn.setAttribute('aria-label', t('js.choose_date'));
  });

  /* ---------- Password visibility toggle ---------- */
  AF.$$('[data-toggle-password]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.getAttribute('data-toggle-password'));
      if (!input) return;
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? t('js.hide_password') : t('js.show_password'));
    });
  });

  /* ---------- Prefill service on contact form (?service=pricing) ---------- */
  var query = new URLSearchParams(window.location.search);
  var serviceSelect = AF.$('select[name="service"]');
  if (serviceSelect && query.get('service')) serviceSelect.value = query.get('service');
  // Password reset link from email: login.html?reset=<token>
  var resetForm = AF.$('#reset-form');
  if (resetForm && query.get('reset')) {
    resetForm.hidden = false;
    resetForm.elements.token.value = query.get('reset');
    AF.$$('[data-login-only]').forEach(function (el) { el.hidden = true; });
  }
  var subjectInput = AF.$('input[name="subject"]');
  if (subjectInput && query.get('subject')) subjectInput.value = query.get('subject').slice(0, 160);

  /* ---------- Scroll spy: highlights the section of an in-page menu that is on screen ---------- */
  AF.$$('[data-scrollspy]').forEach(function (nav) {
    var links = AF.$$('a[href^="#"]', nav);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    if (!targets.length) return;
    function activate(id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        // keep the active chip visible in the horizontal menu (mobile)
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
      });
    }
    function update() {
      var line = window.innerHeight * 0.35;
      var current = targets[0];
      targets.forEach(function (t) { if (t.getBoundingClientRect().top <= line) current = t; });
      // at the bottom of the page the last section wins even if it is short
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        var last = targets[targets.length - 1];
        if (last.getBoundingClientRect().top < window.innerHeight) current = last;
      }
      activate(current.id);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }, { passive: true });
    update();
  });

  /* ---------- Auto slideshow (Our Firm › Overview team photos) ----------
     Fades to the next photo every 5 s. Drag with the mouse or swipe on touch screens to move between photos. */
  AF.$$('[data-autoslides]').forEach(function (box) {
    var slides = AF.$$('.team-slides__slide', box);
    if (slides.length < 2) return;
    var i = 0, timer = null, DELAY = 5000;
    var load = function (s) { var img = s.querySelector('img'); if (img) img.loading = 'eager'; };
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      load(slides[i]); load(slides[(i + 1) % slides.length]); load(slides[(i - 1 + slides.length) % slides.length]);
    }
    function stop() { clearInterval(timer); timer = null; }
    function play() { stop(); timer = setInterval(function () { show(i + 1); }, DELAY); }

    /* drag / swipe: the current photo follows the pointer and the neighbour slides in next to it */
    var drag = null;
    function neighbour(dx) { return slides[(i + (dx < 0 ? 1 : -1) + slides.length) % slides.length]; }
    function place(dx) {
      var w = box.clientWidth, other = neighbour(dx);
      slides.forEach(function (s) { if (s !== slides[i] && s !== other) { s.style.transform = ''; s.style.opacity = ''; } });
      slides[i].style.transform = 'translateX(' + dx + 'px)';
      other.style.opacity = '1';
      other.style.transform = 'translateX(' + (dx + (dx < 0 ? w : -w)) + 'px)';
    }
    function reset() { slides.forEach(function (s) { s.style.transform = ''; s.style.opacity = ''; }); }
    box.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, dx: 0, t: Date.now(), id: e.pointerId, moving: false };
      stop();
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moving) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; play(); return; } // vertical: let the page scroll
        drag.moving = true;
        box.classList.add('is-dragging');
        try { box.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      drag.dx = dx;
      place(dx);
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null;
      if (!d.moving) { play(); return; }
      var w = box.clientWidth, fast = Math.abs(d.dx) / Math.max(1, Date.now() - d.t) > 0.5;
      var go = Math.abs(d.dx) > w * 0.2 || (fast && Math.abs(d.dx) > 30);
      var other = neighbour(d.dx), target = go ? slides.indexOf(other) : i;
      box.classList.remove('is-dragging');
      box.classList.add('is-settling');
      if (go) {
        slides[i].style.transform = 'translateX(' + (d.dx < 0 ? -w : w) + 'px)';
        other.style.transform = 'translateX(0)';
      } else {
        slides[i].style.transform = 'translateX(0)';
        other.style.transform = 'translateX(' + (d.dx < 0 ? w : -w) + 'px)';
      }
      setTimeout(function () {
        box.classList.add('no-fade'); // switch slides without the fade, they are already in place
        show(target);
        reset();
        void box.offsetWidth; // apply before turning the fade back on
        box.classList.remove('is-settling', 'no-fade');
        play();
      }, 380);
    }
    box.addEventListener('pointerup', end);
    box.addEventListener('pointercancel', end);
    // touch screens hand the pointer capture from the photo to the box when the drag starts: only the box's own counts
    box.addEventListener('lostpointercapture', function (e) { if (e.target === box) end(e); });
    box.addEventListener('dragstart', function (e) { e.preventDefault(); }); // no ghost image when dragging a photo
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
    show(0);
    play();
  });


})(window, document);
