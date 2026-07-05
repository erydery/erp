import { apiRequest } from './http';
import type { Customer } from '../types';

export const customersService = {
  list: (search?: string) => {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return apiRequest<{ customers: Customer[] }>(`/customers${qs}`);
  },

  get: (id: string) =>
    apiRequest<{ customer: Customer }>(`/customers/${id}`),

  create: (data: { fullName: string; email?: string; phone?: string }) =>
    apiRequest<{ customer: Customer }>('/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<{ fullName: string; email: string; phone: string }>) =>
    apiRequest<{ customer: Customer }>(`/customers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<void>(`/customers/${id}`, { method: 'DELETE' }),
};
