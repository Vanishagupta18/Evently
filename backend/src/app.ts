import express, { type Express } from 'express';
import { errorHandler, notFound } from './middleware/errors.js';

/** Builds the HTTP application without listening, so tests can drive it directly. */
export function createApp(): Express {
  const app = express();
  app.use(express.json());

  // Feature routes are mounted here. The two handlers below must stay last.
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
