import { apiRequest } from './http';
import type { Invoice, InvoiceStatus, Customer } from '../types';

type InvoiceRow = { invoice: Invoice; customer: { id: string; fullName: string } };

export const invoicesService = {
  list: (status?: InvoiceStatus) => {
    const qs = status ? `?status=${status}` : '';
    return apiRequest<{ invoices: InvoiceRow[] }>(`/invoices${qs}`);
  },

  get: (id: string) =>
    apiRequest<{ invoice: Invoice; customer: Customer }>(`/invoices/${id}`),

  create: (data: { customerId: string; orderId?: string; amount: number; dueDate?: string }) =>
    apiRequest<{ invoice: Invoice }>('/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: string, status: InvoiceStatus) =>
    apiRequest<{ invoice: Invoice }>(`/invoices/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
