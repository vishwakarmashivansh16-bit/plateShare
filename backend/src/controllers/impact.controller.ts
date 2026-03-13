import type { RequestHandler } from 'express';
import { getImpactStats } from '@/models/impact.model';

export const getImpact: RequestHandler = async (_req, res, next) => {
  try {
    const stats = await getImpactStats();
    res.json({ impact: stats });
  } catch (e) {
    next(e);
  }
};

