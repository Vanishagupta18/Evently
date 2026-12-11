import type { Role } from './generated/prisma/client.js';

declare global {
  namespace Express {
    interface Request {
      /** Set by requireAuth. */
      user?: { id: number; role: Role };
    }
  }
}
