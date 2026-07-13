import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useUser } from '@clerk/clerk-react';

type Props = { children: ReactNode };

export function GuestRoute({ children }: Props) {
  const { user, isLoading } = useAuth();
  const { isSignedIn, isLoaded: clerkLoaded } = useUser();

  // Attendre que les deux systèmes soient prêts
  if (isLoading || !clerkLoaded) {
    return (
      <div className="flex justify-center items-center h-screen">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  // Rediriger si connecté via SIMI OU via Clerk
  if (user || isSignedIn) return <Navigate to="/app" replace />;

  return <>{children}</>;
}
