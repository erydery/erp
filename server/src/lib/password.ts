import argon2 from 'argon2';

// Paramètres alignés sur les recommandations OWASP pour argon2id.
const ARGON2_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456, // ~19 Mo
  timeCost: 2,
  parallelism: 1,
} as const;

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, ARGON2_OPTIONS);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    // Hash corrompu ou format inattendu : on refuse plutôt que de faire planter la requête
    return false;
  }
}
