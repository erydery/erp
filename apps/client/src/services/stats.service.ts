import { apiRequest } from './http';
import type { OrderStatus } from '../types';

export type StatsPeriod = 'week' | 'month' | 'quarter' | 'year';

export type SalesByDay = { day: string; revenue: string; orders: string };
export type TopCustomer = { customerId: string; fullName: string; orders: string; revenue: string };
export type TopProductStat = { productId: string; name: string; qty: string; revenue: string; profit: string };
export type OrdersByStatus = { status: OrderStatus; count: number; total: string };

export type StatsData = {
  period: StatsPeriod;
  salesByDay: SalesByDay[];
  topCustomers: TopCustomer[];
  topProducts: TopProductStat[];
  ordersByStatus: OrdersByStatus[];
  summary: { revenue: number; expenses: number; profit: number };
  customersByDay: { day: string; count: string }[];
};

export const statsService = {
  get: (period: StatsPeriod) =>
    apiRequest<StatsData>(`/stats?period=${period}`),
};
