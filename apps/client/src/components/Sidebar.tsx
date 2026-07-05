import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BarChart2, ShoppingCart, Package,
  Users, Inbox, Megaphone, Box, Warehouse, Receipt, ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

type NavItem = { label: string; icon: React.ReactNode; to: string };
type Section = { title: string; items: NavItem[] };

const sections: Section[] = [
  {
    title: 'Accueil',
    items: [
      { label: 'Tableau de bord', icon: <LayoutDashboard size={16} />, to: '/' },
      { label: 'Statistiques',    icon: <BarChart2 size={16} />,       to: '/stats' },
    ],
  },
  {
    title: 'Ventes',
    items: [
      { label: 'Point de vente', icon: <ShoppingCart size={16} />, to: '/pos' },
      { label: 'Commandes',      icon: <Package size={16} />,      to: '/orders' },
      { label: 'Clients',        icon: <Users size={16} />,        to: '/clients' },
    ],
  },
  {
    title: 'Communication',
    items: [
      { label: 'Boîte de réception', icon: <Inbox size={16} />,    to: '/inbox' },
      { label: 'Marketing',          icon: <Megaphone size={16} />, to: '/marketing' },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { label: 'Produits & Services',    icon: <Box size={16} />,       to: '/products' },
      { label: 'Inventaire & Stock',     icon: <Warehouse size={16} />, to: '/inventory' },
    ],
  },
  {
    title: 'Finances',
    items: [
      { label: 'Dépenses', icon: <Receipt size={16} />, to: '/expenses' },
    ],
  },
];

export function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="flex flex-col w-60 h-full bg-base-100 border-r border-base-200 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-base-200">
        <div className="w-40 h-7 rounded bg-orange-400 flex items-center justify-center text-white font-bold text-sm">
          SIMI
        </div>
   
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2">
        {sections.map((section) => (
          <div key={section.title} className="mb-1">
            <p className="px-4 py-1 text-xs font-semibold opacity-40 uppercase tracking-wider">
              {section.title}
            </p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2 text-sm transition-colors
                   ${isActive
                     ? 'bg-primary/10 text-primary font-medium'
                     : 'opacity-70 hover:opacity-100 hover:bg-base-200'}`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-base-200 px-4 py-3">
        <p className="text-xs font-medium truncate">{user?.fullName}</p>
        <p className="text-xs opacity-50 truncate">{user?.email}</p>
      </div>
      <div className="px-4 pb-3">
        <button className="flex items-center gap-1 text-xs opacity-50 hover:opacity-100 transition-opacity">
          <ChevronLeft size={14} />
          Collapse
        </button>
      </div>
    </aside>
  );
}
