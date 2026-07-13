import { createContext, useEffect, useState, useCallback, useRef, type ReactNode } from 'react';
import { useUser, useClerk } from '@clerk/clerk-react';
import { authService, type User } from '../services/auth.service';

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,      setUser]      = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Vérifier la session SIMI au chargement
  useEffect(() => {
    authService
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  async function register(fullName: string, email: string, password: string) {
    const { user } = await authService.register({ fullName, email, password });
    setUser(user);
  }

  async function login(email: string, password: string) {
    const { user } = await authService.login({ email, password });
    setUser(user);
  }

  async function logout() {
    await authService.logout();
    setUser(null);
  }

  const handleSync = useCallback((u: User) => setUser(u), []);

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout }}>
      <ClerkSync simiUser={user} onSync={handleSync} />
      {children}
    </AuthContext.Provider>
  );
}

// Composant interne qui utilise les hooks Clerk pour détecter la connexion
// et créer une session SIMI si besoin
function ClerkSync({
  simiUser,
  onSync,
}: {
  simiUser: User | null;
  onSync: (user: User) => void;
}) {
  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const { session } = useClerk();

  // Avoid repeated sync attempts when Clerk's session object identity flips
  // rapidly (it can be unstable). Track last attempt time and session id.
  const lastAttemptRef = useRef<number>(0);
  const lastSessionRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !session || simiUser) return;

    const sessionId = (session as any)?.id as string | undefined;
    const now = Date.now();

    // If we've recently tried (within 5s) for the same session, skip.
    if (lastSessionRef.current === sessionId && now - lastAttemptRef.current < 5000) return;

    lastAttemptRef.current = now;
    lastSessionRef.current = sessionId;

    let mounted = true;

    async function sync() {
      try {
        const token = await session!.getToken({ template: undefined });
        if (!token) return;
        const { user } = await authService.clerkSync(token);
        if (!mounted) return;
        onSync(user);
      } catch (err) {
        console.error('Échec synchronisation Clerk→SIMI', err);
      }
    }

    sync();

    return () => {
      mounted = false;
    };
  }, [isLoaded, isSignedIn, /* intentionally not session object */ simiUser, onSync]);

  return null;
}
