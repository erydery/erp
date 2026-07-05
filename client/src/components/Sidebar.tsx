import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BarChart2, ShoppingCart, Package,
  Users, Inbox, Megaphone, Box, Warehouse, Receipt, ChevronLeft,
  ChevronRight, Settings, HelpCircle
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

type NavItem = { label: string; icon: React.ReactNode; to: string };
type Section = { title: string; items: NavItem[] };

const sections: Section[] = [
  {
    title: 'Accueil',
    items: [
      { label: 'Tableau de bord', icon: <LayoutDashboard size={18} />, to: '/' },
      { label: 'Statistiques',    icon: <BarChart2 size={18} />,       to: '/stats' },
    ],
  },
  {
    title: 'Ventes',
    items: [
      { label: 'Point de vente', icon: <ShoppingCart size={18} />, to: '/pos' },
      { label: 'Commandes',      icon: <Package size={18} />,      to: '/orders' },
      { label: 'Clients',        icon: <Users size={18} />,        to: '/clients' },
    ],
  },
  {
    title: 'Communication',
    items: [
      { label: 'Boîte de réception', icon: <Inbox size={18} />,    to: '/inbox' },
      { label: 'Marketing',          icon: <Megaphone size={18} />, to: '/marketing' },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { label: 'Produits & Services',    icon: <Box size={18} />,       to: '/products' },
      { label: 'Inventaire & Stock',     icon: <Warehouse size={18} />, to: '/inventory' },
    ],
  },
  {
    title: 'Finances',
    items: [
      { label: 'Dépenses', icon: <Receipt size={18} />, to: '/expenses' },
    ],
  },
];

export function Sidebar() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`flex flex-col h-full bg-base-100 border-r border-base-300 shrink-0 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-base-300">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg shadow-lg">
              S
            </div>
            <div>
              <h1 className="text-lg font-bold text-base-content">SIMI</h1>
              <p className="text-xs opacity-50">ERP System</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg shadow-lg mx-auto">
            S
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="btn btn-ghost btn-sm btn-circle"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            {!collapsed && (
              <p className="px-3 py-2 text-xs font-semibold text-base-content/50 uppercase tracking-wider">
                {section.title}
              </p>
            )}
            <div className="flex flex-col gap-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                     ${isActive
                       ? 'bg-primary text-primary-content shadow-md'
                       : 'text-base-content/70 hover:bg-base-200 hover:text-base-content'}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  {item.icon}
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-base-300 p-4">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="avatar placeholder">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-primary-content">
                  <span className="text-sm font-bold">
                    {user?.fullName?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-base-content">{user?.fullName}</p>
                <p className="text-xs opacity-50 truncate">{user?.email}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="flex-1 btn btn-sm btn-ghost gap-2 hover:bg-base-200 py-2">
                <Settings size={14} />
                
              </button>
              <button className="flex-1 btn btn-sm btn-ghost gap-2 hover:bg-base-200 py-2">
                <HelpCircle size={14} />
                
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 items-center">
            <div className="avatar placeholder">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-primary-content">
                <span className="text-sm font-bold">
                  {user?.fullName?.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
