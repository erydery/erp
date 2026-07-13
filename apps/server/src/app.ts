import express, { type Request, type Response, type NextFunction } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import * as Sentry from '@sentry/node';
import { ZodError } from 'zod';
import { attachUser } from './middleware/auth.js';
import { authRouter } from './routes/auth.routes.js';
import { customersRouter } from './routes/customers.routes.js';
import { productsRouter } from './routes/products.routes.js';
import { ordersRouter } from './routes/orders.routes.js';
import { invoicesRouter } from './routes/invoices.routes.js';
import { dashboardRouter } from './routes/dashboard.routes.js';
import { inventoryRouter } from './routes/inventory.routes.js';
import { expensesRouter } from './routes/expenses.routes.js';
import { statsRouter } from './routes/stats.routes.js';

export function createApp() {
  const app = express();

  if (process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.2,
    });
  }

  // Whitelist CORS — accepte le port configuré + 5173/5174 en dev
  const allowedOrigins = new Set([
    process.env.CLIENT_URL ?? 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
  ]);

  app.use(cors({
    origin: (origin, callback) => {
      // Autoriser les requêtes sans origin (Postman, curl, SSR)
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS bloqué pour l'origine : ${origin}`));
      }
    },
    credentials: true,
  }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(attachUser);

  // Routes
  app.use('/api/auth',      authRouter);
  app.use('/api/customers', customersRouter);
  app.use('/api/products',  productsRouter);
  app.use('/api/orders',    ordersRouter);
  app.use('/api/invoices',  invoicesRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/expenses',  expensesRouter);
  app.use('/api/stats',     statsRouter);

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  if (process.env.SENTRY_DSN) {
    Sentry.setupExpressErrorHandler(app);
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: 'Données invalides', details: err.issues });
    }
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  });

  return app;
}
