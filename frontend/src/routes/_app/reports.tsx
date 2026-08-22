import { createFileRoute } from "@tanstack/react-router";
import { BarChart3, Download, TrendingUp, Users } from "lucide-react";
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

import { Button, Card, EmptyState, SectionTitle } from "@/components/df/ui";
import {
  attendanceHistory,
  currency,
  departmentCounts,
  payrollTotal,
  todayAttendance,
  useDayflow,
} from "@/lib/dayflow-store";

export const Route = createFileRoute("/_app/reports")({
  head: () => ({
    meta: [
      { title: "Reports & Analytics — Dayflow HRMS" },
      { name: "description", content: "Workforce analytics, attendance rates, and organizational breakdown." },
    ],
  }),
  component: ReportsPage,
});

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

function ReportsPage() {
  const state = useDayflow();
  const attendance = todayAttendance(state);
  const departments = departmentCounts(state);
  const history = attendanceHistory(state);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Intelligence & Trends</p>
          <h1 className="font-display text-[2.4rem] leading-tight">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Aggregate organizational performance, presence trends, and departmental distribution.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          <Download className="size-4" /> Export Report
        </Button>
      </header>

      {/* KPI Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="eyebrow">Workforce Size</p>
          <p className="font-display mt-2 text-[2rem] text-primary-deep">{state.employees.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Total registered personnel</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Attendance Rate</p>
          <p className="font-display mt-2 text-[2rem] text-sage">{attendance.rate ?? 0}%</p>
          <p className="mt-1 text-xs text-muted-foreground">Daily organizational presence</p>
        </Card>
        <Card className="p-5">
          <p className="eyebrow">Total Monthly Payroll</p>
          <p className="font-display mt-2 text-[2rem] text-gold">{currency(payrollTotal(state))}</p>
          <p className="mt-1 text-xs text-muted-foreground">Current monthly compensation liability</p>
        </Card>
      </section>

      {/* Charts Grid */}
      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <SectionTitle eyebrow="Presence Trends" title="Attendance History (Last 14 Days)" />
          {history.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No attendance trends available yet." />
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ left: -18, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="chartPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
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
                    fill="url(#chartPresent)"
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

        <Card className="p-5">
          <SectionTitle eyebrow="Headcount" title="Department Breakdown" />
          {departments.length === 0 ? (
            <EmptyState icon={Users} title="No departments found." />
          ) : (
            <div className="h-[300px]">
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
                    {departments.map((d, i) => (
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
    </div>
  );
}
