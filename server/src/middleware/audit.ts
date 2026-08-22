import { prisma } from '../prisma';

export interface LogAuditOptions {
  userId?: string;
  userName: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
}

export const logAudit = async (options: LogAuditOptions) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: options.userId,
        userName: options.userName,
        action: options.action,
        entityType: options.entityType,
        entityId: options.entityId,
        details: options.details,
        ipAddress: options.ipAddress || '127.0.0.1',
      },
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
};
