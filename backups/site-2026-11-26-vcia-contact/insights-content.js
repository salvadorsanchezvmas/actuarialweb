// Insights / News posts (client document "TEXTOS AF - WEB (1)", Nov 2026). Static pages: no API or database needed.
// Dates: the events are from 2018 (the current site shows the 2020 migration date), so only the year is shown.
const posts = [
  {
    slug: 'espy-mead-toastmasters-presidency', file: 'news-espy-mead-toastmasters-presidency.html', year: '2018', img: 'img/news-espy-toastmasters.jpg', contain: true,
    title: 'Espy Mead Completes her Presidency at Miami Advanced Toastmasters',
    title_es: 'Espy Mead concluye su presidencia en Miami Advanced Toastmasters',
    body: [
      'Congratulations to Espy Mead, principal of Actuarial Factor, who has just completed her presidency term at Miami Advanced Toastmasters. Espy was president from July 2017 to June 2018. She is a Distinguished Toastmaster (DTM), which represents the highest level of educational achievement in Toastmasters.',
      'We are so proud of her and we look forward to her upcoming endeavors.',
    ],
    body_es: [
      'Felicitamos a Espy Mead, socia principal de Actuarial Factor, quien acaba de concluir su periodo como presidenta de Miami Advanced Toastmasters. Espy fue presidenta de julio de 2017 a junio de 2018. Es Distinguished Toastmaster (DTM), el nivel más alto de logro educativo en Toastmasters.',
      'Estamos muy orgullosos de ella y esperamos con entusiasmo sus próximos proyectos.',
    ],
  },
  {
    slug: 'vcia-annual-conference-2018', file: 'news-vcia-annual-conference-2018.html', year: '2018', img: 'img/news-vcia-2018.jpg', contain: true,
    title: 'Please Join Actuarial Factor LLC at the 2018 VCIA Annual Conference',
    title_es: 'Acompañe a Actuarial Factor LLC en la Conferencia Anual VCIA 2018',
    body: [
      'The 2018 VCIA Annual Conference will be held in Burlington, Vermont from August 7, 2018 – August 9, 2018. Over 1000 people in the captive community will gather to attend the educational sessions and network with colleagues from all over the world about the latest trends and ideas in the industry.',
      'Actuarial Factor is an Exhibitor. Make sure to stop by Booth 54 to learn how Actuarial Factor can help you achieve your goals in the captive insurance world.',
      'If you would like to schedule a meeting, please contact Espy at <a href="mailto:emead@actuarialfactor.com">emead@actuarialfactor.com</a> or <a href="tel:+17863979212">(786) 397-9212</a>.',
    ],
    body_es: [
      'La Conferencia Anual VCIA 2018 se llevará a cabo en Burlington, Vermont, del 7 al 9 de agosto de 2018. Más de 1,000 personas de la comunidad de cautivas se reunirán para asistir a las sesiones educativas y convivir con colegas de todo el mundo sobre las tendencias e ideas más recientes de la industria.',
      'Actuarial Factor participa como expositor. No deje de visitar el stand 54 para conocer cómo Actuarial Factor puede ayudarle a alcanzar sus metas en el mundo de los seguros cautivos.',
      'Si desea agendar una reunión, comuníquese con Espy a <a href="mailto:emead@actuarialfactor.com">emead@actuarialfactor.com</a> o al <a href="tel:+17863979212">(786) 397-9212</a>.',
    ],
  },
  {
    slug: 'actuarial-firm-of-the-year-nomination', file: 'news-actuarial-firm-of-the-year-nomination.html', year: '2018', img: 'img/news-us-captive-awards-2018.png', contain: true,
    title: 'Actuarial Factor LLC Nominated for Actuarial Firm of the Year',
    title_es: 'Actuarial Factor LLC, nominada como Firma Actuarial del Año',
    body: [
      'We are proud to announce that Actuarial Factor has made the shortlist for the 2018 US Captive Review’s Actuarial Firm of the Year. This award looks to recognize firms who have outperformed their competitors and demonstrated the highest level of excellence over the past 12 months.',
      'Espy Mead, principal of Actuarial Factor, will be attending the 2018 US Captive Review Awards where they will announce the winner. The awards will take place in Burlington, Vermont on August 6, 2018. More information on this event can be found on the 2018 US Captive Review Awards website.',
      'We look forward to this event and we congratulate all of the captive industry leaders who have been included in the shortlist this year.',
    ],
    body_es: [
      'Nos enorgullece anunciar que Actuarial Factor forma parte de la lista de finalistas al premio Actuarial Firm of the Year 2018 de US Captive Review. Este premio reconoce a las firmas que han superado a sus competidores y demostrado el más alto nivel de excelencia durante los últimos 12 meses.',
      'Espy Mead, socia principal de Actuarial Factor, asistirá a los US Captive Review Awards 2018, donde se anunciará al ganador. La premiación se llevará a cabo en Burlington, Vermont, el 6 de agosto de 2018. Puede encontrar más información sobre este evento en el sitio web de los US Captive Review Awards 2018.',
      'Esperamos con entusiasmo este evento y felicitamos a todos los líderes de la industria de cautivas incluidos en la lista de finalistas de este año.',
    ],
  },
];

const labels = [
  ['News', 'Noticias'],
  ['Read more', 'Leer más'],
  ['Back to Insights', 'Volver a Publicaciones'],
  ['Latest <span>news</span>', 'Últimas <span>noticias</span>'],
];

module.exports = { posts, labels };
