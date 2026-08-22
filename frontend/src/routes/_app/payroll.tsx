import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  DollarSign,
  Download,
  FileText,
  Play,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  Field,
  Initials,
  Input,
  Modal,
  SectionTitle,
  Select,
  Td,
  Th,
  Tr,
} from "@/components/df/ui";
import { actions, currency, useDayflow, type PayrollRecord } from "@/lib/dayflow-store";

export const Route = createFileRoute("/_app/payroll")({
  head: () => ({
    meta: [
      { title: "Payroll & Slips — Dayflow HRMS" },
      { name: "description", content: "Monthly payroll processing and employee salary slips." },
    ],
  }),
  component: PayrollPage,
});

function PayrollPage() {
  const state = useDayflow();
  const isHr = state.session?.role === "hr";
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [viewSlip, setViewSlip] = useState<any | null>(null);

  const filteredPayroll = state.payroll.filter(
    (p) => p.month === selectedMonth && p.year === selectedYear
  );

  const totalExpense = (filteredPayroll.length ? filteredPayroll : state.employees).reduce(
    (sum, item: any) => sum + (item.netSalary || (item.basicSalary + (item.hra || 0) + item.allowances - item.deductions)),
    0
  );

  async function handleGeneratePayroll() {
    try {
      setLoading(true);
      await actions.generatePayroll(selectedMonth, selectedYear);
      toast.success(`Generated payroll run for Month ${selectedMonth}/${selectedYear}.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate payroll run.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(id: string, status: "DRAFT" | "PROCESSED" | "PAID") {
    try {
      await actions.updatePayrollStatus(id, status);
      toast.success(`Updated payroll status to ${status}.`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status.");
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Compensation & Benefits</p>
          <h1 className="font-display text-[2.4rem] leading-tight">Payroll & Salary Slips</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review monthly compensations, calculate deductions, and disburse salary slips.
          </p>
        </div>
        {isHr && (
          <Button onClick={handleGeneratePayroll} disabled={loading}>
            <Play className="size-4" /> Run Payroll Cycle
          </Button>
        )}
      </header>

      {/* KPI Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Monthly Disbursement</p>
          <p className="font-display mt-2 text-[2rem] text-primary-deep">{currency(totalExpense)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Total net salary liability</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Active Employees</p>
          <p className="font-display mt-2 text-[2rem] text-foreground">{state.employees.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Beneficiaries in payroll system</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Selected Period</p>
          <p className="font-display mt-2 text-[1.8rem] text-gold">
            {new Date(selectedYear, selectedMonth - 1).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Active payroll reporting window</p>
        </Card>
      </section>

      {/* Filter by Month / Year */}
      <div className="flex items-center gap-3">
        <div className="w-44">
          <Select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {[
              "January", "February", "March", "April", "May", "June",
              "July", "August", "September", "October", "November", "December"
            ].map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-32">
          <Select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            <option value={2026}>2026</option>
            <option value={2025}>2025</option>
          </Select>
        </div>
      </div>

      {/* Salary Records Table */}
      <Card className="overflow-hidden">
        <DataTable>
          <thead>
            <Tr>
              <Th>Employee</Th>
              <Th>Basic Pay</Th>
              <Th>Allowances (HRA+Other)</Th>
              <Th>Deductions (Tax+PF)</Th>
              <Th>Net Salary</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </Tr>
          </thead>
          <tbody>
            {(filteredPayroll.length ? filteredPayroll : state.employees).map((item: any) => {
              const empName = item.employeeName || item.name || "Employee";
              const basic = item.basicSalary || 5000;
              const allow = (item.hra || 0) + (item.allowances || 0);
              const deduct = item.deductions || 0;
              const net = item.netSalary || basic + allow - deduct;
              const st = item.status || "PROCESSED";

              return (
                <Tr key={item.id}>
                  <Td>
                    <p className="font-semibold text-foreground">{empName}</p>
                    <p className="text-xs text-muted-foreground">{item.department || "Staff"}</p>
                  </Td>
                  <Td className="font-mono text-xs text-foreground">{currency(basic)}</Td>
                  <Td className="font-mono text-xs text-sage">+{currency(allow)}</Td>
                  <Td className="font-mono text-xs text-burgundy">-{currency(deduct)}</Td>
                  <Td className="font-mono text-sm font-bold text-primary-deep">
                    {currency(net)}
                  </Td>
                  <Td>
                    <Badge
                      tone={
                        st === "PAID"
                          ? "sage"
                          : st === "PROCESSED"
                          ? "teal"
                          : "neutral"
                      }
                    >
                      {st}
                    </Badge>
                  </Td>
                  <Td className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setViewSlip({
                            empName,
                            basic,
                            allow,
                            deduct,
                            net,
                            st,
                            month: selectedMonth,
                            year: selectedYear,
                          })
                        }
                      >
                        <FileText className="size-3.5" /> Payslip
                      </Button>
                      {isHr && st !== "PAID" && (
                        <Button
                          size="sm"
                          variant="gold"
                          onClick={() => handleStatusUpdate(item.id, "PAID")}
                        >
                          Mark Paid
                        </Button>
                      )}
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </DataTable>
      </Card>

      {/* Payslip View Modal */}
      <Modal
        open={Boolean(viewSlip)}
        onClose={() => setViewSlip(null)}
        title="Official Payslip"
        description={`Period: ${new Date(selectedYear, selectedMonth - 1).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
      >
        {viewSlip && (
          <div className="space-y-4 rounded-lg border border-border bg-muted/30 p-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-display text-lg text-foreground">{viewSlip.empName}</p>
                <p className="text-xs text-muted-foreground">Dayflow HRMS · Pay Summary</p>
              </div>
              <Badge tone={viewSlip.st === "PAID" ? "sage" : "teal"}>{viewSlip.st}</Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Basic Pay:</span>
                <span className="font-mono font-medium text-foreground">{currency(viewSlip.basic)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">HRA & Allowances:</span>
                <span className="font-mono font-medium text-sage">+{currency(viewSlip.allow)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Standard Deductions:</span>
                <span className="font-mono font-medium text-burgundy">-{currency(viewSlip.deduct)}</span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold">
                <span className="text-foreground">Net Pay Disbursed:</span>
                <span className="font-mono text-primary-deep">{currency(viewSlip.net)}</span>
              </div>
            </div>

            <div className="pt-3 flex justify-end">
              <Button variant="outline" onClick={() => window.print()}>
                <Download className="size-4" /> Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
