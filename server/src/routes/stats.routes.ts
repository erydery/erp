import { Router } from 'express';
import { sql, gte, and, lt, eq, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { orders, orderItems, customers, products, expenses } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const statsRouter = Router();
statsRouter.use(requireAuth);

type Period = 'week' | 'month' | 'quarter' | 'year';

function getPeriodStart(period: Period): Date {
  const d = new Date();
  switch (period) {
    case 'week':    d.setDate(d.getDate() - 7);   break;
    case 'month':   d.setMonth(d.getMonth() - 1); break;
    case 'quarter': d.setMonth(d.getMonth() - 3); break;
    case 'year':    d.setFullYear(d.getFullYear() - 1); break;
  }
  return d;
}

// GET /api/stats?period=month
statsRouter.get('/', async (req, res, next) => {
  try {
    const period = (req.query.period as Period) ?? 'month';
    const from   = getPeriodStart(period);

    // ── Évolution des ventes par jour ─────────────────────────────────────────
    const salesByDay = await db.execute<{ day: string; revenue: string; orders: string }>(sql`
      SELECT
        DATE(o.created_at)::text                       AS day,
        SUM(oi.unit_price * oi.quantity)::text         AS revenue,
        COUNT(DISTINCT o.id)::text                     AS orders
      FROM orders o
      INNER JOIN order_items oi ON oi.order_id = o.id
      WHERE o.created_at >= ${from}
      GROUP BY DATE(o.created_at)
      ORDER BY DATE(o.created_at) ASC
    `);

    // ── Top clients ────────────────────────────────────────────────────────────
    const topCustomers = await db.execute<{
      customer_id: string; full_name: string; orders: string; revenue: string;
    }>(sql`
      SELECT
        c.id                                           AS customer_id,
        c.full_name,
        COUNT(DISTINCT o.id)::text                     AS orders,
        SUM(oi.unit_price * oi.quantity)::text         AS revenue
      FROM customers c
      INNER JOIN orders o      ON o.customer_id = c.id
      INNER JOIN order_items oi ON oi.order_id  = o.id
      WHERE o.created_at >= ${from}
      GROUP BY c.id, c.full_name
      ORDER BY SUM(oi.unit_price * oi.quantity) DESC
      LIMIT 10
    `);

    // ── Top produits ───────────────────────────────────────────────────────────
    const topProducts = await db.execute<{
      product_id: string; name: string; qty: string; revenue: string; profit: string;
    }>(sql`
      SELECT
        p.id                                                                      AS product_id,
        p.name,
        SUM(oi.quantity)::text                                                    AS qty,
        SUM(oi.unit_price * oi.quantity)::text                                    AS revenue,
        SUM((oi.unit_price - COALESCE(oi.unit_cost, 0)) * oi.quantity)::text      AS profit
      FROM products p
      INNER JOIN order_items oi ON oi.product_id = p.id
      INNER JOIN orders o       ON o.id          = oi.order_id
      WHERE o.created_at >= ${from}
      GROUP BY p.id, p.name
      ORDER BY SUM(oi.unit_price * oi.quantity) DESC
      LIMIT 10
    `);

    // ── Commandes par statut ───────────────────────────────────────────────────
    const ordersByStatus = await db
      .select({
        status: orders.status,
        count:  sql<number>`COUNT(*)::int`,
        total:  sql<string>`SUM(total_amount)::text`,
      })
      .from(orders)
      .where(gte(orders.createdAt, from))
      .groupBy(orders.status);

    // ── Dépenses vs revenus ────────────────────────────────────────────────────
    const revenueResult = await db.execute<{ revenue: string }>(sql`
      SELECT COALESCE(SUM(oi.unit_price * oi.quantity), 0)::text AS revenue
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE o.created_at >= ${from}
    `);

    const expenseResult = await db.execute<{ total: string }>(sql`
      SELECT COALESCE(SUM(amount), 0)::text AS total
      FROM expenses
      WHERE date >= ${from}
    `);

    const revenueRow = revenueResult.rows[0] ?? { revenue: '0' };
    const expenseRow = expenseResult.rows[0] ?? { total: '0' };

    // ── Nouveaux clients par jour ──────────────────────────────────────────────
    const customersByDay = await db.execute<{ day: string; count: string }>(sql`
      SELECT DATE(created_at)::text AS day, COUNT(*)::text AS count
      FROM customers
      WHERE created_at >= ${from}
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC
    `);

    res.json({
      period,
      salesByDay:      salesByDay.rows,
      topCustomers:    topCustomers.rows.map(r => ({
        customerId: r.customer_id,
        fullName:   r.full_name,
        orders:     r.orders,
        revenue:    r.revenue,
      })),
      topProducts: topProducts.rows.map(r => ({
        productId: r.product_id,
        name:      r.name,
        qty:       r.qty,
        revenue:   r.revenue,
        profit:    r.profit,
      })),
      ordersByStatus,
      summary: {
        revenue:  Number(revenueRow?.revenue  ?? 0),
        expenses: Number(expenseRow?.total    ?? 0),
        profit:   Number(revenueRow?.revenue  ?? 0) - Number(expenseRow?.total ?? 0),
      },
      customersByDay: customersByDay.rows,
    });
  } catch (err) {
    next(err);
  }
});
