import type { Request, Response, NextFunction } from 'express';
import { validateSessionToken } from '../lib/session.js';
import { SESSION_COOKIE_NAME, setSessionCookie, clearSessionCookie } from '../lib/cookies.js';
import type { PublicUser } from '../db/schema.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

/**
 * À brancher globalement (app.use(attachUser)) : ne bloque jamais la requête,
 * se contente de peupler req.user si un cookie de session valide est présent.
 */
export async function attachUser(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];

  if (!token) return next();

  try {
    const result = await validateSessionToken(token);

    if (!result.user) {
      clearSessionCookie(res);
      return next();
    }

    if (result.renewed) {
      setSessionCookie(res, token, result.session.expiresAt);
    }

    req.user = result.user;
    next();
  } catch (error) {
    console.error('Unable to attach user from session:', error);
    clearSessionCookie(res);
    next();
  }
}

/** À utiliser sur les routes qui exigent d'être connecté. */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Non authentifié' });
  }
  next();
}

/** À utiliser sur les routes réservées à certains rôles (ex: requireRole('admin')). */
export function requireRole(...roles: PublicUser['role'][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    next();
  };
}
