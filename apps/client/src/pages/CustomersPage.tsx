import { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import { customersService } from '../services/customers.service';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Customer } from '../types';

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '' });
  const [confirmId, setConfirmId] = useState<string | null>(null);
  async function load() {
    setIsLoading(true);
    try {
      const res = await customersService.list(search || undefined);
      setCustomers(res.customers);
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
      if (editing) {
        await customersService.update(editing.id, form);
        toast.success('Client mis à jour');
      } else {
        await customersService.create(form);
        toast.success('Client créé');
      }
      setShowForm(false);
      setEditing(null);
      setForm({ fullName: '', email: '', phone: '' });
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
      await customersService.delete(confirmId);
      toast.success('Client supprimé');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setConfirmId(null);
    }
  }

  function openEdit(c: Customer) {
    setEditing(c);
    setForm({ fullName: c.fullName, email: c.email ?? '', phone: c.phone ?? '' });
    setShowForm(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Ventes</p>
          <h1 className="text-2xl font-bold">Clients</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setForm({ fullName: '', email: '', phone: '' }); setShowForm(true); }}>
          <Plus size={16} /> Nouveau client
        </button>
      </div>

      {/* Recherche */}
      <label className="input input-bordered input-sm flex items-center gap-2 w-72">
        <Search size={14} className="opacity-40" />
        <input
          type="text"
          placeholder="Rechercher..."
          className="grow"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {/* Table */}
      <div className="card bg-base-100 shadow-sm overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Nom</th><th>Email</th><th>Téléphone</th><th>Ajouté le</th><th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="text-center py-8 opacity-50">Chargement...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-8 opacity-50">Aucun client</td></tr>
            ) : customers.map((c) => (
              <tr key={c.id} className="hover">
                <td className="font-medium">{c.fullName}</td>
                <td className="opacity-70">{c.email ?? '—'}</td>
                <td className="opacity-70">{c.phone ?? '—'}</td>
                <td className="opacity-50 text-xs">{new Date(c.createdAt).toLocaleDateString('fr-FR')}</td>
                <td>
                  <div className="flex gap-2 justify-end">
                    <button className="btn btn-ghost btn-xs" onClick={() => openEdit(c)}><Pencil size={14} /></button>
                    <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(c.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal formulaire */}
      {showForm && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">{editing ? 'Modifier le client' : 'Nouveau client'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input className="input input-bordered" placeholder="Nom complet *" value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })} required minLength={2} />
              <input className="input input-bordered" placeholder="Email" type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="input input-bordered" placeholder="Téléphone" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Mettre à jour' : 'Créer'}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setShowForm(false)} />
        </div>
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Supprimer le client"
        message="Cette action est irréversible. Le client sera définitivement supprimé."
        confirmLabel="Supprimer"
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
