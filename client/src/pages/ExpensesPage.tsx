import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  expensesService,
  CATEGORY_LABELS,
  type Expense,
  type ExpenseCategory,
  type ExpenseSummary,
} from '../services/expenses.service';
import { ConfirmDialog } from '../components/ConfirmDialog';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as ExpenseCategory[];

type Form = { label: string; amount: string; category: ExpenseCategory; description: string; date: string };
const emptyForm = (): Form => ({
  label: '', amount: '', category: 'other', description: '',
  date: new Date().toISOString().slice(0, 10),
});

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  supplies:    'bg-blue-400',
  salaries:    'bg-purple-400',
  rent:        'bg-orange-400',
  utilities:   'bg-yellow-400',
  marketing:   'bg-pink-400',
  transport:   'bg-cyan-400',
  maintenance: 'bg-red-400',
  other:       'bg-gray-400',
};

export function ExpensesPage() {
  const [expenses,  setExpenses]  = useState<Expense[]>([]);
  const [summary,   setSummary]   = useState<ExpenseSummary[]>([]);
  const [total,     setTotal]     = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [editing,   setEditing]   = useState<Expense | null>(null);
  const [form,      setForm]      = useState<Form>(emptyForm());
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<ExpenseCategory | ''>('');

  async function load() {
    setIsLoading(true);
    try {
      const [listRes, summaryRes] = await Promise.all([
        expensesService.list(filterCat ? { category: filterCat } : undefined),
        expensesService.summary(),
      ]);
      setExpenses(listRes.expenses);
      setTotal(listRes.total);
      setSummary(summaryRes.summary);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { load(); }, [filterCat]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        label:       form.label,
        amount:      Number(form.amount),
        category:    form.category,
        description: form.description || undefined,
        date:        new Date(form.date).toISOString(),
      };
      if (editing) {
        await expensesService.update(editing.id, payload);
        toast.success('Dépense mise à jour');
      } else {
        await expensesService.create(payload);
        toast.success('Dépense enregistrée');
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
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
      await expensesService.delete(confirmId);
      toast.success('Dépense supprimée');
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setConfirmId(null);
    }
  }

  function openEdit(e: Expense) {
    setEditing(e);
    setForm({
      label:       e.label,
      amount:      e.amount,
      category:    e.category,
      description: e.description ?? '',
      date:        e.date.slice(0, 10),
    });
    setShowForm(true);
  }

  const fmt = (v: string | number) => Number(v).toLocaleString('fr-FR');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Finances</p>
          <h1 className="text-2xl font-bold">Dépenses</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={() => { setEditing(null); setForm(emptyForm()); setShowForm(true); }}>
          <Plus size={16} /> Nouvelle dépense
        </button>
      </div>

      {/* KPI total + résumé par catégorie */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card bg-base-100 shadow-sm p-4 col-span-1">
          <p className="text-xs opacity-50 uppercase tracking-wide">Total {filterCat ? CATEGORY_LABELS[filterCat] : 'toutes catégories'}</p>
          <p className="text-2xl font-bold mt-1">{fmt(total)}</p>
          <p className="text-xs opacity-40 mt-0.5">FCFA</p>
        </div>
        <div className="card bg-base-100 shadow-sm p-4 col-span-3">
          <p className="text-xs opacity-50 uppercase tracking-wide mb-2">Répartition par catégorie</p>
          <div className="flex flex-wrap gap-2">
            {summary.map(s => (
              <div key={s.category} className="flex items-center gap-1.5 text-xs">
                <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[s.category]}`} />
                <span className="opacity-70">{CATEGORY_LABELS[s.category]}</span>
                <span className="font-semibold">{fmt(s.total)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filtre catégorie */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterCat('')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterCat === '' ? 'bg-primary text-primary-content' : 'bg-base-100 opacity-60 hover:opacity-100'}`}>
          Tout
        </button>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilterCat(c)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${filterCat === c ? 'bg-primary text-primary-content' : 'bg-base-100 opacity-60 hover:opacity-100'}`}>
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card bg-base-100 shadow-sm overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr><th>Libellé</th><th>Catégorie</th><th>Montant</th><th>Description</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="text-center py-8 opacity-50">Chargement...</td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 opacity-50">
                <TrendingDown size={32} className="mx-auto mb-2 opacity-30" />
                Aucune dépense enregistrée
              </td></tr>
            ) : expenses.map(e => (
              <tr key={e.id} className="hover">
                <td className="font-medium">{e.label}</td>
                <td>
                  <span className="flex items-center gap-1.5 text-xs">
                    <span className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[e.category]}`} />
                    {CATEGORY_LABELS[e.category]}
                  </span>
                </td>
                <td className="font-semibold">{fmt(e.amount)} FCFA</td>
                <td className="opacity-60 max-w-48 truncate">{e.description ?? '—'}</td>
                <td className="opacity-50 text-xs">{new Date(e.date).toLocaleDateString('fr-FR')}</td>
                <td>
                  <div className="flex gap-2 justify-end">
                    <button className="btn btn-ghost btn-xs" onClick={() => openEdit(e)}><Pencil size={14} /></button>
                    <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(e.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">{editing ? 'Modifier la dépense' : 'Nouvelle dépense'}</h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input className="input input-bordered" placeholder="Libellé *" value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} required />
              <div className="grid grid-cols-2 gap-3">
                <input className="input input-bordered" placeholder="Montant *" type="number" step="0.01" min={0} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
                <input className="input input-bordered" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <select className="select select-bordered" value={form.category} onChange={e => setForm({ ...form, category: e.target.value as ExpenseCategory })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
              <textarea className="textarea textarea-bordered" placeholder="Description (optionnel)" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              <div className="modal-action mt-2">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Mettre à jour' : 'Enregistrer'}</button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => setShowForm(false)} />
        </div>
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Supprimer la dépense"
        message="Cette action est irréversible. La dépense sera définitivement supprimée."
        confirmLabel="Supprimer"
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
