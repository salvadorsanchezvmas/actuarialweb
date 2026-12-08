const SITE = 'https://www.actuarialfactor.com';

const ICON = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 9V7c0-.9.6-1.1 1-1.1h2.6V2H14c-3.6 0-4.4 2.7-4.4 4.4V9H7v4h2.6v9H14v-9h3.2l.4-4z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1016.7 12 4.7 4.7 0 0012 7.3zm0 7.7a3 3 0 113-3 3 3 0 01-3 3zm6-7.9a1.1 1.1 0 11-1.1-1.1A1.1 1.1 0 0118 7.1zM21.9 7a5.4 5.4 0 00-1.5-3.8A5.4 5.4 0 0016.6 1.7C15.1 1.6 8.9 1.6 7.4 1.7a5.4 5.4 0 00-3.8 1.5A5.4 5.4 0 002.1 7c-.1 1.5-.1 7.7 0 9.2a5.4 5.4 0 001.5 3.8 5.4 5.4 0 003.8 1.5c1.5.1 7.7.1 9.2 0a5.4 5.4 0 003.8-1.5 5.4 5.4 0 001.5-3.8c.1-1.5.1-7.7 0-9.2z"/></svg>',
  pricing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/></svg>',
  reserve: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  merge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="12" r="3"/><path d="M6 9v6M8.5 7.5l7 3M8.5 16.5l7-3"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></svg>',
  award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 8 5-3 5 3-1.5-8"/></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 21V3h10v18M14 9h6v12M8 7h2M8 11h2M8 15h2M17 13h1M17 17h1M2 21h20"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
};

