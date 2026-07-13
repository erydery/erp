import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BarChart2, ShoppingCart, Package,
  Users, Inbox, Megaphone, Box, Warehouse, Receipt,
  ChevronLeft, ChevronRight, Settings, HelpCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useState } from 'react';

type NavItem = { label: string; icon: React.ReactNode; to: string };
type Section = { title: string; items: NavItem[] };

const sections: Section[] = [
  {
    title: 'Accueil',
    items: [
      { label: 'Tableau de bord', icon: <LayoutDashboard size={18} />, to: '/app' },
      { label: 'Statistiques',    icon: <BarChart2 size={18} />,       to: '/app/stats' },
    ],
  },
  {
    title: 'Ventes',
    items: [
      { label: 'Point de vente', icon: <ShoppingCart size={18} />, to: '/app/pos' },
      { label: 'Commandes',      icon: <Package size={18} />,      to: '/app/orders' },
      { label: 'Clients',        icon: <Users size={18} />,        to: '/app/clients' },
    ],
  },
  {
    title: 'Communication',
    items: [
      { label: 'Boîte de réception', icon: <Inbox size={18} />,    to: '/app/inbox' },
      { label: 'Marketing',          icon: <Megaphone size={18} />, to: '/app/marketing' },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { label: 'Produits & Services', icon: <Box size={18} />,       to: '/app/products' },
      { label: 'Inventaire & Stock',  icon: <Warehouse size={18} />, to: '/app/inventory' },
    ],
  },
  {
    title: 'Finances',
    items: [
      { label: 'Dépenses', icon: <Receipt size={18} />, to: '/app/expenses' },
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
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-content font-bold text-lg shadow-lg">
              S
            </div>
            <div>
              <h1 className="text-base font-bold text-base-content">SIMI</h1>
              <p className="text-[10px] opacity-50 uppercase tracking-widest">ERP System</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl p-4 bg-primary flex items-center justify-center text-primary-content font-bold text-base shadow-lg mx-auto">
            S
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="btn btn-ghost btn-xs btn-circle ml-1">
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {sections.map((section) => (
          <div key={section.title} className="mb-4">
            {!collapsed && (
              <p className="px-3 py-1.5 text-[10px] font-semibold opacity-40 uppercase tracking-widest">
                {section.title}
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/app'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
                     ${isActive
                       ? 'bg-primary text-primary-content shadow-sm'
                       : 'text-base-content/60 hover:text-base-content hover:bg-base-200'}`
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

      {/* Footer user */}
      <div className="border-t border-base-300 p-4">
        {!collapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-content flex items-center justify-center text-sm font-bold shrink-0">
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user?.fullName}</p>
                <p className="text-xs opacity-40 truncate">{user?.email}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 btn btn-xs btn-ghost opacity-60 hover:opacity-100">
                <Settings size={13} />
              </button>
              <button className="flex-1 btn btn-xs btn-ghost opacity-60 hover:opacity-100">
                <HelpCircle size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-9 h-9 rounded-full bg-primary text-primary-content flex items-center justify-center text-sm font-bold">
              {user?.fullName?.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
