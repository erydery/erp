import { useState, useMemo } from 'react';
import {
  Megaphone, Plus, Send, Users, BarChart2, Mail, MessageSquare,
  Trash2, Eye, Copy, Clock, X, CheckCircle2,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';

type CampaignStatus = 'draft' | 'scheduled' | 'sent' | 'active';
type CampaignType   = 'email' | 'sms' | 'notification';

type Campaign = {
  id: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  audience: number;
  sent: number;
  openRate: number;
  subject: string;
  body: string;
  createdAt: string;
  scheduledAt?: string;
};

const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: '1',
    name: 'Promo Été 2026',
    type: 'email',
    status: 'sent',
    audience: 120,
    sent: 118,
    openRate: 42,
    subject: 'Profitez de nos offres estivales 🌞',
    body: 'Bonjour,\n\nNous vous proposons des remises exceptionnelles sur toute notre gamme cet été. Rendez-vous en boutique ou sur notre site pour en profiter.\n\nÀ bientôt !',
    createdAt: '2026-06-28',
    scheduledAt: '2026-07-01',
  },
  {
    id: '2',
    name: 'Relance clients inactifs',
    type: 'email',
    status: 'draft',
    audience: 45,
    sent: 0,
    openRate: 0,
    subject: 'Vous nous manquez !',
    body: 'Bonjour,\n\nCela fait un moment que nous n\'avons pas eu de vos nouvelles. Revenez découvrir nos nouveautés et bénéficiez d\'une réduction exclusive.',
    createdAt: '2026-07-03',
  },
  {
    id: '3',
    name: 'SMS Soldes',
    type: 'sms',
    status: 'scheduled',
    audience: 85,
    sent: 0,
    openRate: 0,
    subject: '',
    body: 'SIMI : Soldes -30% sur tout ce week-end ! Venez vite en boutique. Stop : STOP',
    createdAt: '2026-07-04',
    scheduledAt: '2026-07-05T09:00',
  },
  {
    id: '4',
    name: 'Notification nouveaux produits',
    type: 'notification',
    status: 'active',
    audience: 200,
    sent: 198,
    openRate: 61,
    subject: 'Nouveautés disponibles',
    body: 'De nouveaux produits viennent d\'arriver en stock. Découvrez-les dès maintenant !',
    createdAt: '2026-07-02',
  },
];

const STATUS_CONFIG: Record<CampaignStatus, { label: string; badge: string; icon: React.ReactNode }> = {
  draft:     { label: 'Brouillon',  badge: 'badge-ghost',   icon: <Eye size={12} /> },
  scheduled: { label: 'Planifiée',  badge: 'badge-info',    icon: <Clock size={12} /> },
  sent:      { label: 'Envoyée',    badge: 'badge-success', icon: <CheckCircle2 size={12} /> },
  active:    { label: 'Active',     badge: 'badge-primary', icon: <Megaphone size={12} /> },
};

const TYPE_CONFIG: Record<CampaignType, { label: string; icon: React.ReactNode; color: string; bg: string }> = {
  email:        { label: 'Email',        icon: <Mail size={15} />,          color: 'text-primary',  bg: 'bg-primary/10' },
  sms:          { label: 'SMS',          icon: <MessageSquare size={15} />, color: 'text-success',  bg: 'bg-success/10' },
  notification: { label: 'Notification', icon: <Megaphone size={15} />,     color: 'text-warning',  bg: 'bg-warning/10' },
};

type Form = {
  name: string; type: CampaignType; subject: string;
  body: string; scheduledAt: string; audience: string;
};
const emptyForm = (): Form => ({
  name: '', type: 'email', subject: '', body: '', scheduledAt: '', audience: '',
});

