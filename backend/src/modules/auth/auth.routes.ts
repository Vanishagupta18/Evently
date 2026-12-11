import { Router } from 'express';
import { validate } from '../../lib/validate.js';
import { loginSchema, registerSchema } from './auth.schema.js';
import type { createAuthService } from './auth.service.js';

export function authRoutes(service: ReturnType<typeof createAuthService>) {
  const router = Router();

  router.post('/register', async (req, res) => {
    res.status(201).json(await service.register(validate(registerSchema, req.body)));
  });

  router.post('/login', async (req, res) => {
    res.json(await service.login(validate(loginSchema, req.body)));
  });

  return router;
}
