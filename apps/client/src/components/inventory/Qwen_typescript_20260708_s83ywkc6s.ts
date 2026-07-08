import { Package, RefreshCw, Download, Plus } from 'lucide-react';

interface InventoryHeaderProps {
  isLoading: boolean;
  onRefresh: () => void;
  onExportCSV: () => void;
}

export function InventoryHeader({ isLoading, onRefresh, onExportCSV }: InventoryHeaderProps) {
  return (
    <div className="flex justify-between items-start">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <Package className="text-primary" size={32} />
          Gestion des Stocks
        </h1>
        <p className="text-sm opacity-60 mt-1">Suivi des flux, inventaire et mouvements en temps réel</p>
      </div>
      <div className="flex gap-2">
        <button onClick={onRefresh} className="btn btn-ghost btn-circle" title="Rafraîchir">
          <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
        </button>
        <button onClick={onExportCSV} className="btn btn-outline gap-2">
          <Download size={16} /> Export CSV
        </button>
        <button className="btn btn-primary gap-2">
          <Plus size={16} /> Nouveau produit
        </button>
      </div>
    </div>
  );
}