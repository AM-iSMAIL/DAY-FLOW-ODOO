import React, { useState, useEffect } from 'react';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import api from '../services/api';
import { AuditLog } from '../types';
import {
  ShieldCheck,
  Filter,
  Clock,
  User,
  Activity,
  Search,
  Lock,
} from 'lucide-react';

export const AuditLogPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [entityFilter, setEntityFilter] = useState('ALL');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs', {
        params: {
          action: actionFilter,
          entityType: entityFilter,
        },
      });
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter, entityFilter]);

  const actions = [
    'ALL',
    'LOGIN',
    'SIGNUP',
    'LEAVE_APPLY',
    'LEAVE_APPROVE',
    'LEAVE_REJECT',
    'ATTENDANCE_CHECKIN',
    'ATTENDANCE_CHECKOUT',
    'ATTENDANCE_OVERRIDE',
    'SALARY_UPDATE',
    'PAYROLL_GENERATE',
    'EMPLOYEE_CREATE',
    'EMPLOYEE_UPDATE',
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
            Security & Audit Logs
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-semibold mt-1">
            Immutable system activity stream and compliance tracking for administrative actions
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none bg-slate-50 text-slate-900 font-semibold"
            >
              {actions.map((a) => (
                <option key={a} value={a}>
                  {a === 'ALL' ? 'All System Actions' : a.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <span className="text-xs text-slate-700 font-bold">
          Logged Events: <strong className="text-slate-900 font-extrabold">{logs.length}</strong>
        </span>
      </div>

      {/* Logs Table */}
      {loading ? (
        <LoadingSpinner message="Fetching security audit stream..." />
      ) : logs.length === 0 ? (
        <div className="p-12 text-center text-slate-700 text-xs bg-white rounded-3xl border border-slate-200 shadow-xs">
          <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="font-bold text-slate-800">No audit records found matching this filter.</p>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 rounded-l-2xl">Timestamp</th>
                <th className="py-3.5 px-4">User / Actor</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Entity</th>
                <th className="py-3.5 px-4">Details</th>
                <th className="py-3.5 px-4 rounded-r-2xl">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-slate-800 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-4 px-4 font-bold text-slate-900">
                    {log.userName}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-2xs">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-mono text-[11px] text-slate-700 font-bold">{log.entityType}</td>
                  <td className="py-4 px-4 text-slate-800 font-semibold max-w-md">{log.details || '—'}</td>
                  <td className="py-4 px-4 font-mono font-bold text-slate-700">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
