import { createFileRoute } from "@tanstack/react-router";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  LogIn,
  LogOut,
  MapPin,
  Search,
  SlidersHorizontal,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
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
import { api } from "@/lib/api";
import {
  actions,
  durationBetween,
  timeOf,
  today,
  todayAttendance,
  useDayflow,
} from "@/lib/dayflow-store";

export const Route = createFileRoute("/_app/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance Tracking — Dayflow HRMS" },
      { name: "description", content: "Daily presence punch clock and workforce attendance logs." },
    ],
  }),
  component: AttendancePage,
});

function AttendancePage() {
  const state = useDayflow();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [punchLoading, setPunchLoading] = useState(false);
  const [now, setNow] = useState(new Date());

  // Filters for HR Admin
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedDept, setSelectedDept] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // Override Modal state for HR
  const [isOverrideOpen, setIsOverrideOpen] = useState(false);
  const [overrideForm, setOverrideForm] = useState({
    employeeId: "",
    date: today(),
    status: "PRESENT",
    totalHours: 8.5,
    notes: "Manual adjustment by HR",
  });

  const currentEmpId = state.session?.employeeId;
  const isHr = state.session?.role === "hr";

  // Check if current user has punched today
  const todayRecord = state.attendance.find(
    (a) => a.employeeId === currentEmpId && a.date === today()
  );
  const isCheckedIn = Boolean(todayRecord?.checkIn && !todayRecord?.checkOut);
  const isCheckedOut = Boolean(todayRecord?.checkIn && todayRecord?.checkOut);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [currentEmpId, isHr, selectedDate, selectedDept, selectedStatus]);

  async function loadHistory() {
    try {
      setLoading(true);
      if (isHr) {
        const res = await api.attendance.getAll({
          date: selectedDate || undefined,
          department: selectedDept !== "ALL" ? selectedDept : undefined,
          status: selectedStatus !== "ALL" ? selectedStatus : undefined,
        });
        setHistory(res || []);
      } else {
        const res = await api.attendance.getMyHistory();
        setHistory(res || []);
      }
    } catch (err) {
      console.error("Failed to load attendance history:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handlePunch() {
    try {
      setPunchLoading(true);
      if (!isCheckedIn && !isCheckedOut) {
        await actions.checkIn("On-time check-in via web portal");
        toast.success("Checked in successfully! Have a productive day.");
      } else if (isCheckedIn) {
        await actions.checkOut("Workday finished");
        toast.success("Checked out successfully! Have a good evening.");
      }
      await loadHistory();
    } catch (err: any) {
      toast.error(err.message || "Failed to process punch action.");
    } finally {
      setPunchLoading(false);
    }
  }

  async function handleOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!overrideForm.employeeId) {
      toast.error("Please select an employee.");
      return;
    }
    try {
      await api.attendance.override(overrideForm);
      toast.success("Attendance adjusted successfully.");
      setIsOverrideOpen(false);
      await loadHistory();
      await actions.refresh();
    } catch (err: any) {
      toast.error(err.message || "Failed to override attendance.");
    }
  }

  const departments = Array.from(
    new Set(state.employees.map((e) => e.department).filter(Boolean))
  );

  const filteredHistory = history.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const empName = r.employee
      ? `${r.employee.firstName} ${r.employee.lastName}`.toLowerCase()
      : "";
    const code = (r.employee?.employeeCode || "").toLowerCase();
    const dept = (r.employee?.department || "").toLowerCase();
    return empName.includes(q) || code.includes(q) || dept.includes(q) || r.date.includes(q);
  });

  const kpis = todayAttendance(state);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">{isHr ? "HR Management" : "Daily Presence"}</p>
          <h1 className="font-display text-[2.4rem] leading-tight">
            {isHr ? "Workforce Attendance Logs" : "My Attendance & Punch"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isHr
              ? "Comprehensive check-in timestamps, durations, and workforce presence records."
              : "Punch in your daily presence and review your personal attendance logs."}
          </p>
        </div>

        {isHr && (
          <Button onClick={() => setIsOverrideOpen(true)} variant="outline" size="sm">
            <SlidersHorizontal className="size-3.5" /> Adjust / Override Log
          </Button>
        )}
      </header>

      {/* Live Punch Clock Banner for Employee or Admin */}
      <Card className="border-primary/20 bg-primary-soft/30 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-primary-deep uppercase">
              {isHr ? "Admin Daily Punch Status" : "Live Workday Punch"}
            </p>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-3xl text-foreground font-semibold">
                {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
              <span className="text-xs text-muted-foreground">
                {now.toLocaleDateString("en-IN", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {isCheckedOut
                ? `Workday finished · Checked in at ${timeOf(todayRecord?.checkIn)} and out at ${timeOf(todayRecord?.checkOut)}.`
                : isCheckedIn
                ? `Active presence session · Checked in at ${timeOf(todayRecord?.checkIn)}.`
                : "You have not checked in for today yet."}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Button
              size="lg"
              variant={isCheckedOut ? "outline" : isCheckedIn ? "danger" : "primary"}
              disabled={punchLoading || isCheckedOut}
              onClick={handlePunch}
              className="gap-2 px-6"
            >
              {isCheckedOut ? (
                <>
                  <CheckCircle2 className="size-4 text-sage" /> Workday Complete
                </>
              ) : isCheckedIn ? (
                <>
                  <LogOut className="size-4" /> Check Out Punch
                </>
              ) : (
                <>
                  <LogIn className="size-4" /> Check In Punch
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>

      {/* KPI Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Present Today</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-primary-deep">{kpis.present}</p>
          <p className="mt-1 text-xs text-muted-foreground">Staff checked in today</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">On Leave</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-terracotta">{kpis.leave}</p>
          <p className="mt-1 text-xs text-muted-foreground">Approved time-off</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Attendance Rate</p>
          <p className="font-display mt-2 text-[2rem] font-bold text-sage">{kpis.rate ?? 0}%</p>
          <p className="mt-1 text-xs text-muted-foreground">Organizational daily presence</p>
        </Card>
      </section>

      {/* HR Filter Bar */}
      {isHr && (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by employee name, code, or department..."
              className="pl-9"
            />
          </div>

          <div className="w-40">
            <Select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-36">
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PRESENT">Present</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="LEAVE">On Leave</option>
              <option value="ABSENT">Absent</option>
            </Select>
          </div>

          <div className="w-36">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              placeholder="Filter Date"
            />
          </div>

          {selectedDate && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedDate("")}
              className="text-xs"
            >
              Clear Date
            </Button>
          )}
        </div>
      )}

      {/* Attendance Logs Table */}
      <section className="space-y-4">
        <SectionTitle
          eyebrow="Presence Records"
          title={isHr ? `Workforce Attendance Log (${filteredHistory.length} entries)` : "My Attendance History"}
          hint="Verified check-in and check-out timestamps with duration hours."
        />

        {filteredHistory.length === 0 ? (
          <Card>
            <EmptyState
              icon={Clock}
              title="No attendance records found"
              description={
                search || selectedDept !== "ALL" || selectedStatus !== "ALL" || selectedDate
                  ? "No logs match the current filter criteria."
                  : "No attendance records available yet."
              }
            />
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <DataTable>
              <thead>
                <Tr>
                  <Th>Date</Th>
                  {isHr && <Th>Employee Name & Code</Th>}
                  {isHr && <Th>Department</Th>}
                  <Th>Check In</Th>
                  <Th>Check Out</Th>
                  <Th>Total Hours</Th>
                  <Th>Status</Th>
                  <Th>Notes</Th>
                </Tr>
              </thead>
              <tbody>
                {filteredHistory.map((record: any) => {
                  const emp = record.employee;
                  const empName = emp
                    ? `${emp.firstName} ${emp.lastName}`
                    : "Staff Member";
                  const code = emp?.employeeCode || "—";
                  const dept = emp?.department || "—";
                  const hours = record.totalHours
                    ? `${Number(record.totalHours).toFixed(1)} hrs`
                    : durationBetween(record.checkIn, record.checkOut);

                  return (
                    <Tr key={record.id}>
                      <Td className="font-mono text-xs font-semibold">{record.date}</Td>
                      {isHr && (
                        <Td>
                          <div className="flex items-center gap-2.5">
                            <Initials name={empName} />
                            <div>
                              <p className="font-semibold text-foreground text-xs">{empName}</p>
                              <p className="font-mono text-[0.7rem] text-muted-foreground">{code}</p>
                            </div>
                          </div>
                        </Td>
                      )}
                      {isHr && (
                        <Td className="text-xs text-foreground font-medium">{dept}</Td>
                      )}
                      <Td className="font-mono text-xs text-foreground font-semibold">
                        {timeOf(record.checkIn)}
                      </Td>
                      <Td className="font-mono text-xs text-foreground">
                        {timeOf(record.checkOut)}
                      </Td>
                      <Td className="font-mono text-xs font-semibold text-primary-deep">
                        {hours}
                      </Td>
                      <Td>
                        <Badge
                          tone={
                            record.status === "PRESENT"
                              ? "sage"
                              : record.status === "HALF_DAY"
                              ? "gold"
                              : record.status === "LEAVE"
                              ? "terracotta"
                              : "burgundy"
                          }
                        >
                          {record.status}
                        </Badge>
                      </Td>
                      <Td className="text-xs text-muted-foreground max-w-xs truncate">
                        {record.notes || "—"}
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </DataTable>
          </Card>
        )}
      </section>

      {/* Manual Override Modal for HR */}
      <Modal
        open={isOverrideOpen}
        onClose={() => setIsOverrideOpen(false)}
        title="Adjust Attendance Record"
        description="Manually override or log attendance for an employee."
      >
        <form onSubmit={handleOverride} className="space-y-4">
          <Field label="Select Employee">
            <Select
              value={overrideForm.employeeId}
              onChange={(e) => setOverrideForm({ ...overrideForm, employeeId: e.target.value })}
              required
            >
              <option value="">-- Choose Employee --</option>
              {state.employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.employeeCode}) - {e.department}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <Input
                type="date"
                value={overrideForm.date}
                onChange={(e) => setOverrideForm({ ...overrideForm, date: e.target.value })}
                required
              />
            </Field>

            <Field label="Status">
              <Select
                value={overrideForm.status}
                onChange={(e) => setOverrideForm({ ...overrideForm, status: e.target.value })}
              >
                <option value="PRESENT">PRESENT</option>
                <option value="HALF_DAY">HALF_DAY</option>
                <option value="LEAVE">LEAVE</option>
                <option value="ABSENT">ABSENT</option>
              </Select>
            </Field>
          </div>

          <Field label="Total Hours">
            <Input
              type="number"
              step="0.5"
              value={overrideForm.totalHours}
              onChange={(e) => setOverrideForm({ ...overrideForm, totalHours: Number(e.target.value) })}
              required
            />
          </Field>

          <Field label="Reason / Notes">
            <Input
              value={overrideForm.notes}
              onChange={(e) => setOverrideForm({ ...overrideForm, notes: e.target.value })}
              placeholder="e.g. On-site client meeting approved by manager"
              required
            />
          </Field>

          <div className="flex justify-end gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOverrideOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
