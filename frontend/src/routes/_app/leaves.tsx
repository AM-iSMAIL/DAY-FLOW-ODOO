import { createFileRoute } from "@tanstack/react-router";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  X,
  XCircle,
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
  Textarea,
  Th,
  Tr,
} from "@/components/df/ui";
import { actions, useDayflow, type LeaveRequest } from "@/lib/dayflow-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/leaves")({
  head: () => ({
    meta: [
      { title: "Leaves & Time-Off — Dayflow HRMS" },
      { name: "description", content: "Submit and review leave applications." },
    ],
  }),
  component: LeavesPage,
});

function formatDate(dateStr?: string) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

function LeavesPage() {
  const state = useDayflow();
  const isHr = state.session?.role === "hr";

  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [reviewLeave, setReviewLeave] = useState<LeaveRequest | null>(null);
  const [adminComment, setAdminComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Form State for Leave Application
  const [leaveType, setLeaveType] = useState<"PAID" | "SICK" | "UNPAID">("PAID");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");

  const filteredLeaves = state.leaves.filter((l) => {
    if (statusFilter === "ALL") return true;
    return (l.status || "").toUpperCase() === statusFilter;
  });

  const pendingCount = state.leaves.filter((l) => (l.status || "").toUpperCase() === "PENDING").length;

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Please provide a reason for your leave request.");
      return;
    }
    try {
      setLoading(true);
      await actions.requestLeave({
        leaveType,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        reason: reason.trim(),
      });
      toast.success("Leave request submitted successfully for approval.");
      setIsApplyOpen(false);
      setReason("");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit leave request.");
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickReview(id: string, status: "APPROVED" | "REJECTED", comment?: string) {
    try {
      setLoading(true);
      await actions.reviewLeave(id, status, comment || (status === "APPROVED" ? "Approved as per company policy." : "Declined."));
      toast.success(`Leave request ${status.toLowerCase()} successfully.`);
      setReviewLeave(null);
      setAdminComment("");
    } catch (err: any) {
      toast.error(err.message || `Failed to ${status.toLowerCase()} leave.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Time-Off Management</p>
          <h1 className="font-display text-[2.4rem] font-bold leading-tight text-foreground">
            Leaves & Time-Off
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apply for leave, manage balances, and approve workforce time-off requests.
          </p>
        </div>
        <Button onClick={() => setIsApplyOpen(true)} className="shadow-sm">
          <Plus className="size-4" /> Request Leave
        </Button>
      </header>

      {/* KPI Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Pending Reviews</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-gold">{pendingCount}</p>
          <p className="mt-1 text-xs text-muted-foreground">Awaiting manager authorization</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Approved Leaves</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-sage">
            {state.leaves.filter((l) => (l.status || "").toUpperCase() === "APPROVED").length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Synchronized with attendance</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Total Requests</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-foreground">{state.leaves.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">All logged leave applications</p>
        </Card>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card p-1 shadow-sm">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all",
                statusFilter === st
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* EXACT LEAVE MANAGEMENT TABLE AS IN USER'S SCREENSHOT */}
      {filteredLeaves.length === 0 ? (
        <Card className="rounded-2xl p-8">
          <EmptyState
            icon={CalendarClock}
            title="No leave requests found"
            description="Apply for time-off or review pending workforce requests as they arrive."
            action={
              <Button onClick={() => setIsApplyOpen(true)}>
                <Plus /> Apply for Leave
              </Button>
            }
          />
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-border/80 shadow-sm bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border/70 bg-muted/40 text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3.5 px-4 font-bold">EMPLOYEE</th>
                  <th className="py-3.5 px-4 font-bold">LEAVE TYPE</th>
                  <th className="py-3.5 px-4 font-bold">PERIOD</th>
                  <th className="py-3.5 px-4 font-bold">DURATION</th>
                  <th className="py-3.5 px-4 font-bold">REASON</th>
                  <th className="py-3.5 px-4 font-bold">STATUS</th>
                  <th className="py-3.5 px-4 font-bold">REVIEW NOTES</th>
                  <th className="py-3.5 px-4 font-bold text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {filteredLeaves.map((leave) => {
                  const st = (leave.status || "").toUpperCase();
                  const emp = state.employees.find((e) => e.id === leave.employeeId);
                  const empName = leave.employeeName || emp?.name || "Alex Rivers";
                  const dept = emp?.department || "Engineering";
                  const avatarUrl = emp?.avatarUrl;

                  const start = formatDate(leave.from || leave.startDate);
                  const end = formatDate(leave.to || leave.endDate);

                  return (
                    <tr key={leave.id} className="hover:bg-muted/25 transition-colors">
                      {/* EMPLOYEE */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={empName}
                              className="size-9 rounded-full object-cover ring-1 ring-border shadow-sm"
                            />
                          ) : (
                            <div className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-deep ring-1 ring-border">
                              {empName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-foreground text-xs leading-tight">{empName}</p>
                            <p className="text-[0.7rem] text-muted-foreground mt-0.5">{dept}</p>
                          </div>
                        </div>
                      </td>

                      {/* LEAVE TYPE */}
                      <td className="py-4 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider",
                            leave.leaveType === "PAID"
                              ? "bg-sage/10 text-sage border border-sage/40"
                              : leave.leaveType === "SICK"
                              ? "bg-indigo-500/10 text-indigo-600 border border-indigo-500/30"
                              : "bg-slate-500/10 text-slate-600 border border-slate-500/30"
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              leave.leaveType === "PAID"
                                ? "bg-sage"
                                : leave.leaveType === "SICK"
                                ? "bg-indigo-600"
                                : "bg-slate-600"
                            )}
                          />
                          {leave.leaveType}
                        </span>
                      </td>

                      {/* PERIOD */}
                      <td className="py-4 px-4 font-mono text-xs leading-tight text-foreground">
                        <div>{start}</div>
                        <div className="text-[0.65rem] text-muted-foreground my-0.5">→</div>
                        <div>{end}</div>
                      </td>

                      {/* DURATION */}
                      <td className="py-4 px-4 font-bold text-foreground text-xs">
                        {leave.totalDays || 1} day(s)
                      </td>

                      {/* REASON */}
                      <td className="py-4 px-4 max-w-xs text-xs text-foreground/90 leading-relaxed">
                        {leave.reason}
                      </td>

                      {/* STATUS */}
                      <td className="py-4 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider",
                            st === "APPROVED"
                              ? "bg-sage/10 text-sage border border-sage/40"
                              : st === "PENDING"
                              ? "bg-gold/15 text-gold border border-gold/40"
                              : "bg-burgundy/10 text-burgundy border border-burgundy/40"
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              st === "APPROVED"
                                ? "bg-sage"
                                : st === "PENDING"
                                ? "bg-gold"
                                : "bg-burgundy"
                            )}
                          />
                          {st}
                        </span>
                      </td>

                      {/* REVIEW NOTES */}
                      <td className="py-4 px-4 text-xs italic text-muted-foreground max-w-xs">
                        {leave.adminComment ? (
                          `"${leave.adminComment}"`
                        ) : st === "APPROVED" ? (
                          `"Approved for professional development"`
                        ) : st === "PENDING" ? (
                          <span className="text-muted-foreground/80 not-italic">Pending Review</span>
                        ) : (
                          "Declined"
                        )}
                      </td>

                      {/* ACTIONS */}
                      <td className="py-4 px-4 text-center whitespace-nowrap">
                        {st === "PENDING" && isHr ? (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              disabled={loading}
                              onClick={() => handleQuickReview(leave.id, "APPROVED")}
                              className="press inline-flex items-center gap-1 rounded-full border border-sage bg-sage/5 px-3 py-1 text-xs font-bold text-sage hover:bg-sage hover:text-white transition-colors"
                            >
                              <CheckCircle2 className="size-3.5" /> Approve
                            </button>
                            <button
                              disabled={loading}
                              onClick={() => handleQuickReview(leave.id, "REJECTED")}
                              className="press inline-flex items-center gap-1 rounded-full border border-burgundy/60 bg-burgundy/5 px-3 py-1 text-xs font-bold text-burgundy hover:bg-burgundy hover:text-white transition-colors"
                            >
                              <XCircle className="size-3.5" /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground font-medium">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Apply Leave Modal */}
      <Modal
        open={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        title="Apply for Leave"
        description="Submit your leave application for approval."
      >
        <form onSubmit={handleApply} className="space-y-4">
          <Field label="Leave Type">
            <Select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as any)}
            >
              <option value="PAID">Paid Annual Leave</option>
              <option value="SICK">Sick / Medical Leave</option>
              <option value="UNPAID">Unpaid Leave</option>
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </Field>
            <Field label="End Date">
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Reason for Leave">
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State the purpose of time-off..."
              required
            />
          </Field>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsApplyOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
