import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { Db } from '../db/client.js';
import { HttpError } from '../lib/http-error.js';

export function requireAuth(db: Db, jwtSecret: string): RequestHandler {
  return async (req, _res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in to continue');

    let subject: string | undefined;
    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      subject = typeof payload === 'string' ? undefined : payload.sub;
    } catch {
      throw new HttpError(401, 'Your session has expired. Please log in again');
    }
    // The role is read from the database so a stale token cannot keep admin rights.
    const user = await db.user.findUnique({ where: { id: Number(subject) || 0 }, select: { id: true, role: true } });
    if (!user) throw new HttpError(401, 'Please log in to continue');

    req.user = user;
    next();
  };
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'ADMIN') throw new HttpError(403, 'Administrator access is required');
  next();
};
