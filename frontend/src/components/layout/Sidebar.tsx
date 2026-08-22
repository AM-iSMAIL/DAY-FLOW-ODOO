import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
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
  X,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebar();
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

  const filteredNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const renderNavList = (isRail = false) => (
    <nav className="space-y-1">
      {filteredNavItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            onClick={() => closeMobile()}
            title={isRail ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center rounded-xl text-xs transition-all ${
                isRail
                  ? 'justify-center p-3'
                  : 'justify-between px-3.5 py-2.5'
              } ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium'
              }`
            }
          >
            <div className={`flex items-center ${isRail ? 'justify-center' : 'gap-3'}`}>
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {!isRail && <span className="truncate">{item.label}</span>}
            </div>
            {!isRail && item.badge && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* 1. Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      {/* 2. Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 shadow-2xl flex flex-col justify-between p-4 md:hidden transform transition-transform duration-250 ease-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="space-y-6">
          {/* Drawer Header with Close Button */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-900 font-['Outfit']">Navigation</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                Menu
              </span>
            </div>
            <button
              onClick={closeMobile}
              aria-label="Close navigation"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Dossier Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs">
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

          {/* Mobile Navigation List */}
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2">
              Workspace
            </p>
            {renderNavList(false)}
          </div>
        </div>

        {/* Mobile Footer Status */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-mono font-medium text-slate-600">Dayflow v1.0</span>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Live</span>
        </div>
      </div>

      {/* 3. Desktop Sidebar (Collapsible: w-64 Expanded vs w-20 Icon Rail) */}
      <aside
        className={`bg-white border-r border-slate-200/80 min-h-[calc(100vh-4rem)] p-3.5 flex flex-col justify-between hidden md:flex shadow-2xs sidebar-transition shrink-0 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="space-y-5">
          {/* User Role Card */}
          {isCollapsed ? (
            <div
              className="flex justify-center p-2 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs"
              title={user?.employee ? `${user.employee.firstName} ${user.employee.lastName} (${isAdmin ? 'HR Admin' : 'Employee'})` : 'System Admin'}
            >
              {user?.employee?.avatarUrl ? (
                <img
                  src={user.employee.avatarUrl}
                  alt="Profile"
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-indigo-500/20"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs ring-2 ring-indigo-500/20">
                  {user?.employee?.firstName?.[0] || 'A'}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs transition-opacity duration-200">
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
          )}

          {/* Navigation Section */}
          <div>
            {!isCollapsed && (
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider px-3 mb-2 transition-opacity duration-200">
                Workspace
              </p>
            )}
            {renderNavList(isCollapsed)}
          </div>
        </div>

        {/* System Status Footer */}
        {isCollapsed ? (
          <div
            className="flex justify-center p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs"
            title="Dayflow v1.0 • System Live"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center justify-between shadow-2xs transition-opacity duration-200">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-mono font-medium text-slate-600">Dayflow v1.0</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Live</span>
          </div>
        )}
      </aside>
    </>
  );
};
