import { TrendingUp, TrendingDown } from 'lucide-react';

type Props = {
  label: string;
  value: string;
  sub?: string;
  trend?: number; // pourcentage, positif ou négatif
  period?: string;
  accent?: string; // classe bg tailwind pour la couleur de fond
};

export function KpiCard({ label, value, sub, trend, period = 'Cette semaine', accent }: Props) {
  const isPositive = (trend ?? 0) >= 0;

  return (
    <div className={`card flex-1 min-w-40 shadow-sm ${accent ?? 'bg-base-100'}`}>
      <div className="card-body p-4 gap-1">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs opacity-60 font-medium uppercase tracking-wide">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {sub && <p className="text-xs opacity-50 mt-0.5">{sub}</p>}
          </div>
          {trend !== undefined && (
            <span className={`flex items-center gap-0.5 text-xs font-semibold mt-1 ${isPositive ? 'text-success' : 'text-error'}`}>
              {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {isPositive ? '+' : ''}{trend}%
            </span>
          )}
        </div>
        <p className="text-xs opacity-40 mt-1">{period}</p>
      </div>
    </div>
  );
}
