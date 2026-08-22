import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { AttendanceRecord, EmployeeProfile } from '../types';
import {
  CalendarCheck,
  Clock,
  Filter,
  Download,
  Edit,
  CheckCircle2,
  Calendar,
  Building2,
  Users,
  MapPin,
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'HR_ADMIN';

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Admin Manual Override Modal
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [overrideForm, setOverrideForm] = useState({
    employeeId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'PRESENT',
    totalHours: 8,
    notes: '',
  });
  const [submittingOverride, setSubmittingOverride] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const [attRes, empRes] = await Promise.all([
          api.get('/attendance/all', {
            params: {
              department: selectedDept,
              status: selectedStatus,
              date: selectedDate || undefined,
            },
          }),
          api.get('/employees'),
        ]);
        setRecords(attRes.data);
        setEmployees(empRes.data);
      } else {
        const attRes = await api.get('/attendance/my-history');
        setRecords(attRes.data);
      }
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();

    const handleSync = () => {
      fetchAttendance();
    };

    window.addEventListener('dayflow:sync', handleSync);
    return () => {
      window.removeEventListener('dayflow:sync', handleSync);
    };
  }, [selectedDept, selectedStatus, selectedDate]);

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingOverride(true);
      await api.post('/attendance/override', {
        ...overrideForm,
        totalHours: Number(overrideForm.totalHours),
      });

      setIsOverrideModalOpen(false);
      setToastMsg('Attendance record adjusted and logged in audit trail.');
      // Dispatch sync event strictly after confirmed backend success
      window.dispatchEvent(new CustomEvent('dayflow:sync'));
      fetchAttendance();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to adjust attendance');
    } finally {
      setSubmittingOverride(false);
    }
  };

  const handleExportCSV = () => {
    if (records.length === 0) return;
    const headers = ['Date', 'Employee Code', 'Name', 'Department', 'Check In', 'Check Out', 'Total Hours', 'Status', 'Notes'];
    const rows = records.map((r) => [
      r.date,
      r.employee?.employeeCode || user?.employee?.employeeCode || 'N/A',
      r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : `${user?.employee?.firstName} ${user?.employee?.lastName}`,
      r.employee?.department || user?.employee?.department || 'N/A',
      r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '—',
      r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '—',
      r.totalHours,
      r.status,
      `"${r.notes || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Dayflow_Attendance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const departments = ['ALL', 'Engineering', 'Design', 'Marketing', 'Finance', 'Human Resources', 'Sales'];
  const statuses = ['ALL', 'PRESENT', 'HALF_DAY', 'LEAVE', 'ABSENT'];

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg backdrop-blur-xl animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-400 hover:text-white">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Outfit']">Attendance Management</h1>
          <p className="text-xs text-slate-400">
            {isAdmin ? 'Real-time organization roster, punch verification & manual adjustments' : 'Your personal daily and weekly attendance records'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-indigo-400" />
            <span>Export CSV</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => {
                if (employees.length > 0) setOverrideForm((prev) => ({ ...prev, employeeId: employees[0].id }));
                setIsOverrideModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              <Edit className="w-4 h-4" />
              <span>Manual Override</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters (for Admin) */}
      {isAdmin && (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Date Picker */}
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none"
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate('')}
                  className="text-[11px] text-slate-400 hover:text-white underline"
                >
                  Clear Date (Show All)
                </button>
              )}
            </div>

            {/* Department */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Filter className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'All Statuses' : s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <span className="text-xs text-slate-400 font-medium">
            Showing <strong className="text-white">{records.length}</strong> attendance records
          </span>
        </div>
      )}

      {/* Attendance Records Table */}
      {loading ? (
        <LoadingSpinner message="Fetching attendance records..." />
      ) : records.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs bg-slate-900/40 rounded-3xl border border-slate-800">
          <CalendarCheck className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="font-semibold text-slate-400">No attendance entries found for this period.</p>
        </div>
      ) : (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Date</th>
                {isAdmin && <th className="py-3 px-4">Employee</th>}
                {isAdmin && <th className="py-3 px-4">Department</th>}
                <th className="py-3 px-4">Check In</th>
                <th className="py-3 px-4">Check Out</th>
                <th className="py-3 px-4">Total Hours</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-xl">Notes / Shift Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-medium text-white">{rec.date}</td>

                  {isAdmin && (
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        {rec.employee?.avatarUrl ? (
                          <img src={rec.employee.avatarUrl} alt="" className="w-7 h-7 rounded-lg object-cover" />
                        ) : (
                          <div className="w-7 h-7 rounded-lg bg-indigo-600/30 text-indigo-400 font-bold flex items-center justify-center text-xs">
                            {rec.employee?.firstName?.[0] || 'E'}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-white">
                            {rec.employee?.firstName} {rec.employee?.lastName}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">{rec.employee?.employeeCode}</span>
                        </div>
                      </div>
                    </td>
                  )}

                  {isAdmin && <td className="py-3.5 px-4 text-slate-400">{rec.employee?.department || '—'}</td>}

                  <td className="py-3.5 px-4 font-mono">
                    {rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>

                  <td className="py-3.5 px-4 font-mono">
                    {rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </td>

                  <td className="py-3.5 px-4 font-semibold text-white">
                    {rec.totalHours > 0 ? `${rec.totalHours} hrs` : '—'}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="flex flex-col gap-1">
                      <Badge status={rec.status} />
                      {rec.isVerifiedLocation && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                          <MapPin className="w-2.5 h-2.5" />
                          <span>GPS Verified</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">
                    {rec.locationName ? `${rec.locationName} • ` : ''}{rec.notes || 'Normal punch'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Override Modal (Admin Only) */}
      <Modal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        title="Manual Attendance Override & Adjustment"
      >
        <form onSubmit={handleOverrideSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Select Employee
            </label>
            <select
              value={overrideForm.employeeId}
              onChange={(e) => setOverrideForm({ ...overrideForm, employeeId: e.target.value })}
              className="w-full p-2.5 rounded-xl glass-input bg-slate-900 text-white focus:outline-none"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.firstName} {emp.lastName} ({emp.employeeCode}) — {emp.department}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={overrideForm.date}
                onChange={(e) => setOverrideForm({ ...overrideForm, date: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Assigned Status
              </label>
              <select
                value={overrideForm.status}
                onChange={(e) => setOverrideForm({ ...overrideForm, status: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input bg-slate-900 text-white focus:outline-none"
              >
                <option value="PRESENT">Present (Full Day)</option>
                <option value="HALF_DAY">Half-day</option>
                <option value="LEAVE">Leave</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Total Hours Credited
            </label>
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={overrideForm.totalHours}
              onChange={(e) => setOverrideForm({ ...overrideForm, totalHours: Number(e.target.value) })}
              className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Audit Reason / Explanation
            </label>
            <textarea
              required
              rows={3}
              placeholder="e.g. Biometric reader offline, verified manager email, remote client visit"
              value={overrideForm.notes}
              onChange={(e) => setOverrideForm({ ...overrideForm, notes: e.target.value })}
              className="w-full p-2.5 rounded-xl glass-input focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsOverrideModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingOverride}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              {submittingOverride ? 'Saving...' : 'Apply Override'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
