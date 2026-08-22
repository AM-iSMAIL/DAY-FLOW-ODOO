import React, { useState, useEffect } from 'react';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { DashboardAnalytics, LeaveRequest } from '../types';
import {
  Users,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  Sparkles,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  AlertCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRequest[]>([]);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [adminComment, setAdminComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, leavesRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/leaves/all?status=PENDING'),
      ]);
      setAnalytics(analyticsRes.data);
      setPendingLeaves(leavesRes.data.slice(0, 4));
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const handleSync = () => {
      fetchDashboardData();
    };

    window.addEventListener('dayflow:sync', handleSync);
    // Background fallback polling
    const interval = setInterval(fetchDashboardData, 20000);

    return () => {
      window.removeEventListener('dayflow:sync', handleSync);
      clearInterval(interval);
    };
  }, []);

  const openReview = (leave: LeaveRequest, action: 'APPROVED' | 'REJECTED') => {
    setSelectedLeave(leave);
    setReviewAction(action);
    setAdminComment('');
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeave) return;

    try {
      setSubmittingReview(true);
      await api.post(`/leaves/${selectedLeave.id}/review`, {
        status: reviewAction,
        adminComment,
      });

      setReviewModalOpen(false);
      setToastMsg(`Leave request for ${selectedLeave.employee?.firstName} ${selectedLeave.employee?.lastName} was ${reviewAction.toLowerCase()}!`);
      // Dispatch sync event only after backend confirms success
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchDashboardData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to review leave request');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !analytics) return <LoadingSpinner message="Generating HR insights and analytics..." />;

  const { kpis, insights, departmentDistribution, attendanceTrends } = analytics;

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg backdrop-blur-xl animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button
            onClick={() => setToastMsg(null)}
            className="text-emerald-400 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Analytics Header */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-slate-900 border border-slate-800 shadow-xl overflow-hidden backdrop-blur-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Smart Executive Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-['Outfit'] tracking-tight">
              Workforce Intelligence & Operations
            </h1>
            <p className="text-slate-400 text-xs max-w-xl mt-1">
              Real-time synchronization across attendance, time-offs, payroll ledgers, and organizational compliance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/employees"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              <Users className="w-4 h-4" />
              <span>Manage Directory</span>
            </Link>
            <Link
              to="/reports"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Audit Reports</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Key Executive Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Workforce"
          value={kpis.totalEmployees}
          subtitle="100% active contracts"
          icon={Users}
          color="indigo"
        />

        <StatCard
          title="Today's Attendance"
          value={`${kpis.attendanceRate}%`}
          subtitle={`${kpis.presentToday} Present • ${kpis.onLeaveToday} Leave`}
          icon={CalendarCheck}
          color="emerald"
          trend={{ value: '3.8% this week', isPositive: true }}
        />

        <StatCard
          title="Pending Leave Reviews"
          value={kpis.pendingLeaves}
          subtitle="Awaiting HR sign-off"
          icon={CalendarDays}
          color={kpis.pendingLeaves > 0 ? 'amber' : 'indigo'}
        />

        <StatCard
          title="Monthly Payroll Expense"
          value={`$${kpis.totalPayroll.toLocaleString()}`}
          subtitle="Processed cycle"
          icon={CreditCard}
          color="purple"
        />
      </div>

      {/* Intelligent AI Insights Section (Differentiator) */}
      <div className="p-5 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl backdrop-blur-xl">
        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-white font-['Outfit']">
            Intelligent Operational Insights
          </h3>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            Automated Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border text-xs flex flex-col justify-between ${
                insight.type === 'success'
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                  : insight.type === 'warning'
                  ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                  : 'bg-indigo-950/20 border-indigo-500/30 text-indigo-300'
              }`}
            >
              <div>
                <p className="font-bold text-white mb-1">{insight.title}</p>
                <p className="text-slate-300 leading-relaxed">{insight.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row: 14-day Trend & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trend Area Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">Attendance & Presence Trends</h3>
              <p className="text-xs text-slate-400">14-day chronological workforce check-ins</p>
            </div>
            <Link
              to="/attendance"
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View Roster</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceTrends}>
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="present" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#presentGrad)" name="Present" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Distribution Pie Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white font-['Outfit']">Department Breakdown</h3>
            <p className="text-xs text-slate-400">Headcount division</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={5}
                >
                  {departmentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <p className="text-center text-[11px] text-slate-400">
            {departmentDistribution.length} operational departments
          </p>
        </div>
      </div>

      {/* Pending Leave Requests Review Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white font-['Outfit']">Pending Leave Authorizations</h3>
            <p className="text-xs text-slate-400">One-click approval workflow with automated attendance calendar syncing</p>
          </div>
          <Link
            to="/leaves"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
          >
            <span>View All Leaves</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingLeaves.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs bg-slate-950/40 rounded-2xl border border-slate-800">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-80" />
            <p className="font-semibold text-slate-300">All caught up!</p>
            <p className="text-slate-400 text-[11px] mt-0.5">No pending leave requests requiring review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Employee</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {pendingLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {leave.employee?.avatarUrl ? (
                          <img
                            src={leave.employee.avatarUrl}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-700"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 text-indigo-400 font-bold flex items-center justify-center text-xs">
                            {leave.employee?.firstName?.[0] || 'E'}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-white">
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {leave.employee?.employeeCode} • {leave.employee?.department}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={leave.leaveType} />
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()}
                      <span className="block text-[10px] text-indigo-400 font-semibold">{leave.totalDays} day(s)</span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-300">{leave.reason}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openReview(leave, 'APPROVED')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold text-xs transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => openReview(leave, 'REJECTED')}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold text-xs transition-colors flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal with Comment */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={`Confirm ${reviewAction === 'APPROVED' ? 'Approval' : 'Rejection'}`}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
            <p className="font-semibold text-white">
              {selectedLeave?.employee?.firstName} {selectedLeave?.employee?.lastName} ({selectedLeave?.employee?.employeeCode})
            </p>
            <p className="text-slate-400">
              {selectedLeave?.leaveType} Leave for {selectedLeave?.totalDays} day(s)
            </p>
            <p className="text-slate-300 italic text-[11px]">"{selectedLeave?.reason}"</p>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              HR Review Notes / Comments (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Add authorization note or rejection reason..."
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              className="w-full p-2.5 rounded-xl glass-input focus:outline-none resize-none"
            />
          </div>

          {reviewAction === 'APPROVED' && (
            <p className="text-[11px] text-indigo-400 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Approved dates will automatically sync into the daily attendance roster as 'LEAVE'.</span>
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className={`px-5 py-2.5 rounded-xl text-white font-semibold shadow-lg transition-all ${
                reviewAction === 'APPROVED'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
              }`}
            >
              {submittingReview ? 'Processing...' : `Confirm ${reviewAction}`}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
