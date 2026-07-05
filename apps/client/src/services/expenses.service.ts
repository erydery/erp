import { apiRequest } from './http';

export type ExpenseCategory =
  | 'supplies' | 'salaries' | 'rent' | 'utilities'
  | 'marketing' | 'transport' | 'maintenance' | 'other';

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  supplies:    'Fournitures',
  salaries:    'Salaires',
  rent:        'Loyer',
  utilities:   'Charges',
  marketing:   'Marketing',
  transport:   'Transport',
  maintenance: 'Maintenance',
  other:       'Autre',
};

export type Expense = {
  id: string;
  label: string;
  amount: string;
  category: ExpenseCategory;
  description: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseSummary = {
  category: ExpenseCategory;
  total: string;
  count: number;
};

export const expensesService = {
  list: (params?: { category?: ExpenseCategory; from?: string; to?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set('category', params.category);
    if (params?.from)     qs.set('from', params.from);
    if (params?.to)       qs.set('to', params.to);
    const q = qs.toString();
    return apiRequest<{ expenses: Expense[]; total: number }>(`/expenses${q ? `?${q}` : ''}`);
  },

  summary: () =>
    apiRequest<{ summary: ExpenseSummary[] }>('/expenses/summary'),

  create: (data: { label: string; amount: number; category: ExpenseCategory; description?: string; date?: string }) =>
    apiRequest<{ expense: Expense }>('/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: Partial<{ label: string; amount: number; category: ExpenseCategory; description: string; date: string }>) =>
    apiRequest<{ expense: Expense }>(`/expenses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<void>(`/expenses/${id}`, { method: 'DELETE' }),
};
