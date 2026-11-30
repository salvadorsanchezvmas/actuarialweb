// Our Firm page content (client document "TEXTOS AF - WEB (3)", Nov 2026). EN text + ES translation.
// Used by build.js (static page), make-team-sql.js (database) and es-src.json (static Spanish texts).

const story = {
  en: [
    'In the summer of 2014, my family took a two-week road trip from San Diego to San Francisco. As we drove, I filled a notebook with ideas for the name of my new company. I read each one aloud, and my 10-year-old son never hesitated to share his honest opinion: “No.”',
    'As our trip came to an end, I started to wonder whether I would ever find a name he liked. Then I said, “Actuarial Factor.” This time, my son approved.',
    'When I got home, the first thing I did was pull out the Oxford English Dictionary and look up the word factor. One of the definitions described taking something complex and making it simpler. I loved it. The meaning felt like a perfect reflection of what I wanted my company to do: help clients understand complex actuarial matters by making them clear and simple. To this day, that promise remains at the heart of Actuarial Factor.',
  ],
  es: [
    'En el verano de 2014, mi familia hizo un viaje en carretera de dos semanas de San Diego a San Francisco. Mientras manejábamos, llené una libreta con ideas para el nombre de mi nueva empresa. Leía cada una en voz alta, y mi hijo de 10 años nunca dudó en darme su opinión sincera: “No”.',
    'Cuando el viaje estaba por terminar, empecé a preguntarme si algún día encontraría un nombre que le gustara. Entonces dije: “Actuarial Factor”. Esta vez, mi hijo lo aprobó.',
    'Al llegar a casa, lo primero que hice fue sacar el Oxford English Dictionary y buscar la palabra factor. Una de las definiciones describía tomar algo complejo y hacerlo más simple. Me encantó. Ese significado reflejaba perfectamente lo que quería que hiciera mi empresa: ayudar a los clientes a entender asuntos actuariales complejos haciéndolos claros y sencillos. Hasta hoy, esa promesa sigue siendo el corazón de Actuarial Factor.',
  ],
};

const uniques = [
  { icon: 'award', en: 'Excellent Client Service', es: 'Excelente servicio al cliente' },
  { icon: 'shield', en: 'Reputation', es: 'Reputación' },
  { icon: 'globe', en: 'International Expertise', es: 'Experiencia internacional' },
];

const values = [
  { en: 'Professional Integrity', es: 'Integridad profesional' },
  { en: 'Excellence', es: 'Excelencia' },
  { en: 'Innovation', es: 'Innovación' },
  { en: 'Accountability', es: 'Responsabilidad' },
  { en: 'Strategic Thinking', es: 'Pensamiento estratégico' },
];

