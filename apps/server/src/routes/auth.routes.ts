import { Router, type Request } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { createClerkClient } from '@clerk/express';
import { db } from '../db/client.js';
import { users } from '../db/schema.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { createSession, invalidateSession } from '../lib/session.js';
import { setSessionCookie, clearSessionCookie, SESSION_COOKIE_NAME } from '../lib/cookies.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

const clerkClient = process.env.CLERK_SECRET_KEY
  ? createClerkClient({
      secretKey:      process.env.CLERK_SECRET_KEY,
      publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
    })
  : null;

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// POST /api/auth/clerk
// Reçoit le token Clerk depuis le client et crée une session SIMI
authRouter.post('/clerk', async (req, res, next) => {
  try {
    if (!clerkClient) {
      return res.status(501).json({ error: 'Clerk non configuré' });
    }

    const { token } = z.object({ token: z.string() }).parse(req.body);

    // Injecter le token dans un faux objet Request pour authenticateRequest
    const fakeReq = new Request('https://dummy.local', {
      headers: { Authorization: `Bearer ${token}` },
    });

    const requestState = await clerkClient.authenticateRequest(fakeReq as any);

    if (!requestState.isSignedIn) {
      return res.status(401).json({ error: 'Token Clerk invalide' });
    }

    const clerkUserId = requestState.toAuth().userId;
    const clerkUser   = await clerkClient.users.getUser(clerkUserId);
    const email       = clerkUser.emailAddresses[0]?.emailAddress;
    const fullName    = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ')
      || clerkUser.username
      || email?.split('@')[0]
      || 'Utilisateur';

    if (!email) {
      return res.status(400).json({ error: 'Aucun email associé à ce compte Clerk' });
    }

    let [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) {
      const passwordHash = await hashPassword(crypto.randomUUID() + Date.now());
      [user] = await db.insert(users).values({ email, passwordHash, fullName }).returning();
    }

    const { token: sessionToken, expiresAt } = await createSession(user.id, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    setSessionCookie(res, sessionToken, expiresAt);

    const { passwordHash: _ph, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cet email' });
    }
    const passwordHash = await hashPassword(data.password);
    const [user] = await db.insert(users).values({ email: data.email, passwordHash, fullName: data.fullName }).returning();
    const { token, expiresAt } = await createSession(user.id, { ip: req.ip, userAgent: req.get('user-agent') });
    setSessionCookie(res, token, expiresAt);
    const { passwordHash: _ph, ...safeUser } = user;
    res.status(201).json({ user: safeUser });
  } catch (err) { next(err); }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const [user] = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
    if (!user || !(await verifyPassword(user.passwordHash, data.password))) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    const { token, expiresAt } = await createSession(user.id, { ip: req.ip, userAgent: req.get('user-agent') });
    setSessionCookie(res, token, expiresAt);
    const { passwordHash: _ph, ...safeUser } = user;
    res.json({ user: safeUser });
  } catch (err) { next(err); }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    if (token) await invalidateSession(token);
    clearSessionCookie(res);
    res.status(204).end();
  } catch (err) { next(err); }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
