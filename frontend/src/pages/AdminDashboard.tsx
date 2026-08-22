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
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs animate-fade-up">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            onClick={() => setToastMsg(null)}
            className="text-emerald-700 hover:text-emerald-900 font-bold px-2 py-0.5 rounded-lg hover:bg-emerald-100 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Analytics Header (Samsung One UI Light Style) */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-white border border-slate-200/80 shadow-xs overflow-hidden animate-fade-up">
        {/* Soft Ambient Glow */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-50/70 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-64 h-64 bg-purple-50/50 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Smart Executive Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
              Workforce Intelligence & Operations
            </h1>
            <p className="text-slate-700 text-xs sm:text-sm max-w-xl mt-1.5 font-semibold leading-relaxed">
              Real-time synchronization across attendance, time-offs, payroll ledgers, and organizational compliance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/employees"
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/20 transition-all flex items-center gap-2 hover:-translate-y-0.5"
            >
              <Users className="w-4 h-4" />
              <span>Manage Directory</span>
            </Link>
            <Link
              to="/reports"
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 hover:text-slate-950 text-xs font-bold border border-slate-200 transition-all flex items-center gap-2 hover:-translate-y-0.5"
            >
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Audit Reports</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Key Executive Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="animate-fade-up delay-0">
          <StatCard
            title="Total Workforce"
            value={kpis.totalEmployees}
            subtitle="100% active contracts"
            icon={Users}
            color="indigo"
          />
        </div>

        <div className="animate-fade-up delay-50">
          <StatCard
            title="Today's Attendance"
            value={`${kpis.attendanceRate}%`}
            subtitle={`${kpis.presentToday} Present • ${kpis.onLeaveToday} Leave`}
            icon={CalendarCheck}
            color="emerald"
            trend={{ value: '3.8% this week', isPositive: true }}
          />
        </div>

        <div className="animate-fade-up delay-100">
          <StatCard
            title="Pending Leave Reviews"
            value={kpis.pendingLeaves}
            subtitle="Awaiting HR sign-off"
            icon={CalendarDays}
            color={kpis.pendingLeaves > 0 ? 'amber' : 'indigo'}
          />
        </div>

        <div className="animate-fade-up delay-150">
          <StatCard
            title="Monthly Payroll Expense"
            value={`$${kpis.totalPayroll.toLocaleString()}`}
            subtitle="Processed cycle"
            icon={CreditCard}
            color="purple"
          />
        </div>
      </div>

      {/* Intelligent AI Insights Section */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs animate-fade-up delay-200">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 font-['Outfit']">
              Intelligent Operational Insights
            </h3>
            <p className="text-[11px] text-slate-600 font-semibold">Automated heuristics and compliance engine</p>
          </div>
          <span className="ml-auto text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
            Automated Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border text-xs flex flex-col justify-between transition-all hover:-translate-y-0.5 ${
                insight.type === 'success'
                  ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950'
                  : insight.type === 'warning'
                  ? 'bg-amber-50/70 border-amber-200/80 text-amber-950'
                  : 'bg-indigo-50/70 border-indigo-200/80 text-indigo-950'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      insight.type === 'success'
                        ? 'bg-emerald-500'
                        : insight.type === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-indigo-500'
                    }`}
                  />
                  <p className="font-extrabold text-slate-900 text-xs">{insight.title}</p>
                </div>
                <p className="text-slate-800 leading-relaxed text-[11px] font-semibold">{insight.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row: 14-day Trend & Department Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-up delay-250">
        {/* Attendance Trend Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Attendance & Presence Trends</h3>
              <p className="text-xs text-slate-700 font-semibold">14-day chronological workforce check-ins</p>
            </div>
            <Link
              to="/attendance"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:underline"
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
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '16px',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
                    color: '#0f172a',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#presentGrad)"
                  name="Present"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Distribution Pie Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Department Breakdown</h3>
            <p className="text-xs text-slate-700 font-semibold">Headcount division by division</p>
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
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={5}
                >
                  {departmentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '16px',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
                    color: '#0f172a',
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#1e293b', fontWeight: 600 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <p className="text-center text-[11px] text-slate-700 font-bold">
            {departmentDistribution.length} operational departments
          </p>
        </div>
      </div>

      {/* Pending Leave Requests Review Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs animate-fade-up delay-300">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Pending Leave Authorizations</h3>
            <p className="text-xs text-slate-700 font-semibold">One-click approval workflow with automated attendance calendar syncing</p>
          </div>
          <Link
            to="/leaves"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 hover:underline"
          >
            <span>View All Leaves</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingLeaves.length === 0 ? (
          <div className="p-8 text-center text-slate-600 text-xs bg-slate-50 rounded-2xl border border-slate-200">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
            <p className="font-extrabold text-slate-900 text-sm">All caught up!</p>
            <p className="text-slate-600 text-xs mt-0.5 font-medium">No pending leave requests requiring review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-800 uppercase tracking-wider text-[10px] font-extrabold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Employee</th>
                  <th className="py-3 px-4">Leave Type</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-900 font-semibold">
                {pendingLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {leave.employee?.avatarUrl ? (
                          <img
                            src={leave.employee.avatarUrl}
                            alt=""
                            className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs ring-1 ring-indigo-200">
                            {leave.employee?.firstName?.[0] || 'E'}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </p>
                          <p className="text-[10px] text-slate-700 font-bold">
                            {leave.employee?.employeeCode} • {leave.employee?.department}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge status={leave.leaveType} />
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()}
                      <span className="block text-[10px] text-indigo-700 font-extrabold">{leave.totalDays} day(s)</span>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-slate-900 font-semibold">{leave.reason}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openReview(leave, 'APPROVED')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold text-xs transition-colors flex items-center gap-1 shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => openReview(leave, 'REJECTED')}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-extrabold text-xs transition-colors flex items-center gap-1 shadow-2xs"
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
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900 text-sm">
              {selectedLeave?.employee?.firstName} {selectedLeave?.employee?.lastName} ({selectedLeave?.employee?.employeeCode})
            </p>
            <p className="text-slate-700 font-medium">
              {selectedLeave?.leaveType} Leave for <span className="font-bold text-slate-900">{selectedLeave?.totalDays} day(s)</span>
            </p>
            <p className="text-slate-900 font-medium italic text-[11px] bg-white p-2.5 rounded-xl border border-slate-200 mt-2">
              "{selectedLeave?.reason}"
            </p>
          </div>

          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1.5">
              HR Review Notes / Comments (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Add authorization note or rejection reason..."
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none resize-none"
            />
          </div>

          {reviewAction === 'APPROVED' && (
            <p className="text-[11px] text-indigo-700 font-semibold flex items-center gap-1.5 bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-indigo-600" />
              <span>Approved dates will automatically sync into the daily attendance roster as 'LEAVE'.</span>
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className={`px-5 py-2.5 rounded-xl text-white font-bold shadow-xs transition-all ${
                reviewAction === 'APPROVED'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20'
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
