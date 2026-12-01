/**
 * Copies the local database (DB_* in .env) to a managed MySQL 8 (Aiven), over verified TLS.
 *
 *   node scripts/copy-to-aiven.js --check   only tests the connection, writes nothing
 *   node scripts/copy-to-aiven.js           website content + real users (no *@test.local accounts)
 *   node scripts/copy-to-aiven.js --all     also test users and the file repository records
 *
 * Target credentials: storage/aiven.env (git-ignored). CA certificate: storage/aiven-ca.pem.
 * The local database is only read. The script stops if the target database already has tables.
 * Never copied: sessions, password_resets and integration_tokens (the OneDrive token).
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const env = require('../src/config/env');

const ROOT = path.resolve(__dirname, '..');
const ENV_FILE = path.join(ROOT, 'storage', 'aiven.env');
const CA_FILE = path.join(ROOT, 'storage', 'aiven-ca.pem');
const CHECK = process.argv.includes('--check');
const ALL = process.argv.includes('--all');

// Parents before children (foreign keys)
const TABLES = [
  'users', 'services', 'team_members', 'stats', 'testimonials', 'offices', 'careers',
  'post_categories', 'posts', 'contact_requests', 'newsletter_subscribers', 'email_log',
  'media', 'repo_files',
];
const NEVER = ['sessions', 'password_resets', 'integration_tokens'];
const TEST_USER = "email LIKE '%@test.local'";

function targetConfig() {
  if (!fs.existsSync(ENV_FILE)) throw new Error(`Missing file: ${ENV_FILE}`);
  const cfg = dotenv.parse(fs.readFileSync(ENV_FILE));
  const empty = ['AIVEN_HOST', 'AIVEN_PORT', 'AIVEN_USER', 'AIVEN_PASSWORD', 'AIVEN_DB'].filter((k) => !cfg[k]);
  if (empty.length) throw new Error(`Fill in storage/aiven.env: ${empty.join(', ')}`);
  if (!/^\w+$/.test(cfg.AIVEN_DB)) throw new Error('AIVEN_DB: letters, numbers and _ only');
  if (!fs.existsSync(CA_FILE)) throw new Error(`Missing CA certificate: ${CA_FILE}`);
  return {
    database: cfg.AIVEN_DB,
    conn: {
      host: cfg.AIVEN_HOST,
      port: Number(cfg.AIVEN_PORT),
      user: cfg.AIVEN_USER,
      password: cfg.AIVEN_PASSWORD,
      ssl: { ca: fs.readFileSync(CA_FILE, 'utf8'), rejectUnauthorized: true },
    },
  };
}

async function copy(local, remote, database) {
  const [localTables] = await local.query('SELECT table_name AS t FROM information_schema.tables WHERE table_schema = ?', [env.db.database]);
  const unknown = localTables.map((r) => r.t).filter((t) => !TABLES.includes(t) && !NEVER.includes(t));
  if (unknown.length) throw new Error(`Local tables not listed in this script: ${unknown.join(', ')}`);

  await remote.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await remote.query(`USE \`${database}\``);
  const [existing] = await remote.query('SELECT table_name AS t FROM information_schema.tables WHERE table_schema = ?', [database]);
  if (existing.length) throw new Error(`"${database}" already has ${existing.length} tables. Nothing was changed.`);

  await remote.query(fs.readFileSync(path.join(ROOT, 'database', 'schema.sql'), 'utf8'));
  console.info('Tables created from schema.sql');

  // Read everything from one consistent snapshot; write everything or nothing
  await local.query('START TRANSACTION WITH CONSISTENT SNAPSHOT');
  const [testRows] = await local.query(`SELECT id FROM users WHERE ${TEST_USER}`);
  const skipped = new Set(ALL ? [] : testRows.map((r) => r.id));
  const report = [];
  await remote.beginTransaction();
  for (const table of TABLES) {
    if (table === 'repo_files' && !ALL) { report.push({ table, rows: 0, check: 'skipped' }); continue; }
    const [source] = await local.query(`SELECT * FROM \`${table}\` ORDER BY id`);
    const rows = table === 'users' ? source.filter((r) => !skipped.has(r.id)) : source;
    for (const row of rows) {
      for (const col of ['created_by', 'uploaded_by', 'updated_by']) if (skipped.has(row[col])) row[col] = null;
    }
    if (rows.length) {
      const cols = Object.keys(rows[0]);
      await remote.query(`INSERT INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(', ')}) VALUES ?`, [rows.map((r) => cols.map((c) => r[c]))]);
    }
    // Compare what was stored, value by value, before committing
    const [stored] = await remote.query(`SELECT * FROM \`${table}\` ORDER BY id`);
    const plain = (list) => JSON.stringify(list.map((r) => Object.keys(r).sort().map((k) => [k, r[k]])));
    if (plain(stored) !== plain(rows)) throw new Error(`Data mismatch in ${table}; no rows were saved`);
    report.push({ table, rows: rows.length, check: 'identical' });
  }
  await remote.commit();
  console.table(report);
  console.info(`Not copied: ${NEVER.join(', ')}${ALL ? '' : `, repo_files, ${skipped.size} test users`}`);
}

(async () => {
  const target = targetConfig();
  // Dates travel as plain text, so no time zone conversion can happen
  const options = { charset: 'utf8mb4', dateStrings: true };
  const remote = await mysql.createConnection({ ...target.conn, ...options, multipleStatements: true });
  let local;
  try {
    const [[info]] = await remote.query('SELECT VERSION() AS version, @@sql_mode AS sql_mode');
    const [[tls]] = await remote.query("SHOW SESSION STATUS LIKE 'Ssl_version'");
    if (!tls || !tls.Value) throw new Error('The connection is not encrypted');
    console.info(`Connected to MySQL ${info.version} (${tls.Value}), sql_mode: ${info.sql_mode}`);
    if (CHECK) { console.info('Connection OK. Nothing was written.'); return; }
    await remote.query("SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,NO_ENGINE_SUBSTITUTION,NO_AUTO_VALUE_ON_ZERO'");
    const { connectionLimit, ...localDb } = env.db; // eslint-disable-line no-unused-vars
    local = await mysql.createConnection({ ...localDb, ...options });
    await copy(local, remote, target.database);
    console.info('Done.');
  } finally {
    if (local) await local.end();
    await remote.end(); // an open transaction is rolled back here
  }
})().catch((err) => { console.error(`ERROR: ${err.message}`); process.exit(1); });
