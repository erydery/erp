import { useEffect, useState, useMemo } from 'react';
import { Eye, ShoppingBag, Search, X, Package, User, Calendar, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersService } from '../services/orders.service';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Order, OrderStatus, OrderItem, Customer, Product } from '../types';

type OrderRow = { order: Order; customer: { id: string; fullName: string } };
type OrderDetail = {
  order: Order;
  customer: Customer;
  items: { item: OrderItem; product: { id: string; name: string } }[];
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending:   'En attente',
  confirmed: 'Confirmée',
  shipped:   'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending:   'badge-warning',
  confirmed: 'badge-info',
  shipped:   'badge-primary',
  delivered: 'badge-success',
  cancelled: 'badge-error',
};

const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];

const fmt = (v: string | number) => Number(v).toLocaleString('fr-FR');

export function OrdersPage() {
  const [orders,     setOrders]     = useState<OrderRow[]>([]);
  const [detail,     setDetail]     = useState<OrderDetail | null>(null);
  const [isLoading,  setIsLoading]  = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search,     setSearch]     = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const [cancelId,   setCancelId]   = useState<string | null>(null);

  async function load() {
    setIsLoading(true);
    try {
      const res = await ordersService.list();
      setOrders(res.orders);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function openDetail(id: string) {
    setDetailLoading(true);
    try {
      const res = await ordersService.get(id);
      setDetail(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleStatusChange(id: string, status: OrderStatus) {
    if (status === 'cancelled') { setCancelId(id); return; }
    try {
      await ordersService.updateStatus(id, status);
      toast.success('Statut mis à jour');
      load();
      if (detail?.order.id === id) openDetail(id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  async function doCancel() {
    if (!cancelId) return;
    try {
      await ordersService.updateStatus(cancelId, 'cancelled');
      toast.success('Commande annulée');
      load();
      if (detail?.order.id === cancelId) openDetail(cancelId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setCancelId(null);
    }
  }

  // KPIs
  const kpis = useMemo(() => {
    const total    = orders.reduce((s, { order }) => s + Number(order.totalAmount), 0);
    const byStatus = Object.fromEntries(
      (Object.keys(STATUS_LABELS) as OrderStatus[]).map(s => [
        s, orders.filter(({ order }) => order.status === s).length,
      ])
    ) as Record<OrderStatus, number>;
    return { total, count: orders.length, byStatus };
  }, [orders]);

  // Filtrage
  const filtered = useMemo(() => orders.filter(({ order, customer }) => {
    const matchStatus = filterStatus === 'all' || order.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch = !q
      || customer.fullName.toLowerCase().includes(q)
      || order.id.includes(q);
    return matchStatus && matchSearch;
  }), [orders, filterStatus, search]);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <p className="text-xs opacity-50">Ventes</p>
        <h1 className="text-2xl font-bold">Commandes</h1>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card bg-base-100 shadow-sm p-4 col-span-1">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={16} className="text-primary" />
            <p className="text-xs opacity-50 uppercase tracking-wide">CA total</p>
          </div>
          <p className="text-2xl font-bold">{fmt(kpis.total)}</p>
          <p className="text-xs opacity-40 mt-0.5">FCFA · {kpis.count} commandes</p>
        </div>

        <div className="card bg-base-100 shadow-sm p-4 col-span-2">
          <p className="text-xs opacity-50 uppercase tracking-wide mb-3">Répartition par statut</p>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map(s => (
              <button key={s} onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border
                  ${filterStatus === s ? 'border-primary bg-primary/10 text-primary' : 'border-base-300 hover:border-primary/50'}`}>
                <span className={`badge badge-xs ${STATUS_BADGE[s]}`} />
                {STATUS_LABELS[s]}
                <span className="font-bold">{kpis.byStatus[s]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        {/* ── Table ── */}
        <div className={`flex flex-col gap-3 flex-1 min-w-0 transition-all ${detail ? 'hidden lg:flex' : ''}`}>
          {/* Barre recherche + filtre */}
          <div className="flex items-center gap-3">
            <label className="input input-bordered input-sm flex items-center gap-2 flex-1 max-w-sm">
              <Search size={14} className="opacity-40" />
              <input type="text" placeholder="Rechercher par client, ID..." className="grow"
                value={search} onChange={e => setSearch(e.target.value)} />
            </label>
            {filterStatus !== 'all' && (
              <button className="btn btn-ghost btn-sm gap-1 opacity-70" onClick={() => setFilterStatus('all')}>
                <X size={13} /> Effacer filtre
              </button>
            )}
            <p className="text-xs opacity-50 ml-auto">{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</p>
          </div>

          <div className="card bg-base-100 shadow-sm overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Articles</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j}><div className="h-4 bg-base-200 rounded animate-pulse" /></td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 opacity-50">
                      <ShoppingBag size={32} className="mx-auto mb-2 opacity-30" />
                      {search || filterStatus !== 'all' ? 'Aucune commande ne correspond' : 'Aucune commande'}
                    </td>
                  </tr>
                ) : filtered.map(({ order, customer }) => (
                  <tr key={order.id}
                    className={`hover cursor-pointer ${detail?.order.id === order.id ? 'bg-primary/5' : ''}`}
                    onClick={() => openDetail(order.id)}>
                    <td>
                      <span className="font-mono text-xs bg-base-200 px-2 py-0.5 rounded">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                    </td>
                    <td className="font-medium">{customer.fullName}</td>
                    <td className="opacity-60 text-xs">—</td>
                    <td className="font-semibold">{fmt(order.totalAmount)} <span className="text-xs opacity-50">FCFA</span></td>
                    <td onClick={e => e.stopPropagation()}>
                      <select
                        className={`select select-xs rounded-full font-semibold border-0 ${STATUS_BADGE[order.status]}`}
                        value={order.status}
                        onChange={e => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      >
                        {(Object.keys(STATUS_LABELS) as OrderStatus[]).map(s => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-xs opacity-50">
                      {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-xs btn-circle" onClick={e => { e.stopPropagation(); openDetail(order.id); }}>
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Panneau détail ── */}
        {detail && (
          <div className="w-full lg:w-96 shrink-0 flex flex-col gap-3">
            <div className="card bg-base-100 shadow-sm overflow-hidden">
              {/* Header détail */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-base-200">
                <div>
                  <p className="font-mono text-xs opacity-50">
                    #{detail.order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <p className="font-semibold text-sm mt-0.5">Détail de la commande</p>
                </div>
                <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setDetail(null)}>
                  <X size={16} />
                </button>
              </div>

              {detailLoading ? (
                <div className="p-6 flex flex-col gap-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-8 bg-base-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-0">
                  {/* Client */}
                  <div className="px-4 py-3 border-b border-base-200">
                    <p className="text-xs opacity-50 uppercase tracking-wide mb-2 flex items-center gap-1">
                      <User size={12} /> Client
                    </p>
                    <p className="font-semibold text-sm">{detail.customer.fullName}</p>
                    {detail.customer.email && <p className="text-xs opacity-60">{detail.customer.email}</p>}
                    {detail.customer.phone && <p className="text-xs opacity-60">{detail.customer.phone}</p>}
                  </div>

                  {/* Dates + statut */}
                  <div className="px-4 py-3 border-b border-base-200 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs opacity-60">
                      <Calendar size={13} />
                      {new Date(detail.order.createdAt).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </div>
                    <span className={`badge badge-sm !px-3 font-semibold ${STATUS_BADGE[detail.order.status]}`}>
                      {STATUS_LABELS[detail.order.status]}
                    </span>
                  </div>

                  {/* Progression statut */}
                  {detail.order.status !== 'cancelled' && (
                    <div className="px-4 py-3 border-b border-base-200">
                      <p className="text-xs opacity-50 uppercase tracking-wide mb-3">Progression</p>
                      <div className="flex items-center gap-1">
                        {STATUS_FLOW.map((s, i) => {
                          const currentIdx = STATUS_FLOW.indexOf(detail.order.status as OrderStatus);
                          const done = i <= currentIdx;
                          return (
                            <div key={s} className="flex items-center flex-1">
                              <div className={`flex flex-col items-center gap-1 flex-1`}>
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-colors
                                  ${done ? 'bg-primary text-primary-content' : 'bg-base-300 opacity-50'}`}>
                                  {i + 1}
                                </div>
                                <p className={`text-[10px] text-center leading-tight ${done ? 'text-primary font-medium' : 'opacity-40'}`}>
                                  {STATUS_LABELS[s]}
                                </p>
                              </div>
                              {i < STATUS_FLOW.length - 1 && (
                                <div className={`h-px flex-1 mb-4 transition-colors ${i < currentIdx ? 'bg-primary' : 'bg-base-300'}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Articles */}
                  <div className="px-4 py-3 border-b border-base-200">
                    <p className="text-xs opacity-50 uppercase tracking-wide mb-3 flex items-center gap-1">
                      <Package size={12} /> Articles ({detail.items.length})
                    </p>
                    <div className="flex flex-col gap-2">
                      {detail.items.map(({ item, product }) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded bg-base-200 flex items-center justify-center shrink-0">
                              <Package size={13} className="opacity-40" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-xs">{product.name}</p>
                              <p className="text-xs opacity-50">× {item.quantity} · {fmt(item.unitPrice)} FCFA/u</p>
                            </div>
                          </div>
                          <p className="font-semibold text-xs shrink-0 ml-2">
                            {fmt(Number(item.unitPrice) * item.quantity)} FCFA
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="px-4 py-3 border-b border-base-200">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold">Total</p>
                      <p className="text-lg font-bold">{fmt(detail.order.totalAmount)} <span className="text-xs opacity-50">FCFA</span></p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-4 py-3 flex flex-col gap-2">
                    <p className="text-xs opacity-50 uppercase tracking-wide mb-1">Actions</p>

                    {/* Avancer au prochain statut */}
                    {(() => {
                      const idx = STATUS_FLOW.indexOf(detail.order.status as OrderStatus);
                      const next = STATUS_FLOW[idx + 1];
                      if (!next) return null;
                      return (
                        <button
                          className="btn btn-primary btn-sm w-full"
                          onClick={() => handleStatusChange(detail.order.id, next)}
                        >
                          Passer à : {STATUS_LABELS[next]}
                        </button>
                      );
                    })()}

                    {/* Annuler */}
                    {detail.order.status !== 'cancelled' && detail.order.status !== 'delivered' && (
                      <button
                        className="btn btn-ghost btn-sm w-full text-error hover:bg-error/10"
                        onClick={() => handleStatusChange(detail.order.id, 'cancelled')}
                      >
                        Annuler la commande
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={cancelId !== null}
        title="Annuler la commande"
        message="Cette action est irréversible. La commande passera au statut Annulée."
        confirmLabel="Annuler la commande"
        variant="warning"
        onConfirm={doCancel}
        onCancel={() => setCancelId(null)}
      />
    </div>
  );
}
