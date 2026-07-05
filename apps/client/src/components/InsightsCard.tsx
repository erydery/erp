import { AlertTriangle, TrendingDown, Star, User } from 'lucide-react';

type Props = {
  overdueInvoices?: number;
};

export function InsightsCard({ overdueInvoices = 0 }: Props) {
  const insights = [
    {
      icon: <TrendingDown size={16} />,
      color: 'text-warning',
      title: 'Vos ventes ont chuté de 45.4% — vérifiez vos meilleurs produits',
      action: 'Voir les produits',
      to: '/products',
    },
    overdueInvoices > 0 && {
      icon: <AlertTriangle size={16} />,
      color: 'text-error',
      title: `${overdueInvoices} facture${overdueInvoices > 1 ? 's' : ''} en retard nécessite${overdueInvoices > 1 ? 'nt' : ''} votre attention`,
      action: 'Voir les factures',
      to: '/invoices',
    },
    {
      icon: <Star size={16} />,
      color: 'text-info',
      title: 'Meilleure vente de la période : Apple Airpods P2',
      action: 'Voir le produit',
      to: '/products',
    },
    {
      icon: <User size={16} />,
      color: 'text-success',
      title: 'Meilleur client : GENUKA Nana avec 2 commandes',
      action: 'Voir le client',
      to: '/clients',
    },
  ].filter(Boolean) as { icon: React.ReactNode; color: string; title: string; action: string; to: string }[];

  return (
    <div className="card bg-base-100 shadow-sm">
      <div className="card-body p-4">
        <h3 className="font-semibold text-sm mb-3">Insights & Recommandations</h3>
        <div className="flex flex-col gap-3">
          {insights.map((ins, i) => (
            <div key={i} className="flex items-start gap-3 pb-3 border-b border-base-200 last:border-0 last:pb-0">
              <span className={`mt-0.5 shrink-0 ${ins.color}`}>{ins.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-snug">{ins.title}</p>
                <button className="text-xs text-primary mt-1 hover:underline">{ins.action}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
