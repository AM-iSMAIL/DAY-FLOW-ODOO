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
    <aside className="w-64 bg-slate-900/80 border-r border-slate-800/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex backdrop-blur-xl">
      <div className="space-y-6">
        {/* User Role Card */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-950/80 to-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center gap-3">
            {user?.employee?.avatarUrl ? (
              <img
                src={user.employee.avatarUrl}
                alt="Profile"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-indigo-500/40 shadow-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 font-bold flex items-center justify-center text-sm ring-2 ring-indigo-500/30">
                {user?.employee?.firstName?.[0] || 'A'}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {user?.employee ? `${user.employee.firstName} ${user.employee.lastName}` : 'System Admin'}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 text-[10px] text-indigo-400 font-medium">
                    <Shield className="w-2.5 h-2.5" /> HR Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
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
            Navigation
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
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-inner'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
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
      <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-slate-400">Dayflow v1.0</span>
        </div>
        <span className="text-[10px] font-medium text-indigo-400">Live</span>
      </div>
    </aside>
  );
};
