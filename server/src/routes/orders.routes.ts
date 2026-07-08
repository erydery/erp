import { Router } from 'express';
import { z } from 'zod';
import { eq, desc, inArray, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { orders, orderItems, products, customers, stockMovements } from '../db/schema.js';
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
// Crée la commande, décrémente le stock atomiquement et enregistre les mouvements
ordersRouter.post('/', async (req, res, next) => {
  try {
    const data = createOrderSchema.parse(req.body);

    // 1. Récupérer tous les produits en une seule requête
    const productIds  = data.items.map(i => i.productId);
    const productRows = await db.select().from(products)
      .where(inArray(products.id, productIds));

    const productMap = new Map(productRows.map(p => [p.id, p]));

    // 2. Vérifier le stock disponible avant d'aller plus loin
    for (const item of data.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res.status(404).json({ error: `Produit ${item.productId} introuvable` });
      }
      if (product.stock < item.quantity) {
        return res.status(409).json({
          error: `Stock insuffisant pour "${product.name}" — disponible : ${product.stock}, demandé : ${item.quantity}`,
        });
      }
    }

    // 3. Calculer les lignes de commande
    let totalAmount = 0;
    const itemsToInsert = data.items.map(item => {
      const product   = productMap.get(item.productId)!;
      const unitPrice = Number(product.price);
      const unitCost  = product.cost ? Number(product.cost) : 0;
      totalAmount    += unitPrice * item.quantity;
      return {
        productId: item.productId,
        quantity:  item.quantity,
        unitPrice: String(unitPrice),
        unitCost:  String(unitCost),
      };
    });

    // 4. Créer la commande
    const [order] = await db.insert(orders).values({
      customerId:  data.customerId,
      totalAmount: String(totalAmount),
    }).returning();

    // 5. Insérer les lignes de commande
    await db.insert(orderItems).values(
      itemsToInsert.map(i => ({ ...i, orderId: order.id }))
    );

    // 6. Décrémenter le stock et enregistrer les mouvements (en parallèle pour la perf)
    await Promise.all(
      data.items.map(async item => {
        // Décrément atomique — évite les race conditions
        await db
          .update(products)
          .set({
            stock:     sql`${products.stock} - ${item.quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, item.productId));

        // Mouvement tracé dans l'historique d'inventaire
        await db.insert(stockMovements).values({
          productId: item.productId,
          type:      'out',
          quantity:  -item.quantity,                         // négatif = sortie
          reason:    'Vente',
          reference: order.id.slice(0, 8).toUpperCase(),    // réf courte de la commande
          createdBy: req.user?.id,
        });
      })
    );

    res.status(201).json({ order });
  } catch (err) { next(err); }
});

// PATCH /api/orders/:id/status
// Si annulation : restitue le stock et enregistre les mouvements de retour
ordersRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']),
    }).parse(req.body);

    // Récupérer la commande actuelle pour vérifier l'état
    const [existing] = await db.select().from(orders)
      .where(eq(orders.id, req.params.id)).limit(1);
    if (!existing) return res.status(404).json({ error: 'Commande introuvable' });

    // Empêcher d'annuler une commande déjà annulée ou livrée
    if (existing.status === 'cancelled') {
      return res.status(409).json({ error: 'La commande est déjà annulée' });
    }
    if (existing.status === 'delivered' && status === 'cancelled') {
      return res.status(409).json({ error: 'Impossible d\'annuler une commande déjà livrée' });
    }

    // Si annulation → restituer le stock
    if (status === 'cancelled' && existing.status !== 'cancelled') {
      const items = await db.select().from(orderItems)
        .where(eq(orderItems.orderId, req.params.id));

      await Promise.all(
        items.map(async item => {
          // Réincrémentation atomique du stock
          await db
            .update(products)
            .set({
              stock:     sql`${products.stock} + ${item.quantity}`,
              updatedAt: new Date(),
            })
            .where(eq(products.id, item.productId));

          // Mouvement de retour en stock
          await db.insert(stockMovements).values({
            productId: item.productId,
            type:      'in',
            quantity:  item.quantity,                              // positif = entrée
            reason:    'Annulation commande',
            reference: req.params.id.slice(0, 8).toUpperCase(),
            createdBy: req.user?.id,
          });
        })
      );
    }

    const [order] = await db.update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, req.params.id))
      .returning();

    res.json({ order });
  } catch (err) { next(err); }
});
