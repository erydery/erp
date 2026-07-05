import { Router } from 'express';
import { z } from 'zod';
import { eq, ilike, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { products } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const productsRouter = Router();
productsRouter.use(requireAuth);

const productSchema = z.object({
  name:        z.string().min(1),
  description: z.string().optional(),
  price:       z.number().positive(),
  cost:        z.number().nonnegative().optional(),
  stock:       z.number().int().nonnegative().default(0),
  isActive:    z.boolean().default(true),
});

// GET /api/products?search=xxx
productsRouter.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    const rows = search
      ? await db.select().from(products)
          .where(ilike(products.name, `%${search}%`))
          .orderBy(desc(products.createdAt))
      : await db.select().from(products).orderBy(desc(products.createdAt));
    res.json({ products: rows });
  } catch (err) { next(err); }
});

// GET /api/products/:id
productsRouter.get('/:id', async (req, res, next) => {
  try {
    const [product] = await db.select().from(products)
      .where(eq(products.id, req.params.id)).limit(1);
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json({ product });
  } catch (err) { next(err); }
});

// POST /api/products
productsRouter.post('/', async (req, res, next) => {
  try {
    const data = productSchema.parse(req.body);
    const [product] = await db.insert(products).values({
      ...data,
      price: String(data.price),
      cost:  data.cost !== undefined ? String(data.cost) : undefined,
    }).returning();
    res.status(201).json({ product });
  } catch (err) { next(err); }
});

// PATCH /api/products/:id
productsRouter.patch('/:id', async (req, res, next) => {
  try {
    const data = productSchema.partial().parse(req.body);
    const [product] = await db.update(products)
      .set({
        ...data,
        price:     data.price !== undefined ? String(data.price) : undefined,
        cost:      data.cost  !== undefined ? String(data.cost)  : undefined,
        updatedAt: new Date(),
      })
      .where(eq(products.id, req.params.id))
      .returning();
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json({ product });
  } catch (err) { next(err); }
});

// DELETE /api/products/:id
productsRouter.delete('/:id', async (req, res, next) => {
  try {
    await db.delete(products).where(eq(products.id, req.params.id));
    res.status(204).end();
  } catch (err) { next(err); }
});
