import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Command,
  CreditCard,
  FileText,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  UserCheck,
  UserPlus,
  UserRound,
  Users,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Brand } from "@/components/df/Brand";
import { Badge, Button, Initials, Input, Modal } from "@/components/df/ui";
import { actions, useDayflow } from "@/lib/dayflow-store";
import { cn } from "@/lib/utils";

const HR_NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, badge: null },
  { to: "/employees", label: "Employee Directory", icon: Users, badge: null },
  { to: "/attendance", label: "Attendance Logs", icon: ClipboardCheck, badge: "Live" },
  { to: "/leaves", label: "Leaves & Time-Off", icon: CalendarClock, badge: "Review" },
  { to: "/payroll", label: "Payroll & Slips", icon: Wallet, badge: null },
  { to: "/reports", label: "Reports & Analytics", icon: BarChart3, badge: null },
  { to: "/security", label: "Security & Audit Logs", icon: ShieldCheck, badge: null },
  { to: "/profile", label: "Admin Profile", icon: UserRound, badge: null },
] as const;

const EMPLOYEE_NAV = [
  { to: "/dashboard", label: "My Workspace", icon: LayoutDashboard, badge: null },
  { to: "/attendance", label: "My Attendance & Punch", icon: ClipboardCheck, badge: "Punch" },
  { to: "/leaves", label: "My Leaves", icon: CalendarClock, badge: null },
  { to: "/payroll", label: "My Payslips", icon: Wallet, badge: null },
  { to: "/profile", label: "My Profile", icon: UserRound, badge: null },
] as const;

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const state = useDayflow();
  const navigate = useNavigate();
  const now = useClock();

  // Sidebar states
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Popups & Dropdowns states
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const session = state.session;
  const isHr = session?.role === "hr";
  const pendingLeaves = state.leaves.filter((l) => (l.status || "").toUpperCase() === "PENDING").length;

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navItems = isHr ? HR_NAV : EMPLOYEE_NAV;

  // Keyboard shortcut Ctrl+K / Cmd+K for Command Search Popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setNotifOpen(false);
        setUserMenuOpen(false);
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Touch Gesture Listeners (Swipe from left edge to open, swipe left to close)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;

    // Swipe right from left edge (start within 40px)
    if (touchStartX.current < 40 && diff > 70) {
      setMobileOpen(true);
    }
    // Swipe left when open
    if (mobileOpen && diff < -70) {
      setMobileOpen(false);
    }
    touchStartX.current = null;
  };

  const notifications = isHr
    ? [
        {
          id: "1",
          title: "New Leave Application",
          desc: "Alex Rivers submitted a 3-day Paid Leave request.",
          time: "10 mins ago",
          link: "/leaves",
          unread: true,
        },
        {
          id: "2",
          title: "Attendance Log Verified",
          desc: "Sarah Chen recorded GPS-verified check-in at 09:12 AM.",
          time: "1 hour ago",
          link: "/attendance",
          unread: false,
        },
        {
          id: "3",
          title: "Monthly Payroll Calculation",
          desc: "February 2026 payroll run is ready for disbursement.",
          time: "2 hours ago",
          link: "/payroll",
          unread: false,
        },
      ]
    : [
        {
          id: "1",
          title: "Shift Punch Recorded",
          desc: "Your daily check-in was successfully logged.",
          time: "Just now",
          link: "/attendance",
          unread: true,
        },
        {
          id: "2",
          title: "Time-Off Updated",
          desc: "Your Sick Leave application for Feb 04 was Approved.",
          time: "Yesterday",
          link: "/leaves",
          unread: false,
        },
        {
          id: "3",
          title: "Payslip Generated",
          desc: "Your January 2026 salary slip is available for download.",
          time: "3 days ago",
          link: "/payroll",
          unread: false,
        },
      ];

  // Command palette search items
  const commandResults = [
    { label: "Overview Dashboard", to: "/dashboard", cat: "Navigation" },
    { label: "Employee Directory", to: "/employees", cat: "Navigation", hrOnly: true },
    { label: "Attendance & Punch Logs", to: "/attendance", cat: "Navigation" },
    { label: "Leaves & Time-Off", to: "/leaves", cat: "Navigation" },
    { label: "Payroll & Salary Slips", to: "/payroll", cat: "Navigation" },
    { label: "Reports & Analytics", to: "/reports", cat: "Navigation", hrOnly: true },
    { label: "Security & Audit Logs", to: "/security", cat: "Navigation", hrOnly: true },
    { label: "My Profile", to: "/profile", cat: "Navigation" },
  ]
    .filter((item) => !item.hrOnly || isHr)
    .filter((item) => !searchQuery || item.label.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div
      className="paper flex min-h-screen w-full bg-background selection:bg-primary-soft selection:text-primary-deep"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* 1. Desktop Modern Sidebar (Collapsible with animated expand/collapse) */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-border bg-sidebar transition-all duration-300 ease-in-out lg:flex shadow-sm relative z-40",
          collapsed ? "w-[76px]" : "w-[264px]"
        )}
      >
        {/* Brand & Collapse Header */}
        <div className={cn("flex items-center justify-between px-4 py-5", collapsed && "justify-center px-2")}>
          <Brand compact={collapsed} />
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-foreground"
              onClick={() => setCollapsed(true)}
              title="Collapse Sidebar"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          )}
        </div>

        {/* Collapsed expand button */}
        {collapsed && (
          <div className="flex justify-center pb-3">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:text-foreground"
              onClick={() => setCollapsed(false)}
              title="Expand Sidebar"
            >
              <PanelLeftOpen className="size-4" />
            </Button>
          </div>
        )}

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 pb-6 space-y-1">
          {!collapsed && (
            <p className="eyebrow px-3 pb-2 text-[0.65rem] text-muted-foreground/80">
              {isHr ? "Executive Workspace" : "Personal Workspace"}
            </p>
          )}

          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
                    : "text-foreground/75 hover:translate-x-0.5 hover:bg-accent/40 hover:text-foreground",
                  collapsed && "justify-center px-2 py-3"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon
                  className={cn(
                    "size-4 shrink-0 transition-colors",
                    active ? "text-primary-deep" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />

                {!collapsed && <span className="truncate">{item.label}</span>}

                {/* Badges */}
                {!collapsed && item.to === "/leaves" && pendingLeaves > 0 && isHr && (
                  <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-gold-soft text-[0.65rem] font-bold text-foreground">
                    {pendingLeaves}
                  </span>
                )}

                {active && !collapsed && <span className="ml-auto size-1.5 rounded-full bg-gold" />}

                {/* Collapsed Tooltip Hover Bubble */}
                {collapsed && (
                  <div className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border bg-popover px-2.5 py-1 text-xs font-semibold text-popover-foreground shadow-panel group-hover:flex z-50 whitespace-nowrap">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Sidebar Footer Card */}
        <div className="border-t border-border p-3">
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-lg border border-border/60 bg-card p-2.5 transition-colors hover:border-border-strong cursor-pointer",
              collapsed && "justify-center p-2"
            )}
            onClick={() => setUserMenuOpen(true)}
            title="User Profile Options"
          >
            <div className="relative">
              <Initials name={session?.name ?? "User"} className="size-8 text-xs font-bold" />
              <span
                className={cn(
                  "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card",
                  isHr ? "bg-gold" : "bg-primary"
                )}
              />
            </div>

            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-xs font-bold text-foreground truncate">{session?.name}</p>
                <p className="text-[0.65rem] text-muted-foreground uppercase tracking-wider truncate">
                  {isHr ? "HR Admin" : "Employee"}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* 2. Mobile Navigation Drawer (Gesture Enabled) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-foreground/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="animate-modal-in relative h-full w-[285px] border-r border-border bg-sidebar p-5 shadow-panel flex flex-col justify-between">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <Brand />
                <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                  <X className="size-5" />
                </Button>
              </div>

              <nav className="space-y-1.5">
                <p className="eyebrow px-3 pb-2 text-[0.65rem] text-muted-foreground/80">Navigation</p>
                {navItems.map((item) => {
                  const active = pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                          : "text-foreground/75 hover:bg-accent/40 hover:text-foreground"
                      )}
                    >
                      <item.icon
                        className={cn("size-4", active ? "text-primary-deep" : "text-muted-foreground")}
                      />
                      <span>{item.label}</span>
                      {active && <span className="ml-auto size-1.5 rounded-full bg-gold" />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-border pt-4">
              <Button
                variant="outline"
                className="w-full justify-start gap-2 text-xs"
                onClick={() => {
                  actions.signOut();
                  navigate({ to: "/" });
                }}
              >
                <LogOut className="size-4" /> Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Header with Search, Notification Dropdown & Profile Menu */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            {/* Mobile menu toggle & brand */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation drawer"
              >
                <Menu className="size-5" />
              </Button>
              <div className="lg:hidden">
                <Brand compact />
              </div>

              {/* Spotlight / Command Search Quick Trigger */}
              <button
                onClick={() => setCommandOpen(true)}
                className="press hidden sm:flex items-center gap-2 rounded-lg border border-border bg-card/80 px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/50 hover:bg-card shadow-sm"
              >
                <Search className="size-3.5 text-muted-foreground" />
                <span>Search pages, commands...</span>
                <kbd className="rounded bg-muted px-1.5 py-0.5 text-[0.65rem] font-mono text-muted-foreground">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2.5 sm:gap-4">
              {/* Live Clock Display */}
              <div className="hidden text-right md:block">
                <p className="text-xs font-bold text-foreground">
                  {now
                    ? now.toLocaleDateString(undefined, {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })
                    : ""}
                </p>
                <p className="text-[0.7rem] font-mono text-muted-foreground">
                  {now ? now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : ""}
                </p>
              </div>

              <span className="hidden h-6 w-px bg-border md:block" />

              {/* 3. Interactive Notification Popover Dropdown */}
              <div className="relative" ref={notifRef}>
                <Button
                  variant="outline"
                  size="icon"
                  className="relative size-9 rounded-lg"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                >
                  <Bell className="size-4 text-foreground/80" />
                  {pendingLeaves > 0 && (
                    <span className="absolute top-1 right-1 flex size-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-terracotta" />
                    </span>
                  )}
                </Button>

                {/* Notifications Dropdown Popup */}
                {notifOpen && (
                  <div className="animate-modal-in absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-border bg-card p-4 shadow-panel z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-border">
                      <div className="flex items-center gap-2">
                        <Bell className="size-4 text-primary" />
                        <h4 className="font-display text-base text-foreground font-semibold">Notifications</h4>
                      </div>
                      <span className="text-[0.65rem] font-bold text-primary cursor-pointer hover:underline">
                        Mark all read
                      </span>
                    </div>

                    <div className="mt-3 space-y-2.5 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.link}
                          onClick={() => setNotifOpen(false)}
                          className={cn(
                            "block rounded-lg p-2.5 transition-colors hover:bg-muted/50 border border-transparent",
                            n.unread && "bg-primary-soft/20 border-primary/20"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-foreground">{n.title}</p>
                            <span className="text-[0.65rem] text-muted-foreground">{n.time}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.desc}</p>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-t border-border text-center">
                      <Link
                        to="/leaves"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        View all activity trail
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Interactive User Menu Popover Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="press flex items-center gap-2 rounded-lg border border-border/80 bg-card p-1.5 pr-2.5 transition-all hover:border-primary shadow-sm"
                >
                  <Initials name={session?.name ?? "User"} className="size-7 text-xs font-bold" />
                  <div className="hidden leading-tight sm:block text-left">
                    <p className="text-xs font-bold text-foreground">{session?.name}</p>
                    <p className="text-[0.65rem] text-muted-foreground uppercase tracking-wider">
                      {isHr ? "HR Admin" : "Employee"}
                    </p>
                  </div>
                </button>

                {/* User Profile Popover Dropdown */}
                {userMenuOpen && (
                  <div className="animate-modal-in absolute right-0 mt-2 w-64 rounded-xl border border-border bg-card p-3 shadow-panel z-50 space-y-2">
                    <div className="p-2 border-b border-border/60 pb-3">
                      <p className="text-sm font-bold text-foreground">{session?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{session?.email}</p>
                      <Badge tone={isHr ? "gold" : "teal"} className="mt-1.5 text-[0.65rem]">
                        {isHr ? "HR Administrator" : "Staff Member"}
                      </Badge>
                    </div>

                    <div className="space-y-1">
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <User className="size-3.5 text-primary" /> My Profile
                      </Link>

                      <Link
                        to="/attendance"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <ClipboardCheck className="size-3.5 text-primary" /> Attendance Records
                      </Link>

                      <Link
                        to="/payroll"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                      >
                        <Wallet className="size-3.5 text-primary" /> Payslips & Slips
                      </Link>
                    </div>

                    <div className="border-t border-border/60 pt-2">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          actions.signOut();
                          navigate({ to: "/" });
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy/10 transition-colors"
                      >
                        <LogOut className="size-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Routed Page Content */}
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-7 sm:px-6 sm:py-9">
          {children}
        </main>
      </div>

      {/* 5. Spotlight / Command Palette Search Modal Popup (`Ctrl + K`) */}
      <Modal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        title="Quick Navigator & Command Palette"
        description="Jump to any module, record, or operational workflow."
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type to search modules or actions..."
              className="pl-9 text-sm"
              autoFocus
            />
          </div>

          <div className="space-y-1 max-h-64 overflow-y-auto">
            {commandResults.map((item) => (
              <button
                key={item.to}
                onClick={() => {
                  navigate({ to: item.to });
                  setCommandOpen(false);
                }}
                className="press flex w-full items-center justify-between rounded-lg p-2.5 text-left text-xs font-semibold text-foreground hover:bg-primary-soft/30 hover:text-primary-deep transition-colors"
              >
                <span>{item.label}</span>
                <span className="text-[0.65rem] text-muted-foreground font-mono">{item.cat}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center text-[0.7rem] text-muted-foreground border-t border-border pt-3">
            <span>Press <kbd className="rounded bg-muted px-1 font-mono">Esc</kbd> to exit</span>
            <span className="font-mono">Dayflow HRMS v1.0</span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
