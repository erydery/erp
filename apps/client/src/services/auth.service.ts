import { apiRequest } from './http';
import type { User } from '../types';

export type { User };

export const authService = {
  register: (data: { email: string; password: string; fullName: string }) =>
    apiRequest<{ user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    apiRequest<{ user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  logout: () => apiRequest<void>('/auth/logout', { method: 'POST' }),

  me: () => apiRequest<{ user: User }>('/auth/me'),

  // Échange un token Clerk contre une session SIMI
  clerkSync: (token: string) =>
    apiRequest<{ user: User }>('/auth/clerk', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),
};
