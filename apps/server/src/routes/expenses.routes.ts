import { Router } from 'express';
import { z } from 'zod';
import { eq, desc, gte, and, lt, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import { expenses } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const expensesRouter = Router();
expensesRouter.use(requireAuth);

const expenseSchema = z.object({
  label:       z.string().min(1).max(255),
  amount:      z.number().positive(),
  category:    z.enum(['supplies', 'salaries', 'rent', 'utilities', 'marketing', 'transport', 'maintenance', 'other']).default('other'),
  description: z.string().optional(),
  date:        z.string().datetime().optional(),
});

// GET /api/expenses?category=xxx&from=ISO&to=ISO
expensesRouter.get('/', async (req, res, next) => {
  try {
    const { category, from, to } = req.query;

    let rows = await db.select().from(expenses).orderBy(desc(expenses.date));

    if (category) rows = rows.filter(e => e.category === category);
    if (from)     rows = rows.filter(e => new Date(e.date) >= new Date(from as string));
    if (to)       rows = rows.filter(e => new Date(e.date) <= new Date(to as string));

    // Total
    const total = rows.reduce((sum, e) => sum + Number(e.amount), 0);

    res.json({ expenses: rows, total });
  } catch (err) { next(err); }
});

// GET /api/expenses/summary  — total par catégorie
expensesRouter.get('/summary', async (req, res, next) => {
  try {
    const rows = await db
      .select({
        category: expenses.category,
        total:    sql<string>`SUM(amount)::text`,
        count:    sql<number>`COUNT(*)::int`,
      })
      .from(expenses)
      .groupBy(expenses.category)
      .orderBy(sql`SUM(amount) DESC`);

    res.json({ summary: rows });
  } catch (err) { next(err); }
});

// GET /api/expenses/:id
expensesRouter.get('/:id', async (req, res, next) => {
  try {
    const [expense] = await db.select().from(expenses)
      .where(eq(expenses.id, req.params.id)).limit(1);
    if (!expense) return res.status(404).json({ error: 'Dépense introuvable' });
    res.json({ expense });
  } catch (err) { next(err); }
});

// POST /api/expenses
expensesRouter.post('/', async (req, res, next) => {
  try {
    const data = expenseSchema.parse(req.body);
    const [expense] = await db.insert(expenses).values({
      ...data,
      amount: String(data.amount),
      date:   data.date ? new Date(data.date) : new Date(),
      createdBy: req.user?.id,
    }).returning();
    res.status(201).json({ expense });
  } catch (err) { next(err); }
});

// PATCH /api/expenses/:id
expensesRouter.patch('/:id', async (req, res, next) => {
  try {
    const data = expenseSchema.partial().parse(req.body);
    const [expense] = await db.update(expenses)
      .set({
        ...data,
        amount:    data.amount !== undefined ? String(data.amount) : undefined,
        date:      data.date   !== undefined ? new Date(data.date)  : undefined,
        updatedAt: new Date(),
      })
      .where(eq(expenses.id, req.params.id))
      .returning();
    if (!expense) return res.status(404).json({ error: 'Dépense introuvable' });
    res.json({ expense });
  } catch (err) { next(err); }
});

// DELETE /api/expenses/:id
expensesRouter.delete('/:id', async (req, res, next) => {
  try {
    await db.delete(expenses).where(eq(expenses.id, req.params.id));
    res.status(204).end();
  } catch (err) { next(err); }
});
