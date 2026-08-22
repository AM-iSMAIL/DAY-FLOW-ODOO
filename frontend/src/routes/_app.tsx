import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AppShell } from "@/components/df/AppShell";
import { useDayflow } from "@/lib/dayflow-store";
import { getToken, getStoredUser } from "@/lib/api";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const { session } = useDayflow();
  const navigate = useNavigate();

  const token = typeof window !== "undefined" ? getToken() : null;
  const user = typeof window !== "undefined" ? getStoredUser() : null;
  const hasAuth = Boolean(session || (token && user));

  useEffect(() => {
    if (!hasAuth) {
      navigate({ to: "/" });
    }
  }, [hasAuth, navigate]);

  if (!hasAuth) {
    return (
      <div className="paper flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground font-medium">Redirecting to login…</p>
      </div>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
