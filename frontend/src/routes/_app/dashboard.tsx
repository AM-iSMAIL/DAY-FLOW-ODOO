import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  Bell,
  Building2,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coffee,
  CreditCard,
  DollarSign,
  Download,
  FileCheck,
  FileText,
  Flame,
  HelpCircle,
  Hourglass,
  Layers,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  PartyPopper,
  Phone,
  PieChart as PieIcon,
  Play,
  Plus,
  PlusCircle,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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
  Ornament,
  SectionTitle,
  Select,
  Td,
  Textarea,
  Th,
  Tr,
} from "@/components/df/ui";
import {
  actions,
  attendanceHistory,
  currency,
  departmentCounts,
  durationBetween,
  payrollTotal,
  timeOf,
  today,
  todayAttendance,
  useDayflow,
} from "@/lib/dayflow-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Executive & Employee Dashboard — Dayflow HRMS" },
      {
        name: "description",
        content: "Interactive workforce analytics and modern employee operations dashboard.",
      },
    ],
  }),
  component: DashboardPage,
});

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-3)",
  "var(--color-chart-2)",
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const state = useDayflow();
  const isHr = state.session?.role === "hr";

  return isHr ? <HRDashboard state={state} /> : <EmployeeDashboard state={state} />;
}

/* ========================================================================== */
/*                   1. INTERACTIVE EMPLOYEE DASHBOARD                        */
/* ========================================================================== */

