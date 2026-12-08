const fs = require('fs');
const path = require('path');
const { ICON, ORG_JSONLD, page, pageHero, newsletter } = require('./partials');
const OUR_FIRM = require('./our-firm-content');
const PRACTICE = require('./practice-areas-content');
// Privacy Policy (client text adapted to the site, Nov 26 2026): [tag, EN, ES] blocks
const PRIVACY_HTML = (() => {
  const { blocks } = require('./privacy-policy-content');
  const out = []; let list = false;
  for (const [tag, en] of blocks) {
    if (tag === 'li') { if (!list) { out.push('      <ul class="legal-list">'); list = true; } out.push(`        <li>${en}</li>`); continue; }
    if (list) { out.push('      </ul>'); list = false; }
    out.push(tag === 'lead' ? `      <p class="legal-updated">${en}</p>` : `      <${tag}>${en}</${tag}>`);
  }
  if (list) out.push('      </ul>');
  return '\n' + out.join('\n');
})();
const SVC_ID = {"pricing":"svc-pricing","reserve":"svc-reserving","award":"svc-litigation","merge":"svc-mergers"}; // anchors of the Practice Areas category index
const INSIGHTS = require('./insights-content');
const OUT = process.argv[2];

// Home "About" copy (client text, Nov 2026). ABOUT_TEXT below is still used by the consulting section.
// Client testimonials (Nov 2026). Same texts live in the database (testimonials table); the API version replaces these on load.
const TESTIMONIALS = [
  {
    "role": "Chief Financial Officer, Reinsurer",
    "quote": "“Actuarial Factor delivers excellent service with professionalism, commitment, prompt responses, and respect for its clients.”"
  },
  {
    "role": "President, Captive Management Firm",
    "quote": "“Actuarial Factor has been a reliable and responsive partner for our clients. Their work is consistently thorough, clear, and delivered on time.”"
  },
  {
    "role": "Vice President, Captive Management Firm",
    "quote": "“Actuarial Factor has been an outstanding partner for the last 10 years. Their team brings expertise and professionalism to every engagement, handles complex matters with clarity and care, and consistently delivers to the highest standards of quality.”"
  },
  {
    "role": "Reserves Supervisor, Captive Management Firm",
    "quote": "“Actuarial Factor’s team is always responsive, and their work is well-supported, which makes the reserving process for our captives much smoother.”"
  },
  {
    "role": "Corporate Counsel, Insurance Company",
    "quote": "“As a commercial property insurer, we rely on accurate and well-reasoned actuarial work to assess and manage our risk exposure. Actuarial Factor brings deep technical knowledge of this market and an understanding of the factors that matter most to our line of business. What truly sets them apart is how easy they are to work with. Actuarial analysis rarely gets finalized in a single pass; it usually involves revisiting and refining data, and going back and forth as new information comes in. They make this process seamless. They respond quickly, explain their reasoning clearly, and adjust their work without friction. We value them not just as a service provider but as a partner we can trust, and we would recommend them to any insurer looking for expertise paired with outstanding communication.”"
  },
  {
    "role": "Financial Controller, Reinsurer",
    "quote": "“Reliable, knowledgeable, and responsive. Actuarial Factor has been instrumental in supporting our reserving process and actuarial needs.”"
  }
];
// Home About copy (client text, Nov 2026); Our Firm Overview keeps ABOUT_COPY
const HOME_ABOUT_COPY = 'Actuarial Factor, LLC is an international and independent actuarial consulting firm, founded in 2014, with the purpose of providing tailored actuarial services with the highest quality standards and expertise in every line of business across all jurisdictions in the United States, Latin America, and the Caribbean. Our clients include property and casualty (re)insurance companies, life and health (re)insurance companies, managing general agents (MGAs), insurtechs, self-insured entities, and captive insurance companies.';
const ABOUT_COPY = 'Actuarial Factor, LLC is an international and independent actuarial consulting firm, founded in 2014, with the purpose of providing tailored actuarial services with the highest quality standards and expertise in every line of business across all jurisdictions in the United States, Latin America, and the Caribbean. Our clients include property and casualty (re)insurance companies, life and health (re)insurance companies, managing general agents (MGAs), insurtechs, self-insured entities, and captive insurance companies.';
const ABOUT_TEXT = 'Every organization has different questions. Our work starts with understanding your operations, your objectives, and what you need to resolve. We are an independent actuarial consulting firm with experience across the United States, including Puerto Rico, Latin America, and the Caribbean. We work with insurers, reinsurers, MGAs, insurtechs, captives, and self-insured organizations. Our multilingual team combines technical rigor with clear, direct communication. We explain our findings and their implications so you can make decisions with greater clarity.';

const SERVICES = [
  { slug: 'pricing', href: 'pricing-services.html', icon: 'pricing', tag: '(Re)insurance companies', title: 'Pricing Services', text: 'Comprehensive pricing support: new product development, rate-making, rate filings and pricing peer reviews.' },
  { slug: 'reserving', href: 'reserving-services.html', icon: 'reserve', tag: '(Re)insurance companies', title: 'Reserving Services', text: 'Loss reserve analyses, Actuarial Reports, Schedule P reviews, reserving peer reviews and Appointed Actuary services.' },
  { slug: 'captive', href: 'captive-insurance.html', icon: 'shield', tag: 'Captives & self-insured', title: 'Captive Insurance and Self-Insurance', text: 'Includes pricing (i.e., actuarial feasibility studies), reserving, litigation, and mergers and acquisitions.' },
  { slug: 'mergers', href: 'mergers-acquisitions.html', icon: 'merge', tag: 'Strategy', title: 'Mergers and Acquisitions Services', text: 'Independent actuarial support for transactions: reserves, reinsurance impact and pricing models.' },
];

