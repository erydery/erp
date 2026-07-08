import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

type Props = {
  children: ReactNode;
};

/** Redirige vers / si l'utilisateur est déjà connecté. */
export function GuestRoute({ children }: Props) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (user) return <Navigate to="/app" replace />;

  return <>{children}</>;
}
