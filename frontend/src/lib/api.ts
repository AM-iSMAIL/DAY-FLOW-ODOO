// API Client connecting Frontend to Dayflow Express REST Backend

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'dayflow.auth.token';
const USER_KEY = 'dayflow.auth.user';

export interface AuthUser {
  id: string;
  email: string;
  role: 'HR_ADMIN' | 'EMPLOYEE';
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department: string;
    designation: string;
    phone?: string;
    address?: string;
    avatarUrl?: string;
    status: string;
    salaryStructure?: {
      basicSalary: number;
      hra: number;
      allowances: number;
      deductions: number;
      netSalary: number;
    };
  } | null;
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_KEY);
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed with status ${res.status}`);
  }

  return data as T;
}

export const api = {
  // Auth API
  auth: {
    async login(email: string, password: string): Promise<{ token: string; user: AuthUser; message: string }> {
      const res = await request<{ token: string; user: AuthUser; message: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      setStoredUser(res.user);
      return res;
    },

    async demoLogin(role: 'admin' | 'employee'): Promise<{ token: string; user: AuthUser; message: string }> {
      const res = await request<{ token: string; user: AuthUser; message: string }>('/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role }),
      });
      setToken(res.token);
      setStoredUser(res.user);
      return res;
    },

    async signup(payload: {
      email: string;
      password: string;
      role?: 'EMPLOYEE' | 'HR_ADMIN';
      employeeCode: string;
      firstName: string;
      lastName: string;
      department: string;
      designation: string;
      phone?: string;
    }): Promise<{ token: string; user: AuthUser; message: string }> {
      const res = await request<{ token: string; user: AuthUser; message: string }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setToken(res.token);
      setStoredUser(res.user);
      return res;
    },

    async me(): Promise<AuthUser> {
      const user = await request<AuthUser>('/auth/me');
      setStoredUser(user);
      return user;
    },

    logout() {
      setToken(null);
      setStoredUser(null);
    },
  },

  // Employees API
  employees: {
    async list(params?: { search?: string; department?: string; status?: string }) {
      const query = new URLSearchParams();
      if (params?.search) query.append('search', params.search);
      if (params?.department) query.append('department', params.department);
      if (params?.status) query.append('status', params.status);
      const q = query.toString();
      return request<any[]>(`/employees${q ? `?${q}` : ''}`);
    },

    async get(id: string) {
      return request<any>(`/employees/${id}`);
    },

    async create(payload: any) {
      return request<any>('/employees', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    async update(id: string, payload: any) {
      return request<any>(`/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },

    async delete(id: string) {
      return request<{ message: string }>(`/employees/${id}`, {
        method: 'DELETE',
      });
    },

    async updateSelf(id: string, payload: { phone?: string; address?: string; avatarUrl?: string }) {
      return request<any>(`/employees/${id}/self`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    },
  },

  // Attendance API
  attendance: {
    async getToday() {
      return request<any>('/attendance/today');
    },

    async getMyHistory() {
      return request<any[]>('/attendance/my-history');
    },

    async getAll(params?: { date?: string; department?: string; status?: string; startDate?: string; endDate?: string }) {
      const q = new URLSearchParams();
      if (params?.date) q.append('date', params.date);
      if (params?.department) q.append('department', params.department);
      if (params?.status) q.append('status', params.status);
      if (params?.startDate) q.append('startDate', params.startDate);
      if (params?.endDate) q.append('endDate', params.endDate);
      const str = q.toString();
      return request<any[]>(`/attendance/all${str ? `?${str}` : ''}`);
    },

    async checkIn(payload?: { notes?: string; latitude?: number; longitude?: number; locationName?: string }) {
      return request<any>('/attendance/check-in', {
        method: 'POST',
        body: JSON.stringify(payload || {}),
      });
    },

    async checkOut(payload?: { notes?: string }) {
      return request<any>('/attendance/check-out', {
        method: 'POST',
        body: JSON.stringify(payload || {}),
      });
    },

    async override(payload: { employeeId: string; date: string; status: string; totalHours?: number; notes: string }) {
      return request<any>('/attendance/override', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
  },

  // Leaves API
  leaves: {
    async listAll(params?: { status?: string; leaveType?: string; department?: string }) {
      const q = new URLSearchParams();
      if (params?.status) q.append('status', params.status);
      if (params?.leaveType) q.append('leaveType', params.leaveType);
      if (params?.department) q.append('department', params.department);
      const str = q.toString();
      return request<any[]>(`/leaves/all${str ? `?${str}` : ''}`);
    },

    async getMyLeaves() {
      return request<{ leaves: any[]; balances: any }>('/leaves/my-leaves');
    },

    async request(payload: {
      leaveType: 'PAID' | 'SICK' | 'UNPAID';
      startDate: string;
      endDate: string;
      reason: string;
    }) {
      return request<any>('/leaves/apply', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },

    async review(id: string, status: 'APPROVED' | 'REJECTED', adminComment?: string) {
      return request<any>(`/leaves/${id}/review`, {
        method: 'POST',
        body: JSON.stringify({ status, adminComment }),
      });
    },
  },

  // Payroll API
  payroll: {
    async getAll(params?: { month?: number; year?: number; department?: string; status?: string }) {
      const q = new URLSearchParams();
      if (params?.month) q.append('month', String(params.month));
      if (params?.year) q.append('year', String(params.year));
      if (params?.department) q.append('department', params.department);
      if (params?.status) q.append('status', params.status);
      const str = q.toString();
      return request<any[]>(`/payroll/all${str ? `?${str}` : ''}`);
    },

    async getMyRecords() {
      return request<{ records: any[]; structure: any }>('/payroll/my-records');
    },

    async generateMonthly(month: number, year: number) {
      return request<any>('/payroll/generate-monthly', {
        method: 'POST',
        body: JSON.stringify({ month, year }),
      });
    },

    async getPayslip(id: string) {
      return request<any>(`/payroll/payslip/${id}`);
    },

    async updateStructure(employeeId: string, payload: { basicSalary: number; hra?: number; allowances?: number; deductions?: number }) {
      return request<any>(`/payroll/structure/${employeeId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },
  },

  // Analytics API
  analytics: {
    async getDashboard() {
      return request<any>('/analytics/dashboard');
    },
  },

  // Audit Logs API
  auditLogs: {
    async list(limit = 50) {
      return request<any[]>(`/audit-logs?limit=${limit}`);
    },
  },

  // Notifications API
  notifications: {
    async list() {
      return request<any[]>('/notifications');
    },

    async markRead(id: string) {
      return request<any>(`/notifications/${id}/read`, {
        method: 'PUT',
      });
    },
  },
};