const MAIN_SERVICES = [SERVICES[0], SERVICES[1], { slug: 'litigation', href: 'litigation-support.html', icon: 'award', title: 'Litigation Support', text: 'Expert actuarial testimony and reports in insurance litigation matters.' }, SERVICES[3]];

const STATS = [[75, '+', 'Years of combined experience'], [750, '+', 'Invoices completed']]; // client review, Nov 2026

function serviceCards() {
  return SERVICES.map((s, i) => `
          <article class="card reveal" data-delay="${i % 4}">
            <div class="card__icon">${ICON[s.icon]}</div>
            <span class="card__tag">${s.tag}</span>
            <h3>${s.title}</h3>
            <p>${s.text}</p>
            <a class="link-arrow" href="${s.href}">Learn more</a>
          </article>`).join('');
}

function contactForm(id = 'schedule') {
  return `
          <form class="form card" id="${id}-form" data-api-form="contact" novalidate>
            <div class="form__row form__row--2">
              <div class="field"><label for="cf-first">First name *</label><input id="cf-first" name="first_name" autocomplete="given-name" required maxlength="60"><span class="field__error" aria-live="polite"></span></div>
              <div class="field"><label for="cf-last">Last name *</label><input id="cf-last" name="last_name" autocomplete="family-name" required maxlength="60"><span class="field__error" aria-live="polite"></span></div>
            </div>
            <div class="field"><label for="cf-company">Company *</label><input id="cf-company" name="company" autocomplete="organization" required maxlength="160"><span class="field__error" aria-live="polite"></span></div>
            <div class="form__row form__row--2">
              <div class="field"><label for="cf-email">Email *</label><input id="cf-email" type="email" name="email" autocomplete="email" required maxlength="160"><span class="field__error" aria-live="polite"></span></div>
              <div class="field"><label for="cf-phone">Phone</label><input id="cf-phone" type="tel" name="phone" autocomplete="tel" maxlength="20"><span class="field__error" aria-live="polite"></span></div>
            </div>
            <div class="field"><label for="cf-service">Service of interest</label>
              <select id="cf-service" name="service">
                <option value="meeting" selected>Schedule a Meeting</option>
                <option value="pricing">Pricing services</option>
                <option value="reserving">Reserving services</option>
                <option value="captive">Captive insurance services</option>
                <option value="mergers">Mergers and acquisitions</option>
                <option value="litigation">Litigation support</option>
                <option value="other">Other</option>
              </select><span class="field__error" aria-live="polite"></span></div>
            <div class="field"><label for="cf-subject">Subject</label><input id="cf-subject" name="subject" maxlength="160"><span class="field__error" aria-live="polite"></span></div>
            <div class="field"><label for="cf-message">How can we help you? *</label><textarea id="cf-message" name="message" required maxlength="3000"></textarea><span class="field__error" aria-live="polite"></span></div>
            <input class="hp-field hp-input" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="field"><label class="checkbox"><input type="checkbox" name="consent" required> <span>I agree to the <a href="privacy-policy.html">Privacy Policy</a> and to be contacted by Actuarial Factor.</span></label><span class="field__error" aria-live="polite"></span></div>
            <div class="form__status" role="status" aria-live="polite"></div>
            <button class="btn btn--navy" type="submit">Submit ${ICON.arrow}</button>
          </form>`;
}

const pages = [];

