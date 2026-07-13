import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useUser } from '@clerk/clerk-react';
import type { User } from '../services/auth.service';

type Props = {
  children: ReactNode;
  roles?: User['role'][];
};

export function ProtectedRoute({ children, roles }: Props) {
  const { user, isLoading } = useAuth();
  const { isLoaded: clerkLoaded } = useUser();

  // Attendre que les deux systèmes aient fini de charger
  if (isLoading || !clerkLoaded) {
    return (
      <div className="flex justify-center items-center h-screen">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;

  return <>{children}</>;
}
