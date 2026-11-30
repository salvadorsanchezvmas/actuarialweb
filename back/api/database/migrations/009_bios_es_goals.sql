-- 2026-11-26: client request — Spanish bios (Our Team): Karla Sosa and Perla Galindo state their goal instead of "actualmente cursa".
SET NAMES utf8mb4;
UPDATE team_members
   SET bio_es = REPLACE(bio_es, 'Actualmente cursa el Fellowship de la Casualty Actuarial Society.',
                                'Tiene el objetivo de obtener la designación de Fellow de la Casualty Actuarial Society.')
 WHERE name = 'Karla Sosa';
UPDATE team_members
   SET bio_es = REPLACE(bio_es, 'y actualmente cursa la designación de Associate of the Society of Actuaries (ASA)',
                                'y su objetivo es obtener la designación de Associate of the Society of Actuaries (ASA)')
 WHERE name = 'Perla Galindo';
-- Same wording for Diego Cortés (client approval, same day).
UPDATE team_members
   SET bio_es = REPLACE(bio_es, 'y actualmente cursa la designación de Associate of the Society of Actuaries (ASA)',
                                'y su objetivo es obtener la designación de Associate of the Society of Actuaries (ASA)')
 WHERE name = 'Diego Cortés';
