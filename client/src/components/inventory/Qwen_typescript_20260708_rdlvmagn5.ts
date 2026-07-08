import type { Product } from '../../types';
import type { StockMovement, MovementType } from '../../services/inventory.service';

export interface InventoryStats {
  total: number;
  low: number;
  out: number;
  totalValue: number;
}

export interface InventoryPageProps {
  products: Product[];
  selected: Product | null;
  movements: StockMovement[];
  isLoading: boolean;
  search: string;
  statusFilter: 'all' | 'low' | 'out' | 'ok';
  stats: InventoryStats;
  filteredProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onSearchChange: (search: string) => void;
  onStatusFilterChange: (status: 'all' | 'low' | 'out' | 'ok') => void;
  onRefresh: () => void;
  onExportCSV: () => void;
}