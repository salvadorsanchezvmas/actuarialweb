-- Client request 2026-11-26: Diego Cortés leaves the team page; Eduardo Leyva (Actuarial Analyst) takes his place.
-- Updates the same row, so the order in Our Team stays the same. Photo: front/img/team-eduardo.jpg
SET NAMES utf8mb4;
UPDATE team_members
   SET name = 'Eduardo Leyva',
       role = 'Actuarial Analyst',
       role_es = 'Analista Actuarial',
       bio = 'Eduardo is an Actuarial Analyst at Actuarial Factor. His main responsibilities include pricing, reserving and actuarial reports for all lines of business and in all jurisdictions in the United States, Latin America, and the Caribbean.

Prior to joining Actuarial Factor, Eduardo started his career as a Process Optimization Intern at Audi Mexico. His main responsibilities included developing Power BI dashboards and key performance indicators (KPIs) to measure employee transportation demand and bus occupancy levels. Additionally, he managed databases for the leasing, cafeteria, and human resources departments, and contributed to processing automation and digitalization initiatives using Microsoft tools.

Eduardo earned a Bachelor of Science in Actuarial Science from Benemérita Universidad Autónoma de Puebla in 2026. His actuarial credentials include Society of Actuaries (SOA) examinations P, FM, and SRM, and he is currently pursuing the Associate of the Society of Actuaries (ASA) designation.

In his spare time, he enjoys playing video games, watching sports, and practicing speedcubing.',
       bio_es = 'Eduardo es Analista Actuarial en Actuarial Factor. Sus principales responsabilidades incluyen tarificación, reservas y reportes actuariales para todas las líneas de negocio y en todas las jurisdicciones de Estados Unidos, América Latina y el Caribe.

Antes de unirse a Actuarial Factor, Eduardo inició su carrera como Becario de Optimización de Procesos en Audi México. Sus principales responsabilidades incluían desarrollar tableros en Power BI e indicadores clave de desempeño (KPI) para medir la demanda de transporte del personal y los niveles de ocupación de los autobuses. Además, administró bases de datos de los departamentos de arrendamiento, comedor y recursos humanos, y contribuyó a iniciativas de automatización y digitalización de procesos con herramientas de Microsoft.

Eduardo obtuvo la licenciatura en Actuaría por la Benemérita Universidad Autónoma de Puebla en 2026. Ha aprobado los exámenes P, FM y SRM de la Society of Actuaries (SOA) y su objetivo es obtener la designación de Associate of the Society of Actuaries (ASA).

En su tiempo libre, disfruta jugar videojuegos, ver deportes y practicar speedcubing.',
       photo_url = 'img/team-eduardo.jpg',
       linkedin_url = NULL
 WHERE name = 'Diego Cortés';
