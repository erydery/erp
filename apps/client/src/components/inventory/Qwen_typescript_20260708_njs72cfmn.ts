import { Search, Package, AlertTriangle, Check } from 'lucide-react';
import type { Product } from '../../types';

interface InventorySidebarProps {
  products: Product[];
  filteredProducts: Product[];
  selected: Product | null;
  search: string;
  statusFilter: 'all' | 'low' | 'out' | 'ok';
  isLoading: boolean;
  onSelectProduct: (product: Product) => void;
  onSearchChange: (search: string) => void;
  onStatusFilterChange: (status: 'all' | 'low' | 'out' | 'ok') => void;
}

function getStockStatus(stock: number) {
  if (stock <= 0) return { label: 'Rupture', color: 'error', icon: <AlertTriangle size={14} /> };
  if (stock < 5) return { label: 'Faible', color: 'warning', icon: <AlertTriangle size={14} /> };
  return { label: 'Normal', color: 'success', icon: <Check size={14} /> };
}

function stockPercentage(stock: number, max: number = 100) {
  return Math.min((stock / max) * 100, 100);
}

export function InventorySidebar({
  filteredProducts,
  selected,
  search,
  statusFilter,
  isLoading,
  onSelectProduct,
  onSearchChange,
  onStatusFilterChange
}: InventorySidebarProps) {
  const statusFilters = [
    { value: 'all' as const, label: 'Tous' },
    { value: 'ok' as const, label: 'Normal' },
    { value: 'low' as const, label: 'Faible' },
    { value: 'out' as const, label: 'Rupture' }
  ];

  return (
    <div className="w-96 flex flex-col gap-3">
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={18} />
          <input 
            className="input input-bordered w-full pl-10" 
            placeholder="Rechercher un produit..." 
            value={search}
            onChange={(e) => onSearchChange(e.target.value)} 
          />
        </div>
        
        <div className="flex gap-2">
          {statusFilters.map(status => (
            <button
              key={status.value}
              onClick={() => onStatusFilterChange(status.value)}
              className={`btn btn-sm flex-1 ${statusFilter === status.value ? 'btn-primary' : 'btn-ghost'}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-base-100 rounded-box border border-base-200 shadow-inner">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <span className="loading loading-spinner loading-md"></span>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 opacity-50">
            <Package size={32} />
            <p className="text-sm mt-2">Aucun produit trouvé</p>
          </div>
        ) : (
          filteredProducts.map(p => {
            const status = getStockStatus(p.stock);
            const percentage = stockPercentage(p.stock, 100);
            
            return (
              <button 
                key={p.id} 
                onClick={() => onSelectProduct(p)} 
                className={`w-full p-4 text-left border-b border-base-200 hover:bg-base-200/50 transition-all ${
                  selected?.id === p.id ? 'bg-primary/10 border-l-4 border-l-primary' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="font-bold text-sm">{p.name}</div>
                    {p.sku && (
                      <div className="text-xs opacity-50 font-mono mt-0.5">SKU: {p.sku}</div>
                    )}
                  </div>
                  <span className={`badge badge-sm badge-${status.color} gap-1`}>
                    {status.icon}
                    {status.label}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="opacity-60">Stock: <strong>{p.stock}</strong></span>
                  {p.price && (
                    <span className="opacity-60">Prix: <strong>{p.price}€</strong></span>
                  )}
                </div>

                <div className="w-full bg-base-200 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full transition-all ${
                      p.stock <= 0 ? 'bg-error' : p.stock < 5 ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}