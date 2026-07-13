import { AlertTriangle, TrendingDown, Star, User, ArrowRight, TrendingUp } from 'lucide-react';
import { NavLink } from 'react-router-dom';

type Props = {
  overdueInvoices?: number;
  insights?: {
    salesTrend: number;
    bestProduct: {
      name: string;
      revenue: string;
    } | null;
    bestCustomer: {
      name: string;
      orders: string;
    } | null;
  };
};

export function InsightsCard({ overdueInvoices = 0, insights }: Props) {
  const insightItems = [
    // Sales trend insight
    insights?.salesTrend && insights.salesTrend > 0 ? {
      icon: <TrendingDown size={20} />,
      bgColor: 'bg-warning/10',
      iconColor: 'text-warning',
      title: `Vos ventes ont chuté de ${insights.salesTrend.toFixed(1)}% — vérifiez vos meilleurs produits`,
      action: 'Voir les produits',
      to: '/app/products',
    } : null,
    
    // Overdue invoices insight
    overdueInvoices > 0 ? {
      icon: <AlertTriangle size={20} />,
      bgColor: 'bg-error/10',
      iconColor: 'text-error',
      title: `${overdueInvoices} facture${overdueInvoices > 1 ? 's' : ''} en retard nécessite${overdueInvoices > 1 ? 'nt' : ''} votre attention`,
      action: 'Voir les factures',
      to: '/app/invoices',
    } : null,
    
    // Best product insight
    insights?.bestProduct ? {
      icon: <Star size={20} />,
      bgColor: 'bg-info/10',
      iconColor: 'text-info',
      title: `Meilleure vente de la période : ${insights.bestProduct.name}`,
      action: 'Voir le produit',
      to: '/app/products',
    } : null,
    
    // Best customer insight
    insights?.bestCustomer ? {
      icon: <User size={20} />,
      bgColor: 'bg-success/10',
      iconColor: 'text-success',
      title: `Meilleur client : ${insights.bestCustomer.name} avec ${insights.bestCustomer.orders} commande${Number(insights.bestCustomer.orders) > 1 ? 's' : ''}`,
      action: 'Voir le client',
      to: '/app/clients',
    } : null,
  ].filter(Boolean) as { icon: React.ReactNode; bgColor: string; iconColor: string; title: string; action: string; to: string }[];

  // Fallback message if no insights
  if (insightItems.length === 0) {
    return (
      <div className="card bg-base-100 shadow-lg border border-base-300">
        <div className="card-body p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-base">Insights & Recommandations</h3>
          </div>
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-base-200 flex items-center justify-center mx-auto mb-3">
              <TrendingUp size={24} className="opacity-30" />
            </div>
            <p className="text-sm opacity-50">Pas assez de données pour générer des insights</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 shadow-lg border border-base-300">
      <div className="card-body p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-base">Insights & Recommandations</h3>
          <button className="btn btn-ghost btn-sm btn-circle">
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          {insightItems.map((ins, i) => (
            <NavLink 
              key={i} 
              to={ins.to}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-base-200 transition-colors group"
            >
              <div className={`p-2.5 rounded-lg ${ins.bgColor} ${ins.iconColor} shrink-0`}>
                {ins.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-snug text-base-content group-hover:text-primary transition-colors">{ins.title}</p>
                <button className="text-xs text-primary mt-1.5 flex items-center gap-1 hover:underline font-medium">
                  {ins.action}
                  <ArrowRight size={12} />
                </button>
              </div>
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}
