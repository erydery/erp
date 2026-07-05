import { apiRequest } from './http';
import type { Product } from '../types';

export type MovementType = 'in' | 'out' | 'adjustment';

export type StockMovement = {
  id: string;
  productId: string;
  type: MovementType;
  quantity: number;
  reason: string | null;
  reference: string | null;
  createdAt: string;
};

export const inventoryService = {
  listProducts: () =>
    apiRequest<{ products: Product[] }>('/inventory'),

  listMovements: (productId: string) =>
    apiRequest<{ movements: StockMovement[] }>(`/inventory/${productId}/movements`),

  addMovement: (data: {
    productId: string;
    type: MovementType;
    quantity: number;
    reason?: string;
    reference?: string;
  }) =>
    apiRequest<{ movement: StockMovement }>('/inventory/movements', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