function head(p) {
  const url = SITE + '/' + (p.path || '');
  // ?v= forces Facebook/LinkedIn to refetch the card when the design changes
  const OG_VERSION = 3; // bump when the card images change
  const img = SITE + '/img/og/' + (p.og || 'og-default.jpg') + '?v=' + OG_VERSION;
  const imgSquare = SITE + '/img/og/og-square.jpg?v=' + OG_VERSION;
  const title = p.title;
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${p.description}">
  <link rel="canonical" href="${url}">
  <meta name="robots" content="${p.noindex ? 'noindex, nofollow' : 'index, follow'}">
  <meta name="theme-color" content="#232d46">

  <!-- Open Graph: Facebook / LinkedIn / Web -->
  <meta property="og:type" content="${p.ogType || 'website'}">
  <meta property="og:site_name" content="Actuarial Factor">
  <meta property="og:locale" content="en_US">
  <meta property="og:locale:alternate" content="es_MX">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${p.ogTitle || title}">
  <meta property="og:description" content="${p.description}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:secure_url" content="${img}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${p.ogTitle || title}">
  <!-- Alternate square card (WhatsApp, LinkedIn mobile) -->
  <meta property="og:image" content="${imgSquare}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="1200">
  <meta property="og:logo" content="${SITE}/assets/logos/logo-color-crop.png">
  <!-- Facebook App ID (opcional): <meta property="fb:app_id" content="YOUR_APP_ID"> -->
  <!-- LinkedIn usa og:* ; autor opcional para artículos -->
  <meta name="author" content="Actuarial Factor, LLC">

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${p.ogTitle || title}">
  <meta name="twitter:description" content="${p.description}">
  <meta name="twitter:image" content="${img}">

  <link rel="icon" type="image/png" sizes="32x32" href="img/favicon/favicon-32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="img/favicon/icon-192.png">
  <link rel="apple-touch-icon" href="img/favicon/apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">

  <link rel="preload" href="assets/fonts/Raleway-Variable.ttf" as="font" type="font/ttf" crossorigin>
  ${p.preload ? `<link rel="preload" href="${p.preload}" as="image">` : ''}
  <link rel="stylesheet" href="css/main.css?v=20261207b">
${p.jsonld ? `  <script type="application/ld+json">${JSON.stringify(p.jsonld)}</script>\n` : ''}</head>`;
}

const ORG_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Actuarial Factor, LLC',
  url: SITE,
  logo: SITE + '/assets/logos/logo-color.png',
  image: SITE + '/img/og/og-default.jpg',
  email: 'info@actuarialfactor.com',
  foundingDate: '2014',
  description: 'Independent actuarial consulting firm serving insurers, reinsurers, MGAs, insurtechs, captives and self-insured organizations in the United States, Latin America and the Caribbean.',
  areaServed: ['US', 'PR', 'MX', 'Latin America', 'Caribbean'],
  address: [
    { '@type': 'PostalAddress', streetAddress: '1 Alhambra Plaza, Floor PH', addressLocality: 'Coral Gables', addressRegion: 'FL', postalCode: '33134', addressCountry: 'US' },
    { '@type': 'PostalAddress', streetAddress: 'Av. Pte. Masaryk 111, Polanco', addressLocality: 'Mexico City', postalCode: '11560', addressCountry: 'MX' },
  ],
  telephone: '+1-800-957-9196',
  sameAs: ['https://www.linkedin.com/company/actuarial-factor-llc/'],
};

function loader() {
  return `
  <!-- Loader screen -->
  <div class="loader" id="loader" role="status" aria-live="polite">
    <div class="loader__inner">
      <img class="loader__logo" src="assets/logos/logo-white-crop.png" alt="Actuarial Factor" width="351" height="110">
      <div class="loader__bar"><span></span></div>
      <span class="sr-only">Loading…</span>
    </div>
  </div>`;
}

const NAV = [
  { key: 'our-firm', label: 'Our firm', href: 'our-firm.html', children: [
    ['About', 'our-firm.html#about'], ['Added value', 'our-firm.html#added-value'], ['Our team', 'our-firm.html#team'], ['Careers', 'our-firm.html#careers'] ] },
  { key: 'practice-areas', label: 'Practice areas', href: 'practice-areas.html', children: [
    ['Our services', 'practice-areas.html'], ['Pricing services', 'pricing-services.html'], ['Reserving services', 'reserving-services.html'], ['Litigation support', 'litigation-support.html'], ['Captive insurance services', 'captive-insurance.html'], ['Mergers and acquisitions', 'mergers-acquisitions.html'] ] },
  { key: 'insights', label: 'Insights', href: 'insights.html', children: [['All posts', 'insights.html']] },
  { key: 'contact', label: 'Contact us', href: 'contact.html', children: [
    ['Find us', 'contact.html#find-us'], ['Schedule a consultation', 'contact.html#schedule'], ['Map', 'contact.html#map'] ] },
];

function header(p) {
  return `
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="header${p.solidHeader ? ' header--solid' : ''}">
    <div class="container header__inner">
      <a class="header__logo" href="index.html" aria-label="Actuarial Factor — Home">
        <img class="logo-white" src="assets/logos/logo-white-crop.png" alt="Actuarial Factor" width="357" height="112">
        <img class="logo-color" src="assets/logos/logo-color-crop.png" alt="" aria-hidden="true" width="357" height="112">
      </a>
      <nav class="header__nav" aria-label="Main">
        <ul>
${NAV.map(n => `          <li><a href="${n.href}" data-nav="${n.key}" data-label="${n.label}" data-i18n-attr="data-label:${n.label.toLowerCase().replace(/ /g, '_')}">${n.label}</a></li>`).join('\n')}
        </ul>
      </nav>
      <div class="header__actions">
        <div class="lang-switch" role="group" aria-label="Language / Idioma" data-i18n-skip>
          <button type="button" data-lang="en" aria-pressed="true" lang="en" title="English" aria-label="English"><img src="img/flags/us.svg" alt="" width="24" height="16"></button><button type="button" data-lang="es" aria-pressed="false" lang="es" title="Español" aria-label="Español"><img src="img/flags/mx.svg" alt="" width="24" height="16"></button>
        </div>
        <a class="icon-btn header__login" href="login.html" aria-label="Client login" data-nav="login"><span class="login-icon" aria-hidden="true"></span></a>
        <button class="icon-btn" type="button" data-sidenav-open aria-controls="sidenav" aria-expanded="false" aria-label="Open menu">
          <span class="burger" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
      </div>
    </div>
  </header>

  <!-- Right side navigation -->
  <aside class="sidenav" id="sidenav" aria-label="Site menu" aria-hidden="true">
    <div class="sidenav__head">
      <a href="index.html"><img src="assets/logos/logo-white-crop.png" alt="Actuarial Factor" width="128" height="40"></a>
      <button class="icon-btn sidenav__close" type="button" data-sidenav-close aria-label="Close menu">${ICON.close}</button>
    </div>
    <nav class="sidenav__body" aria-label="Site">
      <ul>
        <li class="sidenav__item"><a class="sidenav__link" href="index.html" data-nav="home">Home</a></li>
${NAV.map((n, i) => `        <li class="sidenav__item">
          <div class="sidenav__link"><a href="${n.href}" data-nav="${n.key}">${n.label}</a>
            <button class="sidenav__toggle" type="button" aria-expanded="false" aria-controls="sub-${n.key}" aria-label="Show ${n.label} submenu">${ICON.chevron}</button></div>
          <div class="sidenav__sub" id="sub-${n.key}"><ul>
${n.children.map(c => `            <li><a href="${c[1]}">${c[0]}</a></li>`).join('\n')}
          </ul></div>
        </li>`).join('\n')}
        <li class="sidenav__item"><a class="sidenav__link" href="login.html" data-nav="login">Client login</a></li>
      </ul>
    </nav>
    <div class="sidenav__foot">
      <div class="lang-switch lang-switch--sidenav" role="group" aria-label="Language / Idioma" data-i18n-skip>
          <button type="button" data-lang="en" aria-pressed="true" lang="en" title="English" aria-label="English"><img src="img/flags/us.svg" alt="" width="24" height="16"></button><button type="button" data-lang="es" aria-pressed="false" lang="es" title="Español" aria-label="Español"><img src="img/flags/mx.svg" alt="" width="24" height="16"></button>
        </div>
      <a class="btn btn--light btn--block" href="contact.html#schedule">Schedule a consultation</a>
      <div><a href="tel:+18009579196">+1 800-957-9196</a><br><a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a></div>
    </div>
  </aside>
  <div class="sidenav-overlay" data-sidenav-close></div>`;
}

function offices() {
  return `
    <!-- Our Offices (fixed section on every page) -->
    <section class="section" id="offices" aria-labelledby="offices-title">
      <div class="container">
        <div class="reveal">
          <h2 class="title-lg" id="offices-title">Our <span>Offices</span></h2>
          <p class="subtitle">Local presence. Global perspective.</p>
        </div>
        <div class="offices">
          <div class="flip reveal" tabindex="0" aria-label="Coral Gables, Florida office">
            <div class="flip__inner">
              <div class="flip__face flip__front">
                <img src="img/office-coral-front.jpg" alt="Brickell skyline from Biscayne Bay, Miami" loading="lazy" width="1600" height="1200">
                <div class="flip__label">Coral Gables,<small>Florida, US</small></div>
              </div>
              <div class="flip__face flip__back flip__back--photo">
                <img class="flip__back-bg flip__back-bg--coral" src="img/office-coral-back.jpg" alt="" loading="lazy" width="1200" height="900">
                <h3>United States</h3>
                <p>${ICON.pin}<a href="https://www.google.com/maps/search/?api=1&amp;query=1+Alhambra+Plaza%2C+Coral+Gables%2C+FL+33134" target="_blank" rel="noopener noreferrer" title="Open in Google Maps" data-i18n-attr="title:js.open_in_maps"><span>1 Alhambra Plaza, Floor PH<br>Coral Gables, FL 33134</span></a></p>
                <p>${ICON.phone}<a href="tel:+18009579196">+1 800-957-9196</a></p>
                <p>${ICON.mail}<a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a></p>
              </div>
            </div>
          </div>
          <div class="flip reveal" data-delay="1" tabindex="0" aria-label="Mexico City office">
            <div class="flip__inner">
              <div class="flip__face flip__front">
                <img src="img/office-cdmx-front.jpg" alt="Angel of Independence and Paseo de la Reforma, Mexico City" loading="lazy" width="1200" height="622">
                <div class="flip__label">Mexico City,<small>Mexico</small></div>
              </div>
              <div class="flip__face flip__back flip__back--photo">
                <img class="flip__back-bg flip__back-bg--cdmx" src="img/office-cdmx-back.jpg" alt="" loading="lazy" width="1200" height="800">
                <h3>Mexico</h3>
                <p>${ICON.pin}<a href="https://www.google.com/maps/search/?api=1&amp;query=Av.+Presidente+Masaryk+111%2C+Polanco%2C+11560+Ciudad+de+M%C3%A9xico" target="_blank" rel="noopener noreferrer" title="Open in Google Maps" data-i18n-attr="title:js.open_in_maps"><span>Av. Pte. Masaryk 111, Polanco<br>Mexico City, 11560</span></a></p>
                <p>${ICON.phone}<a href="tel:+525521552059">+52 55-2155-2059</a></p>
                <p>${ICON.mail}<a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a></p>
              </div>
            </div>
          </div>
        </div>
        <p class="flip__hint">Tap a card to see the address.</p>
      </div>
    </section>`;
}

function newsletter(opts = {}) {
  return `
    <!-- Subscribe newsletter${opts.hidden ? " (oculta por ahora: quitar hidden para mostrarla)" : ""} -->
    <section class="section section--gray" aria-labelledby="newsletter-title"${opts.hidden ? " hidden" : ""}>
      <div class="container">
        <div class="newsletter reveal">
          <div>
            <h2 id="newsletter-title">Subscribe to our newsletter</h2>
            <p>Regulatory updates, market insights and news from our actuarial team.</p>
          </div>
          <form class="newsletter__form" data-api-form="newsletter" novalidate>
            <label class="sr-only" for="nl-email">Email</label>
            <div class="field" style="flex:1 1 220px"><input id="nl-email" type="email" name="email" placeholder="Your email" autocomplete="email" required><span class="field__error" aria-live="polite"></span></div>
            <input class="hp-field hp-input" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn btn--light" type="submit">Subscribe ${ICON.arrow}</button>
            <div class="form__status" role="status" aria-live="polite"></div>
          </form>
        </div>
      </div>
    </section>`;
}

function footer() {
  return `
  <footer class="footer">
    <div class="container footer__inner">
      <div class="footer__brand">
        <a href="index.html" aria-label="Actuarial Factor — Home"><img src="assets/logos/logo-color-crop.png" alt="Actuarial Factor" width="243" height="76" loading="lazy"></a>
        <p class="footer__tagline">Independent actuarial consulting, personalized service, and international experience.</p>
      </div>
      <div class="footer__end">
        <div class="footer__info">
          <nav class="footer__legal" aria-label="Legal">
            <a href="sitemap.html">Sitemap</a>
            <a href="privacy-policy.html">Privacy Policy</a>
            <a href="terms-of-use.html">Terms of use</a>
          </nav>
          <p class="footer__copy">© <span data-year>2026</span> Actuarial Factor, LLC. All rights reserved</p>
        </div>
        <a class="footer__linkedin" href="https://www.linkedin.com/company/actuarial-factor-llc/" target="_blank" rel="noopener" aria-label="Actuarial Factor on LinkedIn">${ICON.linkedin}</a>
      </div>
    </div>
  </footer>

  <button class="to-top" type="button" aria-label="Back to top">${ICON.up}</button>`;
}

function scripts(extra = []) {
  return `
  <script src="js/config.js?v=20261207b"></script>
  <script src="js/i18n.js?v=20261207b"></script>
  <script src="js/api.js?v=20261207b"></script>
  <script src="js/main.js?v=20261207b"></script>
  <script src="js/consent.js?v=20261207b"></script>
${extra.map(s => `  <script src="js/pages/${s}?v=20261207b"></script>`).join('\n')}`;
}

function page(p, mainHtml) {
  return `${head(p)}
<body class="is-locked" data-page="${p.key}">
${loader()}
${header(p)}

  <main id="main">
${mainHtml}
${p.noOffices ? '' : offices()}
  </main>
${p.noFooter ? '' : footer()}
${scripts(p.scripts)}
</body>
</html>
`;
}

// Banner titles: thin words + bold words (client, Nov 30 2026). Title: [i18n key, English markup]
const HERO_TITLES = {
  "Page not found": ["hero.page_not_found", "Page <span>Not Found</span>"],
  "Our firm": ["hero.our_firm", "Our <span>Firm</span>"],
  "Practice areas": ["hero.practice_areas", "Practice <span>Areas</span>"],
  "Insights": ["hero.insights", "<span>Insights</span>"],
  "Contact us": ["hero.contact_us", "<span>Contact</span> Us"],
  "Pricing Services": ["hero.pricing_services", "Pricing <span>Services</span>"],
  "Reserving Services": ["hero.reserving_services", "Reserving <span>Services</span>"],
  "Mergers and Acquisitions Services": ["hero.mergers_acquisitions", "Mergers and Acquisitions <span>Services</span>"],
  "Captive Insurance and Self-Insurance": ["hero.captive_insurance", "Captive Insurance and <span>Self-Insurance</span>"],
  "Privacy Policy": ["hero.privacy_policy", "Privacy <span>Policy</span>"],
  "Sitemap": ["hero.sitemap", "<span>Sitemap</span>"],
  "Terms of use": ["hero.terms_of_use", "Terms of <span>Use</span>"],
};

function pageHero(o) {
  return `
    <section class="page-hero">
      <div class="hero__media">${o.picture
        // Responsive banner: WebP 1200/1920 with JPEG fallback (o.picture = base name, e.g. 'img/insights-banner')
        ? `<picture><source type="image/webp" srcset="${o.picture}-1200.webp 1200w, ${o.picture}-${o.pictureMax || 1920}.webp ${o.pictureMax || 1920}w" sizes="100vw"><img src="${o.picture}-${o.pictureMax || 1920}.jpg" srcset="${o.picture}-1200.jpg 1200w, ${o.picture}-${o.pictureMax || 1920}.jpg ${o.pictureMax || 1920}w" sizes="100vw" alt="" width="1920" height="${o.pictureH || 1162}" fetchpriority="high"></picture>`
        : `<img src="${o.img || 'img/hero-buildings.jpg'}" alt="" width="1600" height="1002" fetchpriority="high">`}</div>
      <div class="container">
        <ol class="breadcrumb" aria-label="Breadcrumb">
          <li><a href="index.html" data-label="Home" data-i18n-attr="data-label:home">Home</a></li>
${(o.crumbs || []).map(c => c[1] ? `          <li><a href="${c[1]}" data-label="${c[0]}" data-i18n-attr="data-label:${c[0].toLowerCase().replace(/ /g, '_')}">${c[0]}</a></li>` : `          <li aria-current="page">${c[0]}</li>`).join('\n')}
        </ol>
        ${HERO_TITLES[o.title] ? `<h1 data-i18n-html="${HERO_TITLES[o.title][0]}">${HERO_TITLES[o.title][1]}</h1>` : `<h1>${o.title}</h1>`}
        ${o.text ? `<p>${o.text}</p>` : ''}
      </div>
    </section>`;
}

module.exports = { ICON, SITE, ORG_JSONLD, page, pageHero, newsletter };