function LiveStopwatch({
  checkIn,
  checkOut,
  isCheckedIn,
  isCheckedOut,
}: {
  checkIn?: string | null;
  checkOut?: string | null;
  isCheckedIn: boolean;
  isCheckedOut: boolean;
}) {
  const [elapsed, setElapsed] = useState("00:00:00");

  useEffect(() => {
    const checkInTime = checkIn ? new Date(checkIn).getTime() : null;
    const checkOutTime = checkOut ? new Date(checkOut).getTime() : null;

    if (!checkInTime) {
      setElapsed("00:00:00");
      return;
    }

    if (isCheckedOut && checkOutTime) {
      const sec = Math.max(0, Math.floor((checkOutTime - checkInTime) / 1000));
      const h = String(Math.floor(sec / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(sec % 60).padStart(2, "0");
      setElapsed(`${h}:${m}:${s}`);
      return;
    }

    if (isCheckedIn) {
      const update = () => {
        const sec = Math.max(0, Math.floor((Date.now() - checkInTime) / 1000));
        const h = String(Math.floor(sec / 3600)).padStart(2, "0");
        const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
        const s = String(sec % 60).padStart(2, "0");
        setElapsed(`${h}:${m}:${s}`);
      };
      update();
      const timer = setInterval(update, 1000);
      return () => clearInterval(timer);
    }

    setElapsed("00:00:00");
  }, [checkIn, checkOut, isCheckedIn, isCheckedOut]);

  return (
    <p className="font-mono text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground">
      {elapsed}
    </p>
  );
}

function EmployeeDashboard({ state }: { state: any }) {
  const session = state.session;
  const currentEmpId = session?.employeeId;
  const [punchLoading, setPunchLoading] = useState(false);

  // Interactive Popup Modal States
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [payslipModalOpen, setPayslipModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState<"PAID" | "SICK" | "UNPAID">("PAID");
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [reason, setReason] = useState("");
  const [submittingLeave, setSubmittingLeave] = useState(false);

  const employee = state.employees.find((e: any) => e.id === currentEmpId) || {
    name: session?.name || "Employee",
    firstName: (session?.name || "Team").split(" ")[0],
    department: "Engineering",
    designation: "Senior Full Stack Engineer",
    employeeCode: "EMP-101",
    basicSalary: 6500,
    hra: 2200,
    allowances: 1100,
    deductions: 800,
  };

  const todayDate = today();
  const todayRecord = state.attendance.find(
    (a: any) => a.employeeId === currentEmpId && a.date === todayDate
  );
  const isCheckedIn = Boolean(todayRecord?.checkIn && !todayRecord?.checkOut);
  const isCheckedOut = Boolean(todayRecord?.checkIn && todayRecord?.checkOut);

  // My recent personal attendance records (last 5)
  const myRecentAttendance = state.attendance
    .filter((a: any) => a.employeeId === currentEmpId)
    .slice(0, 5);

  // My recent leave requests
  const myRecentLeaves = state.leaves
    .filter((l: any) => l.employeeId === currentEmpId)
    .slice(0, 3);

  // Teammates in same department
  const teammates = state.employees
    .filter((e: any) => e.department === employee.department && e.id !== currentEmpId)
    .slice(0, 4);

  const netPay =
    (employee.basicSalary || 6500) +
    (employee.hra || 2200) +
    (employee.allowances || 1100) -
    (employee.deductions || 800);

  const todayObj = new Date();
  const daysInMonth = new Date(todayObj.getFullYear(), todayObj.getMonth() + 1, 0).getDate();
  const daysUntilPayday = Math.max(1, daysInMonth - todayObj.getDate());

  async function handlePunch() {
    try {
      setPunchLoading(true);
      if (isCheckedIn) {
        await actions.checkOut("Workday completed");
        toast.success("Checked out successfully! Shift recorded.");
      } else {
        await actions.checkIn("On-time workday check-in");
        toast.success("Checked in successfully! Shift timer running.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to process punch.");
    } finally {
      setPunchLoading(false);
    }
  }

  async function handleApplyLeave(e: React.FormEvent) {
    e.preventDefault();
    if (!reason.trim()) {
      toast.error("Please provide a reason for the leave.");
      return;
    }
    try {
      setSubmittingLeave(true);
      await actions.requestLeave({
        leaveType,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        reason: reason.trim(),
      });
      toast.success("Leave application submitted successfully!");
      setApplyModalOpen(false);
      setReason("");
    } catch (err: any) {
      toast.error(err.message || "Failed to submit leave.");
    } finally {
      setSubmittingLeave(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header Banner Card Matching Website Theme */}
      <Card className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft/80 px-3 py-0.5 text-xs font-semibold text-primary-deep">
              <MapPin className="size-3.5 text-primary" />
              <span>Headquarters • San Francisco</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground tracking-tight">
              Welcome back, {employee.firstName || "Alex"}!
            </h1>
            <p className="text-sm text-muted-foreground font-medium">
              {employee.designation || "Senior Full Stack Engineer"} • {employee.department || "Engineering"} • ID: <span className="font-bold font-mono text-foreground">{employee.employeeCode || "EMP-101"}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setApplyModalOpen(true)}
              className="press inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-deep text-primary-foreground font-bold text-xs px-5 py-2.5 shadow-sm transition-all"
            >
              <PlusCircle className="size-4" /> Apply for Leave
            </button>
            <button
              onClick={() => setPayslipModalOpen(true)}
              className="press inline-flex items-center gap-2 rounded-xl border border-border bg-card hover:bg-muted/60 text-foreground font-semibold text-xs px-4 py-2.5 shadow-sm transition-all"
            >
              <CreditCard className="size-4 text-muted-foreground" /> View Payslip
            </button>
          </div>
        </div>
      </Card>

      {/* 2. Top 5-Card Stopwatch & Metrics Grid Matching Website Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr_1fr] gap-5">
        {/* Card 1: Workday Clock / Active Shift Stopwatch (Left Column, Tall) */}
        <Card className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-6 shadow-sm lg:row-span-2">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                  <Clock className="size-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-sm">Workday Clock</h3>
                  <p className="text-xs text-muted-foreground">Daily punch-in tracker</p>
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider",
                  isCheckedIn
                    ? "bg-sage/10 text-sage border border-sage/40"
                    : isCheckedOut
                    ? "bg-primary-soft text-primary-deep border border-primary/20"
                    : "bg-gold/15 text-gold border border-gold/40"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    isCheckedIn
                      ? "bg-sage animate-pulse"
                      : isCheckedOut
                      ? "bg-primary"
                      : "bg-gold"
                  )}
                />
                {isCheckedIn ? "PRESENT" : isCheckedOut ? "COMPLETED" : "READY TO PUNCH"}
              </span>
            </div>

            {/* Stopwatch Big Display (Website Forest/Slate Theme) */}
            <div className="my-8 text-center space-y-1.5">
              <p className="text-[0.7rem] font-bold uppercase tracking-widest text-muted-foreground">
                {isCheckedIn ? "ACTIVE SHIFT STOPWATCH" : "SHIFT DURATION"}
              </p>
              <LiveStopwatch
                checkIn={todayRecord?.checkIn}
                checkOut={todayRecord?.checkOut}
                isCheckedIn={isCheckedIn}
                isCheckedOut={isCheckedOut}
              />
              <p className="text-xs text-muted-foreground font-medium">
                {isCheckedIn
                  ? `Checked in at ${timeOf(todayRecord?.checkIn)} · Timer running`
                  : isCheckedOut
                  ? `Completed shift from ${timeOf(todayRecord?.checkIn)} to ${timeOf(todayRecord?.checkOut)}`
                  : "Click Check In below to start your shift timer"}
              </p>
            </div>
          </div>

          {/* Bottom Action Button */}
          <div>
            <button
              disabled={punchLoading}
              onClick={handlePunch}
              className={cn(
                "w-full rounded-xl py-3 px-4 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]",
                isCheckedIn
                  ? "bg-burgundy hover:bg-burgundy/90 text-white shadow-sm"
                  : "bg-primary hover:bg-primary-deep text-primary-foreground shadow-sm"
              )}
            >
              {punchLoading ? (
                "Processing..."
              ) : isCheckedIn ? (
                <>
                  <span className="size-2 rounded-full bg-white animate-ping" /> CHECK OUT (END SHIFT)
                </>
              ) : (
                <>
                  <LogIn className="size-4" /> {isCheckedOut ? "START NEW SHIFT (CHECK IN)" : "CHECK IN (START DAY)"}
                </>
              )}
            </button>
          </div>
        </Card>

        {/* Card 2: Paid Leave Available (Top Middle) */}
        <Card className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm hover:border-primary/40 transition-colors">
          <div className="flex items-start justify-between">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
              PAID LEAVE AVAILABLE
            </p>
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
              <Calendar className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-display text-3xl font-bold text-foreground">9 Days</p>
            <p className="mt-1 text-xs text-muted-foreground">Used: 3 of 12 days quota</p>
          </div>
        </Card>

        {/* Card 3: Sick Leave Available (Top Right) */}
        <Card className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm hover:border-sage/40 transition-colors">
          <div className="flex items-start justify-between">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
              SICK LEAVE AVAILABLE
            </p>
            <div className="flex size-9 items-center justify-center rounded-xl bg-sage/15 text-sage">
              <CalendarClock className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-display text-3xl font-bold text-foreground">7 Days</p>
            <p className="mt-1 text-xs text-muted-foreground">Used: 1 of 8 days quota</p>
          </div>
        </Card>

        {/* Card 4: Monthly Attendance (Bottom Middle) */}
        <Card className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm hover:border-gold/40 transition-colors">
          <div className="flex items-start justify-between">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
              MONTHLY ATTENDANCE
            </p>
            <div className="flex size-9 items-center justify-center rounded-xl bg-gold/15 text-gold">
              <TrendingUp className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-display text-3xl font-bold text-foreground">96.2%</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Consistent performance rating</span>
              <span className="inline-flex items-center rounded-full bg-sage/15 border border-sage/30 px-2 py-0.5 text-[0.65rem] font-bold text-sage">
                ↑ 2.4% vs last month
              </span>
            </div>
          </div>
        </Card>

        {/* Card 5: Base Net Salary (Bottom Right) */}
        <Card className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-sm hover:border-primary/40 transition-colors">
          <div className="flex items-start justify-between">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
              BASE NET SALARY
            </p>
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary-soft/70 text-primary-deep">
              <CreditCard className="size-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-display text-3xl font-bold text-foreground">$6,800</p>
            <p className="mt-1 text-xs text-muted-foreground">Direct deposit to verified account</p>
          </div>
        </Card>
      </div>

      {/* 3. Middle Interactive Widgets: Quick Action Hub & Team Presence */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Fast Action Hub Widget with Direct Popups */}
        <Card className="p-5 space-y-4">
          <div>
            <p className="eyebrow">Workplace Actions</p>
            <h3 className="font-display text-lg text-foreground">Action Hub</h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/attendance"
              className="press flex flex-col items-start justify-between rounded-lg border border-border bg-card p-3 transition-all hover:border-primary hover:bg-primary-soft/25"
            >
              <Clock className="size-4 text-primary mb-2" />
              <p className="text-xs font-bold text-foreground">Punch Logs</p>
              <p className="text-[0.65rem] text-muted-foreground">View history</p>
            </Link>

            <button
              onClick={() => setApplyModalOpen(true)}
              className="press flex flex-col items-start justify-between rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-gold hover:bg-gold-soft/25"
            >
              <CalendarClock className="size-4 text-gold mb-2" />
              <p className="text-xs font-bold text-foreground">Quick Leave</p>
              <p className="text-[0.65rem] text-muted-foreground">Popup apply</p>
            </button>

            <button
              onClick={() => setPayslipModalOpen(true)}
              className="press flex flex-col items-start justify-between rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-sage hover:bg-sage/15"
            >
              <FileText className="size-4 text-sage mb-2" />
              <p className="text-xs font-bold text-foreground">Payslip Modal</p>
              <p className="text-[0.65rem] text-muted-foreground">Instant preview</p>
            </button>

            <Link
              to="/profile"
              className="press flex flex-col items-start justify-between rounded-lg border border-border bg-card p-3 transition-all hover:border-primary hover:bg-primary-soft/25"
            >
              <User className="size-4 text-primary mb-2" />
              <p className="text-xs font-bold text-foreground">My Profile</p>
              <p className="text-[0.65rem] text-muted-foreground">Contact & docs</p>
            </Link>
          </div>
        </Card>

        {/* Who's In Today / Department Presence Widget */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Department Hub</p>
              <h3 className="font-display text-lg text-foreground">{employee.department} Team</h3>
            </div>
            <Badge tone="teal">{teammates.length + 1} Members</Badge>
          </div>

          <div className="space-y-2.5">
            {teammates.map((member: any) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-md border border-border/60 bg-card p-2.5 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Initials name={member.name} className="size-7 text-[0.65rem]" />
                    <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-sage ring-2 ring-card" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">{member.name}</p>
                    <p className="text-[0.65rem] text-muted-foreground truncate max-w-[120px]">
                      {member.designation}
                    </p>
                  </div>
                </div>
                <Badge tone="sage" className="text-[0.65rem] py-0 px-1.5">
                  Present
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Holidays & Countdown Widget */}
        <Card className="p-5 space-y-4 bg-gradient-to-br from-card to-gold-soft/15 border-gold/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow text-gold">Calendar Signals</p>
              <h3 className="font-display text-lg text-foreground">Upcoming Off-Days</h3>
            </div>
            <PartyPopper className="size-4 text-gold" />
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="rounded-lg border border-gold/30 bg-card p-3">
              <div className="flex justify-between items-center font-bold text-foreground">
                <span>Spring Equinox Festival</span>
                <span className="text-gold font-mono">Mar 21</span>
              </div>
              <p className="text-[0.7rem] text-muted-foreground mt-0.5">Official Company Holiday · 1 Day</p>
            </div>

            <div className="rounded-lg border border-border bg-card p-3">
              <div className="flex justify-between items-center font-bold text-foreground">
                <span>Good Friday Observance</span>
                <span className="text-muted-foreground font-mono">Apr 03</span>
              </div>
              <p className="text-[0.7rem] text-muted-foreground mt-0.5">National Public Holiday · 1 Day</p>
            </div>
          </div>
        </Card>
      </section>

      {/* 4. Bottom Grid: Recent Personal Attendance & My Leave Requests */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Activity Trail</p>
              <h3 className="font-display text-lg text-foreground">Recent Punch Logs</h3>
            </div>
            <Button asChild={false} variant="ghost" size="sm">
              <Link to="/attendance" className="text-xs text-primary flex items-center gap-1 font-semibold">
                View All <ArrowRight className="size-3" />
              </Link>
            </Button>
          </div>

          {myRecentAttendance.length === 0 ? (
            <EmptyState icon={Clock} title="No recent punch logs found" />
          ) : (
            <DataTable>
              <thead>
                <Tr>
                  <Th>Date</Th>
                  <Th>Check In</Th>
                  <Th>Check Out</Th>
                  <Th>Status</Th>
                </Tr>
              </thead>
              <tbody>
                {myRecentAttendance.map((a: any) => (
                  <Tr key={a.id}>
                    <Td className="font-mono text-xs font-semibold">{a.date}</Td>
                    <Td className="font-mono text-xs">{timeOf(a.checkIn)}</Td>
                    <Td className="font-mono text-xs">{timeOf(a.checkOut)}</Td>
                    <Td>
                      <Badge
                        tone={
                          a.status === "PRESENT"
                            ? "sage"
                            : a.status === "HALF_DAY"
                            ? "gold"
                            : a.status === "LEAVE"
                            ? "terracotta"
                            : "neutral"
                        }
                      >
                        {a.status}
                      </Badge>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </Card>

        {/* Leave Requests Card */}
        <Card className="p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Time-Off Requests</p>
              <h3 className="font-display text-lg text-foreground">Application Status</h3>
            </div>
            <Button
              onClick={() => setApplyModalOpen(true)}
              variant="outline"
              size="sm"
              className="text-xs text-primary font-semibold"
            >
              <Plus className="size-3" /> Quick Apply
            </Button>
          </div>

          {myRecentLeaves.length === 0 ? (
            <div className="text-center py-8">
              <CalendarClock className="size-8 mx-auto text-muted-foreground/50 mb-2" />
              <p className="text-sm font-semibold text-foreground">No active leave requests</p>
              <p className="text-xs text-muted-foreground mt-1">
                Need time off? Submit an application anytime.
              </p>
              <Button size="sm" variant="outline" className="mt-3" onClick={() => setApplyModalOpen(true)}>
                Apply for Leave
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {myRecentLeaves.map((l: any) => (
                <div
                  key={l.id}
                  className="rounded-lg border border-border bg-card p-3.5 transition-all hover:border-border-strong shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-foreground">
                        {l.leaveType} Leave
                      </span>
                      <span className="text-[0.7rem] text-muted-foreground">
                        ({l.totalDays || 1} {l.totalDays === 1 ? "day" : "days"})
                      </span>
                    </div>
                    <Badge
                      tone={
                        (l.status || "").toUpperCase() === "APPROVED"
                          ? "sage"
                          : (l.status || "").toUpperCase() === "PENDING"
                          ? "gold"
                          : "burgundy"
                      }
                    >
                      {l.status}
                    </Badge>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">
                    {l.from || l.startDate?.slice(0, 10)} → {l.to || l.endDate?.slice(0, 10)}
                  </p>
                  <p className="text-xs text-foreground/80 mt-1 truncate">{l.reason}</p>
                  {l.adminComment && (
                    <p className="text-[0.7rem] text-muted-foreground italic mt-1 border-t border-border/50 pt-1">
                      HR Note: "{l.adminComment}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      {/* POPUP 1: Quick Apply Leave Modal */}
      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title="Quick Apply for Time-Off"
        description="Submit your leave application directly from your dashboard."
      >
        <form onSubmit={handleApplyLeave} className="space-y-4">
          <Field label="Leave Category">
            <Select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as any)}
            >
              <option value="PAID">Paid Annual Leave</option>
              <option value="SICK">Sick & Medical Leave</option>
              <option value="UNPAID">Unpaid Time-Off</option>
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

          <Field label="Reason">
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State reason for absence..."
              required
            />
          </Field>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setApplyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submittingLeave}>
              {submittingLeave ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* POPUP 2: Instant Payslip Itemized Modal */}
      <Modal
        open={payslipModalOpen}
        onClose={() => setPayslipModalOpen(false)}
        title="Monthly Compensation Breakdown"
        description={`Itemized salary details for ${employee.name} (${employee.employeeCode || "EMP-101"})`}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-primary/20 bg-primary-soft/20 p-4 text-center">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Estimated Take-Home Pay</p>
            <p className="font-display text-3xl font-bold text-primary-deep mt-1">{currency(netPay)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Disbursement cycle: End of current month</p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-foreground">Earnings Breakdown</p>
            <div className="rounded-lg border border-border p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Basic Salary</span>
                <span className="font-mono font-semibold">{currency(employee.basicSalary || 6500)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">House Rent Allowance (HRA)</span>
                <span className="font-mono font-semibold">{currency(employee.hra || 2200)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Special Allowances</span>
                <span className="font-mono font-semibold">{currency(employee.allowances || 1100)}</span>
              </div>
            </div>

            <p className="font-bold text-foreground pt-1">Standard Deductions</p>
            <div className="rounded-lg border border-border p-3 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">PF & Tax Withholdings</span>
                <span className="font-mono font-semibold text-terracotta">-{currency(employee.deductions || 800)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="outline" onClick={() => setPayslipModalOpen(false)}>
              Close Preview
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ========================================================================== */
/*                   2. INTERACTIVE HR EXECUTIVE DASHBOARD                    */
/* ========================================================================== */

function HRDashboard({ state }: { state: any }) {
  const attendance = todayAttendance(state);
  const departments = departmentCounts(state);
  const history = attendanceHistory(state);
  const pending = state.leaves.filter((l: any) => (l.status || "").toUpperCase() === "PENDING");
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  // HR Interactive Popups
  const [addEmpModalOpen, setAddEmpModalOpen] = useState(false);
  const [runPayrollModalOpen, setRunPayrollModalOpen] = useState(false);
  const [runningPayroll, setRunningPayroll] = useState(false);

  // Add Employee Form State
  const [empForm, setEmpForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    department: "Engineering",
    designation: "Software Engineer",
    employeeCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    basicSalary: 6000,
    hra: 1800,
    allowances: 900,
    deductions: 600,
  });

  async function quickReview(id: string, status: "APPROVED" | "REJECTED") {
    try {
      setReviewingId(id);
      await actions.reviewLeave(id, status, `Authorized from Executive Dashboard`);
      toast.success(`Leave request ${status.toLowerCase()}!`);
    } catch (err: any) {
      toast.error(err.message || "Failed to review leave.");
    } finally {
      setReviewingId(null);
    }
  }

  async function handleAddEmployee(e: React.FormEvent) {
    e.preventDefault();
    try {
      await actions.addEmployee(empForm);
      toast.success(`Employee ${empForm.firstName} ${empForm.lastName} registered successfully!`);
      setAddEmpModalOpen(false);
      setEmpForm({
        firstName: "",
        lastName: "",
        email: "",
        department: "Engineering",
        designation: "Software Engineer",
        employeeCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
        basicSalary: 6000,
        hra: 1800,
        allowances: 900,
        deductions: 600,
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to add employee.");
    }
  }

  async function handleRunMonthlyPayroll() {
    try {
      setRunningPayroll(true);
      const m = new Date().getMonth() + 1;
      const y = new Date().getFullYear();
      await actions.generatePayroll(m, y);
      toast.success(`Payroll generated for ${m}/${y} across all active staff!`);
      setRunPayrollModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to generate payroll.");
    } finally {
      setRunningPayroll(false);
    }
  }

  return (
    <div className="space-y-9 animate-fade-in">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold-soft/80 px-2.5 py-0.5 text-[0.7rem] font-bold tracking-wide text-foreground shadow-sm">
              <ShieldCheck className="size-3 text-gold" /> Executive Operations
            </span>
            <span className="text-xs text-muted-foreground">· Enterprise HRMS</span>
          </div>
          <h1 className="font-display text-[2.4rem] leading-tight text-foreground">
            Workforce Overview & Control
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time organizational telemetry, presence analytics, and pending authorization queue.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Quick Add Employee Popup Button */}
          <Button onClick={() => setAddEmpModalOpen(true)} size="sm" className="shadow-sm">
            <UserPlus className="size-3.5" /> Quick Add Staff
          </Button>

          {/* Quick Run Payroll Popup Button */}
          <Button onClick={() => setRunPayrollModalOpen(true)} variant="outline" size="sm" className="shadow-sm">
            <Wallet className="size-3.5" /> Batch Payroll
          </Button>
        </div>
      </header>

      {/* Top Organization KPI Widgets */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card interactive className="group p-5 widget-card border-border/80">
          <div className="flex items-start justify-between">
            <p className="eyebrow group-hover:text-primary transition-colors">Total Staff</p>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary-soft/60 text-primary group-hover:scale-110 transition-transform">
              <Users className="size-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-[2rem] leading-none text-foreground font-bold">
            {String(attendance.active)}
          </p>
          <div className="gold-rule my-3 w-10" />
          <p className="text-xs text-muted-foreground">{state.employees.length} registered profiles</p>
        </Card>

        <Card interactive className="group p-5 widget-card border-border/80">
          <div className="flex items-start justify-between">
            <p className="eyebrow group-hover:text-sage transition-colors">Today's Attendance</p>
            <div className="flex size-8 items-center justify-center rounded-lg bg-sage/15 text-sage group-hover:scale-110 transition-transform">
              <Activity className="size-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-[2rem] leading-none text-sage font-bold">
            {attendance.present} / {attendance.active}
          </p>
          <div className="gold-rule my-3 w-10" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Presence Rate</span>
            <span className="font-bold text-sage">{attendance.rate ?? 0}%</span>
          </div>
        </Card>

        <Card interactive className="group p-5 widget-card border-border/80">
          <div className="flex items-start justify-between">
            <p className="eyebrow group-hover:text-gold transition-colors">Pending Reviews</p>
            <div className="flex size-8 items-center justify-center rounded-lg bg-gold/15 text-gold group-hover:scale-110 transition-transform">
              <CalendarClock className="size-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-[2rem] leading-none text-gold font-bold">
            {String(pending.length)}
          </p>
          <div className="gold-rule my-3 w-10" />
          <p className="text-xs text-muted-foreground">Applications waiting for HR review</p>
        </Card>

        <Card interactive className="group p-5 widget-card border-border/80">
          <div className="flex items-start justify-between">
            <p className="eyebrow group-hover:text-primary-deep transition-colors">Monthly Payroll</p>
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary-soft/70 text-primary-deep group-hover:scale-110 transition-transform">
              <Wallet className="size-4" />
            </div>
          </div>
          <p className="font-display mt-3 text-[2rem] leading-none text-primary-deep font-bold">
            {state.employees.length ? currency(payrollTotal(state)) : "—"}
          </p>
          <div className="gold-rule my-3 w-10" />
          <p className="text-xs text-muted-foreground">Total organizational monthly expense</p>
        </Card>
      </section>

      {/* Middle Interactive Section: Pending Approvals Action Queue & Live Activity */}
      <section className="space-y-4">
        {/* Pending Approvals Quick Queue */}
        <Card className="overflow-hidden rounded-2xl border border-border/80 shadow-sm bg-card">
          <div className="flex items-center justify-between p-5 pb-3">
            <div>
              <p className="eyebrow text-gold">Action Center</p>
              <h3 className="font-display text-lg text-foreground font-bold">Workforce Leave Requests</h3>
            </div>
            <Button asChild={false} variant="outline" size="sm">
              <Link to="/leaves" className="text-xs font-semibold flex items-center gap-1">
                Manage Full Registry ({state.leaves.length}) <ArrowRight className="size-3" />
              </Link>
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-y border-border/70 bg-muted/40 text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 px-4 font-bold">EMPLOYEE</th>
                  <th className="py-3 px-4 font-bold">LEAVE TYPE</th>
                  <th className="py-3 px-4 font-bold">PERIOD</th>
                  <th className="py-3 px-4 font-bold">DURATION</th>
                  <th className="py-3 px-4 font-bold">REASON</th>
                  <th className="py-3 px-4 font-bold">STATUS</th>
                  <th className="py-3 px-4 font-bold">REVIEW NOTES</th>
                  <th className="py-3 px-4 font-bold text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60 text-xs">
                {state.leaves.slice(0, 5).map((leave: any) => {
                  const st = (leave.status || "").toUpperCase();
                  const emp = state.employees.find((e: any) => e.id === leave.employeeId);
                  const empName = leave.employeeName || emp?.name || "Staff Member";
                  const dept = emp?.department || "Engineering";
                  const avatarUrl = emp?.avatarUrl;

                  const start = leave.from || leave.startDate?.slice(0, 10) || "3/2/2026";
                  const end = leave.to || leave.endDate?.slice(0, 10) || "3/5/2026";

                  return (
                    <tr key={leave.id} className="hover:bg-muted/25 transition-colors">
                      {/* EMPLOYEE */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={empName}
                              className="size-8 rounded-full object-cover ring-1 ring-border shadow-sm"
                            />
                          ) : (
                            <div className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-deep ring-1 ring-border">
                              {empName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-foreground text-xs leading-tight">{empName}</p>
                            <p className="text-[0.7rem] text-muted-foreground mt-0.5">{dept}</p>
                          </div>
                        </div>
                      </td>

                      {/* LEAVE TYPE */}
                      <td className="py-3.5 px-4">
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
                      <td className="py-3.5 px-4 font-mono text-xs leading-tight text-foreground">
                        <div>{start}</div>
                        <div className="text-[0.65rem] text-muted-foreground my-0.5">→</div>
                        <div>{end}</div>
                      </td>

                      {/* DURATION */}
                      <td className="py-3.5 px-4 font-bold text-foreground text-xs">
                        {leave.totalDays || 1} day(s)
                      </td>

                      {/* REASON */}
                      <td className="py-3.5 px-4 max-w-xs text-xs text-foreground/90 leading-relaxed truncate">
                        {leave.reason}
                      </td>

                      {/* STATUS */}
                      <td className="py-3.5 px-4">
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
                      <td className="py-3.5 px-4 text-xs italic text-muted-foreground max-w-xs truncate">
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
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {st === "PENDING" ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              disabled={reviewingId === leave.id}
                              onClick={() => quickReview(leave.id, "APPROVED")}
                              className="press inline-flex items-center gap-1 rounded-full border border-sage bg-sage/5 px-2.5 py-0.5 text-xs font-bold text-sage hover:bg-sage hover:text-white transition-colors"
                            >
                              <CheckCircle2 className="size-3" /> Approve
                            </button>
                            <button
                              disabled={reviewingId === leave.id}
                              onClick={() => quickReview(leave.id, "REJECTED")}
                              className="press inline-flex items-center gap-1 rounded-full border border-burgundy/60 bg-burgundy/5 px-2.5 py-0.5 text-xs font-bold text-burgundy hover:bg-burgundy hover:text-white transition-colors"
                            >
                              <X className="size-3" /> Reject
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
      </section>

      {/* Bottom Analytics Charts Grid */}
      <section className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5 shadow-card">
          <SectionTitle eyebrow="Presence Dynamics" title="Attendance Trends (Last 14 Days)" />
          {history.length === 0 ? (
            <EmptyState icon={Activity} title="No attendance history available yet." />
          ) : (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ left: -18, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="dfPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present"
                    stroke="var(--color-chart-1)"
                    fill="url(#dfPresent)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="leave"
                    name="On Leave"
                    stroke="var(--color-chart-4)"
                    fill="transparent"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="absent"
                    name="Absent"
                    stroke="var(--color-chart-3)"
                    fill="transparent"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-5 shadow-card">
          <SectionTitle eyebrow="Headcount Structure" title="Department Breakdown" />
          {departments.length === 0 ? (
            <EmptyState icon={PieIcon} title="No departments recorded yet." />
          ) : (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departments}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="58%"
                    outerRadius="86%"
                    paddingAngle={2}
                    stroke="var(--color-card)"
                  >
                    {departments.map((d: any, i: number) => (
                      <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-card)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </section>

      {/* Employee Directory Card Grid (Matching User's Specified Layout) */}
      <section className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">Workforce Registry</p>
            <h2 className="font-display text-2xl text-foreground font-bold">Employee Directory</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Browse organization colleagues and team members</p>
          </div>
          <Button asChild={false} variant="outline" size="sm">
            <Link to="/employees" className="text-xs font-semibold flex items-center gap-1">
              View All Directory <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {state.employees.slice(0, 6).map((emp: any) => (
            <Card
              key={emp.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift hover:border-primary/40"
            >
              <div>
                {/* Header: Photo, Name, Title, Code & Active Pill */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {emp.avatarUrl ? (
                      <img
                        src={emp.avatarUrl}
                        alt={emp.name}
                        className="size-12 rounded-full object-cover ring-2 ring-border/80 shadow-sm"
                      />
                    ) : (
                      <div className="flex size-12 items-center justify-center rounded-full bg-primary-soft/80 text-sm font-bold text-primary-deep ring-2 ring-border/80">
                        {emp.firstName?.[0]}
                        {emp.lastName?.[0]}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-sans font-bold text-base text-foreground leading-tight truncate">
                        {emp.name}
                      </h3>
                      <p className="text-xs font-semibold text-primary mt-0.5 truncate">
                        {emp.designation}
                      </p>
                      <span className="inline-block mt-1 rounded bg-muted/80 px-2 py-0.5 font-mono text-[0.65rem] font-bold text-muted-foreground border border-border/60">
                        {emp.employeeCode}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/40 bg-sage/10 px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider text-sage shrink-0">
                    <span className="size-1.5 rounded-full bg-sage" />
                    ACTIVE
                  </span>
                </div>

                {/* Details List */}
                <div className="mt-5 space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2.5 text-foreground/85">
                    <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="font-medium truncate">{emp.department}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Mail className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{emp.email}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Phone className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">{emp.phone || "+1 (555) 382-9102"}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="truncate">Joined Apr 2023</span>
                  </div>
                </div>
              </div>

              {/* Footer Link */}
              <div className="mt-5 border-t border-border/60 pt-3.5">
                <Link
                  to="/employees"
                  className="press inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-deep hover:underline"
                >
                  View Full Profile <ArrowRight className="size-3" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* POPUP 1: Quick Add Employee Modal */}
      <Modal
        open={addEmpModalOpen}
        onClose={() => setAddEmpModalOpen(false)}
        title="Add New Employee Profile"
        description="Register a new staff member with credentials and salary structure."
      >
        <form onSubmit={handleAddEmployee} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name">
              <Input
                value={empForm.firstName}
                onChange={(e) => setEmpForm({ ...empForm, firstName: e.target.value })}
                required
              />
            </Field>
            <Field label="Last Name">
              <Input
                value={empForm.lastName}
                onChange={(e) => setEmpForm({ ...empForm, lastName: e.target.value })}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Workplace Email">
              <Input
                type="email"
                value={empForm.email}
                onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                required
              />
            </Field>
            <Field label="Employee Code">
              <Input
                value={empForm.employeeCode}
                onChange={(e) => setEmpForm({ ...empForm, employeeCode: e.target.value })}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Department">
              <Select
                value={empForm.department}
                onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
              </Select>
            </Field>
            <Field label="Designation">
              <Input
                value={empForm.designation}
                onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Basic Salary ($)">
              <Input
                type="number"
                value={empForm.basicSalary}
                onChange={(e) => setEmpForm({ ...empForm, basicSalary: Number(e.target.value) })}
                required
              />
            </Field>
            <Field label="HRA ($)">
              <Input
                type="number"
                value={empForm.hra}
                onChange={(e) => setEmpForm({ ...empForm, hra: Number(e.target.value) })}
                required
              />
            </Field>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddEmpModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create Employee Profile</Button>
          </div>
        </form>
      </Modal>

      {/* POPUP 2: Quick Run Payroll Modal */}
      <Modal
        open={runPayrollModalOpen}
        onClose={() => setRunPayrollModalOpen(false)}
        title="Execute Monthly Payroll Calculation"
        description="Compute compensation, tax withholdings, and disburse monthly payslips across all registered staff."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-gold/30 bg-gold-soft/20 p-4">
            <p className="text-xs font-bold text-foreground">Batch Run Parameters</p>
            <div className="mt-2 space-y-1 text-xs text-muted-foreground">
              <p>• <strong>Period:</strong> {new Date().toLocaleString("default", { month: "long" })} {new Date().getFullYear()}</p>
              <p>• <strong>Active Staff:</strong> {attendance.active} Employees</p>
              <p>• <strong>Estimated Total Outlay:</strong> {currency(payrollTotal(state))}</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRunPayrollModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRunMonthlyPayroll}
              disabled={runningPayroll}
            >
              {runningPayroll ? "Processing Payroll..." : "Authorize & Disburse"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
