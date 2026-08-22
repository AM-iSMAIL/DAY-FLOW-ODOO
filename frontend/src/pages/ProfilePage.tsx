import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { EmployeeProfile } from '../types';
import {
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  FileText,
  Edit,
  Shield,
  CheckCircle2,
  Briefcase,
  Lock,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const targetId = searchParams.get('id') || user?.employee?.id;

  const isAdmin = user?.role === 'HR_ADMIN';
  const isSelf = user?.employee?.id === targetId;

  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'salary' | 'documents'>('details');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    avatarUrl: '',
    department: '',
    designation: '',
    status: 'ACTIVE',
    basicSalary: 0,
    hra: 0,
    allowances: 0,
    deductions: 0,
  });
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchProfile = async () => {
    if (!targetId) return;
    try {
      setLoading(true);
      const res = await api.get(`/employees/${targetId}`);
      setProfile(res.data);
      setEditForm({
        firstName: res.data.firstName || '',
        lastName: res.data.lastName || '',
        phone: res.data.phone || '',
        address: res.data.address || '',
        avatarUrl: res.data.avatarUrl || '',
        department: res.data.department || '',
        designation: res.data.designation || '',
        status: res.data.status || 'ACTIVE',
        basicSalary: res.data.salaryStructure?.basicSalary || 6000,
        hra: res.data.salaryStructure?.hra || 1800,
        allowances: res.data.salaryStructure?.allowances || 800,
        deductions: res.data.salaryStructure?.deductions || 600,
      });
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [targetId]);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId) return;

    try {
      setSubmittingEdit(true);

      if (isAdmin) {
        // Admin Full Update
        await api.put(`/employees/${targetId}`, editForm);
      } else {
        // Employee Limited Self-Update (phone, address, avatarUrl)
        await api.patch(`/employees/${targetId}/self`, {
          phone: editForm.phone,
          address: editForm.address,
          avatarUrl: editForm.avatarUrl,
        });
      }

      setIsEditModalOpen(false);
      setToastMsg('Profile updated successfully!');
      fetchProfile();
      if (isSelf) refreshUser();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSubmittingEdit(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading employee dossier..." />;
  if (!profile) return <div className="p-8 text-center text-slate-700 text-xs font-bold">Profile not found.</div>;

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

      {/* Profile Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Avatar"
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-indigo-500/20 shadow-md"
              />
            ) : (
              <div className="w-24 h-24 rounded-3xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-3xl ring-4 ring-indigo-500/20 shadow-md">
                {profile.firstName[0]}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
                  {profile.firstName} {profile.lastName}
                </h1>
                <Badge status={profile.status} />
              </div>
              <p className="text-xs sm:text-sm text-indigo-700 font-bold">{profile.designation}</p>
              <p className="text-xs text-slate-700 font-semibold flex items-center justify-center sm:justify-start gap-3">
                <span className="text-slate-800">{profile.department}</span>
                <span>•</span>
                <span className="font-mono text-slate-900 font-bold">ID: {profile.employeeCode}</span>
              </p>
            </div>
          </div>

          {/* Edit Profile Button (Visible to self or admin) */}
          {(isSelf || isAdmin) && (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 hover:text-slate-950 text-xs font-bold border border-slate-200 transition-all flex items-center gap-2 shadow-2xs hover:-translate-y-0.5"
            >
              <Edit className="w-4 h-4 text-indigo-600" />
              <span>{isAdmin && !isSelf ? 'Admin Edit Profile' : 'Edit Profile'}</span>
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-8 pt-4 border-t border-slate-100">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'details'
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Personal & Job Details
          </button>
          {(isSelf || isAdmin) && (
            <button
              onClick={() => setActiveTab('salary')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'salary'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Compensation & Salary
            </button>
          )}
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'documents'
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Verified Documents
          </button>
        </div>
      </div>

      {/* Tab 1: Personal & Employment Details */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-['Outfit'] flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Personal Information</span>
            </h3>
            <div className="divide-y divide-slate-100 text-xs text-slate-800">
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Full Name</span>
                <span className="font-bold text-slate-900">{profile.firstName} {profile.lastName}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Work Email</span>
                <span className="font-mono font-bold text-slate-900">{profile.user?.email}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Phone Number</span>
                <span className="text-slate-900 font-semibold">{profile.phone || 'Not provided'}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Residential Address</span>
                <span className="text-slate-900 font-semibold text-right max-w-xs">{profile.address || 'San Francisco, CA'}</span>
              </div>
            </div>
          </div>

          {/* Employment & Job Details */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 font-['Outfit'] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-600" />
              <span>Employment Information</span>
            </h3>
            <div className="divide-y divide-slate-100 text-xs text-slate-800">
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Employee ID</span>
                <span className="font-mono font-extrabold text-indigo-700">{profile.employeeCode}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Department</span>
                <span className="font-bold text-slate-900">{profile.department}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Job Title / Role</span>
                <span className="text-slate-900 font-semibold">{profile.designation}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Joining Date</span>
                <span className="text-slate-900 font-bold font-mono">{new Date(profile.joiningDate).toLocaleDateString()}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 font-bold">Employment Status</span>
                <Badge status={profile.status} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Salary Structure */}
      {activeTab === 'salary' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Monthly Compensation Structure</h3>
              <p className="text-xs text-slate-700 font-semibold">Itemized breakdown of earnings and statutory deductions</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-right">
              <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">Net Monthly Pay</span>
              <p className="text-xl font-extrabold text-slate-900 font-mono">
                ${profile.salaryStructure?.netSalary ? profile.salaryStructure.netSalary.toLocaleString() : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Earnings */}
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-3">
              <h4 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">Earnings & Allowances</h4>
              <div className="divide-y divide-emerald-100/80 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-800 font-bold">Basic Salary</span>
                  <span className="font-extrabold text-slate-900 font-mono">${profile.salaryStructure?.basicSalary.toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-800 font-bold">House Rent Allowance (HRA)</span>
                  <span className="font-extrabold text-slate-900 font-mono">${profile.salaryStructure?.hra.toLocaleString()}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-800 font-bold">Special & Medical Allowances</span>
                  <span className="font-extrabold text-slate-900 font-mono">${profile.salaryStructure?.allowances.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-3">
              <h4 className="text-xs font-extrabold text-rose-800 uppercase tracking-wider">Statutory Deductions</h4>
              <div className="divide-y divide-rose-100/80 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-800 font-bold">Provident Fund (PF)</span>
                  <span className="font-extrabold text-slate-900 font-mono">${((profile.salaryStructure?.deductions || 0) * 0.45).toFixed(0)}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-800 font-bold">Income Tax (TDS)</span>
                  <span className="font-extrabold text-slate-900 font-mono">${((profile.salaryStructure?.deductions || 0) * 0.55).toFixed(0)}</span>
                </div>
                <div className="py-2.5 flex justify-between font-extrabold text-rose-900">
                  <span>Total Deductions</span>
                  <span className="font-mono">-${profile.salaryStructure?.deductions.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Documents Locker */}
      {activeTab === 'documents' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 font-['Outfit']">Verified Onboarding Documents</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {profile.documents && profile.documents.length > 0 ? (
              profile.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition-colors flex items-center justify-between shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{doc.title}</p>
                      <span className="text-[10px] text-slate-700 font-mono font-bold uppercase">{doc.documentType}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                    Verified
                  </span>
                </div>
              ))
            ) : (
              <div className="col-span-3 p-8 text-center text-slate-700 text-xs font-bold">
                No documents uploaded yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={isAdmin && !isSelf ? 'Admin Edit Employee Details' : 'Edit Personal Profile'}
        maxWidth="lg"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
          {isAdmin && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+1 (555) 000-0000"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                Avatar Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={editForm.avatarUrl}
                onChange={(e) => setEditForm({ ...editForm, avatarUrl: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
              Residential Address
            </label>
            <input
              type="text"
              placeholder="123 Market St, San Francisco, CA"
              value={editForm.address}
              onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Admin Fields */}
          {isAdmin && (
            <>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                  <label className="block font-bold text-slate-800 uppercase tracking-wider mb-1">
                    Job Designation
                  </label>
                  <input
                    type="text"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="font-extrabold text-slate-900 uppercase text-[11px] tracking-wider">
                  Update Compensation Structure ($ USD)
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[10px] text-slate-700 font-bold">Basic</label>
                    <input
                      type="number"
                      value={editForm.basicSalary}
                      onChange={(e) => setEditForm({ ...editForm, basicSalary: Number(e.target.value) })}
                      className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 font-bold text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-700 font-bold">HRA</label>
                    <input
                      type="number"
                      value={editForm.hra}
                      onChange={(e) => setEditForm({ ...editForm, hra: Number(e.target.value) })}
                      className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 font-bold text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-700 font-bold">Allowances</label>
                    <input
                      type="number"
                      value={editForm.allowances}
                      onChange={(e) => setEditForm({ ...editForm, allowances: Number(e.target.value) })}
                      className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 font-bold text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-700 font-bold">Deductions</label>
                    <input
                      type="number"
                      value={editForm.deductions}
                      onChange={(e) => setEditForm({ ...editForm, deductions: Number(e.target.value) })}
                      className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 font-bold text-xs"
                    />
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-slate-700 hover:text-slate-900 font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingEdit}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs transition-all disabled:opacity-50"
            >
              {submittingEdit ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
