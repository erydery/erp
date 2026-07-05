import { Router } from 'express';
import { sql, gte, and, lt, eq } from 'drizzle-orm';
import { db } from '../db/client.js';
import { orders, orderItems, customers, products, invoices } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const dashboardRouter = Router();
dashboardRouter.use(requireAuth);

type Period = 'today' | 'week' | 'month' | 'year';

function getPeriodBounds(period: Period): { current: Date; previous: Date } {
  const now = new Date();
  const current  = new Date(now);
  const previous = new Date(now);

  switch (period) {
    case 'today':
      current.setHours(0, 0, 0, 0);
      previous.setDate(previous.getDate() - 1);
      previous.setHours(0, 0, 0, 0);
      break;
    case 'week':
      current.setDate(now.getDate() - 7);
      previous.setDate(now.getDate() - 14);
      break;
    case 'month':
      current.setMonth(now.getMonth() - 1);
      previous.setMonth(now.getMonth() - 2);
      break;
    case 'year':
      current.setFullYear(now.getFullYear() - 1);
      previous.setFullYear(now.getFullYear() - 2);
      break;
  }
  return { current, previous };
}

function calcTrend(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 10000) / 100;
}

async function querySales(from: Date, to?: Date) {
  const condition = to
    ? sql`o.created_at >= ${from} AND o.created_at < ${to}`
    : sql`o.created_at >= ${from}`;

  const result = await db.execute<{ total_sales: string; gross_profit: string }>(sql`
    SELECT
      COALESCE(SUM(oi.unit_price * oi.quantity), 0)::text                                AS total_sales,
      COALESCE(SUM((oi.unit_price - COALESCE(oi.unit_cost, 0)) * oi.quantity), 0)::text  AS gross_profit
    FROM order_items oi
    INNER JOIN orders o ON o.id = oi.order_id
    WHERE ${condition}
  `);
  return result.rows[0] ?? { total_sales: '0', gross_profit: '0' };
}

// GET /api/dashboard/stats?period=week
dashboardRouter.get('/stats', async (req, res, next) => {
  try {
    const period = (req.query.period as Period) ?? 'week';
    const { current, previous } = getPeriodBounds(period);

    // ── Sales ──────────────────────────────────────────────────────────────────────
    const salesCur  = await querySales(current);
    const salesPrev = await querySales(previous, current);

    // ── Commandes ──────────────────────────────────────────────────────────────────
    const [ordersCur] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(orders)
      .where(gte(orders.createdAt, current));

    const [ordersPrev] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(orders)
      .where(and(gte(orders.createdAt, previous), lt(orders.createdAt, current)));

    // ── Clients ────────────────────────────────────────────────────────────────────
    const [clientsCur] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(customers)
      .where(gte(customers.createdAt, current));

    const [clientsPrev] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(customers)
      .where(and(gte(customers.createdAt, previous), lt(customers.createdAt, current)));

    // ── Top produits ───────────────────────────────────────────────────────────────
    const topResult = await db.execute<{
      product_id: string; name: string; orders: string; revenue: string;
    }>(sql`
      SELECT
        oi.product_id,
        p.name,
        COUNT(DISTINCT o.id)::text             AS orders,
        SUM(oi.unit_price * oi.quantity)::text AS revenue
      FROM order_items oi
      INNER JOIN orders   o ON o.id = oi.order_id
      INNER JOIN products p ON p.id = oi.product_id
      WHERE o.created_at >= ${current}
      GROUP BY oi.product_id, p.name
      ORDER BY SUM(oi.unit_price * oi.quantity) DESC
      LIMIT 5
    `);

    // ── Factures en retard ─────────────────────────────────────────────────────────
    const [overdueRow] = await db
      .select({ count: sql<number>`COUNT(*)::int` })
      .from(invoices)
      .where(eq(invoices.status, 'overdue'));

    // ── Meilleure vente de la période ───────────────────────────────────────────────
    const [bestProduct] = topResult.rows;
    
    // ── Meilleur client de la période ───────────────────────────────────────────────
    const bestCustomerResult = await db.execute<{
      customer_id: string; full_name: string; orders: string; revenue: string;
    }>(sql`
      SELECT
        o.customer_id,
        c.full_name,
        COUNT(DISTINCT o.id)::text             AS orders,
        SUM(oi.unit_price * oi.quantity)::text AS revenue
      FROM orders o
      INNER JOIN customers c ON c.id = o.customer_id
      INNER JOIN order_items oi ON oi.order_id = o.id
      WHERE o.created_at >= ${current}
      GROUP BY o.customer_id, c.full_name
      ORDER BY SUM(oi.unit_price * oi.quantity) DESC
      LIMIT 1
    `);

    // ── Tendance des ventes (comparaison avec période précédente) ───────────────────
    const salesTrend = calcTrend(Number(salesCur.total_sales), Number(salesPrev.total_sales));

    res.json({
      kpis: {
        totalSales:   { value: Number(salesCur.total_sales),  trend: calcTrend(Number(salesCur.total_sales),  Number(salesPrev.total_sales)) },
        grossProfit:  { value: Number(salesCur.gross_profit), trend: calcTrend(Number(salesCur.gross_profit), Number(salesPrev.gross_profit)) },
        newOrders:    { value: ordersCur.count,               trend: calcTrend(ordersCur.count,               ordersPrev.count) },
        newCustomers: { value: clientsCur.count,              trend: calcTrend(clientsCur.count,              clientsPrev.count) },
      },
      topProducts: topResult.rows.map(p => ({
        productId: p.product_id,
        name:      p.name,
        orders:    p.orders,
        revenue:   p.revenue,
      })),
      overdueInvoices: overdueRow.count,
      insights: {
        salesTrend: salesTrend < 0 ? Math.abs(salesTrend) : 0,
        bestProduct: bestProduct ? {
          name: bestProduct.name,
          revenue: bestProduct.revenue,
        } : null,
        bestCustomer: bestCustomerResult.rows[0] ? {
          name: bestCustomerResult.rows[0].full_name,
          orders: bestCustomerResult.rows[0].orders,
        } : null,
      },
    });
  } catch (err) {
    next(err);
  }
});
