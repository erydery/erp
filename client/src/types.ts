// Types partagés à travers toute l'application

export type UserRole = 'admin' | 'manager' | 'employee';

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};

export type Customer = {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: string;
  cost: string | null;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export type Order = {
  id: string;
  customerId: string;
  status: OrderStatus;
  totalAmount: string;
  createdAt: string;
  updatedAt: string;
};

export type OrderItem = {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  unitCost: string | null;
};

export type Invoice = {
  id: string;
  orderId: string | null;
  customerId: string;
  status: InvoiceStatus;
  amount: string;
  dueDate: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

export type KpiValue = { value: number; trend: number };

export type DashboardStats = {
  kpis: {
    totalSales:   KpiValue;
    grossProfit:  KpiValue;
    newOrders:    KpiValue;
    newCustomers: KpiValue;
  };
  topProducts: {
    productId: string;
    name: string;
    orders: string;
    revenue: string;
  }[];
  overdueInvoices: number;
  insights: {
    salesTrend: number;
    bestProduct: {
      name: string;
      revenue: string;
    } | null;
    bestCustomer: {
      name: string;
      orders: string;
    } | null;
  };
};

export type DashboardPeriod = 'today' | 'week' | 'month' | 'year';
