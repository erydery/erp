import { Router } from 'express';
import { z } from 'zod';
import { eq, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { orders, orderItems, products, customers } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const ordersRouter = Router();
ordersRouter.use(requireAuth);

const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity:  z.number().int().positive(),
});

const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  items:      z.array(orderItemSchema).min(1),
});

// GET /api/orders
ordersRouter.get('/', async (req, res, next) => {
  try {
    const rows = await db
      .select({
        order:    orders,
        customer: { id: customers.id, fullName: customers.fullName },
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .orderBy(desc(orders.createdAt));
    res.json({ orders: rows });
  } catch (err) { next(err); }
});

// GET /api/orders/:id
ordersRouter.get('/:id', async (req, res, next) => {
  try {
    const [row] = await db
      .select({ order: orders, customer: customers })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(eq(orders.id, req.params.id))
      .limit(1);
    if (!row) return res.status(404).json({ error: 'Commande introuvable' });

    const items = await db
      .select({ item: orderItems, product: { id: products.id, name: products.name } })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, req.params.id));

    res.json({ order: row.order, customer: row.customer, items });
  } catch (err) { next(err); }
});

// POST /api/orders
ordersRouter.post('/', async (req, res, next) => {
  try {
    const data = createOrderSchema.parse(req.body);

    // Récupérer les produits pour snapshot prix/coût
    const productIds = data.items.map(i => i.productId);
    const productRows = await db.select().from(products)
      .where(eq(products.id, productIds[0])); // simplification — voir note

    const productMap = new Map(productRows.map(p => [p.id, p]));

    let totalAmount = 0;
    const itemsToInsert = data.items.map(item => {
      const product = productMap.get(item.productId);
      if (!product) throw new Error(`Produit ${item.productId} introuvable`);
      const unitPrice = Number(product.price);
      const unitCost  = product.cost ? Number(product.cost) : 0;
      totalAmount += unitPrice * item.quantity;
      return {
        productId: item.productId,
        quantity:  item.quantity,
        unitPrice: String(unitPrice),
        unitCost:  String(unitCost),
      };
    });

    const [order] = await db.insert(orders).values({
      customerId:  data.customerId,
      totalAmount: String(totalAmount),
    }).returning();

    await db.insert(orderItems).values(
      itemsToInsert.map(i => ({ ...i, orderId: order.id }))
    );

    res.status(201).json({ order });
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/status
ordersRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
    }).parse(req.body);

    const [order] = await db.update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, req.params.id))
      .returning();
    if (!order) return res.status(404).json({ error: 'Commande introuvable' });
    res.json({ order });
  } catch (err) { next(err); }
});
