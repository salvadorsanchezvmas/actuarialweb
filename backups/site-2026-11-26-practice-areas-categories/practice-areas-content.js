// Practice Areas page content (client document "TEXTOS AF - WEB (2)", Nov 2026). EN text + ES translation.
const areas = [
  { icon: 'building', title: 'Property and Casualty (P&C) Actuarial Consulting', title_es: 'Consultoría actuarial de Daños (P&C)',
    text: 'Includes pricing, reserving, litigation, and mergers and acquisitions (M&A).',
    text_es: 'Incluye tarificación, reservas, litigios y fusiones y adquisiciones (M&A).' },
  { icon: 'user', title: 'Life & Health (L&H) Actuarial Consulting', title_es: 'Consultoría actuarial de Vida y Salud (L&H)',
    text: 'Includes pricing, reserving, litigation, and mergers and acquisitions.',
    text_es: 'Incluye tarificación, reservas, litigios y fusiones y adquisiciones.' },
  { icon: 'shield', title: 'Captive Insurance and Self-Insurance', title_es: 'Seguros cautivos y autoaseguramiento', /* no "Learn more" (client, Nov 26 2026) */
    text: 'Includes pricing (i.e., actuarial feasibility studies), reserving, litigation, and mergers and acquisitions.',
    text_es: 'Incluye tarificación (es decir, estudios de factibilidad actuarial), reservas, litigios y fusiones y adquisiciones.' },
];

const services = [
  { icon: 'pricing', href: 'pricing-services.html', title: 'Pricing Services', title_es: 'Servicios de tarificación',
    items: [
      ['Comprehensive new insurance product development, including the determination of rates, the review of rates and forms for consistency, and the review of rating manuals to meet state requirements.',
        'Desarrollo integral de nuevos productos de seguros, incluida la determinación de tarifas, la revisión de la consistencia entre tarifas y formatos, y la revisión de manuales de tarificación para cumplir con los requisitos estatales.'],
      ['Rate level indication analyses to determine where rate changes need to be considered.',
        'Análisis de indicación del nivel de tarifas para determinar dónde deben considerarse cambios de tarifa.'],
      ['Rate-making for existing insurance products.', 'Determinación de tarifas para productos de seguros existentes.'],
      ['Rate filing support for all jurisdictions.', 'Apoyo en el registro de tarifas ante los reguladores de todas las jurisdicciones.'],
      ['Pricing peer reviews.', 'Revisiones de pares (peer reviews) de tarificación.'],
    ] },
  { icon: 'reserve', href: 'reserving-services.html', title: 'Reserving Services', title_es: 'Servicios de reservas',
    items: [
      ['Loss reserve analyses by using generally accepted actuarial methodology as well as more advanced loss reserving techniques to fit our clients’ business. We have experience with short tail lines (i.e., homeowners and auto) as well as long tail lines (i.e., casualty and financial lines).',
        'Análisis de reservas de siniestros con metodología actuarial generalmente aceptada, así como con técnicas de reservas más avanzadas que se ajustan al negocio de nuestros clientes. Tenemos experiencia en líneas de cola corta (por ejemplo, hogar y autos) y de cola larga (por ejemplo, responsabilidad civil y líneas financieras).'],
      ['Create the Actuarial Report, which offers expert insights into your reserving adequacy and any key reserving issues.',
        'Elaboración del Reporte Actuarial, que ofrece una visión experta sobre la suficiencia de sus reservas y cualquier tema relevante en materia de reservas.'],
      ['Review Schedule P in the Annual Statement.', 'Revisión del Schedule P del Annual Statement.'],
      ['Reserving peer reviews.', 'Revisiones de pares (peer reviews) de reservas.'],
      ['Serve as the Appointed Actuary for our clients.', 'Fungimos como Actuario Designado (Appointed Actuary) de nuestros clientes.'],
    ] },
  { icon: 'award', title: 'Litigation Support', title_es: 'Soporte en litigios',
    items: [
      ['Expert testimony and report in insurance litigation matters.', 'Testimonio pericial y dictamen en asuntos de litigio de seguros.'],
    ] },
  { icon: 'merge', href: 'mergers-acquisitions.html', title: 'Mergers and Acquisitions Services', title_es: 'Servicios de fusiones y adquisiciones',
    items: [
      ['Independent assessment of the reserves.', 'Evaluación independiente de las reservas.'],
      ['Determine the impact of reinsurance.', 'Determinación del impacto del reaseguro.'],
      ['Expert assessment of pricing and technical pricing models.', 'Evaluación experta de la tarificación y de los modelos técnicos de tarificación.'],
    ] },
];

const labels = [
  ['Our <span>Practice Areas</span>', 'Nuestras <span>áreas de práctica</span>'],
  ['Actuarial <span>Consulting</span>', 'Consultoría <span>actuarial</span>'],
];

module.exports = { areas, services, labels };
