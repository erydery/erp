import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Users, ShoppingCart, Package, AlertTriangle } from 'lucide-react';
import { statsService, type StatsPeriod, type StatsData } from '../services/stats.service';
import type { OrderStatus } from '../types';
import toast from 'react-hot-toast';

const PERIODS: { label: string; value: StatsPeriod }[] = [
  { label: '7 jours',    value: 'week' },
  { label: '30 jours',   value: 'month' },
  { label: '3 mois',     value: 'quarter' },
  { label: '12 mois',    value: 'year' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending:   'En attente',
  confirmed: 'Confirmée',
  shipped:   'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};
const STATUS_COLORS: Record<OrderStatus, string> = {
  pending:   'bg-warning',
  confirmed: 'bg-info',
  shipped:   'bg-primary',
  delivered: 'bg-success',
  cancelled: 'bg-error',
};

const fmt    = (v: number | string) => Number(v).toLocaleString('fr-FR');
const fmtPct = (a: number, b: number) => b > 0 ? ((a / b) * 100).toFixed(1) + '%' : '—';

export function StatsPage() {
  const [period,    setPeriod]    = useState<StatsPeriod>('month');
  const [data,      setData]      = useState<StatsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    statsService.get(period)
      .then(setData)
      .catch(err => setError(err instanceof Error ? err.message : 'Erreur'))
      .finally(() => setIsLoading(false));
  }, [period]);

  // Barre de progression simple sans lib de charts
  const maxRevenue = data
    ? Math.max(...data.salesByDay.map(d => Number(d.revenue)), 1)
    : 1;

  const totalOrders = data?.ordersByStatus.reduce((s, r) => s + r.count, 0) ?? 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Accueil</p>
          <h1 className="text-2xl font-bold">Statistiques</h1>
        </div>
        <div className="flex gap-2">
          {PERIODS.map(p => (
            <button key={p.value} onClick={() => setPeriod(p.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
                ${period === p.value ? 'bg-orange-400 text-white' : 'bg-base-100 opacity-60 hover:opacity-100'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error text-sm"><AlertTriangle size={16} />{error}</div>
      )}

      {/* Résumé financier */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Chiffre d\'affaires', value: data?.summary.revenue ?? 0, icon: <TrendingUp size={20} />, color: 'text-success' },
          { label: 'Dépenses',            value: data?.summary.expenses ?? 0, icon: <TrendingDown size={20} />, color: 'text-error' },
          { label: 'Bénéfice net',        value: data?.summary.profit  ?? 0,  icon: <TrendingUp size={20} />, color: (data?.summary.profit ?? 0) >= 0 ? 'text-success' : 'text-error' },
        ].map(kpi => (
          <div key={kpi.label} className="card bg-base-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs opacity-50 uppercase tracking-wide">{kpi.label}</p>
              <span className={kpi.color}>{kpi.icon}</span>
            </div>
            {isLoading
              ? <div className="h-8 bg-base-200 rounded animate-pulse mt-1" />
              : <p className={`text-2xl font-bold ${kpi.color}`}>{fmt(kpi.value)} <span className="text-xs font-normal opacity-50">FCFA</span></p>
            }
          </div>
        ))}
      </div>

      {/* Graphe ventes par jour */}
      <div className="card bg-base-100 shadow-sm p-4">
        <p className="text-sm font-semibold mb-4">Évolution des ventes</p>
        {isLoading ? (
          <div className="h-32 bg-base-200 rounded animate-pulse" />
        ) : data?.salesByDay.length === 0 ? (
          <p className="text-sm opacity-50 text-center py-8">Aucune vente sur la période</p>
        ) : (
          <div className="flex items-end gap-1 h-32">
            {data?.salesByDay.map(d => {
              const h = Math.max(4, (Number(d.revenue) / maxRevenue) * 100);
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1 group relative">
                  <div className="absolute bottom-full mb-1 bg-base-300 text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                    {fmt(d.revenue)} FCFA — {d.orders} cmd
                  </div>
                  <div className="w-full bg-primary/80 hover:bg-primary rounded-t transition-colors"
                    style={{ height: `${h}%` }} />
                  <p className="text-xs opacity-40 rotate-45 origin-left hidden sm:block">
                    {new Date(d.day).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Top produits */}
        <div className="card bg-base-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-base-200">
            <p className="text-sm font-semibold flex items-center gap-2"><Package size={16} />Top produits</p>
          </div>
          <table className="table table-sm">
            <thead><tr><th>Produit</th><th>Qté</th><th>Revenu</th><th>Profit</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} className="py-6 text-center opacity-50">Chargement...</td></tr>
              ) : data?.topProducts.length === 0 ? (
                <tr><td colSpan={4} className="py-6 text-center opacity-50">Aucune donnée</td></tr>
              ) : data?.topProducts.map(p => (
                <tr key={p.productId} className="hover">
                  <td className="font-medium max-w-32 truncate">{p.name}</td>
                  <td>{p.qty}</td>
                  <td className="font-semibold">{fmt(p.revenue)}</td>
                  <td className="text-success">{fmt(p.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top clients */}
        <div className="card bg-base-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-base-200">
            <p className="text-sm font-semibold flex items-center gap-2"><Users size={16} />Top clients</p>
          </div>
          <table className="table table-sm">
            <thead><tr><th>Client</th><th>Cmd</th><th>Revenu</th></tr></thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={3} className="py-6 text-center opacity-50">Chargement...</td></tr>
              ) : data?.topCustomers.length === 0 ? (
                <tr><td colSpan={3} className="py-6 text-center opacity-50">Aucune donnée</td></tr>
              ) : data?.topCustomers.map(c => (
                <tr key={c.customerId} className="hover">
                  <td className="font-medium">{c.fullName}</td>
                  <td>{c.orders}</td>
                  <td className="font-semibold">{fmt(c.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Commandes par statut */}
      <div className="card bg-base-100 shadow-sm p-4">
        <p className="text-sm font-semibold flex items-center gap-2 mb-4"><ShoppingCart size={16} />Commandes par statut</p>
        {isLoading ? (
          <div className="h-8 bg-base-200 rounded animate-pulse" />
        ) : (
          <div className="flex flex-col gap-2">
            {data?.ordersByStatus.map(s => (
              <div key={s.status} className="flex items-center gap-3">
                <span className="text-sm w-28 shrink-0">{STATUS_LABELS[s.status as OrderStatus]}</span>
                <div className="flex-1 bg-base-200 rounded-full h-3 overflow-hidden">
                  <div className={`h-full rounded-full ${STATUS_COLORS[s.status as OrderStatus]}`}
                    style={{ width: fmtPct(s.count, totalOrders) }} />
                </div>
                <span className="text-sm font-semibold w-8 shrink-0">{s.count}</span>
                <span className="text-xs opacity-50 w-28 shrink-0 text-right">{fmt(s.total ?? '0')} FCFA</span>
              </div>
            ))}
            {data?.ordersByStatus.length === 0 && (
              <p className="text-sm opacity-50 text-center py-4">Aucune commande sur la période</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
