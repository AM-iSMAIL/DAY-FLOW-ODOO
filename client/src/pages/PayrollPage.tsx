import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import api from '../services/api';
import { PayrollRecord, SalaryStructure, EmployeeProfile } from '../types';
import {
  CreditCard,
  Download,
  DollarSign,
  Calendar,
  Building2,
  CheckCircle2,
  FileText,
  Sparkles,
  TrendingUp,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const PayrollPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'HR_ADMIN';

  const [records, setRecords] = useState<PayrollRecord[]>([]);
  const [structure, setStructure] = useState<SalaryStructure | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Interactive Payslip Viewer Modal
  const [selectedPayslipData, setSelectedPayslipData] = useState<any>(null);
  const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);
  const [loadingPayslip, setLoadingPayslip] = useState(false);

  // Batch Run State
  const [batchRunning, setBatchRunning] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        const res = await api.get('/payroll/all', {
          params: {
            month: selectedMonth,
            year: selectedYear,
            department: deptFilter,
          },
        });
        setRecords(res.data);
      } else {
        const res = await api.get('/payroll/my-records');
        setRecords(res.data.records);
        setStructure(res.data.structure);
      }
    } catch (err) {
      console.error('Failed to load payroll:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [selectedMonth, selectedYear, deptFilter]);

  const handleRunMonthlyPayroll = async () => {
    if (!confirm(`Are you sure you want to generate & authorize monthly payroll for ${selectedMonth}/${selectedYear}?`)) return;
    try {
      setBatchRunning(true);
      const res = await api.post('/payroll/generate-monthly', {
        month: selectedMonth,
        year: selectedYear,
      });
      setToastMsg(res.data.message || 'Payroll cycle processed and slips released!');
      fetchPayroll();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to generate payroll');
    } finally {
      setBatchRunning(false);
    }
  };

  const handleViewPayslip = async (id: string) => {
    try {
      setLoadingPayslip(true);
      const res = await api.get(`/payroll/payslip/${id}`);
      setSelectedPayslipData(res.data);
      setIsPayslipModalOpen(true);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to load payslip');
    } finally {
      setLoadingPayslip(false);
    }
  };

  const handleDownloadPDF = (data: any) => {
    if (!data) return;
    const doc = new jsPDF();

    // Company Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 38, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('DAYFLOW HRMS', 14, 18);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('Every workday, perfectly aligned. | Official Salary Slip', 14, 25);
    doc.text(`Slip Reference: ${data.payslipNumber}`, 14, 31);

    // Period Badge
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(99, 102, 241);
    doc.text(`Period: ${data.period}`, 140, 20);

    doc.setFontSize(9);
    doc.setTextColor(16, 185, 129);
    doc.text(`Status: ${data.paymentStatus}`, 140, 27);

    // Employee Dossier Box
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Employee Information', 14, 48);

    autoTable(doc, {
      startY: 52,
      theme: 'plain',
      body: [
        ['Employee Name:', data.employee.name, 'Employee ID:', data.employee.code],
        ['Department:', data.employee.department, 'Designation:', data.employee.designation],
        ['Email:', data.employee.email, 'Payment Date:', new Date(data.paymentDate).toLocaleDateString()],
      ],
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: {
        0: { fontStyle: 'bold', textColor: [100, 116, 139] },
        2: { fontStyle: 'bold', textColor: [100, 116, 139] },
      },
    });

    // Earnings & Deductions Tables
    const startY = (doc as any).lastAutoTable.finalY + 8;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Compensation Breakdown', 14, startY);

    const earningsRows = data.earnings.map((e: any) => [e.label, `$${e.amount.toLocaleString()}`]);
    const deductionRows = data.deductions.map((d: any) => [d.label, `-$${d.amount.toFixed(0)}`]);

    autoTable(doc, {
      startY: startY + 4,
      head: [['Earnings & Allowances', 'Amount ($)']],
      body: [
        ...earningsRows,
        ['Gross Earnings', `$${data.totals.grossEarnings.toLocaleString()}`],
      ],
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
      styles: { fontSize: 9 },
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 6,
      head: [['Statutory Deductions & Taxes', 'Amount ($)']],
      body: [
        ...deductionRows,
        ['Total Deductions', `-$${data.totals.totalDeductions.toLocaleString()}`],
      ],
      theme: 'striped',
      headStyles: { fillColor: [225, 29, 72], textColor: [255, 255, 255] },
      styles: { fontSize: 9 },
    });

    // Net Payable Box
    const netY = (doc as any).lastAutoTable.finalY + 8;
    doc.setFillColor(241, 245, 249);
    doc.rect(14, netY, 182, 22, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.rect(14, netY, 182, 22, 'D');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('NET SALARY PAYABLE:', 20, netY + 14);

    doc.setFontSize(15);
    doc.setTextColor(79, 70, 229);
    doc.text(`$${data.totals.netPayable.toLocaleString()} USD`, 120, netY + 15);

    // Verification Footer
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('This is a computer-generated payslip authorized by Dayflow HRMS. No physical signature required.', 14, 280);

    doc.save(`Payslip_${data.employee.code}_${data.period.replace(' ', '_')}.pdf`);
  };

  const departments = ['ALL', 'Engineering', 'Design', 'Marketing', 'Finance', 'Human Resources', 'Sales'];
  const months = [
    { num: 1, name: 'January' },
    { num: 2, name: 'February' },
    { num: 3, name: 'March' },
    { num: 4, name: 'April' },
    { num: 5, name: 'May' },
    { num: 6, name: 'June' },
    { num: 7, name: 'July' },
    { num: 8, name: 'August' },
    { num: 9, name: 'September' },
    { num: 10, name: 'October' },
    { num: 11, name: 'November' },
    { num: 12, name: 'December' },
  ];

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

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-['Outfit']">Payroll & Salary Ledger</h1>
          <p className="text-xs text-slate-400">
            {isAdmin ? 'Process monthly payroll batches, manage compensation, and issue salary slips' : 'View your monthly earnings, statutory deductions, and download verifiable PDF payslips'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleRunMonthlyPayroll}
            disabled={batchRunning}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{batchRunning ? 'Processing Payroll...' : `Run Payroll (${selectedMonth}/${selectedYear})`}</span>
          </button>
        )}
      </div>

      {/* Employee Personal Compensation Summary */}
      {!isAdmin && structure && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            title="Gross Monthly Earnings"
            value={`$${(structure.basicSalary + structure.hra + structure.allowances).toLocaleString()}`}
            subtitle="Basic + HRA + Special Allowances"
            icon={DollarSign}
            color="indigo"
          />
          <StatCard
            title="Statutory Deductions"
            value={`$${structure.deductions.toLocaleString()}`}
            subtitle="Provident Fund (PF) + Tax Withholding"
            icon={FileText}
            color="rose"
          />
          <StatCard
            title="Net Take-Home Pay"
            value={`$${structure.netSalary.toLocaleString()}`}
            subtitle="Disbursed to linked bank account"
            icon={CreditCard}
            color="emerald"
          />
        </div>
      )}

      {/* Filters Bar (Admin) */}
      {isAdmin && (
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Month Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
              >
                {months.map((m) => (
                  <option key={m.num} value={m.num}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
              </select>
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl glass-input text-xs focus:outline-none bg-slate-900 text-white"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <span className="text-xs text-slate-400 font-medium">
            Total Monthly Outlay:{' '}
            <strong className="text-emerald-400">
              ${records.reduce((acc, r) => acc + r.netSalary, 0).toLocaleString()}
            </strong>
          </span>
        </div>
      )}

      {/* Payroll Records Ledger */}
      {loading ? (
        <LoadingSpinner message="Calculating payroll ledger..." />
      ) : records.length === 0 ? (
        <div className="p-12 text-center text-slate-500 text-xs bg-slate-900/40 rounded-3xl border border-slate-800">
          <CreditCard className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <p className="font-semibold text-slate-400">No payroll records for this period.</p>
          {isAdmin && (
            <p className="text-[11px] text-slate-500 mt-1">
              Click 'Run Payroll' above to compute and release salaries for active employees.
            </p>
          )}
        </div>
      ) : (
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/90 shadow-xl overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                {isAdmin && <th className="py-3 px-4 rounded-l-xl">Employee</th>}
                <th className={`py-3 px-4 ${!isAdmin ? 'rounded-l-xl' : ''}`}>Pay Cycle</th>
                <th className="py-3 px-4">Basic Pay</th>
                <th className="py-3 px-4">Allowances</th>
                <th className="py-3 px-4">Deductions</th>
                <th className="py-3 px-4">Net Salary</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 rounded-r-xl text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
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
                          <span className="text-[10px] text-slate-400">{rec.employee?.department}</span>
                        </div>
                      </div>
                    </td>
                  )}

                  <td className="py-3.5 px-4 font-mono font-medium text-white">
                    {months.find((m) => m.num === rec.month)?.name} {rec.year}
                  </td>

                  <td className="py-3.5 px-4 font-mono">${rec.basicSalary.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-mono text-emerald-400">+${rec.allowances.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-mono text-rose-400">-${rec.deductions.toLocaleString()}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-indigo-300 text-sm">
                    ${rec.netSalary.toLocaleString()}
                  </td>

                  <td className="py-3.5 px-4">
                    <Badge status={rec.status} />
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleViewPayslip(rec.id)}
                      className="px-3 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Slip</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Interactive Printable/Downloadable Payslip Modal */}
      <Modal
        isOpen={isPayslipModalOpen}
        onClose={() => setIsPayslipModalOpen(false)}
        title="Official Salary Statement / Payslip"
        maxWidth="2xl"
      >
        {selectedPayslipData && (
          <div className="space-y-6 text-xs text-slate-200">
            {/* Header Banner in Modal */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 to-indigo-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-white font-['Outfit']">
                  {selectedPayslipData.company.name}
                </h3>
                <p className="text-slate-400 text-[11px]">{selectedPayslipData.company.tagline}</p>
                <p className="text-[10px] text-slate-500 font-mono mt-1">{selectedPayslipData.payslipNumber}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-indigo-400 tracking-wider">Statement Period</span>
                <p className="font-bold text-white text-sm">{selectedPayslipData.period}</p>
                <Badge status={selectedPayslipData.paymentStatus} />
              </div>
            </div>

            {/* Employee Info Grid */}
            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Employee</span>
                <strong className="text-white">{selectedPayslipData.employee.name}</strong>
                <span className="text-slate-400 block text-[11px] font-mono">{selectedPayslipData.employee.code}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase">Department & Title</span>
                <strong className="text-white">{selectedPayslipData.employee.department}</strong>
                <span className="text-slate-400 block text-[11px]">{selectedPayslipData.employee.designation}</span>
              </div>
            </div>

            {/* Breakdown Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h5 className="font-bold text-emerald-400 text-[11px] uppercase tracking-wider">Earnings & Allowances</h5>
                <div className="divide-y divide-slate-800 text-xs">
                  {selectedPayslipData.earnings.map((e: any, idx: number) => (
                    <div key={idx} className="py-1.5 flex justify-between">
                      <span className="text-slate-400">{e.label}</span>
                      <span className="font-mono text-white">${e.amount.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="py-2 flex justify-between font-bold text-emerald-300">
                    <span>Gross Earnings</span>
                    <span className="font-mono">${selectedPayslipData.totals.grossEarnings.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h5 className="font-bold text-rose-400 text-[11px] uppercase tracking-wider">Statutory Deductions</h5>
                <div className="divide-y divide-slate-800 text-xs">
                  {selectedPayslipData.deductions.map((d: any, idx: number) => (
                    <div key={idx} className="py-1.5 flex justify-between">
                      <span className="text-slate-400">{d.label}</span>
                      <span className="font-mono text-white">-${d.amount.toFixed(0)}</span>
                    </div>
                  ))}
                  <div className="py-2 flex justify-between font-bold text-rose-300">
                    <span>Total Deductions</span>
                    <span className="font-mono">-${selectedPayslipData.totals.totalDeductions.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Net Amount Bar */}
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-300 tracking-wider">Total Net Pay Disbursed</span>
                <p className="text-2xl font-extrabold text-white font-mono">${selectedPayslipData.totals.netPayable.toLocaleString()} USD</p>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-indigo-400" />
                <span className="text-[11px] text-indigo-300 font-medium">Digital Verification Stamp</span>
              </div>
            </div>

            {/* Download Button */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsPayslipModalOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPDF(selectedPayslipData)}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Official PDF Slip</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
