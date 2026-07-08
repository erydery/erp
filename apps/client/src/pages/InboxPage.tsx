import { useState } from 'react';
import { Inbox, Send, Star, Trash2, Plus, Search, Paperclip, ArrowLeft } from 'lucide-react';

type Message = {
  id: string;
  from: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  read: boolean;
  starred: boolean;
};

const MOCK_MESSAGES: Message[] = [
  {
    id: '1',
    from: 'Jean Dupont',
    subject: 'Commande #1042 — confirmation',
    preview: 'Bonjour, je souhaitais confirmer ma commande passée hier...',
    body: 'Bonjour,\n\nJe souhaitais confirmer ma commande passée hier soir. Pouvez-vous me donner un délai de livraison estimé ?\n\nMerci d\'avance.\n\nJean Dupont',
    date: '2026-07-04T09:30:00',
    read: false,
    starred: true,
  },
  {
    id: '2',
    from: 'Marie Kamga',
    subject: 'Question sur un produit',
    preview: 'Bonjour, est-ce que le produit Apple Airpods P2 est disponible ?',
    body: 'Bonjour,\n\nEst-ce que le produit Apple Airpods P2 est toujours disponible en stock ? Je souhaite en commander 3 unités.\n\nCordialement,\nMarie Kamga',
    date: '2026-07-03T14:15:00',
    read: true,
    starred: false,
  },
  {
    id: '3',
    from: 'Paul Nkomo',
    subject: 'Réclamation livraison',
    preview: 'Ma commande du 28 juin n\'est toujours pas arrivée...',
    body: 'Bonjour,\n\nMa commande du 28 juin n\'est toujours pas arrivée. Le délai annoncé était de 3 jours. Pourriez-vous vérifier le statut de ma livraison ?\n\nNuméro de commande : #1038\n\nMerci,\nPaul Nkomo',
    date: '2026-07-03T10:00:00',
    read: false,
    starred: false,
  },
  {
    id: '4',
    from: 'Système',
    subject: 'Rapport hebdomadaire disponible',
    preview: 'Votre rapport de ventes de la semaine est prêt...',
    body: 'Bonjour,\n\nVotre rapport hebdomadaire de ventes est disponible dans la section Statistiques.\n\nRésumé :\n- CA : 1 468 785 FCFA\n- Commandes : 28\n- Nouveaux clients : 5',
    date: '2026-07-01T08:00:00',
    read: true,
    starred: false,
  },
];

type Tab = 'inbox' | 'sent' | 'starred';