const team = [
  {
    name: 'Esperanza Mead', photo: 'img/team-esperanza.jpg', role: 'CEO and Founder', role_es: 'CEO y Fundadora',
    bio: [
      'Esperanza (‘Espy’) Mead is CEO and Founder of Actuarial Factor LLC, founded in 2014. She is responsible for the overall leadership of the firm’s consulting actuaries. Her key areas of expertise are reserving, pricing, product development, profitability analysis, captive feasibility studies, expert testimony, peer reviews, and mergers and acquisitions for all lines of business and in all jurisdictions in the United States, Latin America, and the Caribbean.',
      'Espy started her professional career as an actuary at Assurant, Inc. in 1995. She then worked as Vice President, Chief Actuary of Latin America in Chubb (formerly ACE Group). She developed her extensive experience in property and casualty, personal and business, accident and health, and life insurance in the United States and Latin America. In addition, she has experience with niche consumer products, such as wireless, personal property, vehicle service contracts, extended service contracts, dwelling, identity theft, mobile home, and antique auto. Espy works in Actuarial Factor’s home office located in Coral Gables, Florida.',
      'Espy graduated from Florida International University with a Bachelor of Science in Mathematics and a Certificate in Actuarial Science in 1995. She is a Fellow of the Casualty Actuarial Society (2010), a Fellow of the Society of Actuaries (2014), a Member of the American Academy of Actuaries (2003), and a Distinguished Toastmaster (2017).',
      'In her spare time, Espy volunteers for the Casualty Actuarial Society - Nominating Committee (2024 to present) and the Casualty Actuarial Society - Latin America Committee (2024 to present). She loves reading and running.',
    ],
    bio_es: [
      'Esperanza (“Espy”) Mead es CEO y fundadora de Actuarial Factor LLC, fundada en 2014. Es responsable del liderazgo general de los actuarios consultores de la firma. Sus principales áreas de especialidad son reservas, tarificación, desarrollo de productos, análisis de rentabilidad, estudios de factibilidad de cautivas, testimonio pericial, revisiones de pares y fusiones y adquisiciones, en todas las líneas de negocio y en todas las jurisdicciones de Estados Unidos, América Latina y el Caribe.',
      'Espy inició su carrera profesional como actuaria en Assurant, Inc. en 1995. Después se desempeñó como Vicepresidenta y Actuaria en Jefe para América Latina en Chubb (antes ACE Group). Desarrolló su amplia experiencia en seguros de daños, personales y empresariales, accidentes y salud, y vida en Estados Unidos y América Latina. Además, tiene experiencia en productos de consumo de nicho, como telefonía celular, bienes personales, contratos de servicio vehicular, contratos de garantía extendida, vivienda, robo de identidad, casas móviles y autos antiguos. Espy trabaja en la oficina principal de Actuarial Factor en Coral Gables, Florida.',
      'Espy se graduó de Florida International University con una licenciatura en Matemáticas y un certificado en Ciencias Actuariales en 1995. Es Fellow de la Casualty Actuarial Society (2010), Fellow de la Society of Actuaries (2014), miembro de la American Academy of Actuaries (2003) y Distinguished Toastmaster (2017).',
      'En su tiempo libre, Espy colabora como voluntaria en el Nominating Committee de la Casualty Actuarial Society (desde 2024) y en el Latin America Committee de la Casualty Actuarial Society (desde 2024). Le encanta leer y correr.',
    ],
  },
  {
    name: 'Karla Sosa', photo: 'img/team-karla.jpg', role: 'Manager Consulting Actuary', role_es: 'Actuaria Consultora Gerente',
    bio: [
      'Karla Sosa is a Manager Consulting Actuary at Actuarial Factor LLC with more than 15 years of experience in the insurance industry. She assists in the leadership and management of the firm’s consulting actuaries across its Miami and Mexico offices, overseeing engagements involving loss reserving and statements of actuarial opinion (SAOs), pricing, captive feasibility studies, product development, profitability analyses, expert testimony, peer reviews, and mergers and acquisitions. Her consulting experience spans all major lines of business across the United States, Latin America, and the Caribbean.',
      'Prior to joining Actuarial Factor in 2022, Karla held actuarial roles with Chubb (formerly ACE Group), Assurant Solutions, and Seguros Monterrey (a New York Life company), where she specialized in reserving and pricing analyses for the Latin American market. She has broad expertise across commercial and personal property and casualty insurance (P&C), accident and health insurance (A&H), and life insurance. In addition, she has extensive experience with warranty and service contract products, including wireless device protection, vehicle service contracts, and extended service contracts. Karla works in Actuarial Factor’s home office located in Coral Gables, Florida.',
      'Karla earned a Bachelor of Science in Actuarial Science from the Instituto Tecnológico Autónomo de México (ITAM) in 2011. She became an Associate of the Casualty Actuarial Society and a Member of the American Academy of Actuaries in 2019. She is currently pursuing Fellowship in the Casualty Actuarial Society.',
      'In her spare time, Karla enjoys spending quality time with her family and friends, reading, playing board games, and traveling abroad.',
    ],
    bio_es: [
      'Karla Sosa es Actuaria Consultora Gerente en Actuarial Factor LLC, con más de 15 años de experiencia en la industria de seguros. Colabora en el liderazgo y la gestión de los actuarios consultores de la firma en las oficinas de Miami y México, y supervisa proyectos de reservas y dictámenes actuariales (SAOs), tarificación, estudios de factibilidad de cautivas, desarrollo de productos, análisis de rentabilidad, testimonio pericial, revisiones de pares y fusiones y adquisiciones. Su experiencia como consultora abarca las principales líneas de negocio en Estados Unidos, América Latina y el Caribe.',
      'Antes de unirse a Actuarial Factor en 2022, Karla ocupó puestos actuariales en Chubb (antes ACE Group), Assurant Solutions y Seguros Monterrey (una compañía de New York Life), donde se especializó en análisis de reservas y tarificación para el mercado latinoamericano. Cuenta con amplia experiencia en seguros de daños comerciales y personales (P&C), accidentes y salud (A&H) y vida. Además, tiene amplia experiencia en productos de garantía y contratos de servicio, como protección de dispositivos móviles, contratos de servicio vehicular y contratos de garantía extendida. Karla trabaja en la oficina principal de Actuarial Factor en Coral Gables, Florida.',
      'Karla obtuvo la licenciatura en Actuaría por el Instituto Tecnológico Autónomo de México (ITAM) en 2011. En 2019 se convirtió en Associate de la Casualty Actuarial Society y miembro de la American Academy of Actuaries. Tiene el objetivo de obtener la designación de Fellow de la Casualty Actuarial Society.',
      'En su tiempo libre, Karla disfruta pasar tiempo con su familia y amigos, leer, jugar juegos de mesa y viajar al extranjero.',
    ],
  },
  {
    name: 'Barbara Di Vico', photo: 'img/team-barbara.jpg', role: 'Office Manager', role_es: 'Gerente de Oficina',
    bio: [
      'Barbara Di Vico is the Office Manager at Actuarial Factor LLC with more than 20 years of financial experience in the insurance industry. She supports the leadership and operational management of Actuarial Factor’s Miami and Mexico offices, overseeing financial administration, human resources, budgeting, forecasting, contract management, and day-to-day business operations. Her experience spans the United States and Latin America, where she has successfully managed financial processes, administrative functions, human resources administration and operations for transformation and integration initiatives.',
      'Prior to joining Actuarial Factor, LLC in 2025 as Office Manager, Barbara spent more than two decades with Chubb Latin America (formerly ACE Group), holding positions of increasing responsibility in both Mexico and Miami. During her tenure, she managed and supported regional financial reporting, planning, forecasting, accounting, and expense management activities across multiple Latin American countries. She played a key role in financial close processes, budgeting, strategic planning, business integrations, and major implementation projects, while serving as a liaison between regional operations and corporate headquarters. Barbara works in Actuarial Factor’s home office located in Coral Gables, Florida.',
      'Barbara earned a degree in Accounting and has developed extensive expertise through her diverse career in finance, administration, and human resources within a global organization.',
      'In her spare time, Barbara enjoys spending quality time with her family and friends, traveling to different destinations, and enjoying a good cup of coffee.',
    ],
    bio_es: [
      'Barbara Di Vico es Gerente de Oficina en Actuarial Factor LLC, con más de 20 años de experiencia financiera en la industria de seguros. Apoya el liderazgo y la gestión operativa de las oficinas de Actuarial Factor en Miami y México, y supervisa la administración financiera, los recursos humanos, los presupuestos, las proyecciones, la gestión de contratos y la operación diaria del negocio. Su experiencia abarca Estados Unidos y América Latina, donde ha gestionado con éxito procesos financieros, funciones administrativas, la administración de recursos humanos y operaciones en iniciativas de transformación e integración.',
      'Antes de unirse a Actuarial Factor, LLC en 2025 como Gerente de Oficina, Barbara trabajó más de dos décadas en Chubb Latin America (antes ACE Group), en puestos de creciente responsabilidad en México y Miami. Durante ese tiempo, gestionó y apoyó actividades regionales de reportes financieros, planeación, proyecciones, contabilidad y control de gastos en varios países de América Latina. Tuvo un papel clave en procesos de cierre financiero, presupuestos, planeación estratégica, integraciones de negocio y grandes proyectos de implementación, y fue enlace entre las operaciones regionales y el corporativo. Barbara trabaja en la oficina principal de Actuarial Factor en Coral Gables, Florida.',
      'Barbara es licenciada en Contaduría y ha desarrollado una amplia experiencia a lo largo de una carrera diversa en finanzas, administración y recursos humanos dentro de una organización global.',
      'En su tiempo libre, Barbara disfruta pasar tiempo con su familia y amigos, viajar a distintos destinos y disfrutar una buena taza de café.',
    ],
  },
  {
    name: 'Perla Galindo', photo: 'img/team-perla.jpg', role: 'Actuarial Supervisor', role_es: 'Supervisora Actuarial',
    bio: [
      'Perla Galindo is an Actuarial Supervisor at Actuarial Factor’s office in Mexico. She provides actuarial consulting services across the United States, Latin America, and the Caribbean, with a focus on pricing, loss reserving, captive feasibility studies, and actuarial reports. Her experience spans multiple lines of business across property and casualty (P&C), life, and accident and health insurance.',
      'Prior to joining Actuarial Factor, Perla began her actuarial career at Seguros Banorte in 2018, where she served as Head of Reserves. In this role, she was responsible for actuarial reserve valuations, performing experience and performance analyses, including reserve backtesting, and coordinating the preparation and filing of regulatory reports in accordance with Mexican insurance requirements. Her work encompassed various short-term and long-term life and health insurance portfolios. She also served as Project Coordinator, overseeing several projects, coordinating teams, and managing projects through completion.',
      'Perla earned a Bachelor of Science in Actuarial Science from Universidad La Salle (Mexico City) in 2020, with a minor in Project Management. Her actuarial credentials include Society of Actuaries (SOA) examinations P, FM, SRM, FAM, and ALTAM, and she is currently pursuing the Associate of the Society of Actuaries (ASA) designation.',
      'In her spare time, Perla enjoys reading and learning about new topics, Pilates, and adventurous activities.',
    ],
    bio_es: [
      'Perla Galindo es Supervisora Actuarial en la oficina de Actuarial Factor en México. Brinda servicios de consultoría actuarial en Estados Unidos, América Latina y el Caribe, con enfoque en tarificación, reservas, estudios de factibilidad de cautivas y reportes actuariales. Su experiencia abarca diversas líneas de negocio en seguros de daños (P&C), vida, y accidentes y salud.',
      'Antes de unirse a Actuarial Factor, Perla inició su carrera actuarial en Seguros Banorte en 2018, donde fue Jefa de Reservas. En ese puesto fue responsable de la valuación de reservas actuariales, de realizar análisis de experiencia y desempeño, incluido el backtesting de reservas, y de coordinar la elaboración y entrega de reportes regulatorios conforme a la normativa de seguros en México. Su trabajo abarcó diversas carteras de seguros de vida y salud de corto y largo plazo. También fue Coordinadora de Proyectos: supervisó varios proyectos, coordinó equipos y los llevó hasta su conclusión.',
      'Perla obtuvo la licenciatura en Actuaría por la Universidad La Salle (Ciudad de México) en 2020, con especialidad en Administración de Proyectos. Ha aprobado los exámenes P, FM, SRM, FAM y ALTAM de la Society of Actuaries (SOA) y su objetivo es obtener la designación de Associate of the Society of Actuaries (ASA).',
      'En su tiempo libre, Perla disfruta leer y aprender sobre temas nuevos, practicar Pilates y realizar actividades de aventura.',
    ],
  },
  {
    name: 'Diego Cortés', photo: 'img/team-diego.jpg', role: 'Senior Actuarial Consultant', role_es: 'Consultor Actuarial Sénior',
    bio: [
      'Diego is a Senior Actuarial Consultant at Actuarial Factor. His main responsibilities include pricing, reserving and actuarial reports for all lines of business and in all jurisdictions in the United States, Latin America, and the Caribbean.',
      'Prior to joining Actuarial Factor, Diego started his career as a Data Analyst at the consulting firm akya. His main tasks were processing and analyzing databases to provide insights into the client’s credit portfolio profitability. He then worked as a Reinsurance Broker for the firm THB México, where his main task was the placement of reinsurance accounts on national and international markets, with a focus on casualty, financial lines, construction and engineering risks.',
      'Diego earned a Bachelor of Science in Actuarial Science from Instituto Tecnológico Autónomo de México (ITAM) in 2024. His actuarial credentials include Society of Actuaries (SOA) examinations P and FM, and he is currently pursuing the Associate of the Society of Actuaries (ASA) designation.',
      'In his spare time, he enjoys playing the guitar, reading and traveling.',
    ],
    bio_es: [
      'Diego es Consultor Actuarial Sénior en Actuarial Factor. Sus principales responsabilidades incluyen tarificación, reservas y reportes actuariales para todas las líneas de negocio y en todas las jurisdicciones de Estados Unidos, América Latina y el Caribe.',
      'Antes de unirse a Actuarial Factor, Diego inició su carrera como Analista de Datos en la consultora akya, donde procesaba y analizaba bases de datos para generar información sobre la rentabilidad de la cartera de crédito de los clientes. Después trabajó como Corredor de Reaseguro en THB México, donde su principal tarea era la colocación de cuentas de reaseguro en mercados nacionales e internacionales, con enfoque en responsabilidad civil, líneas financieras y riesgos de construcción e ingeniería.',
      'Diego obtuvo la licenciatura en Actuaría por el Instituto Tecnológico Autónomo de México (ITAM) en 2024. Ha aprobado los exámenes P y FM de la Society of Actuaries (SOA) y su objetivo es obtener la designación de Associate of the Society of Actuaries (ASA).',
      'En su tiempo libre, disfruta tocar la guitarra, leer y viajar.',
    ],
  },
];

// Static labels (EN -> ES)
const labels = {
  'Overview': 'Panorama general',
  'The Story Behind': 'La historia detrás de',
  'Esperanza Mead': 'Esperanza Mead',
  'CEO and Founder': 'CEO y Fundadora',
  'Uniques': 'Diferenciadores',
  'Core': 'Valores',
  'Values': 'fundamentales',
  'Our': 'Nuestro',
  'Team': 'equipo',
  'Read full bio': 'Leer biografía completa',
  'Show less': 'Mostrar menos',
};

module.exports = { story, uniques, values, team, labels };
