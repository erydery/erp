import {
  pgTable, text, timestamp, varchar, uuid,
  pgEnum, numeric, integer, boolean,
} from 'drizzle-orm/pg-core';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const roleEnum        = pgEnum('role',           ['admin', 'manager', 'employee']);
export const orderStatusEnum = pgEnum('order_status',   ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']);
export const invoiceStatusEnum = pgEnum('invoice_status', ['draft', 'sent', 'paid', 'overdue', 'cancelled']);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id:           uuid('id').primaryKey().defaultRandom(),
  email:        varchar('email',     { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName:     varchar('full_name', { length: 255 }).notNull(),
  role:         roleEnum('role').notNull().default('employee'),
  createdAt:    timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:    timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// Le champ `id` n'est PAS le token envoyé au client : c'est le hash SHA-256
// du token. Une fuite de la table `sessions` ne permet pas de rejouer une session.
export const sessions = pgTable('sessions', {
  id:         text('id').primaryKey(),
  userId:     uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt:  timestamp('expires_at',  { withTimezone: true }).notNull(),
  createdAt:  timestamp('created_at',  { withTimezone: true }).notNull().defaultNow(),
  ipAddress:  varchar('ip_address', { length: 45 }),
  userAgent:  text('user_agent'),
});

// ─── Clients (acheteurs) ──────────────────────────────────────────────────────

export const customers = pgTable('customers', {
  id:        uuid('id').primaryKey().defaultRandom(),
  fullName:  varchar('full_name', { length: 255 }).notNull(),
  email:     varchar('email',     { length: 255 }),
  phone:     varchar('phone',     { length: 30 }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Catalogue ────────────────────────────────────────────────────────────────

export const products = pgTable('products', {
  id:          uuid('id').primaryKey().defaultRandom(),
  name:        varchar('name',        { length: 255 }).notNull(),
  description: text('description'),
  price:       numeric('price', { precision: 12, scale: 2 }).notNull(),
  cost:        numeric('cost',  { precision: 12, scale: 2 }),   // prix d'achat (pour le bénéfice)
  stock:       integer('stock').notNull().default(0),
  isActive:    boolean('is_active').notNull().default(true),
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Commandes ────────────────────────────────────────────────────────────────

export const orders = pgTable('orders', {
  id:         uuid('id').primaryKey().defaultRandom(),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  status:     orderStatusEnum('status').notNull().default('pending'),
  totalAmount: numeric('total_amount', { precision: 12, scale: 2 }).notNull(),
  createdAt:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id:        uuid('id').primaryKey().defaultRandom(),
  orderId:   uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').notNull().references(() => products.id),
  quantity:  integer('quantity').notNull(),
  unitPrice: numeric('unit_price', { precision: 12, scale: 2 }).notNull(),  // prix au moment de la vente
  unitCost:  numeric('unit_cost',  { precision: 12, scale: 2 }),             // coût au moment de la vente
});

// ─── Factures ─────────────────────────────────────────────────────────────────

export const invoices = pgTable('invoices', {
  id:         uuid('id').primaryKey().defaultRandom(),
  orderId:    uuid('order_id').references(() => orders.id),
  customerId: uuid('customer_id').notNull().references(() => customers.id),
  status:     invoiceStatusEnum('status').notNull().default('draft'),
  amount:     numeric('amount', { precision: 12, scale: 2 }).notNull(),
  dueDate:    timestamp('due_date',   { withTimezone: true }),
  paidAt:     timestamp('paid_at',    { withTimezone: true }),
  createdAt:  timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:  timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Inventaire ───────────────────────────────────────────────────────────────

export const movementTypeEnum = pgEnum('movement_type', ['in', 'out', 'adjustment']);

export const stockMovements = pgTable('stock_movements', {
  id:          uuid('id').primaryKey().defaultRandom(),
  productId:   uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  type:        movementTypeEnum('type').notNull(),
  quantity:    integer('quantity').notNull(),             // positif = entrée, négatif = sortie
  reason:      varchar('reason', { length: 255 }),        // ex: "Achat fournisseur", "Vente", "Ajustement"
  reference:   varchar('reference', { length: 100 }),     // ex: numéro de bon de commande
  createdBy:   uuid('created_by').references(() => users.id),
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Dépenses ─────────────────────────────────────────────────────────────────

export const expenseCategoryEnum = pgEnum('expense_category', [
  'supplies', 'salaries', 'rent', 'utilities', 'marketing', 'transport', 'maintenance', 'other',
]);

export const expenses = pgTable('expenses', {
  id:          uuid('id').primaryKey().defaultRandom(),
  label:       varchar('label',   { length: 255 }).notNull(),
  amount:      numeric('amount',  { precision: 12, scale: 2 }).notNull(),
  category:    expenseCategoryEnum('category').notNull().default('other'),
  description: text('description'),
  date:        timestamp('date', { withTimezone: true }).notNull().defaultNow(),
  createdBy:   uuid('created_by').references(() => users.id),
  createdAt:   timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Types inférés ────────────────────────────────────────────────────────────

export type User        = typeof users.$inferSelect;
export type NewUser     = typeof users.$inferInsert;
export type Session     = typeof sessions.$inferSelect;
export type PublicUser  = Omit<User, 'passwordHash'>;
export type Customer    = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;
export type Product     = typeof products.$inferSelect;
export type NewProduct  = typeof products.$inferInsert;
export type Order       = typeof orders.$inferSelect;
export type NewOrder    = typeof orders.$inferInsert;
export type OrderItem   = typeof orderItems.$inferSelect;
export type Invoice     = typeof invoices.$inferSelect;
export type StockMovement    = typeof stockMovements.$inferSelect;
export type NewStockMovement = typeof stockMovements.$inferInsert;
export type Expense    = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
