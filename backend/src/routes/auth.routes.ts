import { Router } from 'express';
import { login, loginSchema, signup, signupSchema } from '@/controllers/auth.controller';
import { validateBody } from '@/utils/validate';

export const authRoutes = Router();

authRoutes.post('/signup', validateBody(signupSchema), signup);
authRoutes.post('/login', validateBody(loginSchema), login);

