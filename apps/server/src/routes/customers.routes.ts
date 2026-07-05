import { Router } from 'express';
import { z } from 'zod';
import { eq, ilike, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { customers } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const customersRouter = Router();
customersRouter.use(requireAuth);

const customerSchema = z.object({
  fullName: z.string().min(2),
  email:    z.string().email().optional().or(z.literal('')),
  phone:    z.string().max(30).optional(),
});

// GET /api/customers?search=xxx
customersRouter.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    const rows = search
      ? await db.select().from(customers)
          .where(ilike(customers.fullName, `%${search}%`))
          .orderBy(desc(customers.createdAt))
      : await db.select().from(customers).orderBy(desc(customers.createdAt));
    res.json({ customers: rows });
  } catch (err) { next(err); }
});

// GET /api/customers/:id
customersRouter.get('/:id', async (req, res, next) => {
  try {
    const [customer] = await db.select().from(customers)
      .where(eq(customers.id, req.params.id)).limit(1);
    if (!customer) return res.status(404).json({ error: 'Client introuvable' });
    res.json({ customer });
  } catch (err) { next(err); }
});

// POST /api/customers
customersRouter.post('/', async (req, res, next) => {
  try {
    const data = customerSchema.parse(req.body);
    const [customer] = await db.insert(customers).values(data).returning();
    res.status(201).json({ customer });
  } catch (err) { next(err); }
});

// PATCH /api/customers/:id
customersRouter.patch('/:id', async (req, res, next) => {
  try {
    const data = customerSchema.partial().parse(req.body);
    const [customer] = await db.update(customers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(customers.id, req.params.id))
      .returning();
    if (!customer) return res.status(404).json({ error: 'Client introuvable' });
    res.json({ customer });
  } catch (err) { next(err); }
});

// DELETE /api/customers/:id
customersRouter.delete('/:id', async (req, res, next) => {
  try {
    await db.delete(customers).where(eq(customers.id, req.params.id));
    res.status(204).end();
  } catch (err) { next(err); }
});
