import { Router, Request, Response } from 'express';
import { prisma } from '../prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// GET /api/audit-logs - Admin views security audit logs
router.get('/', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { action, entityType, limit } = req.query;

    const where: any = {};
    if (action && action !== 'ALL') where.action = String(action);
    if (entityType && entityType !== 'ALL') where.entityType = String(entityType);

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Number(limit) || 100,
    });

    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch audit logs' });
  }
});

export default router;
