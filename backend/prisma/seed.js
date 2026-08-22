"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting Dayflow HRMS Database Seed...');
    // Clean existing tables
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.document.deleteMany();
    await prisma.payrollRecord.deleteMany();
    await prisma.salaryStructure.deleteMany();
    await prisma.leaveRequest.deleteMany();
    await prisma.attendance.deleteMany();
    await prisma.employeeProfile.deleteMany();
    await prisma.user.deleteMany();
    const adminPassword = await bcryptjs_1.default.hash('Admin@123', 10);
    const userPassword = await bcryptjs_1.default.hash('User@123', 10);
    // 1. Create HR Admin User & Profile
    const adminUser = await prisma.user.create({
        data: {
            email: 'admin@dayflow.com',
            password: adminPassword,
            role: 'HR_ADMIN',
            isVerified: true,
            employee: {
                create: {
                    employeeCode: 'EMP-001',
                    firstName: 'Eleanor',
                    lastName: 'Vance',
                    phone: '+1 (555) 019-2834',
                    address: '452 Innovation Blvd, Suite 800, San Francisco, CA',
                    department: 'Human Resources',
                    designation: 'Head of People & Operations',
                    joiningDate: new Date('2023-01-15'),
                    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                    status: 'ACTIVE',
                },
            },
        },
        include: { employee: true },
    });
    // 2. Create Employee Users & Profiles
    const employeesData = [
        {
            email: 'alex.rivers@dayflow.com',
            code: 'EMP-101',
            first: 'Alex',
            last: 'Rivers',
            phone: '+1 (555) 382-9102',
            address: '742 Evergreen Terrace, San Francisco, CA',
            dept: 'Engineering',
            title: 'Senior Full Stack Engineer',
            joinDate: new Date('2023-04-10'),
            avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
            basic: 6500,
            hra: 2200,
            allowance: 1100,
            deductions: 800,
        },
        {
            email: 'sarah.chen@dayflow.com',
            code: 'EMP-102',
            first: 'Sarah',
            last: 'Chen',
            phone: '+1 (555) 491-0294',
            address: '128 Mission District Way, San Francisco, CA',
            dept: 'Design',
            title: 'Lead Product Designer',
            joinDate: new Date('2023-06-01'),
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
            basic: 5800,
            hra: 1900,
            allowance: 900,
            deductions: 650,
        },
        {
            email: 'marcus.vance@dayflow.com',
            code: 'EMP-103',
            first: 'Marcus',
            last: 'Sterling',
            phone: '+1 (555) 782-3901',
            address: '394 Pine Street, Oakland, CA',
            dept: 'Marketing',
            title: 'Growth Marketing Lead',
            joinDate: new Date('2023-09-15'),
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
            basic: 5200,
            hra: 1700,
            allowance: 800,
            deductions: 550,
        },
        {
            email: 'priya.patel@dayflow.com',
            code: 'EMP-104',
            first: 'Priya',
            last: 'Patel',
            phone: '+1 (555) 892-1048',
            address: '88 Fremont St, San Jose, CA',
            dept: 'Finance',
            title: 'Senior Financial Analyst',
            joinDate: new Date('2024-01-08'),
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
            basic: 6000,
            hra: 2000,
            allowance: 1000,
            deductions: 750,
        },
        {
            email: 'david.kim@dayflow.com',
            code: 'EMP-105',
            first: 'David',
            last: 'Kim',
            phone: '+1 (555) 902-3948',
            address: '512 Castro St, San Francisco, CA',
            dept: 'Engineering',
            title: 'DevOps & Cloud Architect',
            joinDate: new Date('2024-03-20'),
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
            basic: 6800,
            hra: 2300,
            allowance: 1200,
            deductions: 850,
        },
    ];
    const createdEmployees = [];
    // Admin salary
    if (adminUser.employee) {
        await prisma.salaryStructure.create({
            data: {
                employeeId: adminUser.employee.id,
                basicSalary: 8500,
                hra: 2800,
                allowances: 1500,
                deductions: 1100,
                netSalary: 8500 + 2800 + 1500 - 1100,
            },
        });
        createdEmployees.push(adminUser.employee);
    }
    for (const emp of employeesData) {
        const user = await prisma.user.create({
            data: {
                email: emp.email,
                password: userPassword,
                role: 'EMPLOYEE',
                isVerified: true,
                employee: {
                    create: {
                        employeeCode: emp.code,
                        firstName: emp.first,
                        lastName: emp.last,
                        phone: emp.phone,
                        address: emp.address,
                        department: emp.dept,
                        designation: emp.title,
                        joiningDate: emp.joinDate,
                        avatarUrl: emp.avatar,
                        status: 'ACTIVE',
                    },
                },
            },
            include: { employee: true },
        });
        if (user.employee) {
            createdEmployees.push(user.employee);
            // Create Salary Structure
            const net = emp.basic + emp.hra + emp.allowance - emp.deductions;
            await prisma.salaryStructure.create({
                data: {
                    employeeId: user.employee.id,
                    basicSalary: emp.basic,
                    hra: emp.hra,
                    allowances: emp.allowance,
                    deductions: emp.deductions,
                    netSalary: net,
                },
            });
            // Create Payroll Records for past 2 months
            const months = [
                { m: 1, y: 2026, status: 'PAID' },
                { m: 2, y: 2026, status: 'PROCESSED' },
            ];
            for (const pr of months) {
                await prisma.payrollRecord.create({
                    data: {
                        employeeId: user.employee.id,
                        month: pr.m,
                        year: pr.y,
                        basicSalary: emp.basic,
                        allowances: emp.hra + emp.allowance,
                        deductions: emp.deductions,
                        netSalary: net,
                        status: pr.status,
                        paidAt: pr.status === 'PAID' ? new Date(`${pr.y}-0${pr.m}-28`) : null,
                    },
                });
            }
            // Create Documents
            await prisma.document.createMany({
                data: [
                    {
                        employeeId: user.employee.id,
                        title: 'Employment Agreement 2026',
                        documentType: 'CONTRACT',
                        fileUrl: '/docs/employment_agreement.pdf',
                    },
                    {
                        employeeId: user.employee.id,
                        title: 'Government Identity Proof',
                        documentType: 'ID_PROOF',
                        fileUrl: '/docs/id_proof.pdf',
                    },
                    {
                        employeeId: user.employee.id,
                        title: 'W-4 / Tax Withholding Certificate',
                        documentType: 'TAX_FORM',
                        fileUrl: '/docs/tax_form.pdf',
                    },
                ],
            });
        }
    }
    // 3. Generate 30-day Attendance History for each employee
    const today = new Date();
    for (const emp of createdEmployees) {
        for (let i = 28; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
            const dateStr = d.toISOString().split('T')[0];
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                continue; // skip weekends
            }
            let status = 'PRESENT';
            let checkIn = new Date(d);
            checkIn.setHours(9, Math.floor(Math.random() * 20), 0);
            let checkOut = new Date(d);
            checkOut.setHours(17, 30 + Math.floor(Math.random() * 45), 0);
            let hours = 8.5;
            // Realistic variation
            if (i === 2 && emp.firstName === 'Alex') {
                status = 'HALF_DAY';
                checkOut.setHours(13, 15, 0);
                hours = 4.2;
            }
            else if (i === 5 && emp.firstName === 'Sarah') {
                status = 'LEAVE';
                checkIn = null;
                checkOut = null;
                hours = 0;
            }
            else if (i === 12 && emp.firstName === 'David') {
                status = 'ABSENT';
                checkIn = null;
                checkOut = null;
                hours = 0;
            }
            // Check if today: set check-in only for active feel
            if (i === 0) {
                checkOut = null;
                hours = 0;
            }
            await prisma.attendance.create({
                data: {
                    employeeId: emp.id,
                    date: dateStr,
                    checkIn,
                    checkOut,
                    totalHours: hours,
                    status,
                    notes: status === 'LEAVE' ? 'Approved Sick Leave' : (status === 'HALF_DAY' ? 'Doctor appointment' : null),
                },
            });
        }
    }
    // 4. Create Sample Leave Requests
    const alexEmp = createdEmployees.find(e => e.firstName === 'Alex');
    const sarahEmp = createdEmployees.find(e => e.firstName === 'Sarah');
    const marcusEmp = createdEmployees.find(e => e.firstName === 'Marcus');
    if (alexEmp) {
        await prisma.leaveRequest.create({
            data: {
                employeeId: alexEmp.id,
                leaveType: 'PAID',
                startDate: new Date('2026-03-10'),
                endDate: new Date('2026-03-12'),
                totalDays: 3,
                reason: 'Family vacation and attending tech symposium.',
                status: 'PENDING',
            },
        });
        await prisma.leaveRequest.create({
            data: {
                employeeId: alexEmp.id,
                leaveType: 'SICK',
                startDate: new Date('2026-02-04'),
                endDate: new Date('2026-02-04'),
                totalDays: 1,
                reason: 'Severe seasonal flu.',
                status: 'APPROVED',
                adminComment: 'Get well soon, Alex. Approved.',
                reviewedBy: 'Eleanor Vance (HR)',
                reviewedAt: new Date('2026-02-04T08:30:00Z'),
            },
        });
    }
    if (sarahEmp) {
        await prisma.leaveRequest.create({
            data: {
                employeeId: sarahEmp.id,
                leaveType: 'UNPAID',
                startDate: new Date('2026-03-18'),
                endDate: new Date('2026-03-19'),
                totalDays: 2,
                reason: 'Personal relocation and home setup.',
                status: 'PENDING',
            },
        });
    }
    if (marcusEmp) {
        await prisma.leaveRequest.create({
            data: {
                employeeId: marcusEmp.id,
                leaveType: 'PAID',
                startDate: new Date('2026-01-20'),
                endDate: new Date('2026-01-22'),
                totalDays: 3,
                reason: 'Annual personal leave.',
                status: 'APPROVED',
                adminComment: 'Approved as per marketing schedule.',
                reviewedBy: 'Eleanor Vance (HR)',
                reviewedAt: new Date('2026-01-18T10:00:00Z'),
            },
        });
    }
    // 5. Create In-App Notifications
    if (adminUser) {
        await prisma.notification.createMany({
            data: [
                {
                    userId: adminUser.id,
                    title: 'Pending Leave Request',
                    message: 'Alex Rivers applied for 3 days of Paid Leave (Mar 10 - Mar 12).',
                    type: 'LEAVE',
                    link: '/leaves',
                },
                {
                    userId: adminUser.id,
                    title: 'Pending Leave Request',
                    message: 'Sarah Chen applied for 2 days of Unpaid Leave (Mar 18 - Mar 19).',
                    type: 'LEAVE',
                    link: '/leaves',
                },
                {
                    userId: adminUser.id,
                    title: 'Payroll Cycle Ready',
                    message: 'February 2026 payroll calculation is ready for final authorization.',
                    type: 'PAYROLL',
                    link: '/payroll',
                },
            ],
        });
    }
    // 6. Create Initial Audit Logs
    await prisma.auditLog.createMany({
        data: [
            {
                userId: adminUser.id,
                userName: 'Eleanor Vance (HR Admin)',
                action: 'LOGIN',
                entityType: 'USER',
                entityId: adminUser.id,
                details: 'Admin user logged in successfully from secure IP.',
                ipAddress: '192.168.1.100',
            },
            {
                userId: adminUser.id,
                userName: 'Eleanor Vance (HR Admin)',
                action: 'LEAVE_APPROVE',
                entityType: 'LEAVE',
                details: 'Approved Sick Leave request for Alex Rivers (EMP-101).',
                ipAddress: '192.168.1.100',
            },
            {
                userId: adminUser.id,
                userName: 'Eleanor Vance (HR Admin)',
                action: 'SALARY_UPDATE',
                entityType: 'PAYROLL',
                details: 'Updated base salary structure for David Kim (EMP-105).',
                ipAddress: '192.168.1.100',
            },
        ],
    });
    console.log('✅ Dayflow HRMS Seed Completed Successfully!');
    console.log('🔑 Demo Accounts:');
    console.log('   Admin:    admin@dayflow.com / Admin@123');
    console.log('   Employee: alex.rivers@dayflow.com / User@123');
    console.log('   Employee: sarah.chen@dayflow.com / User@123');
}
main()
    .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
