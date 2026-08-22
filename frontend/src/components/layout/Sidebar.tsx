import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  BarChart3,
  ShieldCheck,
  User,
  Shield,
  Briefcase,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'HR_ADMIN';

  const navItems = [
    {
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
    },
    {
      label: 'Employees',
      path: '/employees',
      icon: Users,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
      badge: isAdmin ? 'Manage' : 'Directory',
    },
    {
      label: 'Attendance',
      path: '/attendance',
      icon: CalendarCheck,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
    },
    {
      label: 'Leaves & Time-Off',
      path: '/leaves',
      icon: CalendarDays,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
    },
    {
      label: 'Payroll & Slips',
      path: '/payroll',
      icon: CreditCard,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
    },
    {
      label: 'Reports & Analytics',
      path: '/reports',
      icon: BarChart3,
      roles: ['HR_ADMIN'],
      adminOnly: true,
    },
    {
      label: 'Security & Audit Logs',
      path: '/audit-logs',
      icon: ShieldCheck,
      roles: ['HR_ADMIN'],
      adminOnly: true,
    },
    {
      label: 'My Profile',
      path: '/profile',
      icon: User,
      roles: ['EMPLOYEE', 'HR_ADMIN'],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex shadow-2xs">
      <div className="space-y-6">
        {/* User Role Card */}
        <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-3">
            {user?.employee?.avatarUrl ? (
              <img
                src={user.employee.avatarUrl}
                alt="Profile"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-500/20 shadow-2xs"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm ring-2 ring-indigo-500/20">
                {user?.employee?.firstName?.[0] || 'A'}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'System Admin'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600 font-semibold">
                    <Shield className="w-2.5 h-2.5" /> HR Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                    <Briefcase className="w-2.5 h-2.5" /> {user?.employee?.department || 'Employee'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div>
          <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
            Workspace
          </p>
          <nav className="space-y-1">
            {navItems
              .filter((item) => !item.adminOnly || isAdmin)
              .map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
          </nav>
        </div>
      </div>

      {/* System Status Footer */}
      <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono font-medium text-slate-600">Dayflow v1.0</span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Live</span>
      </div>
    </aside>
  );
};