/* ---------------- HOME ---------------- */
pages.push(['index.html', page({
  key: 'home', path: '', title: 'Actuarial Factor | Highest level of actuarial expertise',
  description: 'Independent actuarial consulting firm. We help insurers, reinsurers, MGAs, insurtechs, captives and self-insured organizations assess pricing, reserves and insurance risk.',
  preload: 'img/hero-miami-poster.jpg', scripts: ['home.js'], jsonld: ORG_JSONLD,
}, `
    <!-- Welcome banner -->
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__media">
        <!-- Video en loop (sin audio). js/main.js elige la versión: 960 px en móviles, 1280 px en escritorio
             (Safari ignora media en <source>). El póster se ve mientras carga o si el video no puede reproducirse. -->
        <video class="hero__video" autoplay muted loop playsinline preload="none" poster="img/hero-miami-poster.jpg" aria-hidden="true"
          data-hero-video data-src="assets/video/hero-miami.mp4" data-src-mobile="assets/video/hero-miami-mobile.mp4"></video>
      </div>
      <div class="container">
        <div class="hero__content reveal">
          <h1 class="title-xl" id="hero-title">Highest level of <span>actuarial expertise</span></h1>
          <p>We help you assess pricing, reserves, and insurance risk through actuarial analysis tailored to your business. We work with insurers, reinsurers, MGAs, insurtechs, captives, and self-insured organizations.</p>
          <a class="btn btn--light btn--lg" href="contact.html#schedule">Schedule ${ICON.arrow}</a>
        </div>
      </div>
      <a class="hero__scroll" href="#about" aria-label="Scroll to content"></a>
    </section>

    <!-- About Actuarial Factor (text only) -->
    <section class="section about" id="about" aria-labelledby="about-title">
      <div class="container about__inner">
        <!-- 10th anniversary heading: one line, navy, no ribbons (client, Nov 26 2026) -->
        <div class="anniversary reveal">
          <p class="anniversary__text">Celebrating the <strong><span class="anniversary__gold">10th year</span> anniversary</strong></p>
        </div>
        <div class="about__text reveal">
          <h2 class="title-lg" id="about-title">About <span>Actuarial Factor</span></h2>
          <p>${HOME_ABOUT_COPY}</p>
          <a class="btn btn--light btn--lg btn--bordered" href="our-firm.html">Our firm ${ICON.arrow}</a>
        </div>
      </div>
    </section>

    <!-- Independent Actuarial Consulting / overview of services -->
    <section class="consulting" aria-labelledby="consulting-title">
      <div class="consulting__wrap">
        <div class="consulting__card reveal">
          <div class="consulting__media" data-parallax="0.25"><picture><source type="image/webp" srcset="img/consulting-dashboard-1200.webp 1200w, img/consulting-dashboard-1672.webp 1672w" sizes="(min-width: 900px) 95vw, 100vw"><img src="img/consulting-dashboard-1672.jpg" srcset="img/consulting-dashboard-1200.jpg 1200w, img/consulting-dashboard-1672.jpg 1672w" sizes="(min-width: 900px) 95vw, 100vw" alt="" loading="lazy" decoding="async" width="1672" height="941"></picture></div>
          <div class="consulting__content">
            <h2 class="title-lg" id="consulting-title">Independent <span>Actuarial Consulting</span></h2>
            <p class="consulting__subtitle">Actuarial expertise that understands your business.</p>
            <p>${ABOUT_TEXT}</p>
            <a class="btn btn--light btn--lg consulting__btn" href="practice-areas.html">Practice areas ${ICON.arrow}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Oculta por ahora (quitar "hidden" para mostrarla) -->
    <section class="section section--gray" aria-labelledby="services-title" hidden>
      <div class="container">
        <div class="reveal">
          <h2 class="title-lg" id="services-title">What we <span>do for you</span></h2>
        </div>
        <div class="grid grid-4" style="margin-top:32px">${serviceCards()}
        </div>
      </div>
    </section>

    <!-- Our Clients -->
    <section class="clients" id="clients" aria-labelledby="clients-title">
      <div class="clients__inner">
        <div class="reveal">
          <h2 class="title-lg" id="clients-title">Our <span>Clients</span></h2>
          <p class="clients__subtitle">Working closely. Building trust.</p>
          <p class="clients__text">We work with organizations of different sizes, including Fortune 500 companies. Each engagement receives personalized attention, with a scope defined around the needs of the business.</p>
        </div>

        <div class="clients__stats" id="stats">
${STATS.map((s, i) => `          <div class="cstat reveal" data-delay="${i}"><div class="cstat__value"><span data-count="${s[0]}">${s[0]}</span><sup>${s[1]}</sup></div><div class="cstat__label">${s[2]}</div></div>`).join("\n")}
        </div>

        <h3 class="clients__say reveal">Testimonials</h3>
        <div class="reviews reveal" data-carousel aria-roledescription="carousel" aria-label="Client reviews">
          <div class="reviews__track" id="testimonials" tabindex="0">
${TESTIMONIALS.map(t => `            <article class="review review--plain" aria-roledescription="slide">
              <blockquote>${t.quote}</blockquote>
              <p class="review__cite"><cite>${t.role}</cite></p>
            </article>`).join("\n")}
          </div>
          <div class="reviews__dots" role="tablist" aria-label="Choose review"></div>
        </div>
      </div>
    </section>

    <!-- Our team (preview) -->
    <!-- Oculta por ahora (quitar "hidden" para mostrarla) -->
    <section class="section section--navy" aria-labelledby="team-title" hidden>
      <div class="container split">
        <div class="reveal">
          <h2 class="title-lg" id="team-title">Leadership with <span>30+ years of experience</span></h2>
          <p class="lead">Espy Mead, Founder and CEO, is a Fellow of the Casualty Actuarial Society, a Fellow of the Society of Actuaries and a Member of the American Academy of Actuaries.</p>
          <a class="btn btn--gold" href="our-firm.html#team">Meet the team ${ICON.arrow}</a>
        </div>
        <div class="reveal" data-delay="1">
          <ul class="values">
            <li>Professionalism</li><li>Integrity</li><li>Respect</li><li>Excellence</li>
            <li>Passion</li><li>Innovation</li><li>Empowerment</li><li>Vision</li>
          </ul>
        </div>
      </div>
    </section>
${newsletter({ hidden: true })}`)]);

