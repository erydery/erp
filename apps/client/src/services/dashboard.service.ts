import { apiRequest } from './http';
import type { DashboardStats, DashboardPeriod } from '../types';

export const dashboardService = {
  getStats: (period: DashboardPeriod) =>
    apiRequest<DashboardStats>(`/dashboard/stats?period=${period}`),
};
