import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuthenticateWithRedirectCallback } from '@clerk/clerk-react';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CustomersPage } from './pages/CustomersPage';
import { ProductsPage } from './pages/ProductsPage';
import { OrdersPage } from './pages/OrdersPage';
import { InventoryPage } from './pages/InventoryPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { StatsPage } from './pages/StatsPage';
import { PosPage } from './pages/PosPage';
import { InboxPage } from './pages/InboxPage';
import { MarketingPage } from './pages/MarketingPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GuestRoute } from './components/GuestRoute';

const Soon = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center h-64 opacity-40 gap-2">
    <p className="text-2xl font-bold">{label}</p>
    <p className="text-sm">À venir</p>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/sso-callback',
    element: <AuthenticateWithRedirectCallback />,
  },
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <GuestRoute><LoginPage /></GuestRoute>,
  },
  {
    path: '/register',
    element: <GuestRoute><RegisterPage /></GuestRoute>,
  },
  {
    path: '/app',
    element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
    children: [
      { index: true,          element: <DashboardPage /> },
      { path: 'clients',      element: <CustomersPage /> },
      { path: 'products',     element: <ProductsPage /> },
      { path: 'orders',       element: <OrdersPage /> },
      { path: 'stats',        element: <StatsPage /> },
      { path: 'pos',          element: <PosPage /> },
      { path: 'inbox',        element: <InboxPage /> },
      { path: 'marketing',    element: <MarketingPage /> },
      { path: 'inventory',    element: <InventoryPage /> },
      { path: 'expenses',     element: <ExpensesPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
