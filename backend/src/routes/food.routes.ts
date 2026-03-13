import { Router } from 'express';
import { addFood, addFoodSchema, getFoodById, getNearby, nearbyQuerySchema, deleteFood } from '@/controllers/food.controller';
import { requireAuth, requireRole } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/utils/validate';

export const foodRoutes = Router();

foodRoutes.post('/food/add', requireAuth, requireRole('restaurant'), validateBody(addFoodSchema), addFood);
foodRoutes.get('/food/nearby', validateQuery(nearbyQuerySchema), getNearby);
foodRoutes.get('/food/:id', getFoodById);
foodRoutes.delete('/food/:id', requireAuth, requireRole('restaurant'), deleteFood);

