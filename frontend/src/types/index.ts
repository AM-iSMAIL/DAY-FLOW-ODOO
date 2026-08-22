export type UserRole = 'EMPLOYEE' | 'HR_ADMIN';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
  employee?: EmployeeProfile;
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  department: string;
  designation: string;
  joiningDate: string;
  avatarUrl?: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  user?: {
    email: string;
    role: UserRole;
    isVerified: boolean;
  };
  salaryStructure?: SalaryStructure;
  documents?: Document[];
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  totalHours: number;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE';
  notes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationName?: string | null;
  isVerifiedLocation?: boolean;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department: string;
    designation: string;
    avatarUrl?: string;
  };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: 'PAID' | 'SICK' | 'UNPAID';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminComment?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department: string;
    designation: string;
    avatarUrl?: string;
  };
}

export interface LeaveBalances {
  totalPaid: number;
  totalSick: number;
  usedPaid: number;
  usedSick: number;
  usedUnpaid: number;
  remainingPaid: number;
  remainingSick: number;
}

export interface SalaryStructure {
  id: string;
  employeeId: string;
  basicSalary: number;
  hra: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  effectiveDate: string;
  employee?: EmployeeProfile;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  month: number;
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: 'DRAFT' | 'PROCESSED' | 'PAID';
  paidAt?: string | null;
  payslipUrl?: string | null;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department: string;
    designation: string;
    avatarUrl?: string;
  };
}

export interface Document {
  id: string;
  employeeId: string;
  title: string;
  documentType: 'ID_PROOF' | 'CONTRACT' | 'CERTIFICATE' | 'TAX_FORM';
  fileUrl: string;
  uploadedAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  userName: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'LEAVE' | 'PAYROLL' | 'ATTENDANCE' | 'SYSTEM';
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface DashboardKPIs {
  totalEmployees: number;
  attendanceRate: number;
  presentToday: number;
  onLeaveToday: number;
  absentToday: number;
  pendingLeaves: number;
  totalPayroll: number;
}

export interface IntelligentInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface DashboardAnalytics {
  kpis: DashboardKPIs;
  departmentDistribution: { name: string; count: number }[];
  attendanceTrends: { date: string; present: number; absent: number; leave: number }[];
  insights: IntelligentInsight[];
}
