import { Outlet, useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, Settings, Moon, Sun, Menu, AlertTriangle, Package } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { useStockAlerts } from '../hooks/useStockAlerts';
import { useState } from 'react';

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchFocused, setSearchFocused] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-base-200">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-50 transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar />
      </div>

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between gap-4 px-4 lg:px-6 py-4 bg-base-100 border-b border-base-300 shrink-0">
          {/* Mobile menu button */}
          <button 
            className="lg:hidden btn btn-ghost btn-sm btn-circle"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          
          {/* Search */}
          <div className={`flex-1 max-w-xl transition-all duration-300 ${searchFocused ? 'max-w-2xl' : ''}`}>
            <label className={`input input-bordered flex items-center gap-3 w-full bg-base-200 border-base-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-300 ${searchFocused ? 'ring-2 ring.primary/20' : ''}`}>
              <Search size={18} className="opacity-50" />
              <input 
                type="text" 
                placeholder="Rechercher..." 
                className="grow bg-transparent border-none focus:outline-none text-base-content placeholder:text-base-content/40"
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              <kbd className="kbd kbd-xs bg-base-300 text-base-content/50">⌘K</kbd>
            </label>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button 
              className="btn btn-ghost btn-sm btn-circle"
              onClick={toggleTheme}
              title={theme === 'simi' ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              {theme === 'simi' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            
            {/* Notifications */}
            <div className="dropdown dropdown-end">
              <button className="btn btn-ghost btn-sm btn-circle relative">
                <Bell size={18} />
                <span className="absolute top-0 right-0 w-2 h-2 bg-error rounded-full"></span>
              </button>
              <div className="dropdown-content z-[1] card card-compact w-80 bg-base-100 border border-base-300 shadow-xl mt-2">
                <div className="card-body">
                  <h3 className="card-title text-sm">Notifications</h3>
                  <div className="space-y-2">
                    <div className="flex gap-3 p-2 rounded-lg hover:bg-base-200 cursor-pointer">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0"></div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">Nouvelle commande</p>
                        <p className="text-xs opacity-50">Il y a 5 minutes</p>
                      </div>
                    </div>
                    <div className="flex gap-3 p-2 rounded-lg hover:bg-base-200 cursor-pointer">
                      <div className="w-2 h-2 rounded-full bg-warning mt-2 shrink-0"></div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">Stock faible</p>
                        <p className="text-xs opacity-50">Il y a 1 heure</p>
                      </div>
                    </div>
                  </div>
                  <button className="btn btn-sm btn-primary w-full mt-2">Voir tout</button>
                </div>
              </div>
            </div>

            {/* User menu */}
            <div className="dropdown dropdown-end ml-2">
              <button className="flex items-center gap-2 btn btn-ghost p-1 hover:bg-base-200">
                <div className="avatar placeholder">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary text-primary-content">
                    <span className="text-sm font-bold">
                      {user?.fullName?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-sm font-semibold text-base-content">{user?.fullName}</p>
                  <p className="text-xs opacity-50">Administrateur</p>
                </div>
              </button>
              <div className="dropdown-content z-[1] menu p-2 shadow-lg bg-base-100 rounded-box w-52 border border-base-300 mt-2">
                <div className="menu-item px-2 py-1.5">
                  <p className="text-xs font-semibold opacity-50 uppercase">Compte</p>
                </div>
                <ul>
                  <li><a className="flex items-center gap-2"><Settings size={16} /> Paramètres</a></li>
                </ul>
                <div className="divider my-1"></div>
                <ul>
                  <li>
                    <button onClick={logout} className="flex items-center gap-2 text-error">
                      <LogOut size={16} /> Déconnexion
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
