import { createFileRoute } from "@tanstack/react-router";
import { Activity, Lock, Shield, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Badge,
  Card,
  DataTable,
  EmptyState,
  SectionTitle,
  Td,
  Th,
  Tr,
} from "@/components/df/ui";
import { api } from "@/lib/api";
import { useDayflow } from "@/lib/dayflow-store";

export const Route = createFileRoute("/_app/security")({
  head: () => ({
    meta: [
      { title: "Security & Audit Logs — Dayflow HRMS" },
      { name: "description", content: "System audit logs, login activities, and security trail." },
    ],
  }),
  component: SecurityPage,
});

function SecurityPage() {
  const state = useDayflow();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  async function loadLogs() {
    try {
      setLoading(true);
      const data = await api.auditLogs.list(50);
      setLogs(data || []);
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5">Compliance & Traceability</p>
          <h1 className="font-display text-[2.4rem] leading-tight">Security & Audit Logs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Immutable audit trail of authentication events, salary adjustments, and administrative approvals.
          </p>
        </div>
      </header>

      {/* Security Status Banner */}
      <Card className="border-sage/30 bg-sage/10 p-5">
        <div className="flex items-center gap-3">
          <ShieldCheck className="size-6 text-sage" />
          <div>
            <p className="font-display text-base text-foreground">Audit Logging Active</p>
            <p className="text-xs text-muted-foreground">
              All database writes, authentication attempts, and authorization changes are signed with user identifiers and IP headers.
            </p>
          </div>
        </div>
      </Card>

      {/* Logs Table */}
      <section className="space-y-4">
        <SectionTitle
          eyebrow="Activity Stream"
          title="System Audit Trail"
          hint="Recent 50 administrative and user operations."
        />

        {logs.length === 0 ? (
          <Card>
            <EmptyState
              icon={Shield}
              title="No audit logs recorded yet"
              description="System activities such as logins, leave approvals, and employee profile updates will appear here."
            />
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <DataTable>
              <thead>
                <Tr>
                  <Th>Timestamp</Th>
                  <Th>User / Principal</Th>
                  <Th>Action</Th>
                  <Th>Target Entity</Th>
                  <Th>Details</Th>
                  <Th>IP Address</Th>
                </Tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <Tr key={log.id}>
                    <Td className="font-mono text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </Td>
                    <Td>
                      <p className="font-semibold text-foreground">{log.userName || "System User"}</p>
                    </Td>
                    <Td>
                      <Badge
                        tone={
                          log.action?.includes("LOGIN")
                            ? "teal"
                            : log.action?.includes("DELETE")
                            ? "burgundy"
                            : log.action?.includes("APPROVE")
                            ? "sage"
                            : "gold"
                        }
                      >
                        {log.action}
                      </Badge>
                    </Td>
                    <Td className="font-mono text-xs text-foreground">{log.entityType}</Td>
                    <Td className="max-w-xs truncate text-xs text-muted-foreground">
                      {log.details}
                    </Td>
                    <Td className="font-mono text-xs text-muted-foreground">
                      {log.ipAddress || "127.0.0.1"}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </DataTable>
          </Card>
        )}
      </section>
    </div>
  );
}
