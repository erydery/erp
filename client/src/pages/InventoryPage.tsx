import { useEffect, useState, useMemo } from 'react';
import { Plus, TrendingUp, TrendingDown, RefreshCw, ChevronRight, Search } from 'lucide-react';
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
  const [products,  setProducts]  = useState<Product[]>([]);
  const [selected,  setSelected]  = useState<Product | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [form,      setForm]      = useState<MovementForm>(emptyForm);
  const [search,    setSearch]    = useState('');
  const [filter,    setFilter]    = useState<'all' | 'ok' | 'low' | 'out'>('all');

  async function loadProducts() {
    setIsLoading(true);
    try {
      const res = await inventoryService.listProducts();
      setProducts(res.products ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur chargement');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    if (!selected) { setMovements([]); return; }
    inventoryService.listMovements(selected.id)
      .then(r => setMovements(r.movements ?? []))
      .catch(() => setMovements([]));
  }, [selected]);

  async function handleMovement(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await inventoryService.addMovement({
        productId: selected.id,
        type:      form.type,
        quantity:  Number(form.quantity),
        reason:    form.reason   || undefined,
        reference: form.reference || undefined,
      });
      toast.success('Mouvement enregistré');
      setProducts(prev => prev.map(p => p.id === selected.id ? { ...p, stock: res.product.stock } : p));
      setSelected(prev => prev ? { ...prev, stock: res.product.stock } : null);
      setForm(emptyForm);
      setShowForm(false);
      inventoryService.listMovements(selected.id).then(r => setMovements(r.movements ?? []));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  const filtered = useMemo(() => products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === 'all' ? true :
      filter === 'ok'  ? p.stock >= 5 :
      filter === 'low' ? p.stock > 0 && p.stock < 5 :
      p.stock <= 0;
    return matchSearch && matchFilter;
  }), [products, search, filter]);

  const lowStock = products.filter(p => p.stock > 0 && p.stock < 5).length;
  const outStock = products.filter(p => p.stock <= 0).length;
  const fmt = (v: string | number) => Number(v).toLocaleString('fr-FR');

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <p className="text-xs opacity-50">Catalogue</p>
        <h1 className="text-2xl font-bold">Inventaire & Stock</h1>
      </div>

      {/* KPIs */}
      <div className="flex gap-4">
        <div className="card bg-base-100 shadow-sm flex-1 p-4">
          <p className="text-xs opacity-50 uppercase tracking-wide">Total produits</p>
          <p className="text-2xl font-bold mt-1">{products.length}</p>
        </div>
        <div className="card bg-warning/10 shadow-sm flex-1 p-4 cursor-pointer" onClick={() => setFilter('low')}>
          <p className="text-xs opacity-50 uppercase tracking-wide">Stock faible</p>
          <p className="text-2xl font-bold mt-1 text-warning">{lowStock}</p>
        </div>
        <div className="card bg-error/10 shadow-sm flex-1 p-4 cursor-pointer" onClick={() => setFilter('out')}>
          <p className="text-xs opacity-50 uppercase tracking-wide">Rupture</p>
          <p className="text-2xl font-bold mt-1 text-error">{outStock}</p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Liste produits */}
        <div className="col-span-2 card bg-base-100 shadow-sm flex flex-col overflow-hidden">
          {/* Recherche + filtres */}
          <div className="p-3 border-b border-base-200 flex flex-col gap-2">
            <label className="input input-bordered input-sm flex items-center gap-2">
              <Search size={13} className="opacity-40" />
              <input type="text" placeholder="Rechercher..." className="grow"
                value={search} onChange={e => setSearch(e.target.value)} />
            </label>
            <div className="flex gap-1">
              {(['all', 'ok', 'low', 'out'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`flex-1 btn btn-xs ${filter === f ? 'btn-primary' : 'btn-ghost opacity-60'}`}>
                  {f === 'all' ? 'Tous' : f === 'ok' ? 'OK' : f === 'low' ? 'Faible' : 'Rupture'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-y-auto flex-1 max-h-[420px]">
            {isLoading ? (
              <p className="text-center py-10 text-sm opacity-50">Chargement...</p>
            ) : filtered.length === 0 ? (
              <p className="text-center py-10 text-sm opacity-50">Aucun produit</p>
            ) : filtered.map(p => (
              <button key={p.id} onClick={() => setSelected(p)}
                className={`w-full flex items-center justify-between px-4 py-3 text-left border-b border-base-200 last:border-0 transition-colors
                  ${selected?.id === p.id ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-base-200'}`}>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <span className={`badge badge-xs mt-0.5 ${p.stock <= 0 ? 'badge-error' : p.stock < 5 ? 'badge-warning' : 'badge-success'}`}>
                    {p.stock <= 0 ? 'Rupture' : p.stock < 5 ? 'Stock faible' : 'En stock'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className={`text-lg font-bold ${p.stock <= 0 ? 'text-error' : p.stock < 5 ? 'text-warning' : ''}`}>
                    {p.stock}
                  </span>
                  <ChevronRight size={14} className="opacity-30" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Détail + mouvements */}
        <div className="col-span-3 flex flex-col gap-4">
          {selected ? (
            <>
              {/* Fiche produit */}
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
                <div className="flex gap-6 mt-3">
                  <div>
                    <p className="text-xs opacity-50">Stock actuel</p>
                    <p className={`text-2xl font-bold ${selected.stock <= 0 ? 'text-error' : selected.stock < 5 ? 'text-warning' : 'text-success'}`}>
                      {selected.stock}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs opacity-50">Prix de vente</p>
                    <p className="font-semibold">{fmt(selected.price)} FCFA</p>
                  </div>
                  {selected.cost && (
                    <div>
                      <p className="text-xs opacity-50">Coût d'achat</p>
                      <p className="font-semibold">{fmt(selected.cost)} FCFA</p>
                    </div>
                  )}
                  {selected.cost && (
                    <div>
                      <p className="text-xs opacity-50">Marge</p>
                      <p className="font-semibold text-success">
                        {(((Number(selected.price) - Number(selected.cost)) / Number(selected.price)) * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Historique mouvements */}
              <div className="card bg-base-100 shadow-sm overflow-hidden">
                <div className="p-3 border-b border-base-200 flex items-center justify-between">
                  <p className="text-sm font-semibold">Historique des mouvements</p>
                  <span className="badge badge-ghost badge-sm">{movements.length}</span>
                </div>
                {movements.length === 0 ? (
                  <p className="text-center py-10 text-sm opacity-50">Aucun mouvement enregistré</p>
                ) : (
                  <div className="overflow-y-auto max-h-64">
                    <table className="table table-sm">
                      <thead>
                        <tr><th>Type</th><th>Quantité</th><th>Raison</th><th>Référence</th><th>Date</th></tr>
                      </thead>
                      <tbody>
                        {movements.map(m => {
                          const cfg = TYPE_CONFIG[m.type as MovementType];
                          return (
                            <tr key={m.id} className="hover">
                              <td>
                                <span className={`flex items-center gap-1 font-medium text-xs ${cfg.color}`}>
                                  {cfg.icon}{cfg.label}
                                </span>
                              </td>
                              <td className={`font-bold ${m.quantity > 0 ? 'text-success' : 'text-error'}`}>
                                {m.quantity > 0 ? '+' : ''}{m.quantity}
                              </td>
                              <td className="opacity-70 text-xs">{m.reason ?? '—'}</td>
                              <td className="opacity-50 text-xs">{m.reference ?? '—'}</td>
                              <td className="opacity-50 text-xs">
                                {new Date(m.createdAt).toLocaleDateString('fr-FR')}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="card bg-base-100 shadow-sm flex-1 flex items-center justify-center h-48 border-2 border-dashed border-base-300">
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
            <p className="text-sm opacity-50 mb-4">
              {selected.name} — stock actuel : <strong>{selected.stock}</strong>
            </p>
            <form onSubmit={handleMovement} className="flex flex-col gap-3">
              {/* Type */}
              <div className="flex gap-3">
                {(['in', 'out', 'adjustment'] as MovementType[]).map(t => (
                  <label key={t}
                    className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-colors
                      ${form.type === t ? 'border-primary bg-primary/10' : 'border-base-300 hover:border-base-content/30'}`}>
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
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                  Annuler
                </button>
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
