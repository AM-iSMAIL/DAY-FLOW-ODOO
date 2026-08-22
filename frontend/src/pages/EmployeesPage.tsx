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
  Trash2,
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
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between shadow-xs animate-fade-up">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-emerald-700 hover:text-emerald-950 font-bold px-2 py-0.5 rounded-lg hover:bg-emerald-100 transition-colors">
            Dismiss
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">Employee Directory</h1>
          <p className="text-xs sm:text-sm text-slate-700 font-medium mt-1">
            {isAdmin ? 'Manage workforce profiles, roles, and compensation structures' : 'Browse organization colleagues and team members'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs shadow-indigo-600/20 transition-all flex items-center gap-2 self-start sm:self-auto hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Employee</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fade-up delay-100">
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID code, or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-2xl oneui-input text-xs font-medium focus:outline-none placeholder:text-slate-500"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {/* Department Filter */}
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3 py-1.5 rounded-2xl oneui-input text-xs font-bold text-slate-900 bg-white focus:outline-none shadow-2xs"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'grid' ? 'bg-white text-indigo-700 shadow-2xs font-bold border border-slate-200/80' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'table' ? 'bg-white text-indigo-700 shadow-2xs font-bold border border-slate-200/80' : 'text-slate-600 hover:text-slate-900'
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
        <div className="p-12 text-center text-slate-600 text-xs bg-white rounded-3xl border border-slate-200 shadow-xs">
          <Users className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="font-bold text-slate-800 text-sm">No employees match the criteria.</p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up delay-200">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs oneui-card-hover flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    {emp.avatarUrl ? (
                      <img
                        src={emp.avatarUrl}
                        alt=""
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-slate-200 shadow-2xs"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-center text-base ring-2 ring-indigo-200">
                        {emp.firstName[0]}
                      </div>
                    )}
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base group-hover:text-indigo-600 transition-colors leading-tight">
                        {emp.firstName} {emp.lastName}
                      </h3>
                      <p className="text-xs text-indigo-700 font-bold mt-0.5">{emp.designation}</p>
                      <span className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/80 inline-block mt-1">
                        {emp.employeeCode}
                      </span>
                    </div>
                  </div>
                  <Badge status={emp.status} />
                </div>

                <div className="space-y-2.5 py-3.5 border-t border-b border-slate-100 text-xs font-semibold text-slate-800">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="text-slate-900 font-bold">{emp.department}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="truncate text-slate-800 font-medium">{emp.user?.email}</span>
                  </div>
                  {emp.phone && (
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-slate-600 shrink-0" />
                      <span className="text-slate-800 font-medium">{emp.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="text-slate-700 font-medium">Joined {new Date(emp.joiningDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center justify-between">
                <Link
                  to={`/profile?id=${emp.id}`}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-700 hover:underline flex items-center gap-1"
                >
                  <span>View Full Profile</span>
                  <span>→</span>
                </Link>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDeleteEmployee(emp.id, `${emp.firstName} ${emp.lastName}`)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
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
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs overflow-x-auto animate-fade-up delay-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 uppercase tracking-wider text-[10px] font-extrabold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 rounded-l-2xl">Employee</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-2xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      {emp.avatarUrl ? (
                        <img src={emp.avatarUrl} alt="" className="w-8 h-8 rounded-xl object-cover ring-1 ring-slate-200" />
                      ) : (
                        <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs ring-1 ring-indigo-200">
                          {emp.firstName[0]}
                        </div>
                      )}
                      <span className="font-bold text-slate-900">
                        {emp.firstName} {emp.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{emp.employeeCode}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{emp.department}</td>
                  <td className="py-3.5 px-4 text-indigo-700 font-bold">{emp.designation}</td>
                  <td className="py-3.5 px-4 text-slate-700">{emp.user?.email}</td>
                  <td className="py-3.5 px-4">
                    <Badge status={emp.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      to={`/profile?id=${emp.id}`}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors shadow-2xs"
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
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                First Name
              </label>
              <input
                type="text"
                required
                placeholder="Marcus"
                value={addForm.firstName}
                onChange={(e) => setAddForm({ ...addForm, firstName: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                Last Name
              </label>
              <input
                type="text"
                required
                placeholder="Sterling"
                value={addForm.lastName}
                onChange={(e) => setAddForm({ ...addForm, lastName: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                Employee Code
              </label>
              <input
                type="text"
                required
                placeholder="EMP-109"
                value={addForm.employeeCode}
                onChange={(e) => setAddForm({ ...addForm, employeeCode: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                Work Email
              </label>
              <input
                type="email"
                required
                placeholder="marcus@company.com"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                Department
              </label>
              <select
                value={addForm.department}
                onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input bg-white text-slate-900 font-semibold text-xs focus:outline-none"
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
              <label className="block font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1">
                Job Designation
              </label>
              <input
                type="text"
                required
                placeholder="Senior Architect"
                value={addForm.designation}
                onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                className="w-full p-3 rounded-2xl oneui-input text-xs font-medium focus:outline-none"
              />
            </div>
          </div>

          {/* Salary Structure Initializer */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <p className="font-bold text-slate-900 uppercase text-[11px] tracking-wider">
              Initial Compensation Structure ($ USD)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Basic</label>
                <input
                  type="number"
                  value={addForm.basicSalary}
                  onChange={(e) => setAddForm({ ...addForm, basicSalary: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl oneui-input text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">HRA</label>
                <input
                  type="number"
                  value={addForm.hra}
                  onChange={(e) => setAddForm({ ...addForm, hra: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl oneui-input text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Allowances</label>
                <input
                  type="number"
                  value={addForm.allowances}
                  onChange={(e) => setAddForm({ ...addForm, allowances: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl oneui-input text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-600">Deductions</label>
                <input
                  type="number"
                  value={addForm.deductions}
                  onChange={(e) => setAddForm({ ...addForm, deductions: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl oneui-input text-xs font-medium"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingAdd}
              className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-all disabled:opacity-50"
            >
              {submittingAdd ? 'Creating...' : 'Onboard Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