/* ---------------- OUR FIRM ---------------- */
pages.push(['our-firm.html', page({
  key: 'our-firm', path: 'our-firm', title: 'Our firm | Actuarial Factor',
  description: 'Independent actuarial consulting firm founded in 2014. Our story, what makes us unique, our core values and the team behind Actuarial Factor.',
  scripts: ['our-firm.js'],
}, `${pageHero({ title: 'Our firm', crumbs: [['Our firm']], text: 'Delivering first-class, innovative, tailored and independent actuarial solutions since 2014.', img: 'img/office-coral-back.jpg' })}

    <!-- Overview -->
    <section class="section" id="about" aria-labelledby="about-title">
      <div class="container split">
        <div class="reveal">
          <h2 class="title-lg" id="about-title"><span>Overview</span></h2>
          <p>${ABOUT_COPY}</p>
        </div>
        <div class="media-frame team-slides reveal" data-delay="1" data-autoslides role="region" aria-roledescription="carousel" aria-label="The Actuarial Factor team">
            <picture class="team-slides__slide is-active"><source type="image/webp" srcset="img/team-group-800.webp 800w, img/team-group-1200.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw"><img src="img/team-group-1200.jpg" srcset="img/team-group-800.jpg 800w, img/team-group-1200.jpg 1200w" sizes="(min-width: 900px) 45vw, 100vw" alt="The Actuarial Factor team" loading="lazy" decoding="async" width="1200" height="900"></picture>
            <picture class="team-slides__slide" aria-hidden="true"><source type="image/webp" srcset="img/team-carousel-2-800.webp 800w, img/team-carousel-2-1200.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw"><img src="img/team-carousel-2-1200.jpg" srcset="img/team-carousel-2-800.jpg 800w, img/team-carousel-2-1200.jpg 1200w" sizes="(min-width: 900px) 45vw, 100vw" alt="The Actuarial Factor team" loading="lazy" decoding="async" width="1200" height="900"></picture>
            <picture class="team-slides__slide" aria-hidden="true"><source type="image/webp" srcset="img/team-carousel-3-800.webp 800w, img/team-carousel-3-1200.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw"><img src="img/team-carousel-3-1200.jpg" srcset="img/team-carousel-3-800.jpg 800w, img/team-carousel-3-1200.jpg 1200w" sizes="(min-width: 900px) 45vw, 100vw" alt="The Actuarial Factor team" loading="lazy" decoding="async" width="1200" height="900"></picture>
            <picture class="team-slides__slide" aria-hidden="true"><source type="image/webp" srcset="img/team-carousel-4-800.webp 800w, img/team-carousel-4-1200.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw"><img src="img/team-carousel-4-1200.jpg" srcset="img/team-carousel-4-800.jpg 800w, img/team-carousel-4-1200.jpg 1200w" sizes="(min-width: 900px) 45vw, 100vw" alt="The Actuarial Factor team" loading="lazy" decoding="async" width="1200" height="900"></picture>
          </div>
      </div>
    </section>

    <!-- The story behind the name -->
    <section class="section section--navy story" id="story" aria-labelledby="story-title">
      <div class="container story__inner">
        <h2 class="title-lg reveal" id="story-title">The Story Behind <span>Actuarial Factor</span></h2>
        <blockquote class="story__quote reveal">
${OUR_FIRM.story.en.map(p => `          <p>${p}</p>`).join('\n')}
        </blockquote>
        <div class="story__author reveal">
          <img src="img/team-esperanza.jpg" alt="" width="72" height="72" loading="lazy">
          <div><strong>Esperanza Mead</strong><span>CEO and Founder</span></div>
        </div>
      </div>
    </section>

    <!-- Three Uniques (triangle of pillars) + Core values -->
    <section class="section section--gray" id="added-value" aria-labelledby="value-title">
      <div class="container">
        <h2 class="title-lg reveal" id="value-title">Three <span>Uniques</span></h2>
        <div class="uniques-tri reveal">
          <div class="uniques-tri__plot">
            <svg class="uniques-tri__chart" viewBox="0 0 600 520" aria-hidden="true" focusable="false">
              <path class="uniques-tri__spokes" d="M300 333V60M300 333L60 470M300 333L540 470"/>
              <path class="uniques-tri__edge" d="M300 60L540 470H60Z" pathLength="1"/>
              <circle class="uniques-tri__core" cx="300" cy="333" r="6"/>
            </svg>
            <ol class="uniques-tri__list">
              <li class="uniques-tri__item uniques-tri__item--top"><span class="uniques-tri__node">${ICON[OUR_FIRM.uniques[0].icon]}</span><h3>${OUR_FIRM.uniques[0].en}</h3></li>
              <li class="uniques-tri__item uniques-tri__item--left"><span class="uniques-tri__node">${ICON[OUR_FIRM.uniques[1].icon]}</span><h3>${OUR_FIRM.uniques[1].en}</h3></li>
              <li class="uniques-tri__item uniques-tri__item--right"><span class="uniques-tri__node">${ICON[OUR_FIRM.uniques[2].icon]}</span><h3>${OUR_FIRM.uniques[2].en}</h3></li>
            </ol>
          </div>
        </div>
        <h2 class="title-lg reveal core-values__title" id="values-title">Core <span>Values</span></h2>
        <ul class="values values--core" aria-labelledby="values-title">
${OUR_FIRM.values.map(v => `          <li>${v.en}</li>`).join('\n')}
        </ul>
      </div>
    </section>

    <!-- The Actuarial Factor Process: 4-step diagram (client, Dec 7 2026) -->
    <section class="section section--navy process" id="process" aria-labelledby="process-title">
      <div class="container">
        <h2 class="title-lg reveal" id="process-title" data-i18n-html="process.title">The Actuarial Factor <span>Process</span></h2>
        <p class="lead process__intro reveal" data-i18n="process.intro">The four steps we follow in every engagement.</p>
        <ol class="process__steps reveal">
          <li class="process__step" style="--i:0">
            <div class="process__head"><span class="process__node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h3"/></svg><span class="process__num">1</span></span><span class="process__label"><span data-i18n="process.step">Step</span> 1</span><h3 data-i18n="process.planning">Planning</h3></div>
            <ul class="process__list">
              <li data-i18n="process.planning_1">Meet with the client to review the scope of services, domicile and lines of business</li>
              <li data-i18n="process.planning_2">Agreement and addendum with checklist</li>
            </ul>
          </li>
          <li class="process__step" style="--i:1">
            <div class="process__head"><span class="process__node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg><span class="process__num">2</span></span><span class="process__label"><span data-i18n="process.step">Step</span> 2</span><h3 data-i18n="process.data">Data</h3></div>
            <ul class="process__list">
              <li data-i18n="process.data_1">Receive and review the data</li>
              <li data-i18n="process.data_2">Receive the completed checklist with initials (per item)</li>
              <li data-i18n="process.data_3">Reconciliation</li>
            </ul>
          </li>
          <li class="process__step" style="--i:2">
            <div class="process__head"><span class="process__node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-6"/><path d="M16 8h4v4"/></svg><span class="process__num">3</span></span><span class="process__label"><span data-i18n="process.step">Step</span> 3</span><h3 data-i18n="process.analyses">Analyses</h3></div>
            <ul class="process__list">
              <li data-i18n="process.analyses_1">Prepare the draft IBNR, actuarial opinion and actuarial reserving report</li>
              <li data-i18n="process.analyses_2">Principal executes peer review</li>
              <li data-i18n="process.analyses_3">Draft analysis is shared with the client</li>
            </ul>
          </li>
          <li class="process__step" style="--i:3">
            <div class="process__head"><span class="process__node"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 14l2 2 4-4"/></svg><span class="process__num">4</span></span><span class="process__label"><span data-i18n="process.step">Step</span> 4</span><h3 data-i18n="process.results">Results</h3></div>
            <ul class="process__list">
              <li data-i18n="process.results_1">Meeting with the client to communicate findings and recommendations</li>
              <li data-i18n="process.results_2">Deliver the final IBNR, actuarial opinion and actuarial reserving report</li>
              <li data-i18n="process.results_3">Answer any questions from auditors or regulators, if needed</li>
            </ul>
          </li>
        </ol>
      </div>
    </section>

    <!-- Team (static copy; js/pages/our-firm.js refreshes it from the API) -->
    <section class="section" id="team" aria-labelledby="team-title">
      <div class="container">
        <div class="reveal">
          <h2 class="title-lg" id="team-title">Our <span>Team</span></h2>
        </div>
        <div class="grid grid-3 team-grid" id="team-grid">
${OUR_FIRM.team.map(m => `          <article class="card team-card reveal">
            <div class="team-card__photo"><img src="${m.photo}" alt="${m.name}" loading="lazy" width="160" height="160"></div>
            <div class="team-card__role">${m.role}</div>
            <h3>${m.name}</h3>
            <p class="team-card__summary">${m.bio[0]}</p>
            <button class="btn btn--light btn--bordered team-card__open" type="button" data-bio-open>Read full bio ${ICON.arrow}</button>
            <div class="team-card__bio" hidden>
${m.bio.map(p => `              <p>${p}</p>`).join('\n')}
            </div>
          </article>`).join('\n')}
        </div>
      </div>
    </section>

    <!-- Full bio pop-up (filled by js/pages/our-firm.js from the card that opened it) -->
    <dialog class="bio-modal" id="bio-modal" aria-labelledby="bio-modal-name">
      <button class="bio-modal__close" type="button" data-bio-close aria-label="Close">${ICON.close}</button>
      <div class="bio-modal__head">
        <img class="bio-modal__photo" src="" alt="" width="120" height="120">
        <div><div class="team-card__role" data-bio-role></div><h3 id="bio-modal-name" data-bio-name></h3></div>
      </div>
      <div class="bio-modal__body" data-bio-body></div>
    </dialog>

    <section class="join" id="careers" aria-labelledby="careers-title">
      <div class="join__stage">
        <div class="container">
          <div class="join-banner reveal">
            <img class="join-banner__img" src="img/consulting-meeting.jpg" alt="" loading="lazy" decoding="async" width="898" height="682">
            <div class="join-banner__content">
              <h2 class="join-banner__title" id="careers-title">Join <span>Our team</span></h2>
              <p class="join-banner__subtitle">Looking for a new challenge?</p>
              <p class="join-banner__text">We are always looking for talented actuarial professionals who share our values.</p>
              <p class="join-banner__cv"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 7l9 6 9-6"></path></svg><span>Send us your resume to <a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a></span></p>
            </div>
          </div>
        </div>
      </div>
      <div class="container" id="open-positions">
        <div class="grid grid-3" id="careers-list"><div class="skeleton" aria-hidden="true"></div></div>
      </div>
    </section>`)]);

