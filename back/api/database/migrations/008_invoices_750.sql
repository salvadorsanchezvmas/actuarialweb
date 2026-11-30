-- 2026-11-26: client request — Our Clients: "750+ invoices completed" (was 180+).
UPDATE stats SET value = 750 WHERE label = 'Invoices completed' AND value = 180;
