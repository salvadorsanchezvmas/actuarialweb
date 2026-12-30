-- News moved from static pages to the database (client request 2026-12-30), so they can be edited in SAW.
-- Only the year of these events is known: posts dated January 1st show the year alone on the site (AF.postDate).
-- Same date for the three: the newest id goes first, so they are inserted in reverse order.
INSERT IGNORE INTO posts (slug, title, title_es, excerpt, excerpt_es, content_html, content_html_es, cover_image, category_id, status, published_at) VALUES
  ('actuarial-firm-of-the-year-nomination',
   'Actuarial Factor LLC Nominated for Actuarial Firm of the Year',
   'Actuarial Factor LLC, nominada como Firma Actuarial del Año',
   'We are proud to announce that Actuarial Factor has made the shortlist for the 2018 US Captive Review’s Actuarial Firm of the Year. This award looks to recognize firms who have outperformed their competitors and demonstrated the highest level of excellence over the past 12 months.',
   'Nos enorgullece anunciar que Actuarial Factor forma parte de la lista de finalistas al premio Actuarial Firm of the Year 2018 de US Captive Review. Este premio reconoce a las firmas que han superado a sus competidores y demostrado el más alto nivel de excelencia durante los últimos 12 meses.',
   '<p>We are proud to announce that Actuarial Factor has made the shortlist for the 2018 US Captive Review’s Actuarial Firm of the Year. This award looks to recognize firms who have outperformed their competitors and demonstrated the highest level of excellence over the past 12 months.</p><p>Espy Mead, principal of Actuarial Factor, will be attending the 2018 US Captive Review Awards where they will announce the winner. The awards will take place in Burlington, Vermont on August 6, 2018. More information on this event can be found on the 2018 US Captive Review Awards website.</p><p>We look forward to this event and we congratulate all of the captive industry leaders who have been included in the shortlist this year.</p>',
   '<p>Nos enorgullece anunciar que Actuarial Factor forma parte de la lista de finalistas al premio Actuarial Firm of the Year 2018 de US Captive Review. Este premio reconoce a las firmas que han superado a sus competidores y demostrado el más alto nivel de excelencia durante los últimos 12 meses.</p><p>Espy Mead, socia principal de Actuarial Factor, asistirá a los US Captive Review Awards 2018, donde se anunciará al ganador. La premiación se llevará a cabo en Burlington, Vermont, el 6 de agosto de 2018. Puede encontrar más información sobre este evento en el sitio web de los US Captive Review Awards 2018.</p><p>Esperamos con entusiasmo este evento y felicitamos a todos los líderes de la industria de cautivas incluidos en la lista de finalistas de este año.</p>',
   'img/news-us-captive-awards-2018-v2.png',
   (SELECT id FROM post_categories WHERE slug = 'news'), 'published', '2018-01-01 12:00:00'),
  ('vcia-annual-conference-2018',
   'Please Join Actuarial Factor LLC at the 2018 VCIA Annual Conference',
   'Acompañe a Actuarial Factor LLC en la Conferencia Anual VCIA 2018',
   'The 2018 VCIA Annual Conference will be held in Burlington, Vermont from August 7, 2018 – August 9, 2018. Over 1000 people in the captive community will gather to attend the educational sessions and network with colleagues from all over the world about the latest trends and ideas in the industry.',
   'La Conferencia Anual VCIA 2018 se llevará a cabo en Burlington, Vermont, del 7 al 9 de agosto de 2018. Más de 1,000 personas de la comunidad de cautivas se reunirán para asistir a las sesiones educativas y convivir con colegas de todo el mundo sobre las tendencias e ideas más recientes de la industria.',
   '<p>The 2018 VCIA Annual Conference will be held in Burlington, Vermont from August 7, 2018 – August 9, 2018. Over 1000 people in the captive community will gather to attend the educational sessions and network with colleagues from all over the world about the latest trends and ideas in the industry.</p><p>Actuarial Factor is an Exhibitor. Make sure to stop by Booth 54 to learn how Actuarial Factor can help you achieve your goals in the captive insurance world.</p>',
   '<p>La Conferencia Anual VCIA 2018 se llevará a cabo en Burlington, Vermont, del 7 al 9 de agosto de 2018. Más de 1,000 personas de la comunidad de cautivas se reunirán para asistir a las sesiones educativas y convivir con colegas de todo el mundo sobre las tendencias e ideas más recientes de la industria.</p><p>Actuarial Factor participa como expositor. No deje de visitar el stand 54 para conocer cómo Actuarial Factor puede ayudarle a alcanzar sus metas en el mundo de los seguros cautivos.</p>',
   'img/news-vcia-2018-v2.png',
   (SELECT id FROM post_categories WHERE slug = 'news'), 'published', '2018-01-01 12:00:00'),
  ('espy-mead-toastmasters-presidency',
   'Espy Mead Completes her Presidency at Miami Advanced Toastmasters',
   'Espy Mead concluye su presidencia en Miami Advanced Toastmasters',
   'Congratulations to Espy Mead, principal of Actuarial Factor, who has just completed her presidency term at Miami Advanced Toastmasters. Espy was president from July 2017 to June 2018. She is a Distinguished Toastmaster (DTM), which represents the highest level of educational achievement in Toastmasters.',
   'Felicitamos a Espy Mead, socia principal de Actuarial Factor, quien acaba de concluir su periodo como presidenta de Miami Advanced Toastmasters. Espy fue presidenta de julio de 2017 a junio de 2018. Es Distinguished Toastmaster (DTM), el nivel más alto de logro educativo en Toastmasters.',
   '<p>Congratulations to Espy Mead, principal of Actuarial Factor, who has just completed her presidency term at Miami Advanced Toastmasters. Espy was president from July 2017 to June 2018. She is a Distinguished Toastmaster (DTM), which represents the highest level of educational achievement in Toastmasters.</p><p>We are so proud of her and we look forward to her upcoming endeavors.</p>',
   '<p>Felicitamos a Espy Mead, socia principal de Actuarial Factor, quien acaba de concluir su periodo como presidenta de Miami Advanced Toastmasters. Espy fue presidenta de julio de 2017 a junio de 2018. Es Distinguished Toastmaster (DTM), el nivel más alto de logro educativo en Toastmasters.</p><p>Estamos muy orgullosos de ella y esperamos con entusiasmo sus próximos proyectos.</p>',
   'img/news-espy-toastmasters-v2.png',
   (SELECT id FROM post_categories WHERE slug = 'news'), 'published', '2018-01-01 12:00:00');

-- Sample post: kept as a draft unless somebody already edited it.
UPDATE posts SET status = 'draft' WHERE slug = 'actuarial-factor-10th-anniversary' AND updated_at = created_at;
