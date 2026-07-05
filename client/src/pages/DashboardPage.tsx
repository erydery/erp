import { useState } from 'react';
import { Calendar, AlertTriangle, DollarSign, ShoppingCart, Users, TrendingUp } from 'lucide-react';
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
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-base-content/50 mb-1">Dashboard</p>
          <h1 className="text-3xl font-bold text-base-content">Bienvenue, {user?.fullName} !</h1>
        </div>
        <button className="btn btn-primary gap-2">
          <Calendar size={18} />
          <span className="hidden sm:inline">Calendrier</span>
        </button>
      </div>

      {/* Period tabs */}
      <div className="flex items-center gap-2 bg-base-100 p-1 rounded-lg border border-base-300 w-fit">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
              ${period === p.value
                ? 'bg-primary text-primary-content shadow-md'
                : 'text-base-content/70 hover:text-base-content hover:bg-base-200'}`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error bg-error/10 border-error/20 text-error">
          <AlertTriangle size={18} /> {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card bg-base-100 shadow-lg border border-base-300 animate-pulse h-36" />
          ))
        ) : data ? (
          <>
            <KpiCard 
              label="Total ventes"         
              value={fmt(data.kpis.totalSales.value)}   
              sub="FCFA" 
              trend={data.kpis.totalSales.trend}   
              period={currentLabel}
              icon={<DollarSign size={20} />}
            />
            <KpiCard 
              label="Bénéfice brut"        
              value={fmt(data.kpis.grossProfit.value)}  
              sub="FCFA" 
              trend={data.kpis.grossProfit.trend}  
              period={currentLabel}
              icon={<TrendingUp size={20} />}
            />
            <KpiCard 
              label="Nouvelles commandes"  
              value={String(data.kpis.newOrders.value)}            
              trend={data.kpis.newOrders.trend}    
              period={currentLabel}
              icon={<ShoppingCart size={20} />}
            />
            <KpiCard 
              label="Nouveaux clients"     
              value={String(data.kpis.newCustomers.value)}         
              trend={data.kpis.newCustomers.trend} 
              period={currentLabel}
              icon={<Users size={20} />}
            />
          </>
        ) : null}
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gauche — Insights + Attention */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <InsightsCard 
            overdueInvoices={data?.overdueInvoices ?? 0} 
            insights={data?.insights}
          />

          {data && data.overdueInvoices > 0 && (
            <div className="card bg-base-100 shadow-lg border border-base-300">
              <div className="card-body p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-warning/10 text-warning">
                    <AlertTriangle size={20} />
                  </div>
                  <h3 className="font-semibold text-base">Requiert votre attention</h3>
                </div>
                <div className="flex items-center gap-3 p-3 bg-warning/5 rounded-lg border border-warning/20">
                  <span className="w-3 h-3 rounded-full bg-warning animate-pulse" />
                  <p className="text-base font-medium text-warning">
                    {data.overdueInvoices} facture{data.overdueInvoices > 1 ? 's' : ''} en retard de paiement
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Droite — Top produits */}
        <div className="card bg-base-100 shadow-lg border border-base-300">
          <div className="card-body p-5">
            <h3 className="font-semibold text-base mb-4">Top Performances</h3>
            
            <div className="flex gap-1 bg-base-200 p-1 rounded-lg mb-4">
              {['Produits', 'Clients', 'Commandes'].map((tab, i) => (
                <button key={tab}
                  className={`flex-1 text-xs px-3 py-1.5 rounded-md font-medium transition-all duration-200
                    ${i === 0 ? 'bg-base-100 text-base-content shadow-sm' : 'text-base-content/50 hover:text-base-content'}`}>
                  {tab}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 bg-base-200 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : data?.topProducts.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-base-200 flex items-center justify-center mx-auto mb-3">
                  <ShoppingCart size={24} className="opacity-30" />
                </div>
                <p className="text-sm opacity-50">Aucune vente sur la période</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {data?.topProducts.map((p, i) => (
                  <div key={p.productId} className="flex items-center gap-3 p-3 rounded-lg hover:bg-base-200 transition-colors cursor-pointer group">
                    <div className={`w-10 h-10 rounded-lg ${COLORS[i % COLORS.length]} flex items-center justify-center text-white font-bold text-sm shadow-md`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-base-content group-hover:text-primary transition-colors">{p.name}</p>
                      <p className="text-xs opacity-50">{p.orders} commande{Number(p.orders) > 1 ? 's' : ''}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-base-content">
                        {Number(p.revenue).toLocaleString('fr-FR')} FCFA
                      </p>
                    </div>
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
