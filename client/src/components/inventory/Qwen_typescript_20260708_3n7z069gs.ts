import { Package, DollarSign, AlertTriangle, X } from 'lucide-react';
import type { InventoryStats } from './types';

interface InventoryKPIsProps {
  stats: InventoryStats;
}

export function InventoryKPIs({ stats }: InventoryKPIsProps) {
  const kpis = [
    {
      title: 'Total Produits',
      value: stats.total,
      subtitle: 'Référentiel actif',
      icon: <Package size={24} />,
      color: 'primary',
      border: 'border-base-200'
    },
    {
      title: 'Valeur Stock',
      value: `${stats.totalValue.toLocaleString('fr-FR')} €`,
      subtitle: 'Valorisation totale',
      icon: <DollarSign size={24} />,
      color: 'success',
      border: 'border-base-200'
    },
    {
      title: 'Stock Faible',
      value: stats.low,
      subtitle: 'À réapprovisionner',
      icon: <AlertTriangle size={24} />,
      color: 'warning',
      border: 'border-warning/20'
    },
    {
      title: 'Ruptures',
      value: stats.out,
      subtitle: 'Articles indisponibles',
      icon: <X size={24} />,
      color: 'error',
      border: 'border-error/20'
    }
  ];

  return (
    <div className="grid grid-cols-4 gap-4">
      {kpis.map((kpi, i) => (
        <div key={i} className={`card bg-base-100 shadow-sm border ${kpi.border} p-5`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium opacity-60 uppercase tracking-wide">{kpi.title}</p>
              <p className="text-3xl font-bold mt-2">{kpi.value}</p>
              <p className="text-xs opacity-50 mt-1">{kpi.subtitle}</p>
            </div>
            <div className={`w-12 h-12 rounded-lg bg-${kpi.color}/10 flex items-center justify-center`}>
              <span className={`text-${kpi.color}`}>{kpi.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}