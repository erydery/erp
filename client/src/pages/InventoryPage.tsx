import { useEffect, useState } from 'react';
import { Plus, TrendingUp, TrendingDown, RefreshCw, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { inventoryService, type StockMovement, type MovementType } from '../services/inventory.service';
import type { Product } from '../types';

const TYPE_CONFIG: Record<MovementType, { label: string; color: string; icon: React.ReactNode }> = {
  in:         { label: 'Entrée',     color: 'text-success', icon: <TrendingUp  size={14} /> },
  out:        { label: 'Sortie',     color: 'text-error',   icon: <TrendingDown size={14} /> },
  adjustment: { label: 'Ajustement', color: 'text-info',    icon: <RefreshCw   size={14} /> },
};

type MovementForm = { type: MovementType; quantity: string; reason: string; reference: string };
const emptyForm: MovementForm = { type: 'in', quantity: '', reason: '', reference: '' };

export function InventoryPage() {
  const [products, setProducts]       = useState<Product[]>([]);
  const [selected, setSelected]       = useState<Product | null>(null);
  const [movements, setMovements]     = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading]     = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [form, setForm]               = useState<MovementForm>(emptyForm);

  async function loadProducts() {
    setIsLoading(true);
    try {
      const res = await inventoryService.listProducts();
      setProducts(res.products);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setIsLoading(false);
    }
  }

  async function loadMovements(productId: string) {
    try {
      const res = await inventoryService.listMovements(productId);
      setMovements(res.movements);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (selected) loadMovements(selected.id);
    else setMovements([]);
  }, [selected]);

  async function handleMovement(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await inventoryService.addMovement({
        productId: selected.id,
        type:      form.type,
        quantity:  Number(form.quantity),
        reason:    form.reason || undefined,
        reference: form.reference || undefined,
      });
      toast.success('Mouvement enregistré');
      // Mettre à jour le stock localement
      setProducts(prev => prev.map(p => p.id === selected.id ? { ...p, stock: res.product.stock } : p));
      setSelected(prev => prev ? { ...prev, stock: res.product.stock } : null);
      setForm(emptyForm);
      setShowForm(false);
      loadMovements(selected.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  const lowStock  = products.filter(p => p.stock > 0 && p.stock < 5).length;
  const outStock  = products.filter(p => p.stock <= 0).length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs opacity-50">Catalogue</p>
        <h1 className="text-2xl font-bold">Inventaire & Stock</h1>
      </div>

      {/* KPI rapides */}
      <div className="flex gap-4">
        <div className="card bg-base-100 shadow-sm flex-1 p-4">
          <p className="text-xs opacity-50 uppercase tracking-wide">Total produits</p>
          <p className="text-2xl font-bold mt-1">{products.length}</p>
        </div>
        <div className="card bg-warning/10 shadow-sm flex-1 p-4">
          <p className="text-xs opacity-50 uppercase tracking-wide">Stock faible</p>
          <p className="text-2xl font-bold mt-1 text-warning">{lowStock}</p>
        </div>
        <div className="card bg-error/10 shadow-sm flex-1 p-4">
          <p className="text-xs opacity-50 uppercase tracking-wide">Rupture de stock</p>
          <p className="text-2xl font-bold mt-1 text-error">{outStock}</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Liste produits */}
        <div className="col-span-2 card bg-base-100 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-base-200">
            <p className="text-sm font-semibold">Produits</p>
          </div>
          <div className="overflow-y-auto max-h-[480px]">
            {isLoading ? (
              <p className="text-center py-8 text-sm opacity-50">Chargement...</p>
            ) : products.map(p => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={`w-full flex items-center justify-between px-4 py-3 text-left border-b border-base-200 last:border-0 transition-colors
                  ${selected?.id === p.id ? 'bg-primary/5' : 'hover:bg-base-200'}`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <span className={`badge badge-xs mt-0.5 ${p.stock <= 0 ? 'badge-error' : p.stock < 5 ? 'badge-warning' : 'badge-success'}`}>
                    {p.stock <= 0 ? 'Rupture' : p.stock < 5 ? 'Stock faible' : 'En stock'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-lg font-bold ${p.stock <= 0 ? 'text-error' : p.stock < 5 ? 'text-warning' : ''}`}>
                    {p.stock}
                  </span>
                  <ChevronRight size={14} className="opacity-30" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Détail produit + mouvements */}
        <div className="col-span-3 flex flex-col gap-4">
          {selected ? (
            <>
              <div className="card bg-base-100 shadow-sm p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-lg">{selected.name}</p>
                    <p className="text-sm opacity-50">{selected.description ?? 'Aucune description'}</p>
                  </div>
                  <button className="btn btn-primary btn-sm gap-2" onClick={() => setShowForm(true)}>
                    <Plus size={14} /> Mouvement
                  </button>
                </div>
                <div className="flex gap-6 mt-3 text-sm">
                  <div><p className="opacity-50 text-xs">Stock actuel</p><p className="font-bold text-lg">{selected.stock}</p></div>
                  <div><p className="opacity-50 text-xs">Prix</p><p className="font-semibold">{Number(selected.price).toLocaleString('fr-FR')} FCFA</p></div>
                  {selected.cost && <div><p className="opacity-50 text-xs">Coût</p><p className="font-semibold">{Number(selected.cost).toLocaleString('fr-FR')} FCFA</p></div>}
                </div>
              </div>

              {/* Historique mouvements */}
              <div className="card bg-base-100 shadow-sm overflow-hidden">
                <div className="p-3 border-b border-base-200">
                  <p className="text-sm font-semibold">Historique des mouvements</p>
                </div>
                {movements.length === 0 ? (
                  <p className="text-center py-8 text-sm opacity-50">Aucun mouvement enregistré</p>
                ) : (
                  <table className="table table-sm">
                    <thead><tr><th>Type</th><th>Quantité</th><th>Raison</th><th>Référence</th><th>Date</th></tr></thead>
                    <tbody>
                      {movements.map(m => {
                        const cfg = TYPE_CONFIG[m.type as MovementType];
                        return (
                          <tr key={m.id} className="hover">
                            <td><span className={`flex items-center gap-1 font-medium ${cfg.color}`}>{cfg.icon}{cfg.label}</span></td>
                            <td className={`font-bold ${m.quantity > 0 ? 'text-success' : 'text-error'}`}>
                              {m.quantity > 0 ? '+' : ''}{m.quantity}
                            </td>
                            <td className="opacity-70">{m.reason ?? '—'}</td>
                            <td className="opacity-50 text-xs">{m.reference ?? '—'}</td>
                            <td className="opacity-50 text-xs">{new Date(m.createdAt).toLocaleDateString('fr-FR')}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          ) : (
            <div className="card bg-base-100 shadow-sm flex items-center justify-center h-48">
              <p className="text-sm opacity-40">Sélectionnez un produit pour voir son stock</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal mouvement */}
      {showForm && selected && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-1">Nouveau mouvement</h3>
            <p className="text-sm opacity-50 mb-4">{selected.name} — stock actuel : {selected.stock}</p>
            <form onSubmit={handleMovement} className="flex flex-col gap-3">
              <div className="flex gap-3">
                {(['in', 'out', 'adjustment'] as MovementType[]).map(t => (
                  <label key={t} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors
                    ${form.type === t ? 'border-primary bg-primary/5' : 'border-base-200 hover:border-base-300'}`}>
                    <input type="radio" className="hidden" value={t} checked={form.type === t}
                      onChange={() => setForm({ ...form, type: t })} />
                    <span className={TYPE_CONFIG[t].color}>{TYPE_CONFIG[t].icon}</span>
                    <span className="text-sm font-medium">{TYPE_CONFIG[t].label}</span>
                  </label>
                ))}
              </div>
              <input className="input input-bordered" placeholder="Quantité *" type="number" min={1}
                value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required />
              <input className="input input-bordered" placeholder="Raison (ex: Achat fournisseur)"
                value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
              <input className="input input-bordered" placeholder="Référence (ex: BON-001)"
                value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} />
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setShowForm(false)} />
        </div>
      )}
    </div>
  );
}