/* ---------------- PRACTICE AREAS ---------------- */
pages.push(['practice-areas.html', page({
  key: 'practice-areas', path: 'practice-areas', title: 'Practice areas | Actuarial Factor', og: 'og-practice-areas.jpg',
  description: 'Actuarial consulting for P&C, life & health, captive insurance and self-insured entities: pricing, reserving, litigation support and mergers & acquisitions.',
}, `${pageHero({ title: 'Practice areas', crumbs: [['Practice areas']], text: 'Actuarial expertise that understands your business.', picture: 'img/practice-hero', pictureMax: 1600 })}

    <!-- Practice areas (client texts, Nov 2026) -->
    <section class="section" aria-labelledby="areas-title">
      <div class="container">
        <h2 class="title-lg reveal" id="areas-title">Our <span>Practice Areas</span></h2>
        <div class="grid grid-3 practice-areas">
${PRACTICE.areas.map((a, i) => `          <article class="card practice-area reveal"${i ? ` data-delay="${i}"` : ''}>
            <div class="card__icon">${ICON[a.icon]}</div>
            <h3>${a.title}</h3>
            <p>${a.text}</p>${a.href ? `
            <a class="link-arrow" href="${a.href}">Learn more</a>` : ''}
          </article>`).join('\n')}
        </div>
      </div>
    </section>

    <!-- Actuarial consulting services -->
    <section class="section section--gray" aria-labelledby="consulting-services-title">
      <div class="container">
        <h2 class="title-lg reveal" id="consulting-services-title">Actuarial <span>Consulting</span></h2>
        <div class="svc-index">
          <nav class="svc-index__nav" aria-label="Our services" data-scrollspy>
            <ul>
${PRACTICE.services.map((sv, i) => `              <li><a href="#${SVC_ID[sv.icon]}"${i ? '' : ' class="is-active"'}>${sv.title}</a></li>`).join('\n')}
            </ul>
          </nav>
          <div class="svc-index__groups">
${PRACTICE.services.map((sv) => `            <article class="svc-group reveal" id="${SVC_ID[sv.icon]}" aria-labelledby="${SVC_ID[sv.icon]}-title">
              <div class="svc-group__frame">
                <div class="svc-group__head"><div class="card__icon">${ICON[sv.icon]}</div><h3 id="${SVC_ID[sv.icon]}-title">${sv.title}</h3></div>
                <p class="svc-group__desc">${sv.desc}</p>
                <ul class="svc-group__keys">
${sv.keys.map(([k]) => `                  <li>${k}</li>`).join('\n')}
                </ul>
                <a class="btn btn--navy svc-group__btn" href="${sv.cta.href}">${sv.cta.label} ${ICON.arrow}</a>
              </div>
            </article>`).join('\n')}
          </div>
        </div>
        <div class="practice-cta reveal">
          <a class="btn btn--navy" href="contact.html#schedule">Schedule a consultation ${ICON.arrow}</a>
        </div>
      </div>
    </section>`)]);

