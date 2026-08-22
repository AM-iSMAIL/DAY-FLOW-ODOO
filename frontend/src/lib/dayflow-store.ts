import { useSyncExternalStore } from "react";
import { api, type AuthUser, getStoredUser, getToken } from "./api";

export type Role = "hr" | "employee";

export type Employee = {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  jobTitle?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  status: "ACTIVE" | "ON_LEAVE" | "TERMINATED" | "active" | "on-leave" | "inactive";
  joiningDate?: string;
  basicSalary: number;
  hra?: number;
  allowances: number;
  deductions: number;
  netSalary?: number;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  employeeName?: string;
  date: string; // yyyy-mm-dd
  checkIn: string | null; // ISO
  checkOut: string | null; // ISO
  totalHours?: number;
  status: "PRESENT" | "LEAVE" | "ABSENT" | "HALF_DAY" | "present" | "leave" | "absent";
  notes?: string;
};

export type LeaveRequest = {
  id: string;
  employeeId: string;
  employeeName?: string;
  leaveType: "PAID" | "SICK" | "UNPAID" | "Casual" | "Sick" | "Earned" | "Unpaid";
  startDate: string;
  endDate: string;
  from?: string;
  to?: string;
  totalDays?: number;
  reason: string;
  remarks?: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "pending" | "approved" | "rejected";
  adminComment?: string;
  reviewComment?: string;
  reviewedBy?: string;
  createdAt: string;
};

export type PayrollRecord = {
  id: string;
  employeeId: string;
  employeeName?: string;
  month: number;
  year: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netSalary: number;
  status: "DRAFT" | "PROCESSED" | "PAID";
  paidAt?: string | null;
  payslipUrl?: string | null;
};

export type Session = {
  employeeId: string | null;
  name: string;
  email: string;
  role: Role;
  token?: string | null;
};

export type DayflowState = {
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  payroll: PayrollRecord[];
  session: Session | null;
  loading: boolean;
};

const empty: DayflowState = {
  employees: [],
  attendance: [],
  leaves: [],
  payroll: [],
  session: null,
  loading: false,
};

function initSession(): Session | null {
  const token = getToken();
  const user = getStoredUser();
  if (token && user) {
    return {
      employeeId: user.employee?.id ?? null,
      name: user.employee ? `${user.employee.firstName} ${user.employee.lastName}` : (user.email.split('@')[0]),
      email: user.email,
      role: user.role === 'HR_ADMIN' ? 'hr' : 'employee',
      token,
    };
  }
  return null;
}

export let state: DayflowState = {
  ...empty,
  session: typeof window !== "undefined" ? initSession() : null,
};

let hydrated = false;
const listeners = new Set<() => void>();

export function commit(next: DayflowState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (typeof window !== "undefined" && !hydrated) {
    hydrated = true;
    const s = initSession();
    if (s && (!state.session || state.session.email !== s.email)) {
      state = { ...state, session: s };
      setTimeout(() => actions.refresh(), 0);
    } else if (s) {
      setTimeout(() => actions.refresh(), 0);
    }
  }

  return () => listeners.delete(listener);
}

export function useDayflow(): DayflowState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => empty,
  );
}

export const today = () => new Date().toISOString().slice(0, 10);

