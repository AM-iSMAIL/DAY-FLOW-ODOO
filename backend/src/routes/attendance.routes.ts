import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { logAudit } from '../middleware/audit';

const router = Router();

const getTodayDateStr = () => new Date().toISOString().split('T')[0];

// GET /api/attendance/today - Get today's attendance status for logged-in user
router.get('/today', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.json({ checkedIn: false, record: null });
    }

    const todayStr = getTodayDateStr();
    const record = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: todayStr,
        },
      },
    });

    res.json({
      date: todayStr,
      checkedIn: !!record && !!record.checkIn && !record.checkOut,
      checkedOut: !!record && !!record.checkOut,
      record,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch today attendance' });
  }
});

// POST /api/attendance/check-in - Employee checks in (supports GPS Geo-verification)
router.post('/check-in', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.status(400).json({ error: 'User does not have an employee profile' });
    }

    const { latitude, longitude, locationName } = req.body;
    const todayStr = getTodayDateStr();
    const now = new Date();

    const existing = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId, date: todayStr } },
    });

    if (existing && existing.status === 'LEAVE' && !existing.checkIn) {
      return res.status(400).json({ error: 'You are currently on approved leave for today. Check-in is disabled during approved leave days.' });
    }

    if (existing && existing.checkIn && !existing.checkOut) {
      return res.status(400).json({ error: 'You are already checked in for today.' });
    }

    const isVerifiedLocation = typeof latitude === 'number' && typeof longitude === 'number';

    const record = await prisma.attendance.upsert({
      where: { employeeId_date: { employeeId, date: todayStr } },
      update: {
        checkIn: now,
        checkOut: null,
        status: 'PRESENT',
        latitude: isVerifiedLocation ? latitude : null,
        longitude: isVerifiedLocation ? longitude : null,
        locationName: locationName || (isVerifiedLocation ? `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : null),
        isVerifiedLocation,
      },
      create: {
        employeeId,
        date: todayStr,
        checkIn: now,
        status: 'PRESENT',
        latitude: isVerifiedLocation ? latitude : null,
        longitude: isVerifiedLocation ? longitude : null,
        locationName: locationName || (isVerifiedLocation ? `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}` : null),
        isVerifiedLocation,
      },
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Employee',
      action: 'ATTENDANCE_CHECKIN',
      entityType: 'ATTENDANCE',
      entityId: record.id,
      details: `Checked in at ${now.toLocaleTimeString()}${isVerifiedLocation ? ` (GPS Verified: ${latitude.toFixed(4)}, ${longitude.toFixed(4)})` : ''}`,
      ipAddress: req.ip,
    });

    res.json({ message: 'Checked in successfully!', record });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to check in' });
  }
});

// POST /api/attendance/check-out - Employee checks out
router.post('/check-out', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.status(400).json({ error: 'User does not have an employee profile' });
    }

    const todayStr = getTodayDateStr();
    const now = new Date();

    const record = await prisma.attendance.findUnique({
      where: { employeeId_date: { employeeId, date: todayStr } },
    });

    if (!record || !record.checkIn) {
      return res.status(400).json({ error: 'You must check in before checking out.' });
    }

    if (record.checkOut) {
      return res.status(400).json({ error: 'You have already checked out today.' });
    }

    const checkInTime = new Date(record.checkIn).getTime();
    const checkOutTime = now.getTime();
    const diffHours = Number(((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2));

    const status = diffHours >= 7.5 ? 'PRESENT' : diffHours >= 4.0 ? 'HALF_DAY' : 'ABSENT';

    const updated = await prisma.attendance.update({
      where: { id: record.id },
      data: {
        checkOut: now,
        totalHours: diffHours,
        status,
      },
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Employee',
      action: 'ATTENDANCE_CHECKOUT',
      entityType: 'ATTENDANCE',
      entityId: record.id,
      details: `Checked out at ${now.toLocaleTimeString()} (${diffHours} hrs, ${status})`,
      ipAddress: req.ip,
    });

    res.json({ message: 'Checked out successfully!', record: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to check out' });
  }
});

// GET /api/attendance/my-history - Employee views own attendance history
router.get('/my-history', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.json([]);
    }

    const records = await prisma.attendance.findMany({
      where: { employeeId },
      orderBy: { date: 'desc' },
      take: 60,
    });

    res.json(records);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch attendance history' });
  }
});

// GET /api/attendance/all - Admin views all attendance records
router.get('/all', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { date, department, status, startDate, endDate } = req.query;

    const where: any = {};
    if (date) {
      where.date = String(date);
    } else if (startDate && endDate) {
      where.date = {
        gte: String(startDate),
        lte: String(endDate),
      };
    }

    if (status && status !== 'ALL') {
      where.status = String(status);
    }

    if (department && department !== 'ALL') {
      where.employee = { department: String(department) };
    }

    const records = await prisma.attendance.findMany({
      where,
      include: {
        employee: {
          select: {
            id: true,
            employeeCode: true,
            firstName: true,
            lastName: true,
            department: true,
            designation: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: [{ date: 'desc' }, { employee: { firstName: 'asc' } }],
    });

    res.json(records);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch all attendance' });
  }
});

// POST /api/attendance/override - Admin manual attendance adjustment
router.post('/override', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const overrideSchema = z.object({
      employeeId: z.string(),
      date: z.string(),
      status: z.enum(['PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE']),
      totalHours: z.number().min(0).max(24).default(8),
      notes: z.string().min(1, 'Reason for manual override is required'),
    });

    const data = overrideSchema.parse(req.body);

    const record = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId: data.employeeId,
          date: data.date,
        },
      },
      update: {
        status: data.status,
        totalHours: data.totalHours,
        notes: `[Manual Override by HR]: ${data.notes}`,
      },
      create: {
        employeeId: data.employeeId,
        date: data.date,
        status: data.status,
        totalHours: data.totalHours,
        notes: `[Manual Override by HR]: ${data.notes}`,
      },
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'ATTENDANCE_OVERRIDE',
      entityType: 'ATTENDANCE',
      entityId: record.id,
      details: `Overrode attendance for employee ${data.employeeId} on ${data.date} to ${data.status}. Reason: ${data.notes}`,
      ipAddress: req.ip,
    });

    res.json({ message: 'Attendance overridden successfully', record });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Failed to override attendance' });
  }
});

export default router;
