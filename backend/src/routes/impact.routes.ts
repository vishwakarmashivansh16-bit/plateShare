import { Router } from 'express';
import { getImpact } from '@/controllers/impact.controller';

export const impactRoutes = Router();

impactRoutes.get('/impact', getImpact);

