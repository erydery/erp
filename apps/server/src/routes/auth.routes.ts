import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { createSession, invalidateSession } from '../lib/session.js';
import { setSessionCookie, clearSessionCookie, SESSION_COOKIE_NAME } from '../lib/cookies.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  fullName: z.string().min(2),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const existing = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cet email' });
    }

    const passwordHash = await hashPassword(data.password);
    const [user] = await db
      .insert(users)
      .values({ email: data.email, passwordHash, fullName: data.fullName })
      .returning();

    const { token, expiresAt } = await createSession(user.id, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    setSessionCookie(res, token, expiresAt);

    const { passwordHash: _passwordHash, ...safeUser } = user;
    res.status(201).json({ user: safeUser });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);

    const [user] = await db.select().from(users).where(eq(users.email, data.email)).limit(1);

    // Message identique que le compte existe ou non : évite l'énumération d'emails
    if (!user || !(await verifyPassword(user.passwordHash, data.password))) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const { token, expiresAt } = await createSession(user.id, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    setSessionCookie(res, token, expiresAt);

    const { passwordHash: _passwordHash, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (token) {
      await invalidateSession(token);
    }
    clearSessionCookie(res);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
