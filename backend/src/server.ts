import 'dotenv/config';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createDb } from './db/client.js';

const config = loadConfig();

createApp({
  db: createDb(config.DATABASE_URL),
  jwtSecret: config.JWT_SECRET,
  tokenTtlSeconds: config.JWT_TTL_SECONDS,
  corsOrigin: config.CORS_ORIGIN,
}).listen(config.PORT, () => {
  console.log(`Evently API listening on http://localhost:${config.PORT}`);
});
