import { randomBytes, createHash } from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { sessions, users, type PublicUser } from '../db/schema.js';

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 jours
const RENEW_THRESHOLD_MS = 1000 * 60 * 60 * 24 * 7; // renouvelle si moins de 7j restants

export function generateSessionToken(): string {
  // 32 octets aléatoires -> largement suffisant pour être infaisable à deviner
  return randomBytes(32).toString('base64url');
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(
  userId: string,
  meta: { ip?: string; userAgent?: string }
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const id = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await db.insert(sessions).values({
    id,
    userId,
    expiresAt,
    ipAddress: meta.ip,
    userAgent: meta.userAgent,
  });

  return { token, expiresAt };
}

type ValidateResult =
  | { session: null; user: null; renewed?: false }
  | { session: typeof sessions.$inferSelect; user: PublicUser; renewed: boolean };

export async function validateSessionToken(token: string): Promise<ValidateResult> {
  const id = hashToken(token);

  try {
    const rows = await db
      .select({ session: sessions, user: users })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(eq(sessions.id, id))
      .limit(1);

    if (rows.length === 0) {
      return { session: null, user: null };
    }

    const { session, user } = rows[0];

    if (Date.now() >= session.expiresAt.getTime()) {
      await db.delete(sessions).where(eq(sessions.id, id));
      return { session: null, user: null };
    }

    let renewed = false;
    if (session.expiresAt.getTime() - Date.now() < RENEW_THRESHOLD_MS) {
      const newExpiresAt = new Date(Date.now() + SESSION_TTL_MS);
      await db.update(sessions).set({ expiresAt: newExpiresAt }).where(eq(sessions.id, id));
      session.expiresAt = newExpiresAt;
      renewed = true;
    }

    const { passwordHash: _passwordHash, ...safeUser } = user;
    return { session, user: safeUser, renewed };
  } catch (error) {
    console.error('Session validation failed:', error);
    return { session: null, user: null };
  }
}

export async function invalidateSession(token: string): Promise<void> {
  const id = hashToken(token);
  await db.delete(sessions).where(eq(sessions.id, id));
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