// Subpages (client texts, Nov 2026): the list of each page comes from practice-areas-content.js
const svcItems = (title) => PRACTICE.services.find((x) => x.title === title).items.map(([en]) => en);
const DETAIL = [
  ['pricing-services.html', 'pricing', 'Pricing Services', SERVICES[0].text, svcItems('Pricing Services')],
  ['reserving-services.html', 'reserving', 'Reserving Services', SERVICES[1].text, svcItems('Reserving Services')],
  ['captive-insurance.html', 'captive', 'Captive Insurance and Self-Insurance', SERVICES[2].text,
    ['Pricing (i.e., actuarial feasibility studies).', 'Reserving.', 'Litigation support.', 'Mergers and acquisitions.']],
  ['mergers-acquisitions.html', 'mergers', 'Mergers and Acquisitions Services', SERVICES[3].text, svcItems('Mergers and Acquisitions Services')],
  ['litigation-support.html', 'litigation', 'Litigation Support', 'Expert actuarial testimony and reports in insurance litigation matters.', svcItems('Litigation Support')],
];
DETAIL.forEach(([file, slug, title, text, items]) => {
  pages.push([file, page({
    key: 'practice-areas', path: file.replace('.html', ''), title: `${title} | Actuarial Factor`, og: 'og-practice-areas.jpg', description: text,
  }, `${pageHero({ title, crumbs: [['Practice areas', 'practice-areas.html'], [title]], text, img: 'img/services-analysis.jpg' })}

    <section class="section" aria-labelledby="detail-title">
      <div class="container split">
        <div class="reveal">
          <h2 class="title-lg" id="detail-title">${title}</h2>
          <p class="lead">${text}</p>
          <a class="btn btn--navy" href="contact.html?service=${slug}#schedule">Schedule a consultation ${ICON.arrow}</a>
        </div>
        <div class="card detail-list reveal" data-delay="1">
          <ul class="check-list">
${items.map(i => `            <li>${i}</li>`).join('\n')}
          </ul>
        </div>
      </div>
    </section>

    <section class="section section--gray" aria-label="${slug === 'captive' ? 'Our services' : 'Other services'}">
      <div class="container">
        <h2 class="title-lg reveal">${slug === 'captive' ? 'Our <span>Services</span>' : 'Other <span>Services</span>'}</h2>
        <div class="grid ${slug === 'captive' ? 'grid-4' : 'grid-3'}" style="margin-top:24px">${MAIN_SERVICES.filter(s => s.slug !== slug).map(s => `
          <article class="card reveal"><div class="card__icon">${ICON[s.icon]}</div><h3>${s.title}</h3><p>${s.text}</p><a class="link-arrow" href="${s.href}">Learn more</a></article>`).join('')}
        </div>
      </div>
    </section>`)]);
});

/* ---------------- INSIGHTS ---------------- */
pages.push(['insights.html', page({
  key: 'insights', path: 'insights', title: 'Insights | Actuarial Factor', og: 'og-insights.jpg',
  description: 'News from Actuarial Factor: events, awards and milestones of our firm and team.',
}, `${pageHero({ title: 'Insights', crumbs: [['Insights']], text: 'News, regulatory updates and perspectives from our actuarial team.', picture: 'img/insights-banner', pictureH: 1312 })}

    <!-- Static posts (client texts, Nov 2026): no API needed, so they also show on GitHub Pages -->
    <section class="section" aria-labelledby="posts-title">
      <div class="container">
        <h2 class="title-lg reveal" id="posts-title">Latest <span>news</span></h2>
        <div class="grid grid-3 posts-static" id="posts">
${INSIGHTS.posts.map((p, i) => `          <article class="card post-card reveal"${i ? ` data-delay="${i}"` : ''}>
            <a class="post-card__img${p.contain ? ' post-card__img--contain' : ''}" href="${p.file}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy" width="640" height="360"></a>
            <div class="post-card__body">
              <div class="post-card__meta"><span>News</span><time datetime="${p.year}">${p.year}</time></div>
              <h3><a href="${p.file}">${p.title}</a></h3>
              <p class="post-card__excerpt">${p.body[0]}</p>
              <a class="link-arrow" href="${p.file}">Read more</a>
            </div>
          </article>`).join('\n')}
        </div>
      </div>
    </section>
${newsletter()}`)]);

