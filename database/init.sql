-- =========================================================
-- DAYFLOW HRMS — RELATIONAL DATABASE INITIALIZATION SCRIPT
-- PostgreSQL 15+ / 16+ Production DDL
-- =========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "email" TEXT UNIQUE NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT DEFAULT 'EMPLOYEE' NOT NULL,
    "isVerified" BOOLEAN DEFAULT true NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Employee Profile Table
CREATE TABLE IF NOT EXISTS "EmployeeProfile" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT UNIQUE NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "employeeCode" TEXT UNIQUE NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "department" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "joiningDate" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "avatarUrl" TEXT,
    "status" TEXT DEFAULT 'ACTIVE' NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Attendance Table
CREATE TABLE IF NOT EXISTS "Attendance" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "employeeId" TEXT NOT NULL REFERENCES "EmployeeProfile"("id") ON DELETE CASCADE,
    "date" TEXT NOT NULL,
    "checkIn" TIMESTAMP(3),
    "checkOut" TIMESTAMP(3),
    "totalHours" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "status" TEXT DEFAULT 'PRESENT' NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "Attendance_employeeId_date_key" UNIQUE ("employeeId", "date")
);

-- 4. Leave Request Table
CREATE TABLE IF NOT EXISTS "LeaveRequest" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "employeeId" TEXT NOT NULL REFERENCES "EmployeeProfile"("id") ON DELETE CASCADE,
    "leaveType" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "totalDays" INTEGER DEFAULT 1 NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT DEFAULT 'PENDING' NOT NULL,
    "adminComment" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. Salary Structure Table
CREATE TABLE IF NOT EXISTS "SalaryStructure" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "employeeId" TEXT UNIQUE NOT NULL REFERENCES "EmployeeProfile"("id") ON DELETE CASCADE,
    "basicSalary" DOUBLE PRECISION NOT NULL,
    "hra" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "allowances" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "deductions" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "netSalary" DOUBLE PRECISION NOT NULL,
    "effectiveDate" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. Payroll Record Table
CREATE TABLE IF NOT EXISTS "PayrollRecord" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "employeeId" TEXT NOT NULL REFERENCES "EmployeeProfile"("id") ON DELETE CASCADE,
    "month" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "basicSalary" DOUBLE PRECISION NOT NULL,
    "allowances" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "deductions" DOUBLE PRECISION DEFAULT 0 NOT NULL,
    "netSalary" DOUBLE PRECISION NOT NULL,
    "status" TEXT DEFAULT 'PROCESSED' NOT NULL,
    "paidAt" TIMESTAMP(3),
    "payslipUrl" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT "PayrollRecord_employeeId_month_year_key" UNIQUE ("employeeId", "month", "year")
);

-- 7. Document Table
CREATE TABLE IF NOT EXISTS "Document" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "employeeId" TEXT NOT NULL REFERENCES "EmployeeProfile"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. Audit Log Table
CREATE TABLE IF NOT EXISTS "AuditLog" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    "userName" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. Notification Table
CREATE TABLE IF NOT EXISTS "Notification" (
    "id" TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT DEFAULT 'SYSTEM' NOT NULL,
    "isRead" BOOLEAN DEFAULT false NOT NULL,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Optimization Indexes
CREATE INDEX IF NOT EXISTS "idx_attendance_date" ON "Attendance"("date");
CREATE INDEX IF NOT EXISTS "idx_leave_status" ON "LeaveRequest"("status");
CREATE INDEX IF NOT EXISTS "idx_payroll_period" ON "PayrollRecord"("month", "year");
CREATE INDEX IF NOT EXISTS "idx_audit_action" ON "AuditLog"("action");
CREATE INDEX IF NOT EXISTS "idx_notification_user" ON "Notification"("userId", "isRead");
