import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from './db/client.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { createAuthService } from './modules/auth/auth.service.js';

export interface AppOptions {
  db: Db;
  jwtSecret: string;
  tokenTtlSeconds?: number;
  corsOrigin?: string;
  /** Injected so business rules about time can be tested. */
  clock?: () => Date;
}

/** Builds the HTTP application without listening, so tests can drive it directly. */
export function createApp({ db, jwtSecret, tokenTtlSeconds = 8 * 60 * 60, corsOrigin }: AppOptions): Express {
  const app = express();
  app.use(helmet());
  if (corsOrigin) app.use(cors({ origin: corsOrigin.split(',') }));
  app.use(express.json({ limit: '10kb' }));

  app.use('/api/auth', authRoutes(createAuthService(db, jwtSecret, tokenTtlSeconds)));

  // Feature routes are mounted above. The two handlers below must stay last.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