// One page per post
INSIGHTS.posts.forEach((p, i) => {
  const others = INSIGHTS.posts.filter((x) => x !== p);
  pages.push([p.file, page({
    key: 'insights', path: p.file.replace('.html', ''), title: `${p.title} | Actuarial Factor`, og: 'og-insights.jpg', ogType: 'article',
    description: p.body[0].replace(/<[^>]+>/g, '').slice(0, 155), solidHeader: true,
  }, `
    <article class="section post-static" style="padding-top:calc(var(--header-h) + 48px)">
      <div class="container article">
        <ol class="breadcrumb" aria-label="Breadcrumb" style="color:var(--gray-600)">
          <li><a href="index.html" data-label="Home" data-i18n-attr="data-label:home">Home</a></li><li><a href="insights.html" data-label="Insights" data-i18n-attr="data-label:insights">Insights</a></li><li aria-current="page">News</li>
        </ol>
        <h1 class="title-lg">${p.title}</h1>
        <p class="post-card__meta"><span>News</span> · <time datetime="${p.year}">${p.year}</time></p>
        <figure class="post-static__cover${p.contain ? ' post-static__cover--contain' : ''}"><img src="${p.img}" alt=""></figure>
${p.body.map((b) => `        <p>${b}</p>`).join('\n')}
        <p class="post-static__back"><a class="link-arrow" href="insights.html">Back to Insights</a></p>
      </div>
    </article>

    <section class="section section--gray" aria-labelledby="more-news-title">
      <div class="container">
        <h2 class="title-lg reveal" id="more-news-title">Latest <span>news</span></h2>
        <div class="grid grid-2 posts-static">
${others.map((o) => `          <article class="card post-card reveal">
            <div class="post-card__body">
              <div class="post-card__meta"><span>News</span><time datetime="${o.year}">${o.year}</time></div>
              <h3><a href="${o.file}">${o.title}</a></h3>
              <a class="link-arrow" href="${o.file}">Read more</a>
            </div>
          </article>`).join('\n')}
        </div>
      </div>
    </section>`)]);
});

/* ---------------- CONTACT ---------------- */
pages.push(['contact.html', page({
  key: 'contact', path: 'contact', title: 'Contact us | Actuarial Factor', og: 'og-contact.jpg',
  description: 'Schedule a consultation with Actuarial Factor. Offices in Coral Gables, Florida and Mexico City.',
}, `${pageHero({ title: 'Contact us', crumbs: [['Contact us']], text: 'Tell us about your organization and what you need to resolve. We will get back to you shortly.', picture: 'img/contact-hero', pictureMax: 1600 })}

    <section class="section" id="schedule" aria-labelledby="schedule-title">
      <div class="container split" style="align-items:start">
        <div class="reveal" id="find-us">
          <h2 class="title-lg" id="schedule-title">Schedule a <span>Consultation</span></h2>
          <div class="contact-info" style="margin-top:32px">
            <div class="contact-info__item">${ICON.pin}<div><h3>United States</h3><p class="contact-info__entity" translate="no">Actuarial Factor, LLC</p><p>1 Alhambra Plaza, Floor PH<br>Coral Gables, FL 33134</p><p class="contact-info__phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"></path></svg><a href="tel:+18009579196">+1 800-957-9196</a></p><p class="contact-info__phone contact-info__hours"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg><span>Monday to Friday, 8:00 a.m. – 5:00 p.m. ET</span></p></div></div>
            <div class="contact-info__item">${ICON.pin}<div><h3>Mexico</h3><p class="contact-info__entity" translate="no">Actuarial Factor, S.A. de C.V.</p><p>Av. Pte. Masaryk 111, Polanco<br>Mexico City, 11560</p><p class="contact-info__phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"></path></svg><a href="tel:+525521552059">+52 55-2155-2059</a></p><p class="contact-info__phone contact-info__hours"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg><span>Monday to Friday, 7:00 a.m. – 4:00 p.m. Mexico City time</span></p></div></div>
            <div class="contact-info__item">${ICON.mail}<div><h3>Email</h3><p><a href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a></p></div></div>
          </div>
        </div>
        <div class="reveal" data-delay="1">${contactForm()}
        </div>
      </div>
    </section>

    <section class="section section--gray" id="map" aria-labelledby="map-title">
      <div class="container">
        <h2 class="title-lg reveal" id="map-title">Map</h2>
        <div class="grid grid-2">
          <div class="reveal"><h3>Coral Gables, Florida, US</h3><div class="map"><iframe title="Map — Coral Gables office" loading="lazy" referrerpolicy="no-referrer-when-downgrade" data-consent="functional" data-src="https://www.google.com/maps?q=1+Alhambra+Plaza,+Coral+Gables,+FL+33134&output=embed"></iframe></div></div>
          <div class="reveal" data-delay="1"><h3>Mexico City, Mexico</h3><div class="map"><iframe title="Map — Mexico City office" loading="lazy" referrerpolicy="no-referrer-when-downgrade" data-consent="functional" data-src="https://www.google.com/maps?q=Av.+Presidente+Masaryk+111,+Polanco,+CDMX&output=embed"></iframe></div></div>
        </div>
      </div>
    </section>`)]);

