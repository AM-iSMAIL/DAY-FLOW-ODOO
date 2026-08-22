import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { logAudit } from '../middleware/audit';

const router = Router();

// GET /api/payroll/my-records - Employee views their payroll history
router.get('/my-records', requireAuth, async (req: Request, res: Response) => {
  try {
    const employeeId = req.user?.employeeId;
    if (!employeeId) {
      return res.json({ records: [], structure: null });
    }

    const records = await prisma.payrollRecord.findMany({
      where: { employeeId },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    const structure = await prisma.salaryStructure.findUnique({
      where: { employeeId },
    });

    res.json({ records, structure });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch payroll records' });
  }
});

// GET /api/payroll/all - Admin views all payroll records
router.get('/all', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { month, year, department, status } = req.query;

    const where: any = {};
    if (month) where.month = Number(month);
    if (year) where.year = Number(year);
    if (status && status !== 'ALL') where.status = String(status);
    if (department && department !== 'ALL') {
      where.employee = { department: String(department) };
    }

    const records = await prisma.payrollRecord.findMany({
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
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    res.json(records);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch all payroll records' });
  }
});

// GET /api/payroll/structure/:employeeId - View salary structure
router.get('/structure/:employeeId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { employeeId } = req.params;

    // RBAC: Self or Admin
    if (req.user?.role !== 'HR_ADMIN' && req.user?.employeeId !== employeeId) {
      return res.status(403).json({ error: 'Access denied to salary structure.' });
    }

    const structure = await prisma.salaryStructure.findUnique({
      where: { employeeId },
      include: { employee: true },
    });

    if (!structure) {
      return res.status(404).json({ error: 'Salary structure not configured.' });
    }

    res.json(structure);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch salary structure' });
  }
});

// PUT /api/payroll/structure/:employeeId - Admin updates salary structure
router.put('/structure/:employeeId', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { employeeId } = req.params;
    const structureSchema = z.object({
      basicSalary: z.number().min(0),
      hra: z.number().min(0).default(0),
      allowances: z.number().min(0).default(0),
      deductions: z.number().min(0).default(0),
    });

    const data = structureSchema.parse(req.body);
    const netSalary = data.basicSalary + data.hra + data.allowances - data.deductions;

    const structure = await prisma.salaryStructure.upsert({
      where: { employeeId },
      update: {
        basicSalary: data.basicSalary,
        hra: data.hra,
        allowances: data.allowances,
        deductions: data.deductions,
        netSalary,
        effectiveDate: new Date(),
      },
      create: {
        employeeId,
        basicSalary: data.basicSalary,
        hra: data.hra,
        allowances: data.allowances,
        deductions: data.deductions,
        netSalary,
      },
      include: { employee: true },
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'SALARY_UPDATE',
      entityType: 'PAYROLL',
      entityId: structure.id,
      details: `Updated salary for ${structure.employee.firstName} ${structure.employee.lastName}. Net: $${netSalary}`,
      ipAddress: req.ip,
    });

    res.json({ message: 'Salary structure updated successfully', structure });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Failed to update salary structure' });
  }
});

// POST /api/payroll/generate-monthly - Admin runs monthly batch payroll
router.post('/generate-monthly', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { month, year } = req.body;
    const targetMonth = Number(month) || new Date().getMonth() + 1;
    const targetYear = Number(year) || new Date().getFullYear();

    const activeEmployees = await prisma.employeeProfile.findMany({
      where: { status: 'ACTIVE' },
      include: { salaryStructure: true, user: true },
    });

    let generatedCount = 0;

    for (const emp of activeEmployees) {
      if (!emp.salaryStructure) continue;

      const struct = emp.salaryStructure;

      await prisma.payrollRecord.upsert({
        where: {
          employeeId_month_year: {
            employeeId: emp.id,
            month: targetMonth,
            year: targetYear,
          },
        },
        update: {
          basicSalary: struct.basicSalary,
          allowances: struct.hra + struct.allowances,
          deductions: struct.deductions,
          netSalary: struct.netSalary,
          status: 'PAID',
          paidAt: new Date(),
        },
        create: {
          employeeId: emp.id,
          month: targetMonth,
          year: targetYear,
          basicSalary: struct.basicSalary,
          allowances: struct.hra + struct.allowances,
          deductions: struct.deductions,
          netSalary: struct.netSalary,
          status: 'PAID',
          paidAt: new Date(),
        },
      });

      generatedCount++;

      // Notify employee
      if (emp.userId) {
        await prisma.notification.create({
          data: {
            userId: emp.userId,
            title: `Payslip Released (${targetMonth}/${targetYear})`,
            message: `Your salary slip for ${targetMonth}/${targetYear} of $${struct.netSalary.toLocaleString()} is now ready for viewing.`,
            type: 'PAYROLL',
            link: '/payroll',
          },
        });
      }
    }

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'PAYROLL_GENERATE',
      entityType: 'PAYROLL',
      details: `Generated and authorized payroll for ${targetMonth}/${targetYear} across ${generatedCount} employees.`,
      ipAddress: req.ip,
    });

    res.json({ message: `Successfully generated payroll for ${generatedCount} employees!`, count: generatedCount });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate monthly payroll' });
  }
});

// GET /api/payroll/payslip/:id - Get detailed payslip payload for printable/PDF rendering
router.get('/payslip/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const record = await prisma.payrollRecord.findUnique({
      where: { id },
      include: {
        employee: {
          include: {
            salaryStructure: true,
            user: { select: { email: true } },
          },
        },
      },
    });

    if (!record) {
      return res.status(404).json({ error: 'Payroll record not found' });
    }

    // RBAC: Self or Admin
    if (req.user?.role !== 'HR_ADMIN' && req.user?.employeeId !== record.employeeId) {
      return res.status(403).json({ error: 'Unauthorized to view this payslip' });
    }

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    const payslipData = {
      id: record.id,
      payslipNumber: `PS-${record.year}${String(record.month).padStart(2, '0')}-${record.employee.employeeCode}`,
      period: `${monthNames[record.month - 1]} ${record.year}`,
      paymentStatus: record.status,
      paymentDate: record.paidAt || record.createdAt,
      company: {
        name: 'Dayflow Technologies Inc.',
        tagline: 'Every workday, perfectly aligned.',
        address: '100 Enterprise Way, Suite 400, Silicon Valley, CA 94025',
        taxId: 'US-EIN-948291048',
        email: 'payroll@dayflow.com',
      },
      employee: {
        id: record.employee.id,
        code: record.employee.employeeCode,
        name: `${record.employee.firstName} ${record.employee.lastName}`,
        email: record.employee.user.email,
        department: record.employee.department,
        designation: record.employee.designation,
        joiningDate: record.employee.joiningDate,
      },
      earnings: [
        { label: 'Basic Salary', amount: record.basicSalary },
        { label: 'House Rent Allowance (HRA)', amount: record.employee.salaryStructure?.hra || 0 },
        { label: 'Special & Medical Allowances', amount: record.employee.salaryStructure?.allowances || 0 },
      ],
      deductions: [
        { label: 'Provident Fund (PF) & Social Security', amount: (record.employee.salaryStructure?.deductions || 0) * 0.45 },
        { label: 'Tax Deducted at Source (TDS)', amount: (record.employee.salaryStructure?.deductions || 0) * 0.55 },
      ],
      totals: {
        grossEarnings: record.basicSalary + (record.employee.salaryStructure?.hra || 0) + (record.employee.salaryStructure?.allowances || 0),
        totalDeductions: record.deductions,
        netPayable: record.netSalary,
      },
    };

    res.json(payslipData);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch payslip data' });
  }
});

export default router;
