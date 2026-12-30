/**
 * File repository — /api/admin/repository/* (roles admin, editor, uploader, client)
 * plus the public OAuth callback for connecting a personal OneDrive.
 */
const express = require('express');
const crypto = require('crypto');
const env = require('../config/env');
const ROLES = require('../config/roles');
const repo = require('../admin/repository');
const storage = require('../services/repository');
const { requireRole } = require('../middleware/security');
const { asyncHandler, HttpError } = require('../utils/http');

const router = express.Router();
const adminOnly = requireRole(...ROLES.REPOSITORY_SETTINGS);
const idParam = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'ID no válido.');
  return id;
};

router.get('/status', asyncHandler(async (req, res) => res.json({ data: await repo.status(req.user) })));
router.get('/categories', asyncHandler(async (req, res) => res.json({ data: await repo.categories(req.user) })));
router.get('/', asyncHandler(async (req, res) => res.json(await repo.list(req.query, req.user))));
router.get('/folders', requireRole(...ROLES.REPOSITORY_ALL), asyncHandler(async (req, res) => res.json({ data: await repo.folders() })));

router.post('/', repo.receive, asyncHandler(async (req, res) => {
  if (!req.files || !req.files.length) throw new HttpError(422, 'Seleccione al menos un archivo.');
  const out = await repo.create(req.files, req.body || {}, req.user);
  res.status(out.saved.length ? 201 : 422).json(out);
}));

router.get('/:id', asyncHandler(async (req, res) => res.json({ data: await repo.getOne(idParam(req), req.user) })));
router.get('/:id/download', asyncHandler(async (req, res) => repo.download(idParam(req), res, req.query.inline === '1', req.user)));
router.put('/:id', asyncHandler(async (req, res) => res.json({ data: await repo.update(idParam(req), req.body || {}, req.user) })));
router.delete('/:id', asyncHandler(async (req, res) => { await repo.remove(idParam(req), req.user); res.json({ ok: true }); }));

/* ---------- Admin: sync and OneDrive connection ---------- */
router.post('/sync', adminOnly, asyncHandler(async (req, res) => {
  if (env.repository.driver !== 'onedrive') throw new HttpError(409, 'La sincronización solo aplica con REPO_DRIVER=onedrive.');
  res.json({ data: await repo.sync() });
}));

/* ---------- Admin: which OneDrive folder holds the repository ---------- */
const needOneDrive = (req, res, next) => {
  if (env.repository.driver !== 'onedrive') return next(new HttpError(409, 'Solo aplica cuando el repositorio usa OneDrive (REPO_DRIVER=onedrive).'));
  next();
};
router.get('/onedrive/folders', adminOnly, needOneDrive, asyncHandler(async (req, res) => {
  res.json({ data: await storage.onedrive.browse(req.query.path || '') });
}));
router.post('/onedrive/folders', adminOnly, needOneDrive, asyncHandler(async (req, res) => {
  const { parent, name } = req.body || {};
  res.status(201).json({ data: await storage.onedrive.createFolder(parent || '', name) });
}));
router.put('/onedrive/root', adminOnly, needOneDrive, asyncHandler(async (req, res) => {
  const { path: target, moveFiles } = req.body || {};
  const out = await storage.onedrive.setRootFolder(target, { moveFiles: moveFiles === true, userId: req.user.id });
  // refresh the file list against the new folder (new paths, files added there, files left behind)
  let sync = null;
  try { sync = await repo.sync(); } catch (err) { sync = { error: err.message }; }
  console.info(`[repository] root folder changed by user ${req.user.id}: "${out.previous}" -> "${out.rootFolder}" (moved ${out.moved}, failed ${out.failed.length})`);
  res.json({ data: { ...out, sync } });
}));

// Delegated (personal OneDrive): one-time states for the OAuth round trip
const pendingStates = new Map();
router.post('/onedrive/connect', adminOnly, (req, res) => {
  if (env.repository.onedrive.auth !== 'delegated') throw new HttpError(409, 'Solo aplica con ONEDRIVE_AUTH=delegated.');
  const state = crypto.randomBytes(24).toString('hex');
  pendingStates.set(state, { userId: req.user.id, expires: Date.now() + 10 * 60 * 1000 });
  res.json({ url: storage.onedrive.authorizeUrl(state) });
});
router.delete('/onedrive/connection', adminOnly, asyncHandler(async (req, res) => {
  await storage.onedrive.disconnect();
  res.json({ ok: true });
}));

/**
 * Public callback (Microsoft redirects the browser here). The session cookie
 * is SameSite=Strict and is not sent on this cross-site redirect, so the
 * request is authenticated by the one-time `state` created above.
 */
const callback = express.Router();
callback.get('/onedrive/callback', asyncHandler(async (req, res) => {
  const back = (q) => res.redirect(302, `${env.adminUrl}#/repository?${q}`);
  const pending = pendingStates.get(String(req.query.state || ''));
  pendingStates.delete(String(req.query.state || ''));
  if (!pending || pending.expires < Date.now()) return back('onedrive=state');
  if (req.query.error) return back('onedrive=denied');
  try {
    await storage.onedrive.completeAuthorization(String(req.query.code || ''));
    back('onedrive=connected');
  } catch (err) {
    console.error('[repository] OneDrive connection failed:', err.message);
    back('onedrive=error');
  }
}));

module.exports = { router, callback };
