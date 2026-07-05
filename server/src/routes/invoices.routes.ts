import { Router } from 'express';
import { z } from 'zod';
import { eq, desc } from 'drizzle-orm';
import { db } from '../db/client.js';
import { invoices, customers, orders } from '../db/schema.js';
import { requireAuth } from '../middleware/auth.js';

export const invoicesRouter = Router();
invoicesRouter.use(requireAuth);

const createInvoiceSchema = z.object({
  customerId: z.string().uuid(),
  orderId:    z.string().uuid().optional(),
  amount:     z.number().positive(),
  dueDate:    z.string().datetime().optional(),
});

// GET /api/invoices
invoicesRouter.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const rows = await db
      .select({ invoice: invoices, customer: { id: customers.id, fullName: customers.fullName } })
      .from(invoices)
      .innerJoin(customers, eq(invoices.customerId, customers.id))
      .orderBy(desc(invoices.createdAt));

    const filtered = status
      ? rows.filter(r => r.invoice.status === status)
      : rows;

    res.json({ invoices: filtered });
  } catch (err) { next(err); }
});

// GET /api/invoices/:id
invoicesRouter.get('/:id', async (req, res, next) => {
  try {
    const [row] = await db
      .select({ invoice: invoices, customer: customers })
      .from(invoices)
      .innerJoin(customers, eq(invoices.customerId, customers.id))
      .where(eq(invoices.id, req.params.id))
      .limit(1);
    if (!row) return res.status(404).json({ error: 'Facture introuvable' });
    res.json(row);
  } catch (err) { next(err); }
});

// POST /api/invoices
invoicesRouter.post('/', async (req, res, next) => {
  try {
    const data = createInvoiceSchema.parse(req.body);
    const [invoice] = await db.insert(invoices).values({
      ...data,
      amount:  String(data.amount),
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    }).returning();
    res.status(201).json({ invoice });
  } catch (err) { next(err); }
});

// PATCH /api/invoices/:id/status
invoicesRouter.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = z.object({
      status: z.enum(['draft', 'sent', 'paid', 'overdue', 'cancelled']),
    }).parse(req.body);

    const paidAt = status === 'paid' ? new Date() : undefined;
    const [invoice] = await db.update(invoices)
      .set({ status, paidAt, updatedAt: new Date() })
      .where(eq(invoices.id, req.params.id))
      .returning();
    if (!invoice) return res.status(404).json({ error: 'Facture introuvable' });
    res.json({ invoice });
  } catch (err) { next(err); }
});
