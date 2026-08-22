import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { logAudit } from '../middleware/audit';

const router = Router();

// Helper to calculate days between dates (inclusive of weekdays, excluding Sat/Sun)
function getDatesInRange(startDateInput: Date | string, endDateInput: Date | string): string[] {
  const dates: string[] = [];
  const startStr = typeof startDateInput === 'string'
    ? startDateInput.split('T')[0]
    : startDateInput.toISOString().split('T')[0];
  const endStr = typeof endDateInput === 'string'
    ? endDateInput.split('T')[0]
    : endDateInput.toISOString().split('T')[0];

  const [sY, sM, sD] = startStr.split('-').map(Number);
  const [eY, eM, eD] = endStr.split('-').map(Number);

  const curr = new Date(Date.UTC(sY, sM - 1, sD));
  const end = new Date(Date.UTC(eY, eM - 1, eD));

  while (curr <= end) {
    const day = curr.getUTCDay();
    if (day !== 0 && day !== 6) {
      // Exclude weekends (0 = Sun, 6 = Sat)
      dates.push(curr.toISOString().split('T')[0]);
    }
    curr.setUTCDate(curr.getUTCDate() + 1);
  }
  return dates;
}

// POST /api/leaves/apply - Employee applies for leave
router.post('/apply', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.status(400).json({ error: 'Employee profile not linked to user account.' });
    }

    const applySchema = z.object({
      leaveType: z.enum(['PAID', 'SICK', 'UNPAID']),
      startDate: z.string(),
      endDate: z.string(),
      reason: z.string().min(3, 'Reason must be at least 3 characters'),
    });

    const data = applySchema.parse(req.body);
    const startStr = data.startDate.split('T')[0];
    const endStr = data.endDate.split('T')[0];

    const [sY, sM, sD] = startStr.split('-').map(Number);
    const [eY, eM, eD] = endStr.split('-').map(Number);

    const start = new Date(Date.UTC(sY, sM - 1, sD, 0, 0, 0));
    const end = new Date(Date.UTC(eY, eM - 1, eD, 23, 59, 59));

    if (end < start) {
      return res.status(400).json({ error: 'End date cannot be earlier than start date.' });
    }

    const validDays = getDatesInRange(startStr, endStr);
    const totalDays = Math.max(1, validDays.length);

    const leave = await prisma.leaveRequest.create({
      data: {
        employeeId,
        leaveType: data.leaveType,
        startDate: start,
        endDate: end,
        totalDays,
        reason: data.reason,
        status: 'PENDING',
      },
    });

    // Notify Admins
    const admins = await prisma.user.findMany({ where: { role: 'HR_ADMIN' } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'New Leave Request',
          message: `${req.user?.fullName} submitted a ${data.leaveType} Leave request for ${totalDays} day(s).`,
          type: 'LEAVE',
          link: '/leaves',
        },
      });
    }

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Employee',
      action: 'LEAVE_APPLY',
      entityType: 'LEAVE',
      entityId: leave.id,
      details: `Applied for ${totalDays} days ${data.leaveType} leave (${data.startDate} to ${data.endDate})`,
      ipAddress: req.ip,
    });

    res.status(201).json({ message: 'Leave application submitted successfully!', leave });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Failed to submit leave application' });
  }
});

// GET /api/leaves/my-leaves - Employee views own leaves and balances
router.get('/my-leaves', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.json({ leaves: [], balances: { paid: 12, sick: 8, unpaid: 0, usedPaid: 0, usedSick: 0, usedUnpaid: 0 } });
    }

    const leaves = await prisma.leaveRequest.findMany({
      where: { employeeId },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate balances
    let usedPaid = 0;
    let usedSick = 0;
    let usedUnpaid = 0;

    leaves.forEach((l: any) => {
      if (l.status === 'APPROVED') {
        if (l.leaveType === 'PAID') usedPaid += l.totalDays;
        if (l.leaveType === 'SICK') usedSick += l.totalDays;
        if (l.leaveType === 'UNPAID') usedUnpaid += l.totalDays;
      }
    });

    const balances = {
      totalPaid: 12,
      totalSick: 8,
      usedPaid,
      usedSick,
      usedUnpaid,
      remainingPaid: Math.max(0, 12 - usedPaid),
      remainingSick: Math.max(0, 8 - usedSick),
    };

    res.json({ leaves, balances });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch leaves' });
  }
});

// GET /api/leaves/all - Admin views all leave requests
router.get('/all', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { status, leaveType, department } = req.query;

    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = String(status);
    }
    if (leaveType && leaveType !== 'ALL') {
      where.leaveType = String(leaveType);
    }
    if (department && department !== 'ALL') {
      where.employee = { department: String(department) };
    }

    const leaves = await prisma.leaveRequest.findMany({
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
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });

    res.json(leaves);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch all leaves' });
  }
});

// POST /api/leaves/:id/review - Admin Approve or Reject with Auto-Sync to Attendance
router.post('/:id/review', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const reviewSchema = z.object({
      status: z.enum(['APPROVED', 'REJECTED']),
      adminComment: z.string().optional(),
    });

    const { status, adminComment } = reviewSchema.parse(req.body);

    const leave = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: { include: { user: true } } },
    });

    if (!leave) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    // Execute review with Atomic Transaction
    const updatedLeave = await prisma.$transaction(async (tx: any) => {
      // 1. Update Leave Status
      const updated = await tx.leaveRequest.update({
        where: { id },
        data: {
          status,
          adminComment: adminComment || null,
          reviewedBy: req.user?.fullName || 'HR Admin',
          reviewedAt: new Date(),
        },
      });

      // 2. If Approved -> Auto-Sync to Attendance Calendar!
      if (status === 'APPROVED') {
        const dateList = getDatesInRange(new Date(leave.startDate), new Date(leave.endDate));

        for (const dateStr of dateList) {
          await tx.attendance.upsert({
            where: {
              employeeId_date: {
                employeeId: leave.employeeId,
                date: dateStr,
              },
            },
            update: {
              status: 'LEAVE',
              totalHours: 0,
              notes: `Approved ${leave.leaveType} Leave (${adminComment || 'Authorized by HR'})`,
            },
            create: {
              employeeId: leave.employeeId,
              date: dateStr,
              status: 'LEAVE',
              totalHours: 0,
              notes: `Approved ${leave.leaveType} Leave (${adminComment || 'Authorized by HR'})`,
            },
          });
        }
      }

      // 3. Create Notification for Employee
      if (leave.employee.userId) {
        await tx.notification.create({
          data: {
            userId: leave.employee.userId,
            title: `Leave Request ${status === 'APPROVED' ? 'Approved' : 'Rejected'}`,
            message: `Your ${leave.leaveType} Leave request for ${leave.totalDays} day(s) was ${status.toLowerCase()} by HR. ${adminComment ? `Note: "${adminComment}"` : ''}`,
            type: 'LEAVE',
            link: '/leaves',
          },
        });
      }

      return updated;
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: status === 'APPROVED' ? 'LEAVE_APPROVE' : 'LEAVE_REJECT',
      entityType: 'LEAVE',
      entityId: id,
      details: `${status} leave for ${leave.employee.firstName} ${leave.employee.lastName}. Comment: ${adminComment || 'None'}`,
      ipAddress: req.ip,
    });

    res.json({ message: `Leave request has been ${status.toLowerCase()}!`, leave: updatedLeave });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Failed to review leave request' });
  }
});

export default router;
