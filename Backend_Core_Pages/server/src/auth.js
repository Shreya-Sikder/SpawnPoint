import jwt from 'jsonwebtoken';
import { config } from './config.js';

export function signToken(user) {
  return jwt.sign({ sub: user.id, tag: user.gamer_tag }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

/** Returns the user id inside a valid token, or null. */
export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    return Number(payload.sub);
  } catch {
    return null;
  }
}

/** Express middleware: requires "Authorization: Bearer <token>" and sets req.userId. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const userId = token && verifyToken(token);
  if (!userId) return res.status(401).json({ error: 'Sign in to continue.' });
  req.userId = userId;
  next();
}

/** Small helper so route handlers can throw HttpError(404, '...'). */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
