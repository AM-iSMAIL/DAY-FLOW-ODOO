import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import {
  Bell,
  CheckCircle,
  Clock,
  LogOut,
  User as UserIcon,
  Shield,
  Briefcase,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { NotificationItem } from '../../types';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { user, logout, demoLogin } = useAuth();
  const { isCollapsed, isMobileOpen, toggleCollapse, toggleMobile } = useSidebar();
  const [time, setTime] = useState<string>('');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);

  // Live time ticker
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch notifications
  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadNotifications();

    const handleSync = () => {
      loadNotifications();
    };

    window.addEventListener('dayflow:sync', handleSync);
    // Fallback polling for background state
    const interval = setInterval(loadNotifications, 15000);

    return () => {
      window.removeEventListener('dayflow:sync', handleSync);
      clearInterval(interval);
    };
  }, [user]);

  const handleMarkAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    try {
      if (!item.isRead) {
        await api.patch(`/notifications/${item.id}/read`);
        setUnreadCount((c) => Math.max(0, c - 1));
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
      }
      setShowNotifications(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
      {/* Brand / Logo & Hamburger */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Hamburger / Sidebar Toggle Button */}
        <button
          onClick={() => {
            if (window.innerWidth < 768) {
              toggleMobile();
            } else {
              toggleCollapse();
            }
          }}
          aria-label={
            isMobileOpen
              ? 'Close navigation menu'
              : isCollapsed
              ? 'Expand navigation sidebar'
              : 'Collapse navigation sidebar'
          }
          aria-expanded={isMobileOpen || !isCollapsed}
          className="p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-all border border-slate-200/80 bg-white shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <div className="w-4 h-4 flex flex-col justify-center items-center gap-1">
            <span
              className={`h-0.5 w-3.5 bg-slate-800 rounded-full transition-all duration-200 ${
                isMobileOpen ? 'rotate-45 translate-y-1.5 bg-indigo-600' : ''
              }`}
            />
            <span
              className={`h-0.5 w-3.5 bg-slate-800 rounded-full transition-all duration-200 ${
                isMobileOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`h-0.5 w-3.5 bg-slate-800 rounded-full transition-all duration-200 ${
                isMobileOpen ? '-rotate-45 -translate-y-1.5 bg-indigo-600' : ''
              }`}
            />
          </div>
        </button>

        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-slate-900 font-['Outfit']">
                dayflow
              </span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                HRMS
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block font-medium">
              Every workday, perfectly aligned.
            </p>
          </div>
        </Link>
      </div>

      {/* Center Live Clock */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-mono shadow-2xs">
        <Clock className="w-3.5 h-3.5 text-indigo-600" />
        <span className="font-semibold text-slate-900">{time}</span>
        <span className="text-slate-300">|</span>
        <span className="text-slate-500">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
      </div>

      {/* Right Controls: Role Switcher, Notifications, User Menu */}
      <div className="flex items-center gap-3">
        {/* Quick Demo Switcher Pill */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200 text-xs">
          <span className="text-slate-500 text-[11px] px-2 font-semibold">Switch View:</span>
          <button
            onClick={() => demoLogin('admin')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              user?.role === 'HR_ADMIN'
                ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Admin (HR)
          </button>
          <button
            onClick={() => demoLogin('employee')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              user?.role === 'EMPLOYEE'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            Employee (Alex)
          </button>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors border border-slate-200 bg-white shadow-2xs"
            title="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 overflow-hidden text-slate-900 animate-in fade-in">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-600" />
                  <span className="font-bold text-sm text-slate-900">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-3.5 text-xs cursor-pointer transition-colors ${
                        !n.isRead ? 'bg-indigo-50/50 hover:bg-indigo-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-semibold ${!n.isRead ? 'text-indigo-900' : 'text-slate-800'}`}>
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-1 line-clamp-2 leading-relaxed">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1.5 pl-2 rounded-xl bg-white hover:bg-slate-50 transition-colors border border-slate-200 shadow-2xs"
          >
            {user?.employee?.avatarUrl ? (
              <img
                src={user.employee.avatarUrl}
                alt="Avatar"
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-indigo-500/20"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold ring-1 ring-indigo-500/20">
                {user?.employee?.firstName?.[0] || 'U'}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-900 leading-tight">
                {user?.employee ? `${user.employee.firstName} ${user.employee.lastName}` : user?.email}
              </p>
              <p className="text-[10px] font-medium text-slate-500 leading-tight">
                {user?.role === 'HR_ADMIN' ? 'HR Administrator' : user?.employee?.designation || 'Employee'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-2xl z-50 p-1.5 text-slate-900 animate-in fade-in">
              <div className="px-3 py-2.5 border-b border-slate-100 mb-1 bg-slate-50/50 rounded-t-xl">
                <p className="text-xs font-bold text-slate-900">
                  {user?.employee?.firstName} {user?.employee?.lastName}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {user?.role === 'HR_ADMIN' ? <Shield className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                  <span>{user?.role === 'HR_ADMIN' ? 'HR / Admin Access' : 'Employee Access'}</span>
                </div>
              </div>

              <Link
                to="/profile"
                onClick={() => setShowUserMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <UserIcon className="w-4 h-4 text-slate-500" />
                <span>My Profile</span>
              </Link>

              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors mt-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
