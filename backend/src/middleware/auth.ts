import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'dayflow-super-secure-jwt-secret-key-2026-hackathon';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  employeeId?: string;
  employeeCode?: string;
  fullName?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { employee: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'User session invalid or user no longer exists.' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.id,
      employeeCode: user.employee?.employeeCode,
      fullName: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'Admin',
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'HR_ADMIN') {
    return res.status(403).json({ error: 'Access denied. HR/Admin privileges required.' });
  }
  next();
};

export const generateToken = (payload: AuthenticatedUser): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};
