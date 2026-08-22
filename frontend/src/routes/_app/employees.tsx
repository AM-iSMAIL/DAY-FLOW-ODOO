import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Filter,
  Grid,
  LayoutGrid,
  List,
  Mail,
  MoreVertical,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  UserCheck,
  Users,
  X,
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
import { actions, currency, useDayflow, type Employee } from "@/lib/dayflow-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/employees")({
  head: () => ({
    meta: [
      { title: "Employee Directory — Dayflow HRMS" },
      { name: "description", content: "Browse organization colleagues and team members." },
    ],
  }),
  component: EmployeesPage,
});

function formatJoinDate(dateStr?: string) {
  if (!dateStr) return "Joined Jan 2024";
  try {
    const d = new Date(dateStr);
    return `Joined ${d.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
  } catch {
    return "Joined Jan 2024";
  }
}

function EmployeesPage() {
  const state = useDayflow();
  const isHr = state.session?.role === "hr";

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State for Add Employee
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    employeeCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
    department: "Engineering",
    designation: "Software Engineer",
    phone: "+1 (555) 019-2834",
    basicSalary: 6000,
    hra: 2000,
    allowances: 1000,
    deductions: 800,
    status: "ACTIVE",
  });

  const departments = Array.from(
    new Set(state.employees.map((e) => e.department).filter(Boolean))
  );

  const filtered = state.employees.filter((emp) => {
    const matchesSearch =
      !search ||
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase()) ||
      emp.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      emp.designation.toLowerCase().includes(search.toLowerCase());

    const matchesDept =
      departmentFilter === "ALL" || emp.department === departmentFilter;

    return matchesSearch && matchesDept;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true);
      await actions.addEmployee(form);
      toast.success(`Employee ${form.firstName} ${form.lastName} added successfully.`);
      setIsAddOpen(false);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        employeeCode: `EMP-${Math.floor(100 + Math.random() * 900)}`,
        department: "Engineering",
        designation: "Software Engineer",
        phone: "+1 (555) 019-2834",
        basicSalary: 6000,
        hra: 2000,
        allowances: 1000,
        deductions: 800,
        status: "ACTIVE",
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to create employee.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to remove ${name} from the company directory?`)) return;
    try {
      await actions.removeEmployee(id);
      toast.success(`Removed ${name} from directory.`);
      if (selectedEmp?.id === id) setSelectedEmp(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to remove employee.");
    }
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[2.4rem] font-bold leading-tight text-foreground tracking-tight">
            Employee Directory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse organization colleagues and team members
          </p>
        </div>
        {isHr && (
          <Button onClick={() => setIsAddOpen(true)} className="shadow-sm">
            <Plus className="size-4" /> Add Employee
          </Button>
        )}
      </header>

      {/* Pill Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-sm">
        <div className="relative min-w-[260px] flex-1">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID code, or title..."
            className="pl-9.5 border-border/60 bg-background/50 rounded-xl h-10 text-sm focus-visible:bg-card"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-primary shrink-0" />
            <Select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-44 rounded-xl border-border/60 bg-background/50 h-10 text-xs font-semibold"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center rounded-xl border border-border/70 bg-background/60 p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "flex size-8 items-center justify-center rounded-lg transition-colors",
                viewMode === "grid"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              title="Grid View"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "flex size-8 items-center justify-center rounded-lg transition-colors",
                viewMode === "list"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              title="List View"
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Directory Content */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl p-8">
          <EmptyState
            icon={Users}
            title="No employees found"
            description={
              search || departmentFilter !== "ALL"
                ? "No employee records match your current filter parameters."
                : "Your company directory is currently empty."
            }
            action={
              isHr && (
                <Button onClick={() => setIsAddOpen(true)}>
                  <Plus /> Add Employee
                </Button>
              )
            }
          />
        </Card>
      ) : viewMode === "grid" ? (
        /* EXACT 3-COLUMN CARD GRID AS IN SCREENSHOT */
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((emp) => (
            <Card
              key={emp.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-lift hover:border-primary/40"
            >
              <div>
                {/* Card Header: Avatar, Name, Title, Code & Status Badge */}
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

                  {/* Active Status Badge */}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/40 bg-sage/10 px-2.5 py-0.5 text-[0.65rem] font-bold tracking-wider text-sage shrink-0">
                    <span className="size-1.5 rounded-full bg-sage" />
                    ACTIVE
                  </span>
                </div>

                {/* Card Body: Info List with Icons */}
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
                    <span className="truncate">{formatJoinDate(emp.joiningDate)}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer: View Full Profile Link */}
              <div className="mt-5 border-t border-border/60 pt-3.5 flex items-center justify-between">
                <button
                  onClick={() => setSelectedEmp(emp)}
                  className="press inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-deep hover:underline"
                >
                  View Full Profile <ArrowRight className="size-3" />
                </button>

                {isHr && (
                  <button
                    onClick={() => handleDelete(emp.id, emp.name)}
                    className="text-muted-foreground hover:text-burgundy p-1 transition-colors"
                    title="Remove Employee"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* TABLE LIST VIEW */
        <Card className="overflow-hidden rounded-2xl border-border/80">
          <DataTable>
            <thead>
              <Tr>
                <Th>Employee</Th>
                <Th>Code</Th>
                <Th>Department & Designation</Th>
                <Th>Contact</Th>
                <Th>Status</Th>
                <Th className="text-right">Action</Th>
              </Tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <Tr key={emp.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      {emp.avatarUrl ? (
                        <img
                          src={emp.avatarUrl}
                          alt={emp.name}
                          className="size-9 rounded-full object-cover ring-1 ring-border"
                        />
                      ) : (
                        <Initials name={emp.name} className="size-9 text-xs" />
                      )}
                      <div>
                        <p className="font-bold text-foreground text-xs">{emp.name}</p>
                        <p className="text-[0.7rem] text-muted-foreground">{emp.email}</p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <span className="font-mono text-xs font-bold bg-muted/80 px-2 py-0.5 rounded border border-border/60">
                      {emp.employeeCode}
                    </span>
                  </Td>
                  <Td>
                    <p className="text-xs font-semibold text-foreground">{emp.department}</p>
                    <p className="text-xs text-primary font-medium">{emp.designation}</p>
                  </Td>
                  <Td className="text-xs font-mono text-muted-foreground">
                    {emp.phone || "+1 (555) 382-9102"}
                  </Td>
                  <Td>
                    <span className="inline-flex items-center gap-1 rounded-full border border-sage/40 bg-sage/10 px-2 py-0.5 text-[0.65rem] font-bold text-sage">
                      <span className="size-1.5 rounded-full bg-sage" />
                      ACTIVE
                    </span>
                  </Td>
                  <Td className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedEmp(emp)}
                      className="text-xs"
                    >
                      Profile
                    </Button>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        </Card>
      )}

      {/* POPUP MODAL: View Full Profile */}
      <Modal
        open={Boolean(selectedEmp)}
        onClose={() => setSelectedEmp(null)}
        title="Employee Profile Details"
        description="Comprehensive workplace and compensation profile."
      >
        {selectedEmp && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4">
              {selectedEmp.avatarUrl ? (
                <img
                  src={selectedEmp.avatarUrl}
                  alt={selectedEmp.name}
                  className="size-16 rounded-full object-cover ring-2 ring-primary/40 shadow-sm"
                />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-xl font-bold text-primary-deep">
                  {selectedEmp.firstName?.[0]}
                  {selectedEmp.lastName?.[0]}
                </div>
              )}
              <div>
                <h3 className="font-sans font-bold text-lg text-foreground">{selectedEmp.name}</h3>
                <p className="text-xs font-bold text-primary">{selectedEmp.designation}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-mono text-xs font-bold bg-card px-2 py-0.5 rounded border border-border">
                    {selectedEmp.employeeCode}
                  </span>
                  <Badge tone="sage">ACTIVE</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-bold text-foreground">Contact & Position</p>
              <div className="rounded-lg border border-border p-3 space-y-2 bg-card">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Department</span>
                  <span className="font-semibold text-foreground">{selectedEmp.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Workplace Email</span>
                  <span className="font-semibold text-foreground">{selectedEmp.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Direct Phone</span>
                  <span className="font-semibold text-foreground">{selectedEmp.phone || "+1 (555) 382-9102"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Joining Date</span>
                  <span className="font-semibold text-foreground">{formatJoinDate(selectedEmp.joiningDate)}</span>
                </div>
              </div>

              {isHr && (
                <>
                  <p className="font-bold text-foreground pt-2">Salary & Compensation</p>
                  <div className="rounded-lg border border-border p-3 space-y-1.5 bg-card">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Basic Pay</span>
                      <span className="font-mono font-semibold">{currency(selectedEmp.basicSalary)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">HRA & Allowances</span>
                      <span className="font-mono font-semibold">{currency((selectedEmp.hra || 0) + selectedEmp.allowances)}</span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-1.5 font-bold">
                      <span>Net Take-Home Salary</span>
                      <span className="font-mono text-primary-deep">
                        {currency(selectedEmp.basicSalary + (selectedEmp.hra || 0) + selectedEmp.allowances - selectedEmp.deductions)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-between items-center pt-2">
              {isHr && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(selectedEmp.id, selectedEmp.name)}
                >
                  <Trash2 className="size-3.5" /> Remove Profile
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedEmp(null)}
                className="ml-auto"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* POPUP MODAL: Add Employee */}
      <Modal
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Employee"
        description="Register a new staff member into the company directory."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First Name">
              <Input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="Marcus"
                required
              />
            </Field>
            <Field label="Last Name">
              <Input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Sterling"
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Workplace Email">
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="marcus@dayflow.com"
                required
              />
            </Field>
            <Field label="Employee Code">
              <Input
                value={form.employeeCode}
                onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                placeholder="EMP-106"
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Department">
              <Select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
              </Select>
            </Field>
            <Field label="Designation / Title">
              <Input
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                placeholder="Growth Lead"
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Basic Salary ($)">
              <Input
                type="number"
                value={form.basicSalary}
                onChange={(e) => setForm({ ...form, basicSalary: Number(e.target.value) })}
                required
              />
            </Field>
            <Field label="Direct Phone">
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 019-2834"
              />
            </Field>
          </div>

          <div className="mt-5 flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Save Employee"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
