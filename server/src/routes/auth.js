import { Router } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { config } from '../config.js';
import { query, transaction } from '../db.js';
import { loadAccount, validateAccount, saveAccount } from '../accounts.js';
import { signToken, requireAuth } from '../auth.js';
import { publicUser } from '../format.js';
import { hashPassword, verifyPassword } from '../passwords.js';
import { randomAvatar } from '../avatars.js';

const router = Router();
const google = config.googleClientId ? new OAuth2Client(config.googleClientId) : null;


/** Turns "Rafi Chowdhury" into a free gamer tag like "rafichowdhury" or "rafichowdhury42". */
async function freeGamerTag(base) {
  const clean = (base || 'player').toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 24) || 'player';
  let tag = clean;
  for (let i = 0; i < 20; i++) {
    const rows = await query('SELECT id FROM users WHERE gamer_tag = ?', [tag]);
    if (!rows.length) return tag;
    tag = `${clean}${Math.floor(Math.random() * 900 + 100)}`;
  }
  return `${clean}${Date.now() % 100000}`;
}

// Which sign-in options the client should show.
router.get('/options', (req, res) => {
  res.json({
    googleClientId: config.googleClientId || null,
    devLogin: config.devLogin,
    passwordLogin: true,
    // Demo "Continue with Google": only while DEV_LOGIN=true and real Google sign-in isn't set up.
    demoGoogle: config.devLogin && !config.googleClientId,
  });
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TAG_RE = /^[A-Za-z0-9._]{3,32}$/;

// Sign up with email + password. New players get a random avatar; they can fill in
// their Valorant details later under My profile → Edit profile.
router.post('/register', async (req, res, next) => {
  try {
    const displayName = String(req.body.displayName || '').trim();
    const gamerTag = String(req.body.gamerTag || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (displayName.length < 2 || displayName.length > 100) return res.status(400).json({ error: 'Enter your name (2–100 characters).' });
    if (!TAG_RE.test(gamerTag)) return res.status(400).json({ error: 'Gamer tags use 3–32 letters, numbers, dots or underscores.' });
    if (!EMAIL_RE.test(email) || email.length > 255) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (password.length < 6 || password.length > 72) return res.status(400).json({ error: 'Use a password of 6 to 72 characters.' });
    if ((await query('SELECT id FROM users WHERE email = ?', [email])).length) {
      return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.' });
    }
    if ((await query('SELECT id FROM users WHERE gamer_tag = ?', [gamerTag])).length) {
      return res.status(409).json({ error: 'That gamer tag is taken. Try another.' });
    }
    const r = await query(
      'INSERT INTO users (email, password_hash, display_name, gamer_tag, avatar_url) VALUES (?, ?, ?, ?, ?)',
      [email, await hashPassword(password), displayName, gamerTag, randomAvatar()],
    );
    const [user] = await query('SELECT * FROM users WHERE id = ?', [r.insertId]);
    res.status(201).json({ token: signToken(user), user: await loadAccount(user.id, { includePrivate: true }) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'That email or gamer tag is already in use.' });
    next(err);
  }
});

// Demo "Continue with Google" for testing without a Google Cloud project (DEV_LOGIN=true only).
// It never signs in to an account that was made with a password, so it can't be used to
// get into user1@gmail.com and the like.
router.post('/google-demo', async (req, res, next) => {
  if (!config.devLogin || config.googleClientId) return res.status(404).json({ error: 'Not found.' });
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim();
    if (!EMAIL_RE.test(email) || email.length > 200) return res.status(400).json({ error: 'Enter a valid email address.' });
    if (name.length < 2 || name.length > 100) return res.status(400).json({ error: 'Enter a name (2–100 characters).' });
    const googleId = `demo:${email}`;
    let [user] = await query('SELECT * FROM users WHERE google_id = ?', [googleId]);
    if (!user) {
      if ((await query('SELECT id FROM users WHERE email = ?', [email])).length) {
        return res.status(409).json({ error: 'This email already has a SpawnPoint account. Sign in with your password.' });
      }
      const tag = await freeGamerTag(name);
      const r = await query(
        'INSERT INTO users (google_id, email, display_name, gamer_tag, avatar_url) VALUES (?, ?, ?, ?, ?)',
        [googleId, email, name, tag, randomAvatar()],
      );
      [user] = await query('SELECT * FROM users WHERE id = ?', [r.insertId]);
    }
    res.json({ token: signToken(user), user: await loadAccount(user.id, { includePrivate: true }) });
  } catch (err) { next(err); }
});

// Email + password sign-in. The same message for a wrong email or a wrong password,
// so the form doesn't reveal which emails have accounts.
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Enter your email and password.' });
    const [user] = await query('SELECT * FROM users WHERE email = ?', [email]);
    const ok = user && user.password_hash && (await verifyPassword(password, user.password_hash));
    if (!ok) return res.status(401).json({ error: 'Email or password is incorrect.' });
    res.json({ token: signToken(user), user: await loadAccount(user.id, { includePrivate: true }) });
  } catch (err) { next(err); }
});

