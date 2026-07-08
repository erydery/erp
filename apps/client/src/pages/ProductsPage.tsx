import { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Trash2, Pencil, Package, TrendingUp, AlertTriangle, Percent, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsService } from '../services/products.service';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Product } from '../types';

type Form = { name: string; description: string; price: string; cost: string; stock: string };
const emptyForm: Form = { name: '', description: '', price: '', cost: '', stock: '0' };

const fmt = (v: string | number) => Number(v).toLocaleString('fr-FR');

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

// Ton déterministe basé sur l'id, pour que chaque produit garde toujours la même couleur d'avatar
const AVATAR_TONES = [
  'bg-primary/10 text-primary',
  'bg-secondary/10 text-secondary',
  'bg-accent/10 text-accent',
  'bg-info/10 text-info',
  'bg-success/10 text-success',
  'bg-warning/10 text-warning',
];
function toneFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

function StatCard({
  icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  tone: string;
}) {
  return (
    <div className="rounded-2xl border border-base-200 bg-base-100 p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide opacity-50">{label}</p>
          <p className="mt-1 text-2xl font-bold leading-none">{value}</p>
          {sub && <p className="mt-1.5 text-xs opacity-50">{sub}</p>}
        </div>
        <div className={`rounded-xl p-2.5 ${tone}`}>{icon}</div>
      </div>
    </div>
  );
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function load() {
    setIsLoading(true);
    try {
      const res = await productsService.list(search || undefined);
      setProducts(res.products);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [search]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const lowStock = products.filter((p) => p.stock > 0 && p.stock < 5).length;
    const outOfStock = products.filter((p) => p.stock <= 0).length;
    const stockValue = products.reduce((sum, p) => sum + Number(p.price) * p.stock, 0);
    const withCost = products.filter((p) => p.cost && Number(p.price) > 0);
    const avgMargin = withCost.length
      ? withCost.reduce((sum, p) => sum + ((Number(p.price) - Number(p.cost)) / Number(p.price)) * 100, 0) / withCost.length
      : null;
    return { total, active, lowStock, outOfStock, stockValue, avgMargin, withCostCount: withCost.length };
  }, [products]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        price: Number(form.price),
        cost: form.cost ? Number(form.cost) : undefined,
        stock: Number(form.stock),
      };
      if (editing) {
        await productsService.update(editing.id, payload);
        toast.success('Produit mis à jour');
      } else {
        await productsService.create(payload);
        toast.success('Produit créé');
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  async function handleDelete(id: string) {
    setConfirmId(id);
  }

  async function doDelete() {
    if (!confirmId) return;
    try {
      await productsService.delete(confirmId);
      toast.success('Produit supprimé');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setConfirmId(null);
    }
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, description: p.description ?? '', price: p.price, cost: p.cost ?? '', stock: String(p.stock) });
    setShowForm(true);
  }

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  const marginPreview = (() => {
    const price = Number(form.price);
    const cost = Number(form.cost);
    if (!price || !cost) return null;
    return (((price - cost) / price) * 100).toFixed(1);
  })();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Catalogue</p>
          <h1 className="text-2xl font-bold">Produits & Services</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={openCreate}>
          <Plus size={16} /> Nouveau produit
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Package size={18} />}
          label="Produits"
          value={String(stats.total)}
          sub={`${stats.active} actif${stats.active > 1 ? 's' : ''}`}
          tone="bg-primary/10 text-primary"
        />
        <StatCard
          icon={<TrendingUp size={18} />}
          label="Valeur du stock"
          value={`${fmt(stats.stockValue)} FCFA`}
          sub="prix de vente × stock"
          tone="bg-success/10 text-success"
        />
        <StatCard
          icon={<AlertTriangle size={18} />}
          label="Stock faible"
          value={String(stats.lowStock)}
          sub={stats.outOfStock > 0 ? `${stats.outOfStock} en rupture` : 'aucune rupture'}
          tone="bg-warning/10 text-warning"
        />
        <StatCard
          icon={<Percent size={18} />}
          label="Marge moyenne"
          value={stats.avgMargin !== null ? `${stats.avgMargin.toFixed(1)}%` : '—'}
          sub={`${stats.withCostCount}/${stats.total} avec coût renseigné`}
          tone="bg-info/10 text-info"
        />
      </div>

      {(stats.lowStock > 0 || stats.outOfStock > 0) && (
        <div role="alert" className="alert bg-warning/10 border border-warning/30 text-sm py-2.5">
          <AlertTriangle size={16} className="text-warning" />
          <span>
            {stats.outOfStock > 0 && <span className="font-medium">{stats.outOfStock} produit(s) en rupture</span>}
            {stats.outOfStock > 0 && stats.lowStock > 0 && ' · '}
            {stats.lowStock > 0 && <span className="font-medium">{stats.lowStock} en stock faible</span>}
            {' '}— pensez à réapprovisionner.
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <label className="input input-bordered input-sm flex items-center gap-2 w-72">
          <Search size={14} className="opacity-40" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            className="grow"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {!isLoading && <p className="text-xs opacity-50">{products.length} résultat{products.length > 1 ? 's' : ''}</p>}
      </div>

      <div className="rounded-2xl border border-base-200 bg-base-100 shadow-sm overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr className="bg-base-200/40 text-[11px] uppercase tracking-wide opacity-60">
              <th>Produit</th>
              <th>Prix</th>
              <th>Coût</th>
              <th>Marge</th>
              <th>Stock</th>
              <th>Statut</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <td key={j}>
                      <div className="skeleton h-4 w-full max-w-32" />
                    </td>
                  ))}
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-14">
                  <div className="flex flex-col items-center gap-3">
                    <div className="rounded-full bg-base-200 p-3">
                      <Package size={24} className="opacity-40" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium opacity-70">Aucun produit</p>
                      <p className="text-xs opacity-50">{search ? 'Aucun résultat pour cette recherche' : 'Commencez par ajouter votre premier produit'}</p>
                    </div>
                    {!search && (
                      <button className="btn btn-primary btn-sm gap-2 mt-1" onClick={openCreate}>
                        <Plus size={14} /> Nouveau produit
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const margin = p.cost ? (((Number(p.price) - Number(p.cost)) / Number(p.price)) * 100).toFixed(1) : null;
                return (
                  <tr key={p.id} className="hover:bg-base-200/40 transition-colors">
                    <td>
                      <div className="flex items-center gap-3 py-1">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${toneFor(p.id)}`}>
                          {initials(p.name) || <Package size={14} />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium leading-tight">{p.name}</p>
                          {p.description && <p className="text-xs opacity-50 truncate max-w-48">{p.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold">{fmt(p.price)} FCFA</td>
                    <td className="opacity-70">{p.cost ? `${fmt(p.cost)} FCFA` : '—'}</td>
                    <td>{margin ? <span className="text-success font-medium">{margin}%</span> : '—'}</td>
                    <td>
                      <span className={`badge badge-sm ${p.stock <= 0 ? 'badge-error' : p.stock < 5 ? 'badge-warning' : 'badge-success'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-sm ${p.isActive ? 'badge-success' : 'badge-ghost'}`}>
                        {p.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-1 justify-end">
                        <button className="btn btn-ghost btn-xs" onClick={() => openEdit(p)}>
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(p.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Package size={18} />
                </div>
                <h3 className="font-bold text-lg">{editing ? 'Modifier le produit' : 'Nouveau produit'}</h3>
              </div>
              <button type="button" className="btn btn-ghost btn-sm btn-circle" onClick={() => setShowForm(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                className="input input-bordered"
                placeholder="Nom *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <textarea
                className="textarea textarea-bordered"
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input
                    className="input input-bordered w-full"
                    placeholder="Prix de vente *"
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                    min={0}
                  />
                </div>
                <div>
                  <input
                    className="input input-bordered w-full"
                    placeholder="Coût d'achat"
                    type="number"
                    step="0.01"
                    value={form.cost}
                    onChange={(e) => setForm({ ...form, cost: e.target.value })}
                    min={0}
                  />
                </div>
              </div>
              {marginPreview && (
                <p className="text-xs -mt-1.5 pl-1">
                  Marge estimée : <span className="text-success font-medium">{marginPreview}%</span>
                </p>
              )}
              <input
                className="input input-bordered"
                placeholder="Stock"
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                min={0}
              />
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary">
                  {editing ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setShowForm(false)} />
        </div>
      )}
    </div>
  );
}