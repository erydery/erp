import { apiRequest } from './http';
import type { Order, OrderItem, OrderStatus, Customer, Product } from '../types';

type OrderRow = { order: Order; customer: { id: string; fullName: string } };
type OrderDetail = {
  order: Order;
  customer: Customer;
  items: { item: OrderItem; product: { id: string; name: string } }[];
};

export const ordersService = {
  list: () =>
    apiRequest<{ orders: OrderRow[] }>('/orders'),

  get: (id: string) =>
    apiRequest<OrderDetail>(`/orders/${id}`),

  create: (data: { customerId: string; items: { productId: string; quantity: number }[] }) =>
    apiRequest<{ order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStatus: (id: string, status: OrderStatus) =>
    apiRequest<{ order: Order }>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
