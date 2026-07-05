import type { Response } from 'express';

export const SESSION_COOKIE_NAME = 'simi_session';

const isProd = process.env.NODE_ENV === 'production';

export function setSessionCookie(res: Response, token: string, expiresAt?: Date) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true, // inaccessible en JS côté client -> protection contre le vol via XSS
    secure: isProd, // HTTPS obligatoire en prod
    sameSite: 'lax', // bloque l'envoi du cookie sur les requêtes cross-site non-GET -> protection CSRF de base
    path: '/',
    expires: expiresAt,
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
  });
}