export function InboxPage() {
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [selected, setSelected] = useState<Message | null>(null);
  const [tab,      setTab]      = useState<Tab>('inbox');
  const [search,   setSearch]   = useState('');
  const [compose,  setCompose]  = useState(false);
  const [draft,    setDraft]    = useState({ to: '', subject: '', body: '' });

  const filtered = messages.filter(m => {
    if (tab === 'starred') return m.starred;
    const q = search.toLowerCase();
    return (
      m.from.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.preview.toLowerCase().includes(q)
    );
  });

  const unread = messages.filter(m => !m.read).length;

  function openMessage(m: Message) {
    setSelected(m);
    setMessages(prev => prev.map(msg => msg.id === m.id ? { ...msg, read: true } : msg));
    setCompose(false);
  }

  function toggleStar(id: string) {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, starred: !m.starred } : m));
  }

  function deleteMessage(id: string) {
    setMessages(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
  }

  function handleSend() {
    if (!draft.to || !draft.subject) return;
    setDraft({ to: '', subject: '', body: '' });
    setCompose(false);
  }

  const TAB_CONFIG: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'inbox',   label: 'Boîte de réception', icon: <Inbox size={15} /> },
    { id: 'sent',    label: 'Envoyés',             icon: <Send size={15} /> },
    { id: 'starred', label: 'Favoris',             icon: <Star size={15} /> },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs opacity-50">Communication</p>
          <h1 className="text-2xl font-bold">Boîte de réception</h1>
        </div>
        <button className="btn btn-primary btn-sm gap-2" onClick={() => { setCompose(true); setSelected(null); }}>
          <Plus size={16} /> Nouveau message
        </button>
      </div>

      <div className="flex gap-4 h-[calc(100vh-14rem)]">

        {/* ── Colonne gauche ── */}
        <div className="flex flex-col w-72 shrink-0 gap-3">
          {/* Tabs */}
          <div className="flex flex-col gap-1">
            {TAB_CONFIG.map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); setSelected(null); }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left
                  ${tab === t.id ? 'bg-primary text-primary-content' : 'hover:bg-base-200 opacity-70'}`}>
                {t.icon}
                {t.label}
                {t.id === 'inbox' && unread > 0 && (
                  <span className="ml-auto badge badge-sm badge-error">{unread}</span>
                )}
              </button>
            ))}
          </div>

          {/* Recherche */}
          <label className="input input-bordered input-sm flex items-center gap-2">
            <Search size={13} className="opacity-40" />
            <input type="text" placeholder="Rechercher..." className="grow"
              value={search} onChange={e => setSearch(e.target.value)} />
          </label>

          {/* Liste messages */}
          <div className="flex-1 overflow-y-auto card bg-base-100 shadow-sm">
            {filtered.length === 0 ? (
              <p className="text-center py-10 text-sm opacity-50">Aucun message</p>
            ) : filtered.map(m => (
              <button key={m.id} onClick={() => openMessage(m)}
                className={`w-full text-left px-4 py-3 border-b border-base-200 last:border-0 transition-colors
                  ${selected?.id === m.id ? 'bg-primary/10 border-l-2 border-l-primary' : 'hover:bg-base-200'}`}>
                <div className="flex items-center justify-between mb-1">
                  <p className={`text-sm truncate ${!m.read ? 'font-bold' : 'font-medium opacity-80'}`}>
                    {m.from}
                  </p>
                  <span className="text-xs opacity-40 shrink-0 ml-2">
                    {new Date(m.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <p className={`text-xs truncate ${!m.read ? 'text-base-content' : 'opacity-60'}`}>
                  {m.subject}
                </p>
                <p className="text-xs opacity-40 truncate mt-0.5">{m.preview}</p>
              </button>
            ))}
          </div>
        </div>

        {/* ── Zone principale ── */}
        <div className="flex-1 card bg-base-100 shadow-sm overflow-hidden flex flex-col">
          {compose ? (
            /* Nouveau message */
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-base-200">
                <button className="btn btn-ghost btn-sm btn-circle" onClick={() => setCompose(false)}>
                  <ArrowLeft size={16} />
                </button>
                <p className="font-semibold">Nouveau message</p>
              </div>
              <div className="flex flex-col gap-3 p-5 flex-1">
                <input className="input input-bordered" placeholder="À (email ou nom)"
                  value={draft.to} onChange={e => setDraft({ ...draft, to: e.target.value })} />
                <input className="input input-bordered" placeholder="Objet"
                  value={draft.subject} onChange={e => setDraft({ ...draft, subject: e.target.value })} />
                <textarea className="textarea textarea-bordered flex-1 resize-none" placeholder="Votre message..."
                  value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} />
                <div className="flex items-center justify-between">
                  <button className="btn btn-ghost btn-sm gap-2 opacity-60">
                    <Paperclip size={15} /> Pièce jointe
                  </button>
                  <button className="btn btn-primary gap-2" onClick={handleSend}
                    disabled={!draft.to || !draft.subject}>
                    <Send size={15} /> Envoyer
                  </button>
                </div>
              </div>
            </div>
          ) : selected ? (
            /* Lecture message */
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-5 py-4 border-b border-base-200">
                <div className="flex items-center gap-3">
                  <button className="btn btn-ghost btn-sm btn-circle md:hidden" onClick={() => setSelected(null)}>
                    <ArrowLeft size={16} />
                  </button>
                  <h2 className="font-semibold text-base">{selected.subject}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button className={`btn btn-ghost btn-sm btn-circle ${selected.starred ? 'text-warning' : 'opacity-50'}`}
                    onClick={() => toggleStar(selected.id)}>
                    <Star size={16} fill={selected.starred ? 'currentColor' : 'none'} />
                  </button>
                  <button className="btn btn-ghost btn-sm btn-circle text-error opacity-70 hover:opacity-100"
                    onClick={() => deleteMessage(selected.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold shrink-0">
                    {selected.from.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{selected.from}</p>
                    <p className="text-xs opacity-50">
                      {new Date(selected.date).toLocaleDateString('fr-FR', {
                        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-sm leading-relaxed whitespace-pre-wrap opacity-90">
                  {selected.body}
                </div>
              </div>

              <div className="border-t border-base-200 p-4">
                <button className="btn btn-primary btn-sm gap-2" onClick={() => {
                  setDraft({ to: selected.from, subject: `Re: ${selected.subject}`, body: '' });
                  setCompose(true);
                }}>
                  <Send size={14} /> Répondre
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full opacity-30 gap-3">
              <Inbox size={48} />
              <p className="text-sm">Sélectionnez un message</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
