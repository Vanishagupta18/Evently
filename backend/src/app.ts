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
import { eventRoutes } from './modules/events/event.routes.js';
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
  if (corsOrigin) app.use(cors({ origin: corsOrigin.split(',') }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/auth', authRoutes(createAuthService(db, jwtSecret, tokenTtlSeconds)));

  const authenticated = requireAuth(db, jwtSecret);
  const bookings = createBookingService(db, clock);
  app.use('/api/events', authenticated, eventRoutes(createEventService(db, clock), bookings));
  app.use('/api/bookings', authenticated, bookingRoutes(bookings));
  app.use('/api/admin', authenticated, requireAdmin, adminRoutes(createAdminService(db, clock)));

  // Feature routes are mounted above. The two handlers below must stay last.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
