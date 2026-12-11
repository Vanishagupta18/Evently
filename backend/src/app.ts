import express, { type Express } from 'express';

/** Builds the HTTP application without listening, so tests can drive it directly. */
export function createApp(): Express {
  const app = express();
  app.use(express.json());
  return app;
}
