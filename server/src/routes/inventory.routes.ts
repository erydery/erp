import { Router } from 'express';
import { z } from 'zod';
import { eq, desc, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { stockMovements, products } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const inventoryRouter = Router();
inventoryRouter.use(requireAuth);

const movementSchema = z.object({
  productId: z.string().uuid(),
  type:      z.enum(['in', 'out', 'adjustment']),
  quantity:  z.number().int().positive(),
  reason:    z.string().max(255).optional(),
  reference: z.string().max(100).optional(),
});

// GET /api/inventory  — liste tous les produits avec leur stock
inventoryRouter.get('/', async (req, res, next) => {
  try {
    const rows = await db.select().from(products).orderBy(desc(products.updatedAt));
    res.json({ products: rows });
  } catch (err) { next(err); }
});

// GET /api/inventory/:productId/movements
inventoryRouter.get('/:productId/movements', async (req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.productId, req.params.productId))
      .orderBy(desc(stockMovements.createdAt));
    res.json({ movements: rows });
  } catch (err) { next(err); }
});

// POST /api/inventory/movements  — enregistre un mouvement et met à jour le stock
inventoryRouter.post('/movements', async (req, res, next) => {
  try {
    const data = movementSchema.parse(req.body);

    // delta : positif = entrée, négatif = sortie
    const delta = data.type === 'out' ? -data.quantity : data.quantity;

    // Insérer le mouvement
    const [movement] = await db.insert(stockMovements).values({
      productId: data.productId,
      type:      data.type,
      quantity:  delta,
      reason:    data.reason,
      reference: data.reference,
      createdBy: req.user?.id,
    }).returning();

    // Mise à jour atomique du stock (évite les race conditions)
    await db
      .update(products)
      .set({ stock: sql`${products.stock} + ${delta}`, updatedAt: new Date() })
      .where(eq(products.id, data.productId));

    // Retourner le produit mis à jour pour que le client rafraîchisse
    const [product] = await db.select().from(products).where(eq(products.id, data.productId)).limit(1);

    res.status(201).json({ movement, product });
  } catch (err) { next(err); }
});
