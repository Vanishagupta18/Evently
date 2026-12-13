import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from './db/client.js';
import { requireAdmin, requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { createAdminService } from './modules/admin/admin.service.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';
import { bookingRoutes } from './modules/bookings/booking.routes.js';
import { createBookingService } from './modules/bookings/booking.service.js';
import { eventRoutes, publicEventRoutes } from './modules/events/event.routes.js';
import { createEventService } from './modules/events/event.service.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
  tokenTtlSeconds?: number;
  corsOrigin?: string;
  /** Injected so business rules about time can be tested. */
  clock?: () => Date;
}

/** Builds the HTTP application without listening, so tests can drive it directly. */
export function createApp(options: AppOptions): Express {
  const { db, jwtSecret, tokenTtlSeconds = 8 * 60 * 60, corsOrigin, clock = () => new Date() } = options;
  const app = express();
  app.use(helmet());
  if (corsOrigin) app.use(cors({ origin: corsOrigin.split(',').map((origin) => origin.trim()) }));
  app.use(express.json({ limit: '10kb' }));

  // Public and secret-free, so a person who opens the API port can see what it is.
  const frontend = corsOrigin?.split(',')[0]?.trim() || 'http://localhost:5173';
  app.get('/', (_req, res) => {
    res.json({ name: 'Evently API', status: 'running', frontend });
  });
  app.get('/health', async (_req, res) => {
    try {
      await db.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', database: 'up' });
    } catch {
      res.status(503).json({ status: 'unavailable', database: 'down' });
    }
  });

  app.use('/api/auth', authRoutes(createAuthService(db, jwtSecret, tokenTtlSeconds)));

  const authenticated = requireAuth(db, jwtSecret);
  const bookings = createBookingService(db, clock);
  const events = createEventService(db, clock);
  app.use('/api/events', publicEventRoutes(events));
  app.use('/api/events', authenticated, eventRoutes(events, bookings));
  app.use('/api/bookings', authenticated, bookingRoutes(bookings));
  app.use('/api/admin', authenticated, requireAdmin, adminRoutes(createAdminService(db, clock)));

  // Feature routes are mounted above. The two handlers below must stay last.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
