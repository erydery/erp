import { createContext, useEffect, useState, type ReactNode } from 'react';
import { authService, type User } from '../services/auth.service';

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

// Le hook de consommation vit dans hooks/useAuth.ts pour respecter la séparation
// contexte (état + provider) / hook (accès à cet état).
export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Au chargement de l'app, on vérifie si un cookie de session valide existe déjà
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

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
