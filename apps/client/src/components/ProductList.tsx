import { Search, Package, AlertTriangle, Check } from 'lucide-react';

export function ProductList({ products, selected, onSelect, search, setSearch, statusFilter, setStatusFilter, isLoading }: any) {
  const getStockStatus = (stock: number) => {
    if (stock <= 0) return { label: 'Rupture', color: 'error', icon: <AlertTriangle size={14} /> };
    if (stock < 5) return { label: 'Faible', color: 'warning', icon: <AlertTriangle size={14} /> };
    return { label: 'Normal', color: 'success', icon: <Check size={14} /> };
  };

  return (
    <div className="w-96 flex flex-col gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={18} />
        <input className="input input-bordered w-full pl-10" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      
      <div className="flex gap-2">
        {['all', 'ok', 'low', 'out'].map(status => (
          <button key={status} onClick={() => setStatusFilter(status)} className={`btn btn-sm flex-1 ${statusFilter === status ? 'btn-primary' : 'btn-ghost'}`}>
            {status === 'all' ? 'Tous' : status === 'ok' ? 'Normal' : status === 'low' ? 'Faible' : 'Rupture'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto bg-base-100 rounded-box border border-base-200">
        {isLoading ? <div className="p-8 text-center"><span className="loading loading-spinner"></span></div> : 
        products.map((p: any) => {
          const status = getStockStatus(p.stock);
          return (
            <button key={p.id} onClick={() => onSelect(p)} className={`w-full p-4 text-left border-b border-base-200 hover:bg-base-200/50 ${selected?.id === p.id ? 'bg-primary/10' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="font-bold text-sm">{p.name}</div>
                <span className={`badge py-2 badge-${status.color} !px-3`}>{status.label}</span>
              </div>
              <div className="text-xs  opacity-60">Stock: <strong>{p.stock}</strong></div>
            </button>
          );
        })}
      </div>
    </div>
  );
}