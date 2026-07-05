import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

type Props = {
  label: string;
  value: string;
  sub?: string;
  trend?: number; // pourcentage, positif ou négatif
  period?: string;
  accent?: string; // classe bg tailwind pour la couleur de fond
  icon?: React.ReactNode;
};

export function KpiCard({ label, value, sub, trend, period = 'Cette semaine', accent, icon }: Props) {
  const isPositive = (trend ?? 0) >= 0;

  return (
    <div className={`card flex-1 min-w-64 shadow-lg border border-base-300 hover:shadow-xl transition-all duration-300 ${accent ?? 'bg-base-100'}`}>
      <div className="card-body p-5 gap-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {icon && <div className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</div>}
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/60">{label}</p>
            </div>
            <p className="text-3xl font-bold text-base-content mt-1">{value}</p>
            {sub && <p className="text-sm opacity-60 mt-1">{sub}</p>}
          </div>
          {trend !== undefined && (
            <div className={`flex flex-col items-end gap-2 px-3 py-1.5 rounded-lg ${isPositive ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
              <div className="flex items-center gap-2">
                {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                <span className="text-sm  font-bold">
                  {isPositive ? '+' : ''}{trend}%
                </span>
              </div>
              <span className="text-xs opacity-70">vs {period}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
