import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { AttendanceRecord, LeaveBalances } from '../types';
import {
  Clock,
  PlayCircle,
  StopCircle,
  CalendarCheck,
  CalendarDays,
  CreditCard,
  PlusCircle,
  ArrowUpRight,
  TrendingUp,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);
  const [recentAttendance, setRecentAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalances | null>(null);
  const [punchLoading, setPunchLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Quick Apply Leave Modal State
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'PAID',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);

  // Live stopwatch for active workday
  const [elapsedTime, setElapsedTime] = useState<string>('00:00:00');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [todayRes, historyRes, leavesRes] = await Promise.all([
        api.get('/attendance/today'),
        api.get('/attendance/my-history'),
        api.get('/leaves/my-leaves'),
      ]);

      setTodayAttendance(todayRes.data);
      setRecentAttendance(historyRes.data.slice(0, 5));
      setLeaveBalances(leavesRes.data.balances);
    } catch (err) {
      console.error('Failed to load employee dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const handleSync = () => {
      fetchData();
    };
    window.addEventListener('dayflow:sync', handleSync);
    return () => {
      window.removeEventListener('dayflow:sync', handleSync);
    };
  }, []);

  // Timer calculation & Completed Shift calculation
  useEffect(() => {
    if (!todayAttendance?.record?.checkIn) {
      setElapsedTime('00:00:00');
      return;
    }

    const checkInTime = new Date(todayAttendance.record.checkIn).getTime();

    // If already checked out, calculate exact finalized elapsed shift duration
    if (todayAttendance.checkedOut && todayAttendance.record.checkOut) {
      const checkOutTime = new Date(todayAttendance.record.checkOut).getTime();
      const diffMs = Math.max(0, checkOutTime - checkInTime);
      const hrs = Math.floor(diffMs / (1000 * 60 * 60));
      const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
      setElapsedTime(
        `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      );
      return;
    }

    // If currently active (checked in and not checked out), run live ticker
    if (todayAttendance.checkedIn) {
      const updateTimer = () => {
        const now = new Date().getTime();
        const diffMs = Math.max(0, now - checkInTime);
        const hrs = Math.floor(diffMs / (1000 * 60 * 60));
        const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diffMs % (1000 * 60)) / 1000);
        setElapsedTime(
          `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
        );
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }

    setElapsedTime('00:00:00');
  }, [todayAttendance]);

  const handleCheckIn = async () => {
    try {
      setPunchLoading(true);
      let coords: { latitude?: number; longitude?: number } = {};

      if ('geolocation' in navigator) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 });
          });
          coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
        } catch (geoErr) {
          console.warn('Geolocation permission not granted or timed out:', geoErr);
        }
      }

      const res = await api.post('/attendance/check-in', coords);
      setTodayAttendance({
        ...todayAttendance,
        checkedIn: true,
        checkedOut: false,
        record: res.data.record,
      });
      setToastMsg(
        coords.latitude
          ? `Checked in with Verified GPS Location (${coords.latitude.toFixed(4)}, ${coords.longitude?.toFixed(4)})!`
          : 'Checked in successfully! Have a productive workday.'
      );
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Check in failed');
    } finally {
      setPunchLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!confirm('Are you sure you want to end your workday and check out?')) return;
    try {
      setPunchLoading(true);
      const res = await api.post('/attendance/check-out');
      setTodayAttendance({
        ...todayAttendance,
        checkedIn: false,
        checkedOut: true,
        record: res.data.record,
      });
      setToastMsg('Checked out successfully! Total workday hours recorded.');
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Check out failed');
    } finally {
      setPunchLoading(false);
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLeaveSubmitting(true);
      await api.post('/leaves/apply', leaveForm);
      setIsLeaveModalOpen(false);
      setLeaveForm({ leaveType: 'PAID', startDate: '', endDate: '', reason: '' });
      setToastMsg('Leave application submitted for managerial review.');
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit leave');
    } finally {
      setLeaveSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading your workspace..." />;

  const emp = user?.employee;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMsg}</span>
          </div>
          <button
            onClick={() => setToastMsg(null)}
            className="text-emerald-700 hover:text-emerald-950 font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              <span>Headquarters • San Francisco</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
              Welcome back, {emp?.firstName || 'Colleague'}!
            </h1>
            <p className="text-slate-700 text-xs sm:text-sm font-semibold max-w-xl">
              {emp?.designation} • {emp?.department} • ID: <span className="font-mono text-slate-900 font-bold">{emp?.employeeCode}</span>
            </p>
          </div>

          {/* Quick Action Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsLeaveModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/20 transition-all flex items-center gap-2 hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Apply for Leave</span>
            </button>
            <Link
              to="/payroll"
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 hover:text-slate-950 text-xs font-bold border border-slate-200 transition-all flex items-center gap-2 shadow-2xs hover:-translate-y-0.5"
            >
              <CreditCard className="w-4 h-4 text-indigo-600" />
              <span>View Payslip</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: Attendance Punch Widget & KPI Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Live Punch Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-['Outfit']">Workday Clock</h3>
                <p className="text-[11px] text-slate-700 font-semibold">Daily punch-in tracker</p>
              </div>
            </div>
            {todayAttendance?.checkedIn ? (
              <Badge status="PRESENT" />
            ) : todayAttendance?.checkedOut ? (
              <Badge status={todayAttendance?.record?.status || "PRESENT"} />
            ) : (
              <Badge status="ABSENT" />
            )}
          </div>

          {/* Stopwatch Display */}
          <div className="py-8 text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 mb-1">
              {todayAttendance?.checkedOut ? 'Completed Workday Duration' : 'Active Shift Stopwatch'}
            </p>
            <div className="text-4xl sm:text-5xl font-extrabold text-indigo-700 font-mono tracking-wider">
              {elapsedTime}
            </div>
            <p className="text-xs text-slate-700 font-semibold mt-2">
              {todayAttendance?.checkedOut && todayAttendance?.record?.checkOut
                ? `Shift finished at ${new Date(todayAttendance.record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : todayAttendance?.record?.checkIn
                ? `Checked in at ${new Date(todayAttendance.record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'No punch recorded yet today'}
            </p>
          </div>

          {/* Punch Actions */}
          <div className="pt-4 border-t border-slate-100">
            {!todayAttendance?.checkedIn && !todayAttendance?.checkedOut ? (
              <button
                onClick={handleCheckIn}
                disabled={punchLoading}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Check In Now</span>
              </button>
            ) : todayAttendance?.checkedIn && !todayAttendance?.checkedOut ? (
              <button
                onClick={handleCheckOut}
                disabled={punchLoading}
                className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <StopCircle className="w-4 h-4" />
                <span>Check Out (End Day)</span>
              </button>
            ) : (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-800 font-bold">
                Day completed ({todayAttendance?.record?.totalHours || 0} hrs recorded)
              </div>
            )}
          </div>
        </div>

        {/* 4 Key Stat Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            title="Paid Leave Available"
            value={`${leaveBalances?.remainingPaid || 0} Days`}
            subtitle={`Used: ${leaveBalances?.usedPaid || 0} of 12 days quota`}
            icon={CalendarDays}
            color="indigo"
          />

          <StatCard
            title="Sick Leave Available"
            value={`${leaveBalances?.remainingSick || 0} Days`}
            subtitle={`Used: ${leaveBalances?.usedSick || 0} of 8 days quota`}
            icon={CalendarCheck}
            color="emerald"
          />

          <StatCard
            title="Monthly Attendance"
            value="96.2%"
            subtitle="Consistent performance rating"
            icon={TrendingUp}
            color="purple"
            trend={{ value: '2.4% vs last month', isPositive: true }}
          />

          <StatCard
            title="Base Net Salary"
            value={`$${emp?.salaryStructure?.netSalary ? emp.salaryStructure.netSalary.toLocaleString() : '6,800'}`}
            subtitle="Direct deposit to verified account"
            icon={CreditCard}
            color="amber"
          />
        </div>
      </div>

      {/* Recent Personal Attendance Log Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Recent Attendance History</h3>
            <p className="text-xs text-slate-700 font-semibold">Past shifts and time logs</p>
          </div>
          <Link
            to="/attendance"
            className="text-xs text-indigo-700 hover:text-indigo-900 font-bold flex items-center gap-1 hover:underline"
          >
            <span>View Full Calendar</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 rounded-l-2xl">Date</th>
                <th className="py-3.5 px-4">Check In</th>
                <th className="py-3.5 px-4">Check Out</th>
                <th className="py-3.5 px-4">Total Hours</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 rounded-r-2xl">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {recentAttendance.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-slate-900">{rec.date}</td>
                  <td className="py-4 px-4 font-mono font-bold text-slate-900">
                    {rec.checkIn
                      ? new Date(rec.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '—'}
                  </td>
                  <td className="py-4 px-4 font-mono font-bold text-slate-900">
                    {rec.checkOut
                      ? new Date(rec.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : '—'}
                  </td>
                  <td className="py-4 px-4 font-extrabold text-slate-900">{rec.totalHours ? `${rec.totalHours} hrs` : '—'}</td>
                  <td className="py-4 px-4">
                    <Badge status={rec.status} />
                  </td>
                  <td className="py-4 px-4 text-slate-800 font-semibold">{rec.notes || 'Normal workday punch'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Apply Leave Modal */}
      <Modal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        title="Apply for Time-Off / Leave"
      >
        <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Leave Type
            </label>
            <select
              value={leaveForm.leaveType}
              onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="PAID">Paid Annual Leave ({leaveBalances?.remainingPaid || 0} days remaining)</option>
              <option value="SICK">Sick Leave ({leaveBalances?.remainingSick || 0} days remaining)</option>
              <option value="UNPAID">Unpaid Casual Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                required
                value={leaveForm.startDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                required
                value={leaveForm.endDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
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
              placeholder="Please describe the reason for your time-off request..."
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsLeaveModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-700 hover:text-slate-900 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={leaveSubmitting}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-all disabled:opacity-50"
            >
              {leaveSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
