import { useEffect, useState } from 'react';
import { Search, Plus, Trash2, Pencil, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { productsService } from '../services/products.service';
import type { Product } from '../types';

type Form = { name: string; description: string; price: string; cost: string; stock: string };
const emptyForm: Form = { name: '', description: '', price: '', cost: '', stock: '0' };

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);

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

  useEffect(() => { load(); }, [search]);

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
    if (!confirm('Supprimer ce produit ?')) return;
    try {
      await productsService.delete(id);
      toast.success('Produit supprimé');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    }
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({ name: p.name, description: p.description ?? '', price: p.price, cost: p.cost ?? '', stock: String(p.stock) });
    setShowForm(true);
  }

  const fmt = (v: string) => Number(v).toLocaleString('fr-FR');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Catalogue</p>
          <h1 className="text-2xl font-bold">Produits & Services</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(true); }}>
          <Plus size={16} /> Nouveau produit
        </button>
      </div>

      <label className="input input-bordered input-sm flex items-center gap-2 w-72">
        <Search size={14} className="opacity-40" />
        <input type="text" placeholder="Rechercher..." className="grow"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>

      <div className="card bg-base-100 shadow-sm overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr><th>Nom</th><th>Prix</th><th>Coût</th><th>Marge</th><th>Stock</th><th>Statut</th><th></th></tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={7} className="text-center py-8 opacity-50">Chargement...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-8 opacity-50">
                <Package size={32} className="mx-auto mb-2 opacity-30" />
                Aucun produit
              </td></tr>
            ) : products.map((p) => {
              const margin = p.cost ? (((Number(p.price) - Number(p.cost)) / Number(p.price)) * 100).toFixed(1) : null;
              return (
                <tr key={p.id} className="hover">
                  <td>
                    <p className="font-medium">{p.name}</p>
                    {p.description && <p className="text-xs opacity-50 truncate max-w-48">{p.description}</p>}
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
                    <div className="flex gap-2 justify-end">
                      <button className="btn btn-ghost btn-xs" onClick={() => openEdit(p)}><Pencil size={14} /></button>
                      <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">{editing ? 'Modifier le produit' : 'Nouveau produit'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input className="input input-bordered" placeholder="Nom *" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <textarea className="textarea textarea-bordered" placeholder="Description" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
              <div className="grid grid-cols-2 gap-3">
                <input className="input input-bordered" placeholder="Prix de vente *" type="number" step="0.01" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} required min={0} />
                <input className="input input-bordered" placeholder="Coût d'achat" type="number" step="0.01" value={form.cost}
                  onChange={(e) => setForm({ ...form, cost: e.target.value })} min={0} />
              </div>
              <input className="input input-bordered" placeholder="Stock" type="number" value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })} min={0} />
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Mettre à jour' : 'Créer'}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setShowForm(false)} />
        </div>
      )}
    </div>
  );
}
