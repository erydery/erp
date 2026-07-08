import { useMemo, useState } from 'react';
import type { SalesByDay, StatsPeriod } from '../services/stats.service';

type Props = {
  data: SalesByDay[];
  period: StatsPeriod;
};

const fmt = (v: number) => v.toLocaleString('fr-FR');

function toDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function periodStart(period: StatsPeriod): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  switch (period) {
    case 'week':    d.setDate(d.getDate() - 7);        break;
    case 'month':   d.setMonth(d.getMonth() - 1);      break;
    case 'quarter': d.setMonth(d.getMonth() - 3);      break;
    case 'year':    d.setFullYear(d.getFullYear() - 1); break;
  }
  return d;
}

function fillDays(data: SalesByDay[], period: StatsPeriod): SalesByDay[] {
  const byDay = new Map(data.map(d => [d.day.slice(0, 10), d]));
  const from  = periodStart(period);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filled: SalesByDay[] = [];
  const cursor = new Date(from);
  while (cursor <= today) {
    const key = toDayKey(cursor);
    filled.push(byDay.get(key) ?? { day: key, revenue: '0', orders: '0' });
    cursor.setDate(cursor.getDate() + 1);
  }
  return filled;
}

function niceMax(value: number): number {
  if (value <= 0) return 100;
  const pow  = Math.pow(10, Math.floor(Math.log10(value)));
  const n    = value / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * pow;
}

function formatAxis(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M`;
  if (v >= 1_000)     return `${Math.round(v / 1_000)} k`;
  return String(Math.round(v));
}

function formatLabel(day: string, period: StatsPeriod): string {
  const d = new Date(day + 'T12:00:00');
  if (period === 'year')    return d.toLocaleDateString('fr-FR', { month: 'short' });
  if (period === 'quarter') return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function formatTooltip(day: string): string {
  return new Date(day + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'short', day: 'numeric', month: 'long',
  });
}

const CHART_H  = 220;
const Y_TICKS  = [0, 0.25, 0.5, 0.75, 1];

export function SalesEvolutionChart({ data, period }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);

  const series = useMemo(() => fillDays(data, period), [data, period]);

  const revenues     = series.map(d => Number(d.revenue));
  const rawMax       = Math.max(...revenues, 1);
  const maxRevenue   = niceMax(rawMax);
  const totalRevenue = revenues.reduce((s, v) => s + v, 0);
  const bestIdx      = revenues.indexOf(Math.max(...revenues));
  const best         = series[bestIdx];
  const daysActive   = series.filter(d => Number(d.revenue) > 0).length;

  // Fréquence des labels axe X selon la densité
  const labelEvery = series.length > 60 ? 14 : series.length > 30 ? 7 : series.length > 14 ? 3 : 1;

  return (
    <div className="flex flex-col gap-4 pt-2">

      {/* Zone graphique */}
      <div className="flex gap-0 items-stretch">

        {/* Axe Y */}
        <div className="flex flex-col justify-between shrink-0 w-16 pr-2 pb-6" style={{ height: CHART_H + 24 }}>
          {[...Y_TICKS].reverse().map(t => (
            <span key={t} className="text-[11px] text-base-content/50 tabular-nums text-right leading-none">
              {formatAxis(t * maxRevenue)}
            </span>
          ))}
        </div>

        {/* Barres + axe X */}
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          {/* Zone barres */}
          <div
            className="relative rounded-lg border border-base-300/40 bg-base-200/20 overflow-hidden"
            style={{ height: CHART_H }}
          >
            {/* Lignes de grille */}
            {Y_TICKS.map(t => (
              <div
                key={t}
                className="absolute inset-x-0 border-t border-base-content/8 pointer-events-none"
                style={{ bottom: `${t * 100}%` }}
              />
            ))}

            {/* Barres */}
            <div className="absolute inset-x-1 bottom-0 top-0 flex items-end gap-0.5">
              {series.map((d, i) => {
                const rev    = Number(d.revenue);
                const pct    = (rev / maxRevenue) * 100;
                const height = rev > 0 ? Math.max(pct, 1.5) : 0;
                const active = hovered === i;

                return (
                  <div
                    key={d.day}
                    className="relative flex-1 flex flex-col items-center justify-end h-full cursor-pointer group"
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {/* Tooltip */}
                    {active && (
                      <div className="absolute bottom-full mb-2 z-30 bg-base-300 border border-base-content/10 text-base-content text-xs px-3 py-2 rounded-lg shadow-xl whitespace-nowrap pointer-events-none left-1/2 -translate-x-1/2">
                        <p className="font-semibold capitalize">{formatTooltip(d.day)}</p>
                        <p className="text-primary font-bold mt-0.5">{fmt(rev)} FCFA</p>
                        <p className="opacity-60">{d.orders} commande{Number(d.orders) > 1 ? 's' : ''}</p>
                      </div>
                    )}

                    {/* Barre */}
                    <div
                      className={`w-full rounded-t-sm transition-all duration-100 ${
                        active
                          ? 'bg-primary'
                          : rev > 0
                            ? 'bg-primary/60 group-hover:bg-primary/80'
                            : 'bg-base-300/30'
                      }`}
                      style={{ height: rev > 0 ? `${height}%` : '2px' }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Axe X */}
          <div className="flex gap-0.5 px-1">
            {series.map((d, i) => {
              const show = i % labelEvery === 0 || i === series.length - 1;
              return (
                <div key={d.day} className="flex-1 text-center overflow-hidden">
                  {show && (
                    <span className="text-[10px] text-base-content/40 whitespace-nowrap">
                      {formatLabel(d.day, period)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Résumé sous le graphe */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-base-200/50 rounded-lg p-3">
          <p className="text-xs opacity-50 mb-1">CA total</p>
          <p className="font-bold">{fmt(totalRevenue)} <span className="text-xs font-normal opacity-50">FCFA</span></p>
        </div>
        <div className="bg-base-200/50 rounded-lg p-3">
          <p className="text-xs opacity-50 mb-1">Meilleur jour</p>
          <p className="font-bold">
            {Number(best?.revenue) > 0
              ? `${fmt(Number(best.revenue))} FCFA`
              : '—'}
          </p>
          {Number(best?.revenue) > 0 && (
            <p className="text-xs opacity-50 mt-0.5">{formatTooltip(best.day)}</p>
          )}
        </div>
        <div className="bg-base-200/50 rounded-lg p-3">
          <p className="text-xs opacity-50 mb-1">Jours actifs</p>
          <p className="font-bold">{daysActive} <span className="text-xs font-normal opacity-50">/ {series.length} jours</span></p>
        </div>
      </div>
    </div>
  );
}
