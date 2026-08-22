import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../prisma';
import { generateToken, requireAuth } from '../middleware/auth';
import { logAudit } from '../middleware/audit';

const router = Router();

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['EMPLOYEE', 'HR_ADMIN']).default('EMPLOYEE'),
  employeeCode: z.string().min(2),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  department: z.string().min(1),
  designation: z.string().min(1),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const data = signupSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    const existingCode = await prisma.employeeProfile.findUnique({
      where: { employeeCode: data.employeeCode },
    });
    if (existingCode) {
      return res.status(400).json({ error: 'Employee Code is already in use.' });
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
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
            department: data.department,
            designation: data.designation,
            phone: data.phone,
            status: 'ACTIVE',
          },
        },
      },
      include: { employee: true },
    });

    if (user.employee) {
      // Create initial default salary structure
      await prisma.salaryStructure.create({
        data: {
          employeeId: user.employee.id,
          basicSalary: 5000,
          hra: 1500,
          allowances: 800,
          deductions: 500,
          netSalary: 6800,
        },
      });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.id,
      employeeCode: user.employee?.employeeCode,
      fullName: `${user.employee?.firstName} ${user.employee?.lastName}`,
    });

    await logAudit({
      userId: user.id,
      userName: `${user.employee?.firstName} ${user.employee?.lastName}`,
      action: 'SIGNUP',
      entityType: 'USER',
      entityId: user.id,
      details: `New ${user.role} registered: ${user.email}`,
      ipAddress: req.ip,
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employee: user.employee,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Signup failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { employee: true },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.id,
      employeeCode: user.employee?.employeeCode,
      fullName: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'Admin',
    });

    await logAudit({
      userId: user.id,
      userName: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'Admin',
      action: 'LOGIN',
      entityType: 'USER',
      entityId: user.id,
      details: `User logged in: ${user.email} (${user.role})`,
      ipAddress: req.ip,
    });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employee: user.employee,
      },
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors.map(e => e.message).join(', ') });
    }
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// POST /api/auth/demo-login
router.post('/demo-login', async (req: Request, res: Response) => {
  try {
    const { role } = req.body; // 'admin' or 'employee'
    const targetEmail = role === 'admin' ? 'admin@dayflow.com' : 'alex.rivers@dayflow.com';

    const user = await prisma.user.findUnique({
      where: { email: targetEmail },
      include: { employee: true },
    });

    if (!user) {
      return res.status(404).json({ error: `Demo account (${targetEmail}) not found. Please run seed script.` });
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employee?.id,
      employeeCode: user.employee?.employeeCode,
      fullName: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'Admin',
    });

    res.json({
      message: `Logged in as Demo ${user.role}`,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employee: user.employee,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Demo login failed' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        employee: {
          include: {
            salaryStructure: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      employee: user.employee,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch user' });
  }
});

export default router;
