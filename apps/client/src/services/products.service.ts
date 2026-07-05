import { apiRequest } from './http';
import type { Product } from '../types';

export const productsService = {
  list: (search?: string) => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiRequest<{ products: Product[] }>(`/products${qs}`);
  },

  get: (id: string) =>
    apiRequest<{ product: Product }>(`/products/${id}`),

  create: (data: {
    name: string; description?: string;
    price: number; cost?: number; stock?: number;
  }) =>
    apiRequest<{ product: Product }>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<{
    name: string; description: string;
    price: number; cost: number; stock: number; isActive: boolean;
  }>) =>
    apiRequest<{ product: Product }>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<void>(`/products/${id}`, { method: 'DELETE' }),
};