export const actions = {
  async refresh() {
    try {
      const token = getToken();
      if (!token) return;

      const isHr = state.session?.role === "hr";

      // Fetch in parallel based on role
      const [empsRes, attRes, leavesRes, payrollRes] = await Promise.allSettled([
        api.employees.list(),
        isHr ? api.attendance.getAll() : api.attendance.getMyHistory(),
        isHr ? api.leaves.listAll() : api.leaves.getMyLeaves(),
        isHr ? api.payroll.getAll() : api.payroll.getMyRecords(),
      ]);

      let employees: Employee[] = [];
      if (empsRes.status === "fulfilled" && Array.isArray(empsRes.value)) {
        employees = empsRes.value.map((e: any) => ({
          id: e.id,
          employeeCode: e.employeeCode,
          firstName: e.firstName,
          lastName: e.lastName,
          name: `${e.firstName} ${e.lastName}`,
          email: e.user?.email || "",
          department: e.department,
          designation: e.designation,
          jobTitle: e.designation,
          phone: e.phone,
          address: e.address,
          avatarUrl: e.avatarUrl,
          status: e.status,
          joiningDate: e.joiningDate,
          basicSalary: e.salaryStructure?.basicSalary || 5000,
          hra: e.salaryStructure?.hra || 1500,
          allowances: e.salaryStructure?.allowances || 800,
          deductions: e.salaryStructure?.deductions || 500,
          netSalary: e.salaryStructure?.netSalary || 6800,
        }));
      }

      let attendance: AttendanceRecord[] = [];
      if (attRes.status === "fulfilled" && Array.isArray(attRes.value)) {
        attendance = attRes.value.map((a: any) => ({
          id: a.id,
          employeeId: a.employeeId,
          employeeName: a.employee ? `${a.employee.firstName} ${a.employee.lastName}` : undefined,
          date: a.date,
          checkIn: a.checkIn,
          checkOut: a.checkOut,
          totalHours: a.totalHours,
          status: a.status,
          notes: a.notes,
        }));
      }

      let rawLeavesList: any[] = [];
      if (leavesRes.status === "fulfilled") {
        const val = leavesRes.value;
        rawLeavesList = Array.isArray(val) ? val : val?.leaves || [];
      }

      const leaves: LeaveRequest[] = rawLeavesList.map((l: any) => ({
        id: l.id,
        employeeId: l.employeeId,
        employeeName: l.employee ? `${l.employee.firstName} ${l.employee.lastName}` : undefined,
        leaveType: l.leaveType,
        startDate: l.startDate,
        endDate: l.endDate,
        from: l.startDate?.slice(0, 10),
        to: l.endDate?.slice(0, 10),
        totalDays: l.totalDays,
        reason: l.reason,
        remarks: l.reason,
        status: l.status,
        adminComment: l.adminComment,
        reviewComment: l.adminComment,
        reviewedBy: l.reviewedBy,
        createdAt: l.createdAt,
      }));

      let rawPayrollList: any[] = [];
      if (payrollRes.status === "fulfilled") {
        const val = payrollRes.value;
        rawPayrollList = Array.isArray(val) ? val : val?.records || [];
      }

      const payroll: PayrollRecord[] = rawPayrollList.map((p: any) => ({
        id: p.id,
        employeeId: p.employeeId,
        employeeName: p.employee ? `${p.employee.firstName} ${p.employee.lastName}` : undefined,
        month: p.month,
        year: p.year,
        basicSalary: p.basicSalary,
        allowances: p.allowances,
        deductions: p.deductions,
        netSalary: p.netSalary,
        status: p.status,
        paidAt: p.paidAt,
        payslipUrl: p.payslipUrl,
      }));

      commit({
        ...state,
        employees,
        attendance,
        leaves,
        payroll,
        loading: false,
      });
    } catch (e) {
      console.error("Error refreshing state from API:", e);
      commit({ ...state, loading: false });
    }
  },

  async signIn(email: string, password: string) {
    const res = await api.auth.login(email, password);
    const session: Session = {
      employeeId: res.user.employee?.id ?? null,
      name: res.user.employee ? `${res.user.employee.firstName} ${res.user.employee.lastName}` : res.user.email.split('@')[0],
      email: res.user.email,
      role: res.user.role === 'HR_ADMIN' ? 'hr' : 'employee',
      token: res.token,
    };
    commit({ ...state, session });
    actions.refresh().catch((e) => console.warn("Background refresh failed:", e));
    return res;
  },

  async demoLogin(role: 'admin' | 'employee') {
    const res = await api.auth.demoLogin(role);
    const session: Session = {
      employeeId: res.user.employee?.id ?? null,
      name: res.user.employee ? `${res.user.employee.firstName} ${res.user.employee.lastName}` : res.user.email.split('@')[0],
      email: res.user.email,
      role: res.user.role === 'HR_ADMIN' ? 'hr' : 'employee',
      token: res.token,
    };
    commit({ ...state, session });
    actions.refresh().catch((e) => console.warn("Background refresh failed:", e));
    return res;
  },

  async signUp(payload: {
    email: string;
    password: string;
    role?: 'EMPLOYEE' | 'HR_ADMIN';
    employeeCode: string;
    firstName: string;
    lastName: string;
    department: string;
    designation: string;
    phone?: string;
  }) {
    const res = await api.auth.signup(payload);
    const session: Session = {
      employeeId: res.user.employee?.id ?? null,
      name: res.user.employee ? `${res.user.employee.firstName} ${res.user.employee.lastName}` : res.user.email.split('@')[0],
      email: res.user.email,
      role: res.user.role === 'HR_ADMIN' ? 'hr' : 'employee',
      token: res.token,
    };
    commit({ ...state, session });
    actions.refresh().catch((e) => console.warn("Background refresh failed:", e));
    return res;
  },

  signOut() {
    api.auth.logout();
    commit({ ...empty, session: null });
  },

  async addEmployee(input: any) {
    const res = await api.employees.create(input);
    await actions.refresh();
    return res;
  },

  async updateEmployee(id: string, patch: any) {
    const res = await api.employees.update(id, patch);
    await actions.refresh();
    return res;
  },

  async removeEmployee(id: string) {
    const res = await api.employees.delete(id);
    await actions.refresh();
    return res;
  },

  async checkIn(notes?: string) {
    const res = await api.attendance.checkIn({ notes });
    await actions.refresh();
    return res;
  },

  async checkOut(notes?: string) {
    const res = await api.attendance.checkOut({ notes });
    await actions.refresh();
    return res;
  },

  async requestLeave(input: {
    leaveType: 'PAID' | 'SICK' | 'UNPAID';
    startDate: string;
    endDate: string;
    reason: string;
  }) {
    const res = await api.leaves.request(input);
    await actions.refresh();
    return res;
  },

  async reviewLeave(id: string, status: 'APPROVED' | 'REJECTED', adminComment?: string) {
    const res = await api.leaves.review(id, status, adminComment);
    await actions.refresh();
    return res;
  },

  async generatePayroll(month: number, year: number) {
    const res = await api.payroll.generateMonthly(month, year);
    await actions.refresh();
    return res;
  },
};

