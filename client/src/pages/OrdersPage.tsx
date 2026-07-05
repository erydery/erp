import { useEffect, useState } from 'react';
import { Eye, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersService } from '../services/orders.service';
import type { Order, OrderStatus } from '../types';

type OrderRow = { order: Order; customer: { id: string; fullName: string } };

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

export function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);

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

  async function handleStatusChange(id: string, status: OrderStatus) {
    try {
      await ordersService.updateStatus(id, status);
      toast.success('Statut mis à jour');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  const fmt = (v: string) => Number(v).toLocaleString('fr-FR');

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs opacity-50">Ventes</p>
        <h1 className="text-2xl font-bold">Commandes</h1>
      </div>

      <div className="card bg-base-100 shadow-sm overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr><th>#</th><th>Client</th><th>Montant</th><th>Statut</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 opacity-50">Chargement...</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 opacity-50">
                <ShoppingBag size={32} className="mx-auto mb-2 opacity-30" />
                Aucune commande
              </td></tr>
            ) : orders.map(({ order, customer }) => (
              <tr key={order.id} className="hover">
                <td className="font-mono text-xs opacity-50">{order.id.slice(0, 8)}…</td>
                <td className="font-medium">{customer.fullName}</td>
                <td className="font-semibold">{fmt(order.totalAmount)} FCFA</td>
                <td>
                  <select
                    className={`select select-xs border-0 font-medium badge ${STATUS_BADGE[order.status]}`}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                  >
                    {(Object.keys(STATUS_LABELS) as OrderStatus[]).map(s => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="opacity-50 text-xs">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</td>
                <td>
                  <button className="btn btn-ghost btn-xs" onClick={() => setSelected(order.id)}>
                    <Eye size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