/* ---------------- LOGIN ---------------- */
pages.push(['login.html', page({
  key: 'login', path: 'login', title: 'Client login | Actuarial Factor', noindex: true, solidHeader: true,
  description: 'Secure client portal for Actuarial Factor clients.', noOffices: true,
}, `
    <section class="auth">
      <div class="auth__aside">
        <div class="hero__media"><img src="img/hero-buildings.jpg" alt="" width="1600" height="1002"></div>
        <h2 class="title-lg">Your reports, <span>securely in one place</span></h2>
        <p style="color:rgba(255,255,255,.8)">Access your actuarial reports, documents and engagement updates.</p>
      </div>
      <div class="auth__main">
        <div class="auth__card">
          <div class="auth__icon"><img src="img/icon-login.png" alt="" width="52" height="30"></div>
          <h1 class="title-lg" style="font-size:2rem">Sign in</h1>
          <p class="lead">Welcome back. Please enter your credentials.</p>
          <form class="form" id="reset-form" data-api-form="reset" novalidate hidden>
            <input type="hidden" name="token">
            <p class="lead">Choose a new password.</p>
            <div class="field"><label for="rp-password">New password</label><input id="rp-password" type="password" name="password" autocomplete="new-password" required minlength="8"><span class="field__error" aria-live="polite"></span></div>
            <div class="field"><label for="rp-confirm">Confirm password</label><input id="rp-confirm" type="password" name="password_confirm" autocomplete="new-password" required minlength="8"><span class="field__error" aria-live="polite"></span></div>
            <div class="form__status" role="status" aria-live="polite"></div>
            <button class="btn btn--navy btn--block" type="submit">Update password</button>
          </form>
          <form class="form" data-api-form="login" data-login-only novalidate>
            <div class="field"><label for="lg-email">Email</label><input id="lg-email" type="email" name="email" autocomplete="username" required><span class="field__error" aria-live="polite"></span></div>
            <div class="field"><label for="lg-password">Password</label>
              <div class="password-field"><input id="lg-password" type="password" name="password" autocomplete="current-password" required minlength="8">
                <button type="button" data-toggle-password="lg-password" aria-label="Show password">${ICON.eye}</button></div>
              <span class="field__error" aria-live="polite"></span></div>
            <div class="form__status" role="status" aria-live="polite"></div>
            <button class="btn btn--navy btn--block" type="submit">Sign in ${ICON.arrow}</button>
          </form>
          <details style="margin-top:24px" data-login-only>
            <summary style="cursor:pointer;font-weight:600;color:var(--navy-700)">Forgot your password?</summary>
            <form class="form" data-api-form="forgot" novalidate style="margin-top:16px">
              <div class="field"><label for="fp-email">Email</label><input id="fp-email" type="email" name="email" autocomplete="email" required><span class="field__error" aria-live="polite"></span></div>
              <div class="form__status" role="status" aria-live="polite"></div>
              <button class="btn btn--outline btn--block" type="submit">Send reset link</button>
            </form>
          </details>
          <p style="margin-top:24px;font-size:.9rem;color:var(--gray-600)">Not a client yet? <a class="link-arrow" href="contact.html#schedule">Contact us</a></p>
        </div>
      </div>
    </section>
    <!-- Footer banner -->
    <section class="section section--navy" style="padding-block:48px">
      <div class="container" style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between">
        <h2 style="margin:0;font-size:1.5rem">Need help accessing the portal?</h2>
        <a class="btn btn--light" href="mailto:info@actuarialfactor.com">info@actuarialfactor.com</a>
      </div>
    </section>`)]);

/* ---------------- LEGAL / SITEMAP / 404 ---------------- */
const legal = (file, key, title, body) => pages.push([file, page({ key, path: file.replace('.html', ''), title: `${title} | Actuarial Factor`, description: `${title} — Actuarial Factor, LLC.`, noOffices: true },
  `${pageHero({ title, crumbs: [[title]] })}
    <section class="section"><div class="container article${key === 'privacy' ? ' legal' : ''}">${body}</div></section>`)]);

legal('privacy-policy.html', 'privacy', 'Privacy Policy', PRIVACY_HTML);
legal('terms-of-use.html', 'terms', 'Terms of use', `
      <p class="lead">Pending content — the legal text will be provided by Actuarial Factor.</p>
      <h2>Use of this website</h2><p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>`);
legal('sitemap.html', 'sitemap', 'Sitemap', `
      <div class="grid grid-3">
        <div><h2>Home</h2><ul class="grid" style="gap:8px"><li><a href="index.html">Welcome</a></li><li><a href="index.html#about">About</a></li><li><a href="index.html#clients">Our clients</a></li><li><a href="index.html#offices">Offices</a></li></ul></div>
        <div><h2>Our firm</h2><ul class="grid" style="gap:8px"><li><a href="our-firm.html#about">About</a></li><li><a href="our-firm.html#added-value">Added value</a></li><li><a href="our-firm.html#team">Our team</a></li><li><a href="our-firm.html#careers">Careers</a></li></ul></div>
        <div><h2>Practice areas</h2><ul class="grid" style="gap:8px"><li><a href="practice-areas.html">Our services</a></li><li><a href="pricing-services.html">Pricing services</a></li><li><a href="reserving-services.html">Reserving services</a></li><li><a href="litigation-support.html">Litigation support</a></li><li><a href="captive-insurance.html">Captive insurance services</a></li><li><a href="mergers-acquisitions.html">Mergers and acquisitions</a></li></ul></div>
        <div><h2>Insights</h2><ul class="grid" style="gap:8px"><li><a href="insights.html">All posts</a></li>${INSIGHTS.posts.map((p) => `<li><a href="${p.file}">${p.title}</a></li>`).join('')}</ul></div>
        <div><h2>Contact</h2><ul class="grid" style="gap:8px"><li><a href="contact.html#find-us">Find us</a></li><li><a href="contact.html#schedule">Schedule a consultation</a></li><li><a href="contact.html#map">Map</a></li></ul></div>
        <div><h2>Login</h2><ul class="grid" style="gap:8px"><li><a href="login.html">Sign-in</a></li></ul></div>
      </div>`);

pages.push(['404.html', page({ key: '404', path: '404', title: 'Page not found | Actuarial Factor', description: 'The page you are looking for does not exist.', noindex: true, noOffices: true },
  `${pageHero({ title: 'Page not found', crumbs: [['404']], text: 'The page you are looking for does not exist or has been moved.' })}
    <section class="section text-center"><div class="container"><a class="btn btn--navy" href="index.html">Back to home ${ICON.arrow}</a></div></section>`)]);

for (const [file, html] of pages) {
  fs.writeFileSync(path.join(OUT, file), html.replace(/\n{3,}/g, '\n\n'));
  console.log('wrote', file);
}
