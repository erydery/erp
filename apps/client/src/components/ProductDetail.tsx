import { History, BarChart3, Clock, Calendar, ArrowRightLeft } from 'lucide-react';

export function ProductDetail({ selected, movements, activeTab, setActiveTab, typeConfig }: any) {
  return (
    <div className="flex-1 bg-base-100 rounded-box border border-base-200 flex flex-col overflow-hidden">
      <div className="p-8 border-b border-base-200 bg-gradient-to-r from-base-50/50 to-transparent">
        <h2 className="text-3xl font-bold mb-6">{selected.name}</h2>
        <div className="flex gap-2 border-b border-base-200">
          {[ {id: 'overview', label: 'Vue d\'ensemble'}, {id: 'history', label: 'Historique'}, {id: 'analytics', label: 'Analytique'} ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-6 py-3 font-semibold text-sm border-b-2 ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent opacity-60'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8">
        {activeTab === 'history' && (
          <table className="table table-lg">
            <thead><tr><th>Date</th><th>Type</th><th>Quantité</th><th>Raison</th></tr></thead>
            <tbody>{movements.map((m: any) => (
              <tr key={m.id}>
                <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                <td><span className="badge badge-ghost">{m.type}</span></td>
                <td className={`font-bold ${m.quantity > 0 ? 'text-success' : 'text-error'}`}>{m.quantity}</td>
                <td>{m.reason}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {activeTab === 'overview' && <div className="p-4">Détails techniques et stats...</div>}
        {activeTab === 'analytics' && <div className="p-4">Graphiques de flux...</div>}
      </div>
    </div>
  );
}