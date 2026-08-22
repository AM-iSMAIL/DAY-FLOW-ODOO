import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { LeaveRequest, LeaveBalances } from '../types';
import {
  CalendarDays,
  CalendarCheck,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Filter,
  Sparkles,
  Building2,
  Clock,
} from 'lucide-react';

export const LeavesPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'HR_ADMIN';

  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalances | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Apply Leave Modal
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    leaveType: 'PAID',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [submittingApply, setSubmittingApply] = useState(false);

  // Review Modal (Admin)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState<LeaveRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [adminComment, setAdminComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const res = await api.get('/leaves/all', {
          params: {
            status: statusFilter,
            leaveType: typeFilter,
            department: deptFilter,
          },
        });
        setLeaves(res.data);
      } else {
        const res = await api.get('/leaves/my-leaves');
        setLeaves(res.data.leaves);
        setBalances(res.data.balances);
      }
    } catch (err) {
      console.error('Failed to load leaves:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
    const handleSync = () => {
      fetchLeaves();
    };
    window.addEventListener('dayflow:sync', handleSync);
    return () => {
      window.removeEventListener('dayflow:sync', handleSync);
    };
  }, [statusFilter, typeFilter, deptFilter]);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingApply(true);
      await api.post('/leaves/apply', applyForm);
      setIsApplyModalOpen(false);
      setApplyForm({ leaveType: 'PAID', startDate: '', endDate: '', reason: '' });
      setToastMsg('Leave request submitted successfully for approval.');
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchLeaves();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to apply for leave');
    } finally {
      setSubmittingApply(false);
    }
  };

  const openReviewModal = (leave: LeaveRequest, action: 'APPROVED' | 'REJECTED') => {
    setSelectedLeave(leave);
    setReviewAction(action);
    setAdminComment('');
    setIsReviewModalOpen(true);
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

      setIsReviewModalOpen(false);
      setToastMsg(`Leave for ${selectedLeave.employee?.firstName} ${selectedLeave.employee?.lastName} was ${reviewAction.toLowerCase()} and attendance records synced.`);
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchLeaves();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to review leave request');
    } finally {
      setSubmittingReview(false);
    }
  };

  const departments = ['ALL', 'Engineering', 'Design', 'Marketing', 'Finance', 'Human Resources', 'Sales'];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-700 hover:text-emerald-950 font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
            Leave & Time-Off Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1">
            {isAdmin ? 'Review requests, authorize time-offs, and track team availability' : 'Apply for paid annual leave, sick days, and track review status'}
          </p>
        </div>

        <button
          onClick={() => setIsApplyModalOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto hover:-translate-y-0.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {/* Leave Quota Balance Cards (For Employees) */}
      {!isAdmin && balances && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Paid Annual Leave"
            value={`${balances.remainingPaid} Days`}
            subtitle={`Used: ${balances.usedPaid} / 12 Days total allowance`}
            icon={CalendarDays}
            color="indigo"
          />
          <StatCard
            title="Medical / Sick Leave"
            value={`${balances.remainingSick} Days`}
            subtitle={`Used: ${balances.usedSick} / 8 Days total allowance`}
            icon={CalendarCheck}
            color="emerald"
          />
          <StatCard
            title="Unpaid / Casual Leave"
            value={`${balances.usedUnpaid} Days`}
            subtitle="Taken this calendar year"
            icon={Clock}
            color="amber"
          />
        </div>
      )}

      {/* Filter Bar */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none bg-slate-50 text-slate-900 font-semibold"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none bg-slate-50 text-slate-900 font-semibold"
            >
              <option value="ALL">All Leave Types</option>
              <option value="PAID">Paid Leave</option>
              <option value="SICK">Sick Leave</option>
              <option value="UNPAID">Unpaid Leave</option>
            </select>
          </div>

          {/* Department Filter (Admin) */}
          {isAdmin && (
            <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none bg-slate-50 text-slate-900 font-semibold"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <span className="text-xs text-slate-700 font-bold">
          Showing <strong className="text-slate-900">{leaves.length}</strong> leave requests
        </span>
      </div>

      {/* Auto-Sync Notice */}
      <div className="p-4 rounded-3xl bg-indigo-50/80 border border-indigo-100 text-xs text-indigo-950 flex items-center gap-3 shadow-2xs font-semibold">
        <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
        <span>
          <strong className="text-indigo-900">Automated Attendance Calendar Sync:</strong> When an HR Administrator approves a leave request, corresponding dates are automatically marked as <code className="bg-indigo-100 px-1.5 py-0.5 rounded font-mono text-indigo-800 font-bold">LEAVE</code> on the attendance roster.
        </span>
      </div>

      {/* Leave Requests Table */}
      {loading ? (
        <LoadingSpinner message="Fetching leave requests..." />
      ) : leaves.length === 0 ? (
        <div className="p-12 text-center text-slate-700 text-xs bg-white rounded-3xl border border-slate-200 shadow-xs">
          <CalendarDays className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="font-bold text-slate-800">No leave requests found for this filter.</p>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase tracking-wider border-b border-slate-200">
              <tr>
                {isAdmin && <th className="py-3.5 px-4 rounded-l-2xl">Employee</th>}
                <th className={`py-3.5 px-4 ${!isAdmin ? 'rounded-l-2xl' : ''}`}>Leave Type</th>
                <th className="py-3.5 px-4">Period</th>
                <th className="py-3.5 px-4">Duration</th>
                <th className="py-3.5 px-4">Reason</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Review Notes</th>
                {isAdmin && <th className="py-3.5 px-4 rounded-r-2xl text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {leaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50/80 transition-colors">
                  {isAdmin && (
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        {leave.employee?.avatarUrl ? (
                          <img src={leave.employee.avatarUrl} alt="" className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200" />
                        ) : (
                          <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                            {leave.employee?.firstName?.[0] || 'E'}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">
                            {leave.employee?.firstName} {leave.employee?.lastName}
                          </p>
                          <span className="text-[11px] text-slate-700 font-semibold">{leave.employee?.department}</span>
                        </div>
                      </div>
                    </td>
                  )}

                  <td className="py-4 px-4">
                    <Badge status={leave.leaveType} />
                  </td>

                  <td className="py-4 px-4 font-mono font-bold text-slate-900">
                    {new Date(leave.startDate).toLocaleDateString()} → {new Date(leave.endDate).toLocaleDateString()}
                  </td>

                  <td className="py-4 px-4 font-extrabold text-slate-900">
                    {leave.totalDays} day(s)
                  </td>

                  <td className="py-4 px-4 max-w-xs truncate text-slate-800 font-semibold">
                    {leave.reason}
                  </td>

                  <td className="py-4 px-4">
                    <Badge status={leave.status} />
                  </td>

                  <td className="py-4 px-4 text-slate-800 italic text-[11px] font-medium">
                    {leave.adminComment ? `"${leave.adminComment}"` : leave.status === 'PENDING' ? 'Pending Review' : '—'}
                  </td>

                  {isAdmin && (
                    <td className="py-4 px-4 text-right">
                      {leave.status === 'PENDING' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => openReviewModal(leave, 'APPROVED')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition-colors flex items-center gap-1 shadow-2xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => openReviewModal(leave, 'REJECTED')}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs transition-colors flex items-center gap-1 shadow-2xs"
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-700 font-bold">Completed</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Apply Leave Modal */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Apply for Leave / Time-Off"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Leave Classification
            </label>
            <select
              value={applyForm.leaveType}
              onChange={(e) => setApplyForm({ ...applyForm, leaveType: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="PAID">Paid Annual Leave</option>
              <option value="SICK">Sick Leave</option>
              <option value="UNPAID">Unpaid Casual Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                From Date
              </label>
              <input
                type="date"
                required
                value={applyForm.startDate}
                onChange={(e) => setApplyForm({ ...applyForm, startDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                To Date
              </label>
              <input
                type="date"
                required
                value={applyForm.endDate}
                onChange={(e) => setApplyForm({ ...applyForm, endDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Reason / Remarks
            </label>
            <textarea
              required
              rows={3}
              placeholder="State reason for absence..."
              value={applyForm.reason}
              onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-700 hover:text-slate-900 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingApply}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-all disabled:opacity-50"
            >
              {submittingApply ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Modal (Admin) */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title={`Review Leave Request: ${reviewAction}`}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900 text-sm">
              {selectedLeave?.employee?.firstName} {selectedLeave?.employee?.lastName}
            </p>
            <p className="text-slate-800 font-mono font-bold">
              {selectedLeave?.leaveType} • {selectedLeave?.totalDays} day(s)
            </p>
            <p className="text-slate-800 italic text-[11px] font-semibold">"{selectedLeave?.reason}"</p>
          </div>

          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Admin Comment / Explanation
            </label>
            <textarea
              rows={3}
              placeholder="Enter authorization comment or reason..."
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsReviewModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-700 hover:text-slate-900 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className={`px-5 py-2.5 rounded-xl text-white font-bold shadow-xs transition-all ${
                reviewAction === 'APPROVED'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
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
