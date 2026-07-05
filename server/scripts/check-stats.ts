import 'dotenv/config';
import { sql } from 'drizzle-orm';
import { db } from '../src/db/client.js';

const from = new Date();
from.setMonth(from.getMonth() - 1);

const r = await db.execute<{ day: string; revenue: string; orders: string }>(sql`
  SELECT
    DATE(o.created_at)::text AS day,
    SUM(oi.unit_price * oi.quantity)::text AS revenue,
    COUNT(DISTINCT o.id)::text AS orders
  FROM orders o
  INNER JOIN order_items oi ON oi.order_id = o.id
  WHERE o.created_at >= ${from}
  GROUP BY DATE(o.created_at)
  ORDER BY DATE(o.created_at) ASC
  LIMIT 10
`);

console.log('keys:', Object.keys(r));
console.log('rows:', JSON.stringify(r.rows ?? r, null, 2));
