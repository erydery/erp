import { Outlet } from 'react-router-dom';
import { Search, Bell, LogOut } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../hooks/useAuth';

export function DashboardLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-base-200">
      <Sidebar />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between gap-4 px-6 py-3 bg-base-100 border-b border-base-200 shrink-0">
          <label className="input input-sm input-bordered flex items-center gap-2 w-72">
            <Search size={14} className="opacity-40" />
            <input type="text" placeholder="Entrez quelque chose ici..." className="grow text-sm" />
          </label>

          <div className="flex items-center gap-3">
            <button className="btn btn-ghost btn-sm btn-circle">
              <Bell size={18} />
            </button>
            <div className="flex items-center gap-2">
              <div className="avatar placeholder">
                <div className="w-8 rounded-full bg-primary text-primary-content">
                  <span className="text-xs font-bold">
                    {user?.fullName?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <span className="text-sm font-medium hidden md:block">{user?.fullName}</span>
            </div>
            <button className="btn btn-ghost btn-sm btn-circle" onClick={logout} title="Déconnexion">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto px-[5%] py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
