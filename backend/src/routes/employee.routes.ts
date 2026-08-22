import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { logAudit } from '../middleware/audit';

const router = Router();

// GET /api/employees - list employees with search and filters
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const { search, department, status } = req.query;

    const where: any = {};
    if (department && department !== 'ALL') {
      where.department = String(department);
    }
    if (status && status !== 'ALL') {
      where.status = String(status);
    }
    if (search) {
      const q = String(search);
      where.OR = [
        { firstName: { contains: q } },
        { lastName: { contains: q } },
        { employeeCode: { contains: q } },
        { designation: { contains: q } },
        { department: { contains: q } },
      ];
    }

    const employees = await prisma.employeeProfile.findMany({
      where,
      include: {
        user: {
          select: { email: true, role: true, isVerified: true },
        },
        salaryStructure: req.user?.role === 'HR_ADMIN',
      },
      orderBy: { firstName: 'asc' },
    });

    res.json(employees);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch employees' });
  }
});

// GET /api/employees/:id - get single employee profile
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Check RBAC: Employees can only view themselves or basic info of others
    const isSelfOrAdmin = req.user?.role === 'HR_ADMIN' || req.user?.employeeId === id;

    const employee = await prisma.employeeProfile.findUnique({
      where: { id },
      include: {
        user: { select: { email: true, role: true, isVerified: true } },
        salaryStructure: isSelfOrAdmin,
        documents: isSelfOrAdmin,
      },
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(employee);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch employee details' });
  }
});

// POST /api/employees - Admin creates new employee
router.post('/', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const createSchema = z.object({
      email: z.string().email(),
      password: z.string().min(6).default('Dayflow@123'),
      role: z.enum(['EMPLOYEE', 'HR_ADMIN']).default('EMPLOYEE'),
      employeeCode: z.string().min(2),
      firstName: z.string().min(1),
      lastName: z.string().min(1),
      phone: z.string().optional(),
      address: z.string().optional(),
      department: z.string().min(1),
      designation: z.string().min(1),
      joiningDate: z.string().optional(),
      basicSalary: z.number().min(0).default(5000),
      hra: z.number().min(0).default(1500),
      allowances: z.number().min(0).default(800),
      deductions: z.number().min(0).default(500),
    });

    const data = createSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingUser) return res.status(400).json({ error: 'Email already exists' });

    const existingCode = await prisma.employeeProfile.findUnique({ where: { employeeCode: data.employeeCode } });
    if (existingCode) return res.status(400).json({ error: 'Employee Code already exists' });

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const netSalary = data.basicSalary + data.hra + data.allowances - data.deductions;

    const newEmployee = await prisma.$transaction(async (tx: any) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          role: data.role,
          isVerified: true,
          employee: {
            create: {
              employeeCode: data.employeeCode,
              firstName: data.firstName,
              lastName: data.lastName,
              phone: data.phone,
              address: data.address,
              department: data.department,
              designation: data.designation,
              joiningDate: data.joiningDate ? new Date(data.joiningDate) : new Date(),
              status: 'ACTIVE',
            },
          },
        },
        include: { employee: true },
      });

      if (user.employee) {
        await tx.salaryStructure.create({
          data: {
            employeeId: user.employee.id,
            basicSalary: data.basicSalary,
            hra: data.hra,
            allowances: data.allowances,
            deductions: data.deductions,
            netSalary,
          },
        });
      }

      return user.employee;
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'EMPLOYEE_CREATE',
      entityType: 'EMPLOYEE',
      entityId: newEmployee?.id,
      details: `Created employee ${data.firstName} ${data.lastName} (${data.employeeCode})`,
      ipAddress: req.ip,
    });

    res.status(201).json(newEmployee);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Failed to create employee' });
  }
});

// PUT /api/employees/:id - Admin updates full employee
router.put('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      department,
      designation,
      phone,
      address,
      status,
      basicSalary,
      hra,
      allowances,
      deductions,
    } = req.body;

    const updated = await prisma.$transaction(async (tx: any) => {
      const emp = await tx.employeeProfile.update({
        where: { id },
        data: {
          firstName,
          lastName,
          department,
          designation,
          phone,
          address,
          status,
        },
      });

      if (basicSalary !== undefined) {
        const net = Number(basicSalary) + Number(hra || 0) + Number(allowances || 0) - Number(deductions || 0);
        await tx.salaryStructure.upsert({
          where: { employeeId: id },
          update: {
            basicSalary: Number(basicSalary),
            hra: Number(hra || 0),
            allowances: Number(allowances || 0),
            deductions: Number(deductions || 0),
            netSalary: net,
          },
          create: {
            employeeId: id,
            basicSalary: Number(basicSalary),
            hra: Number(hra || 0),
            allowances: Number(allowances || 0),
            deductions: Number(deductions || 0),
            netSalary: net,
          },
        });
      }

      return emp;
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'EMPLOYEE_UPDATE',
      entityType: 'EMPLOYEE',
      entityId: id,
      details: `Admin updated profile for employee ID ${id}`,
      ipAddress: req.ip,
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to update employee' });
  }
});

// PATCH /api/employees/:id/self - Employee limited self-update
router.patch('/:id/self', requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Strict RBAC: only self
    if (req.user?.employeeId !== id && req.user?.role !== 'HR_ADMIN') {
      return res.status(403).json({ error: 'You can only update your own profile.' });
    }

    const { phone, address, avatarUrl } = req.body;

    const updated = await prisma.employeeProfile.update({
      where: { id },
      data: {
        phone,
        address,
        avatarUrl,
      },
    });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'User',
      action: 'PROFILE_SELF_UPDATE',
      entityType: 'EMPLOYEE',
      entityId: id,
      details: `Self profile update: phone/address/avatar`,
      ipAddress: req.ip,
    });

    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to update profile' });
  }
});

// DELETE /api/employees/:id - Admin delete employee
router.delete('/:id', requireAuth, requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const emp = await prisma.employeeProfile.findUnique({ where: { id } });
    if (!emp) return res.status(404).json({ error: 'Employee not found' });

    await prisma.user.delete({ where: { id: emp.userId } });

    await logAudit({
      userId: req.user!.id,
      userName: req.user!.fullName || 'Admin',
      action: 'EMPLOYEE_DELETE',
      entityType: 'EMPLOYEE',
      entityId: id,
      details: `Deleted employee ${emp.firstName} ${emp.lastName} (${emp.employeeCode})`,
      ipAddress: req.ip,
    });

    res.json({ message: 'Employee deleted successfully' });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to delete employee' });
  }
});

export default router;
