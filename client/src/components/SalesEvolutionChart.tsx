import { useMemo, useState } from 'react';
import type { SalesByDay, StatsPeriod } from '../services/stats.service';

type Props = {
  data: SalesByDay[];
  period: StatsPeriod;
};

const fmt = (v: number) => v.toLocaleString('fr-FR');

/** Clé locale YYYY-MM-DD (évite le décalage UTC de toISOString). */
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
    case 'week':    d.setDate(d.getDate() - 7);   break;
    case 'month':   d.setMonth(d.getMonth() - 1); break;
    case 'quarter': d.setMonth(d.getMonth() - 3); break;
    case 'year':    d.setFullYear(d.getFullYear() - 1); break;
  }
  return d;
}

function fillDays(data: SalesByDay[], period: StatsPeriod): SalesByDay[] {
  const byDay = new Map(data.map(d => [d.day.slice(0, 10), d]));
  const from = periodStart(period);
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
  if (value <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  const n = value / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * pow;
}

function formatAxis(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)} M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)} k`;
  return String(Math.round(v));
}

function formatDayLabel(day: string, period: StatsPeriod): string {
  const d = new Date(day + 'T12:00:00');
  if (period === 'year') {
    return d.toLocaleDateString('fr-FR', { month: 'short' });
  }
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function formatFullDay(day: string): string {
  return new Date(day + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'short', day: 'numeric', month: 'long',
  });
}

export function SalesEvolutionChart({ data, period }: Props) {
  const [hovered, setHovered] = useState<number | null>(null);

  const series = useMemo(() => fillDays(data, period), [data, period]);

  const revenues = series.map(d => Number(d.revenue));
  const rawMax = Math.max(...revenues, 1);
  const maxRevenue = niceMax(rawMax);
  const totalRevenue = revenues.reduce((s, v) => s + v, 0);
  const bestIdx = revenues.indexOf(Math.max(...revenues));
  const best = series[bestIdx];
  const daysWithSales = series.filter(d => Number(d.revenue) > 0).length;

  const yTicks = [1, 0.75, 0.5, 0.25, 0].map(t => t * maxRevenue);
  const labelStep = Math.max(1, Math.ceil(series.length / 7));
  const barMinWidth = series.length > 90 ? 6 : series.length > 45 ? 10 : 16;

  const CHART_H = 200;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-base-content/50">
        Chiffre d&apos;affaires quotidien — hauteur de barre = montant du jour, survol pour le détail
      </p>

      <div className="flex gap-3">
        {/* Axe Y */}
        <div className="flex flex-col shrink-0 w-14">
          <p className="text-[10px] font-medium text-base-content/40 uppercase tracking-wide mb-1 text-right">
            FCFA
          </p>
          <div className="relative flex-1" style={{ height: CHART_H }}>
            {yTicks.map(v => {
              const pct = (v / maxRevenue) * 100;
              return (
                <span
                  key={v}
                  className="absolute right-0 text-[11px] text-base-content/55 tabular-nums -translate-y-1/2"
                  style={{ bottom: `${pct}%` }}
                >
                  {formatAxis(v)}
                </span>
              );
            })}
          </div>
        </div>

        {/* Zone graphique */}
        <div className="flex-1 min-w-0">
          <div
            className="relative overflow-x-auto rounded-lg border border-base-300/60 bg-base-200/30"
            style={{ height: CHART_H }}
          >
            {/* Grilles horizontales */}
            {yTicks.map(v => (
              <div
                key={v}
                className="absolute left-0 right-0 border-t border-base-content/10 pointer-events-none"
                style={{ bottom: `${(v / maxRevenue) * 100}%` }}
              />
            ))}

            {/* Barres */}
            <div className="absolute inset-0 flex items-end gap-px px-2 pb-0">
              {series.map((d, i) => {
                const rev = Number(d.revenue);
                const pct = (rev / maxRevenue) * 100;
                const h = rev > 0 ? Math.max(pct, 1.5) : 0;
                const active = hovered === i;
                const showLabel = i === 0 || i === series.length - 1 || i % labelStep === 0;

                return (
                  <div
                    key={d.day}
                    className="relative flex flex-col items-center justify-end h-full group"
                    style={{ minWidth: barMinWidth, flex: '1 0 auto' }}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {active && (
                      <div className="absolute bottom-full mb-2 z-20 bg-base-300 text-base-content text-xs px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap pointer-events-none">
                        <p className="font-semibold">{formatFullDay(d.day)}</p>
                        <p>{fmt(rev)} FCFA · {d.orders} commande{Number(d.orders) > 1 ? 's' : ''}</p>
                      </div>
                    )}

                    {rev > 0 && (
                      <div
                        className={`w-full rounded-t transition-all duration-150 ${
                          active ? 'bg-primary shadow-md' : 'bg-primary/70 group-hover:bg-primary'
                        }`}
                        style={{ height: `${h}%` }}
                      />
                    )}

                    {rev === 0 && (
                      <div className="w-full h-px bg-base-content/10" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Axe X */}
          <div className="flex gap-px px-2 mt-1.5 overflow-x-auto">
            {series.map((d, i) => {
              const showLabel = i === 0 || i === series.length - 1 || i % labelStep === 0;
              return (
                <div
                  key={d.day}
                  className="text-center shrink-0"
                  style={{ minWidth: barMinWidth, flex: '1 0 auto' }}
                >
                  {showLabel && (
                    <span className="text-[10px] text-base-content/50 whitespace-nowrap">
                      {formatDayLabel(d.day, period)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-base-content/40 text-center mt-1 uppercase tracking-wide">
            Date
          </p>
        </div>
      </div>

      {/* Légende + résumé */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-base-300/50 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
          <span className="text-base-content/60">CA journalier</span>
        </div>
        <span className="text-base-content/60">
          Total : <strong className="text-base-content">{fmt(totalRevenue)} FCFA</strong>
        </span>
        {Number(best.revenue) > 0 && (
          <span className="text-base-content/60">
            Pic :{' '}
            <strong className="text-base-content">
              {formatFullDay(best.day)} — {fmt(Number(best.revenue))} FCFA
            </strong>
          </span>
        )}
        <span className="text-base-content/60">
          {daysWithSales} jour{daysWithSales > 1 ? 's' : ''} actif{daysWithSales > 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
