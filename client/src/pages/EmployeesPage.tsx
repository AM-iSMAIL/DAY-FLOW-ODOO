import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { EmployeeProfile } from '../types';
import {
  Users,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List,
  Mail,
  Phone,
  Building2,
  Calendar,
  CreditCard,
  Edit,
  Trash2,
  Shield,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const EmployeesPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'HR_ADMIN';

  const [employees, setEmployees] = useState<EmployeeProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Add Employee Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState({
    employeeCode: '',
    email: '',
    password: 'Password@123',
    role: 'EMPLOYEE',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    basicSalary: 6000,
    hra: 1800,
    allowances: 800,
    deductions: 600,
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      if (department !== 'ALL') params.department = department;
      if (status !== 'ALL') params.status = status;

      const res = await api.get('/employees', { params });
      setEmployees(res.data);
    } catch (err) {
      console.error('Failed to load employees:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [department, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingAdd(true);
      await api.post('/employees', {
        ...addForm,
        basicSalary: Number(addForm.basicSalary),
        hra: Number(addForm.hra),
        allowances: Number(addForm.allowances),
        deductions: Number(addForm.deductions),
      });

      setIsAddModalOpen(false);
      setToastMsg(`Employee ${addForm.firstName} ${addForm.lastName} created successfully!`);
      setAddForm({
        employeeCode: '',
        email: '',
        password: 'Password@123',
        role: 'EMPLOYEE',
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        department: 'Engineering',
        designation: 'Software Engineer',
        basicSalary: 6000,
        hra: 1800,
        allowances: 800,
        deductions: 600,
      });
      fetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create employee');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleDeleteEmployee = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete employee ${name}?`)) return;
    try {
      await api.delete(`/employees/${id}`);
      setToastMsg(`Employee ${name} deleted successfully.`);
      fetchEmployees();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete employee');
    }
  };

  const departments = ['ALL', 'Engineering', 'Design', 'Marketing', 'Finance', 'Human Resources', 'Sales'];

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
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

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Outfit']">Employee Directory</h1>
          <p className="text-xs text-slate-400">
            {isAdmin ? 'Manage workforce profiles, roles, and compensation structures' : 'Browse organization colleagues and team members'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Employee</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID code, or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs focus:outline-none"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {/* Department Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950/60 border border-slate-800">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Fetching employee directory..." />
      ) : employees.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs bg-slate-900/40 rounded-3xl border border-slate-800">
          <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="font-semibold text-slate-400">No employees match the criteria.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="glass-panel p-5 rounded-3xl border border-slate-800 hover:border-slate-700/80 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    {emp.avatarUrl ? (
                      <img
                        src={emp.avatarUrl}
                        alt=""
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/30"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 font-bold flex items-center justify-center text-base ring-2 ring-indigo-500/20">
                        {emp.firstName[0]}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-white text-sm group-hover:text-indigo-300 transition-colors">
                        {emp.firstName} {emp.lastName}
                      </h3>
                      <p className="text-xs text-indigo-400 font-medium">{emp.designation}</p>
                      <span className="text-[10px] font-mono text-slate-400">{emp.employeeCode}</span>
                    </div>
                  </div>
                  <Badge status={emp.status} />
                </div>

                <div className="space-y-2 py-3 border-t border-b border-slate-800/80 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>{emp.department}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">{emp.user?.email}</span>
                  </div>
                  {emp.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span>{emp.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Joined {new Date(emp.joiningDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center justify-between">
                <Link
                  to={`/profile?id=${emp.id}`}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                >
                  View Full Profile →
                </Link>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDeleteEmployee(emp.id, `${emp.firstName} ${emp.lastName}`)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                      title="Delete Employee"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Employee</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {emp.avatarUrl ? (
                        <img src={emp.avatarUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-indigo-600/30 text-indigo-400 font-bold flex items-center justify-center text-xs">
                          {emp.firstName[0]}
                        </div>
                      )}
                      <span className="font-semibold text-white">
                        {emp.firstName} {emp.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono">{emp.employeeCode}</td>
                  <td className="py-3.5 px-4">{emp.department}</td>
                  <td className="py-3.5 px-4 text-indigo-400">{emp.designation}</td>
                  <td className="py-3.5 px-4 text-slate-400">{emp.user?.email}</td>
                  <td className="py-3.5 px-4">
                    <Badge status={emp.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      to={`/profile?id=${emp.id}`}
                      className="px-3 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-semibold transition-colors"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add New Employee Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Onboard New Employee"
        maxWidth="lg"
      >
        <form onSubmit={handleAddEmployee} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                First Name
              </label>
              <input
                type="text"
                required
                placeholder="Marcus"
                value={addForm.firstName}
                onChange={(e) => setAddForm({ ...addForm, firstName: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                placeholder="Sterling"
                value={addForm.lastName}
                onChange={(e) => setAddForm({ ...addForm, lastName: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Employee Code
              </label>
              <input
                type="text"
                required
                placeholder="EMP-109"
                value={addForm.employeeCode}
                onChange={(e) => setAddForm({ ...addForm, employeeCode: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Work Email
              </label>
              <input
                type="email"
                required
                placeholder="marcus@company.com"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Department
              </label>
              <select
                value={addForm.department}
                onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input bg-slate-900 text-white focus:outline-none"
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Sales">Sales</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Job Designation
              </label>
              <input
                type="text"
                required
                placeholder="Senior Architect"
                value={addForm.designation}
                onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                className="w-full p-2.5 rounded-xl glass-input focus:outline-none"
              />
            </div>
          </div>

          {/* Salary Structure Initializer */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <p className="font-semibold text-white uppercase text-[11px] tracking-wider">
              Initial Compensation Structure ($ USD)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400">Basic</label>
                <input
                  type="number"
                  value={addForm.basicSalary}
                  onChange={(e) => setAddForm({ ...addForm, basicSalary: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400">HRA</label>
                <input
                  type="number"
                  value={addForm.hra}
                  onChange={(e) => setAddForm({ ...addForm, hra: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400">Allowances</label>
                <input
                  type="number"
                  value={addForm.allowances}
                  onChange={(e) => setAddForm({ ...addForm, allowances: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400">Deductions</label>
                <input
                  type="number"
                  value={addForm.deductions}
                  onChange={(e) => setAddForm({ ...addForm, deductions: Number(e.target.value) })}
                  className="w-full p-2 rounded-lg glass-input text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAdd}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              {submittingAdd ? 'Creating...' : 'Onboard Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