export function datesBetween(from: string, to: string): string[] {
  const out: string[] = [];
  const start = new Date(from + "T00:00:00");
  const end = new Date(to + "T00:00:00");
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return out;
  for (let d = start; d <= end; d = new Date(d.getTime() + 86400000)) {
    out.push(d.toISOString().slice(0, 10));
  }
  return out.slice(0, 90);
}

/* ---------- derived selectors (always safe against undefined/null) ---------- */

export function todayAttendance(s: DayflowState) {
  const date = today();
  const attendanceList = s?.attendance || [];
  const employeeList = s?.employees || [];
  const records = attendanceList.filter((a) => a.date === date);
  const present = records.filter((a) => (a.status || "").toUpperCase() === "PRESENT" || (a.status || "").toUpperCase() === "HALF_DAY").length;
  const leave = records.filter((a) => (a.status || "").toUpperCase() === "LEAVE").length;
  const active = employeeList.filter((e) => (e.status || "").toUpperCase() === "ACTIVE").length || employeeList.length;
  const absent = Math.max(active - present - leave, 0);
  const rate = active > 0 ? Math.round((present / active) * 100) : 0;
  return { present, leave, absent, active, rate };
}

export function departmentCounts(s: DayflowState) {
  const map = new Map<string, number>();
  const employeeList = s?.employees || [];
  for (const e of employeeList) {
    if (!e.department) continue;
    map.set(e.department, (map.get(e.department) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function attendanceHistory(s: DayflowState) {
  const byDate = new Map<string, { present: number; leave: number; absent: number }>();
  const attendanceList = s?.attendance || [];
  const employeeList = s?.employees || [];
  for (const a of attendanceList) {
    const row = byDate.get(a.date) ?? { present: 0, leave: 0, absent: 0 };
    const st = (a.status || "").toLowerCase();
    if (st.includes("present") || st.includes("half")) row.present += 1;
    else if (st.includes("leave")) row.leave += 1;
    else row.absent += 1;
    byDate.set(a.date, row);
  }
  const active = employeeList.filter((e) => (e.status || "").toUpperCase() === "ACTIVE").length || employeeList.length;
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, row]) => ({
      date,
      label: new Date(date + "T00:00:00").toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      ...row,
      absent: Math.max(active - row.present - row.leave, 0),
    }));
}

export function payrollTotal(s: DayflowState) {
  const employeeList = s?.employees || [];
  return employeeList
    .filter((e) => (e.status || "").toUpperCase() === "ACTIVE")
    .reduce((sum, e) => sum + netSalary(e), 0);
}

export function netSalary(e: Employee) {
  if (!e) return 0;
  return Math.max((e.basicSalary || 0) + (e.hra || 0) + (e.allowances || 0) - (e.deductions || 0), 0);
}

export function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function timeOf(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
}

export function durationBetween(a: string | null | undefined, b: string | null | undefined) {
  if (!a) return "—";
  try {
    const end = b ? new Date(b).getTime() : Date.now();
    const mins = Math.max(Math.floor((end - new Date(a).getTime()) / 60000), 0);
    return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
  } catch {
    return "—";
  }
}
