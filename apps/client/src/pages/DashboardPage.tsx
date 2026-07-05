import { useState } from 'react';
import { Calendar, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useDashboard } from '../hooks/useDashboard';
import { KpiCard } from '../components/KpiCard';
import { InsightsCard } from '../components/InsightsCard';
import type { DashboardPeriod } from '../types';

type PeriodTab = { label: string; value: DashboardPeriod };
const PERIODS: PeriodTab[] = [
  { label: "Aujourd'hui", value: 'today' },
  { label: 'Cette semaine', value: 'week' },
  { label: 'Ce mois', value: 'month' },
  { label: 'Cette année', value: 'year' },
];

const COLORS = ['bg-blue-400', 'bg-orange-400', 'bg-purple-400', 'bg-green-400', 'bg-red-400'];

export function DashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<DashboardPeriod>('week');
  const { data, isLoading, error } = useDashboard(period);

  const fmt = (v: number) => v.toLocaleString('fr-FR');
  const currentLabel = PERIODS.find(p => p.value === period)?.label ?? '';

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <p className="text-xs opacity-50 mb-0.5">Dashboard</p>
        <h1 className="text-2xl font-bold">Bienvenue, {user?.fullName} !</h1>
      </div>

      {/* Period tabs */}
      <div className="flex items-center gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors
              ${period === p.value
                ? 'bg-orange-400 text-white shadow-sm'
                : 'bg-base-100 opacity-60 hover:opacity-100'}`}
          >
            {p.label}
          </button>
        ))}
        <button className="btn btn-ghost btn-sm btn-circle ml-auto">
          <Calendar size={16} />
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error text-sm">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="flex gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card flex-1 bg-base-100 shadow-sm animate-pulse h-28" />
          ))
        ) : data ? (
          <>
            <KpiCard label="Total sales"         value={fmt(data.kpis.totalSales.value)}   sub="FCFA" trend={data.kpis.totalSales.trend}   period={currentLabel} />
            <KpiCard label="Bénéfice brut"        value={fmt(data.kpis.grossProfit.value)}  sub="FCFA" trend={data.kpis.grossProfit.trend}  period={currentLabel} />
            <KpiCard label="Nouvelles commandes"  value={String(data.kpis.newOrders.value)}            trend={data.kpis.newOrders.trend}    period={currentLabel} />
            <KpiCard label="Nouveaux clients"     value={String(data.kpis.newCustomers.value)}         trend={data.kpis.newCustomers.trend} period={currentLabel} accent="bg-yellow-50" />
          </>
        ) : null}
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-3 gap-4">
        {/* Gauche — Insights + Attention */}
        <div className="col-span-2 flex flex-col gap-4">
          <InsightsCard overdueInvoices={data?.overdueInvoices ?? 0} />

          {data && data.overdueInvoices > 0 && (
            <div className="card bg-base-100 shadow-sm">
              <div className="card-body p-4">
                <h3 className="font-semibold text-sm mb-2">Requiert votre attention</h3>
                <div className="flex items-center gap-2 text-sm text-warning">
                  <span className="w-2 h-2 rounded-full bg-warning inline-block" />
                  {data.overdueInvoices} facture{data.overdueInvoices > 1 ? 's' : ''} en retard
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Droite — Top produits */}
        <div className="card bg-base-100 shadow-sm">
          <div className="card-body p-4">
            <div className="flex items-center gap-2 mb-3">
              {['Produits', 'Clients', 'Commandes'].map((tab, i) => (
                <button key={tab}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors
                    ${i === 0 ? 'bg-primary text-primary-content' : 'opacity-50 hover:opacity-80'}`}>
                  {tab}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-10 bg-base-200 rounded animate-pulse" />
                ))}
              </div>
            ) : data?.topProducts.length === 0 ? (
              <p className="text-sm opacity-50 text-center py-4">Aucune vente sur la période</p>
            ) : (
              <div className="flex flex-col gap-3">
                {data?.topProducts.map((p, i) => (
                  <div key={p.productId} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg ${COLORS[i % COLORS.length]} shrink-0`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p.name}</p>
                      <p className="text-xs opacity-50">{p.orders} commandes</p>
                    </div>
                    <p className="text-sm font-semibold shrink-0">
                      {Number(p.revenue).toLocaleString('fr-FR')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