// Google sign-in: the client sends the ID token ("credential") from Google Identity Services.
router.post('/google', async (req, res, next) => {
  try {
    if (!google) return res.status(400).json({ error: 'Google sign-in is not set up on this server.' });
    const ticket = await google.verifyIdToken({ idToken: String(req.body.credential || ''), audience: config.googleClientId });
    const g = ticket.getPayload();
    let [user] = await query('SELECT * FROM users WHERE google_id = ?', [g.sub]);
    if (!user) {
      const tag = await freeGamerTag(g.given_name || g.name || g.email?.split('@')[0]);
      const r = await query(
        'INSERT INTO users (google_id, email, display_name, gamer_tag, avatar_url) VALUES (?, ?, ?, ?, ?)',
        [g.sub, g.email || null, g.name || tag, tag, g.picture || randomAvatar()],
      );
      [user] = await query('SELECT * FROM users WHERE id = ?', [r.insertId]);
    }
    res.json({ token: signToken(user), user: await loadAccount(user.id, { includePrivate: true }) });
  } catch (err) {
    if (err.message?.includes('Token')) return res.status(401).json({ error: 'Google sign-in failed. Try again.' });
    next(err);
  }
});

// Demo login for local testing only (DEV_LOGIN=true): pick an existing player or create one by tag.
router.get('/dev-users', async (req, res, next) => {
  if (!config.devLogin) return res.status(404).json({ error: 'Not found.' });
  try {
    const rows = await query('SELECT * FROM users ORDER BY gamer_tag');
    res.json(rows.map((r) => publicUser(r)));
  } catch (err) { next(err); }
});

router.post('/dev', async (req, res, next) => {
  if (!config.devLogin) return res.status(404).json({ error: 'Not found.' });
  try {
    let user;
    if (req.body.userId) {
      [user] = await query('SELECT * FROM users WHERE id = ?', [Number(req.body.userId)]);
    } else {
      const wanted = String(req.body.gamerTag || '').trim();
      if (!/^[A-Za-z0-9._]{3,32}$/.test(wanted)) {
        return res.status(400).json({ error: 'Gamer tags use 3–32 letters, numbers, dots or underscores.' });
      }
      [user] = await query('SELECT * FROM users WHERE gamer_tag = ?', [wanted]);
      if (!user) {
        const r = await query('INSERT INTO users (display_name, gamer_tag, avatar_url) VALUES (?, ?, ?)', [wanted, wanted, randomAvatar()]);
        [user] = await query('SELECT * FROM users WHERE id = ?', [r.insertId]);
      }
    }
    if (!user) return res.status(404).json({ error: 'That player does not exist.' });
    res.json({ token: signToken(user), user: await loadAccount(user.id, { includePrivate: true }) });
  } catch (err) { next(err); }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const account = await loadAccount(req.userId, { includePrivate: true });
    if (!account) return res.status(401).json({ error: 'Sign in to continue.' });
    res.json(account);
  } catch (err) { next(err); }
});

// Edit profile: name, gamer tag, city, bio and Valorant details (Riot ID, rank, main role, server).
router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const { value, error } = validateAccount(req.body);
    if (error) return res.status(400).json({ error });
    const taken = await query('SELECT id FROM users WHERE gamer_tag = ? AND id <> ?', [value.gamerTag, req.userId]);
    if (taken.length) return res.status(409).json({ error: `“${value.gamerTag}” is taken. Try another tag.` });
    await transaction((conn) => saveAccount(conn, req.userId, value));
    res.json(await loadAccount(req.userId, { includePrivate: true }));
  } catch (err) { next(err); }
});

export default router;
