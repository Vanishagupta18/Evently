import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { z } from 'zod';
import type { Db } from '../../db/client.js';
import { Prisma, type User } from '../../generated/prisma/client.js';
import { HttpError } from '../../lib/http-error.js';
import type { loginSchema, registerSchema } from './auth.schema.js';

export const HASH_ROUNDS = 10;
// Compared against when the email is unknown, so both failures take similar time.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', HASH_ROUNDS);

const publicUser = ({ id, name, email, role }: User) => ({ id, name, email, role });

export function createAuthService(db: Db, jwtSecret: string, tokenTtlSeconds: number) {
  const session = (user: User) => ({
    token: jwt.sign({}, jwtSecret, { subject: String(user.id), expiresIn: tokenTtlSeconds }),
    user: publicUser(user),
  });

  return {
    async register({ name, email, password }: z.output<typeof registerSchema>) {
      const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
      try {
        return session(await db.user.create({ data: { name, email, passwordHash } }));
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          throw new HttpError(409, 'An account with this email already exists');
        }
        throw error;
      }
    },

    async login({ email, password }: z.output<typeof loginSchema>) {
      const user = await db.user.findUnique({ where: { email } });
      const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
      if (!user || !matches) throw new HttpError(401, 'Email or password is incorrect');
      return session(user);
    },
  };
}