export function MarketingPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(MOCK_CAMPAIGNS);
  const [showForm,  setShowForm]  = useState(false);
  const [editing,   setEditing]   = useState<Campaign | null>(null);
  const [form,      setForm]      = useState<Form>(emptyForm());
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [selected,  setSelected]  = useState<Campaign | null>(null);
  const [filterType,   setFilterType]   = useState<CampaignType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<CampaignStatus | 'all'>('all');

  // KPIs
  const totalSent     = campaigns.reduce((s, c) => s + c.sent, 0);
  const totalAudience = campaigns.reduce((s, c) => s + c.audience, 0);
  const sentCampaigns = campaigns.filter(c => c.sent > 0);
  const avgOpenRate   = sentCampaigns.length > 0
    ? Math.round(sentCampaigns.reduce((s, c) => s + c.openRate, 0) / sentCampaigns.length)
    : 0;

  // Filtrage
  const filtered = useMemo(() => campaigns.filter(c => {
    const matchType   = filterType   === 'all' || c.type   === filterType;
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    return matchType && matchStatus;
  }), [campaigns, filterType, filterStatus]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm());
    setShowForm(true);
  }

  function openEdit(c: Campaign) {
    setEditing(c);
    setForm({
      name:        c.name,
      type:        c.type,
      subject:     c.subject,
      body:        c.body,
      scheduledAt: c.scheduledAt ?? '',
      audience:    String(c.audience),
    });
    setShowForm(true);
  }

  function duplicateCampaign(c: Campaign) {
    const dup: Campaign = {
      ...c,
      id:        String(Date.now()),
      name:      `${c.name} (copie)`,
      status:    'draft',
      sent:      0,
      openRate:  0,
      createdAt: new Date().toISOString().slice(0, 10),
      scheduledAt: undefined,
    };
    setCampaigns(prev => [dup, ...prev]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      setCampaigns(prev => prev.map(c => c.id === editing.id
        ? { ...c, name: form.name, type: form.type, subject: form.subject, body: form.body,
            scheduledAt: form.scheduledAt || undefined, audience: Number(form.audience) || c.audience,
            status: form.scheduledAt && c.status === 'draft' ? 'scheduled' : c.status }
        : c
      ));
      if (selected?.id === editing.id) {
        setSelected(prev => prev ? { ...prev, name: form.name, type: form.type,
          subject: form.subject, body: form.body } : null);
      }
    } else {
      const newC: Campaign = {
        id:          String(Date.now()),
        name:        form.name,
        type:        form.type,
        status:      form.scheduledAt ? 'scheduled' : 'draft',
        audience:    Number(form.audience) || 0,
        sent:        0,
        openRate:    0,
        subject:     form.subject,
        body:        form.body,
        createdAt:   new Date().toISOString().slice(0, 10),
        scheduledAt: form.scheduledAt || undefined,
      };
      setCampaigns(prev => [newC, ...prev]);
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyForm());
  }

  function deleteCampaign(id: string) {
    setConfirmId(id);
  }

  function doDeleteCampaign() {
    if (!confirmId) return;
    setCampaigns(prev => prev.filter(c => c.id !== confirmId));
    if (selected?.id === confirmId) setSelected(null);
    setConfirmId(null);
  }

  function sendNow(id: string) {
    setCampaigns(prev => prev.map(c =>
      c.id === id ? { ...c, status: 'sent', sent: c.audience, openRate: Math.floor(Math.random() * 30) + 20 } : c
    ));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: 'sent', sent: prev.audience } : null);
  }

  const hasFilters = filterType !== 'all' || filterStatus !== 'all';

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Communication</p>
          <h1 className="text-2xl font-bold">Marketing</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={openCreate}>
          <Plus size={16} /> Nouvelle campagne
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Campagnes',         value: campaigns.length,  icon: <Megaphone size={18} />, color: 'text-primary' },
          { label: 'Audience totale',   value: totalAudience,     icon: <Users size={18} />,     color: 'text-info' },
          { label: 'Messages envoyés',  value: totalSent,         icon: <Send size={18} />,      color: 'text-success' },
          { label: "Taux d'ouverture",  value: `${avgOpenRate}%`, icon: <BarChart2 size={18} />, color: 'text-warning' },
        ].map(kpi => (
          <div key={kpi.label} className="card bg-base-100 shadow-sm p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs opacity-50 uppercase tracking-wide">{kpi.label}</p>
              <span className={kpi.color}>{kpi.icon}</span>
            </div>
            <p className="text-2xl font-bold">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Type */}
        <div className="flex gap-1">
          {(['all', 'email', 'sms', 'notification'] as const).map(t => (
            <button key={t} onClick={() => setFilterType(t)}
              className={`btn btn-xs ${filterType === t ? 'btn-primary' : 'btn-ghost opacity-60'}`}>
              {t === 'all' ? 'Tous types' : TYPE_CONFIG[t as CampaignType].label}
            </button>
          ))}
        </div>

        <div className="divider divider-horizontal mx-0 h-6" />

        {/* Statut */}
        <div className="flex gap-1">
          {(['all', 'draft', 'scheduled', 'sent', 'active'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`btn btn-xs ${filterStatus === s ? 'btn-primary' : 'btn-ghost opacity-60'}`}>
              {s === 'all' ? 'Tous statuts' : STATUS_CONFIG[s as CampaignStatus].label}
            </button>
          ))}
        </div>

        {hasFilters && (
          <button className="btn btn-ghost btn-xs gap-1 opacity-60 ml-auto"
            onClick={() => { setFilterType('all'); setFilterStatus('all'); }}>
            <X size={12} /> Effacer
          </button>
        )}

        <p className="text-xs opacity-40 ml-auto">
          {filtered.length} campagne{filtered.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Table campagnes */}
        <div className="col-span-2 card bg-base-100 shadow-sm overflow-hidden">
          <table className="table table-sm">
            <thead>
              <tr><th>Campagne</th><th>Type</th><th>Statut</th><th>Audience</th><th>Taux ouv.</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 opacity-50">
                  <Megaphone size={28} className="mx-auto mb-2 opacity-30" />
                  Aucune campagne
                </td></tr>
              ) : filtered.map(c => (
                <tr key={c.id}
                  className={`hover cursor-pointer ${selected?.id === c.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}
                  onClick={() => setSelected(c === selected ? null : c)}>

                  <td>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs opacity-40">
                      {c.scheduledAt
                        ? `Planifiée le ${new Date(c.scheduledAt).toLocaleDateString('fr-FR')}`
                        : new Date(c.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </td>

                  <td>
                    <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium ${TYPE_CONFIG[c.type].bg} ${TYPE_CONFIG[c.type].color}`}>
                      {TYPE_CONFIG[c.type].icon}
                      {TYPE_CONFIG[c.type].label}
                    </div>
                  </td>

                  <td>
                    <span className={`badge badge-sm !px-2 gap-1 ${STATUS_CONFIG[c.status].badge}`}>
                      {STATUS_CONFIG[c.status].icon}
                      {STATUS_CONFIG[c.status].label}
                    </span>
                  </td>

                  <td className="font-medium">{c.audience}</td>

                  <td>
                    {c.sent > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="w-14 bg-base-200 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-success h-full rounded-full" style={{ width: `${c.openRate}%` }} />
                        </div>
                        <span className="text-xs font-medium">{c.openRate}%</span>
                      </div>
                    ) : <span className="text-xs opacity-40">—</span>}
                  </td>

                  <td onClick={e => e.stopPropagation()}>
                    <div className="flex gap-1 justify-end">
                      {(c.status === 'draft' || c.status === 'scheduled') && (
                        <button className="btn btn-ghost btn-xs gap-1 text-primary"
                          onClick={() => sendNow(c.id)}>
                          <Send size={12} /> Envoyer
                        </button>
                      )}
                      <button className="btn btn-ghost btn-xs btn-circle opacity-60 hover:opacity-100"
                        onClick={() => openEdit(c)} title="Modifier">
                        <Eye size={13} />
                      </button>
                      <button className="btn btn-ghost btn-xs btn-circle opacity-60 hover:opacity-100"
                        onClick={() => duplicateCampaign(c)} title="Dupliquer">
                        <Copy size={13} />
                      </button>
                      <button className="btn btn-ghost btn-xs btn-circle text-error opacity-60 hover:opacity-100"
                        onClick={() => deleteCampaign(c.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Panneau détail */}
        <div className="card bg-base-100 shadow-sm overflow-hidden">
          {selected ? (
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="px-4 py-3 border-b border-base-200">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold truncate">{selected.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`badge badge-sm !px-2 ${STATUS_CONFIG[selected.status].badge}`}>
                        {STATUS_CONFIG[selected.status].label}
                      </span>
                      <div className={`inline-flex items-center gap-1 text-xs ${TYPE_CONFIG[selected.type].color}`}>
                        {TYPE_CONFIG[selected.type].icon}
                        {TYPE_CONFIG[selected.type].label}
                      </div>
                    </div>
                  </div>
                  <button className="btn btn-ghost btn-xs shrink-0" onClick={() => openEdit(selected)}>
                    Modifier
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 p-4 border-b border-base-200">
                {[
                  { label: 'Audience',    value: selected.audience },
                  { label: 'Envoyés',     value: selected.sent },
                  { label: 'Taux ouv.',   value: `${selected.openRate}%` },
                  { label: 'Créée le',    value: new Date(selected.createdAt).toLocaleDateString('fr-FR') },
                ].map(s => (
                  <div key={s.label} className="bg-base-200/50 rounded-lg p-2.5">
                    <p className="text-[10px] opacity-50 uppercase tracking-wide">{s.label}</p>
                    <p className="font-bold text-sm mt-0.5">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Barre progression */}
              {selected.sent > 0 && (
                <div className="px-4 py-3 border-b border-base-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-xs opacity-50">Taux d'ouverture</p>
                    <p className="text-xs font-bold text-success">{selected.openRate}%</p>
                  </div>
                  <div className="w-full bg-base-200 rounded-full h-2">
                    <div className="bg-success h-2 rounded-full transition-all duration-500"
                      style={{ width: `${selected.openRate}%` }} />
                  </div>
                </div>
              )}

              {/* Aperçu contenu */}
              <div className="flex-1 px-4 py-3 overflow-y-auto">
                {selected.subject && (
                  <div className="mb-3">
                    <p className="text-[10px] opacity-50 uppercase tracking-wide mb-1">Objet</p>
                    <p className="text-sm font-medium">{selected.subject}</p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] opacity-50 uppercase tracking-wide mb-1">Contenu</p>
                  <p className="text-xs leading-relaxed opacity-80 whitespace-pre-wrap">{selected.body}</p>
                </div>
              </div>

              {/* Actions */}
              {(selected.status === 'draft' || selected.status === 'scheduled') && (
                <div className="px-4 py-3 border-t border-base-200">
                  <button className="btn btn-primary btn-sm w-full gap-2"
                    onClick={() => sendNow(selected.id)}>
                    <Send size={14} /> Envoyer maintenant
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-16 opacity-30 gap-3">
              <Eye size={36} />
              <p className="text-sm">Sélectionnez une campagne</p>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="modal modal-open">
          <div className="modal-box max-w-lg">
            <h3 className="font-bold text-lg mb-4">
              {editing ? 'Modifier la campagne' : 'Nouvelle campagne'}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input className="input input-bordered" placeholder="Nom de la campagne *"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              <div className="flex gap-2">
                {(['email', 'sms', 'notification'] as CampaignType[]).map(t => (
                  <label key={t}
                    className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition-colors text-sm font-medium
                      ${form.type === t ? 'border-primary bg-primary/10' : 'border-base-300 hover:border-base-content/30'}`}>
                    <input type="radio" className="hidden" value={t} checked={form.type === t}
                      onChange={() => setForm({ ...form, type: t })} />
                    <span className={TYPE_CONFIG[t].color}>{TYPE_CONFIG[t].icon}</span>
                    {TYPE_CONFIG[t].label}
                  </label>
                ))}
              </div>
              <input className="input input-bordered" placeholder="Audience estimée (nb contacts)"
                type="number" min={0} value={form.audience}
                onChange={e => setForm({ ...form, audience: e.target.value })} />
              {form.type === 'email' && (
                <input className="input input-bordered" placeholder="Objet de l'email *"
                  value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                  required={form.type === 'email'} />
              )}
              <textarea className="textarea textarea-bordered" placeholder="Contenu du message *" rows={5}
                value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} required />
              <div>
                <p className="text-xs opacity-50 mb-1">Planifier l'envoi (optionnel)</p>
                <input className="input input-bordered w-full" type="datetime-local"
                  value={form.scheduledAt} onChange={e => setForm({ ...form, scheduledAt: e.target.value })} />
              </div>
              <div className="modal-action mt-1">
                <button type="button" className="btn btn-ghost"
                  onClick={() => { setShowForm(false); setEditing(null); }}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary">
                  {editing ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
          <div className="modal-backdrop" onClick={() => { setShowForm(false); setEditing(null); }} />
        </div>
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Supprimer la campagne"
        message="Cette action est irréversible. La campagne sera définitivement supprimée."
        confirmLabel="Supprimer"
        onConfirm={doDeleteCampaign}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
