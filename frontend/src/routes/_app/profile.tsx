import { createFileRoute } from "@tanstack/react-router";
import { Building2, FileText, Mail, Phone, Save, Shield, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Badge,
  Button,
  Card,
  Field,
  Initials,
  Input,
  SectionTitle,
} from "@/components/df/ui";
import { api, type AuthUser } from "@/lib/api";
import { currency, useDayflow } from "@/lib/dayflow-store";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — Dayflow HRMS" },
      { name: "description", content: "Personal workplace profile and employment details." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const state = useDayflow();
  const [profile, setProfile] = useState<any | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      const user = await api.auth.me();
      setProfile(user);
      if (user.employee) {
        setPhone(user.employee.phone || "");
        setAddress(user.employee.address || "");
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!profile?.employee?.id) return;
    try {
      setSaveLoading(true);
      await api.employees.updateSelf(profile.employee.id, { phone, address });
      toast.success("Contact details updated successfully.");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaveLoading(false);
    }
  }

  const emp = profile?.employee;
  const salary = emp?.salaryStructure;

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow mb-1.5">Personal Directory Card</p>
        <h1 className="font-display text-[2.4rem] leading-tight">My Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View your employment records, compensation structure, and manage contact information.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        {/* Profile Card */}
        <Card className="p-6 text-center">
          <div className="flex justify-center mb-4">
            <Initials
              name={emp ? `${emp.firstName} ${emp.lastName}` : (profile?.email || "User")}
              className="size-20 text-xl font-bold"
            />
          </div>
          <h2 className="font-display text-2xl text-foreground">
            {emp ? `${emp.firstName} ${emp.lastName}` : "Workplace Administrator"}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{emp?.designation || "Administrator"}</p>
          <div className="mt-2.5 flex justify-center">
            <Badge tone="teal">{profile?.role || "EMPLOYEE"}</Badge>
          </div>

          <div className="gold-rule my-6" />

          <div className="space-y-3 text-left text-xs">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Mail className="size-4 text-primary" />
              <span className="truncate text-foreground">{profile?.email}</span>
            </div>
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Building2 className="size-4 text-primary" />
              <span className="text-foreground">{emp?.department || "Operations"}</span>
            </div>
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <Shield className="size-4 text-primary" />
              <span className="text-foreground">Code: {emp?.employeeCode || "ADM-001"}</span>
            </div>
          </div>
        </Card>

        {/* Details & Edit */}
        <div className="space-y-6">
          {/* Salary Breakdown if available */}
          {salary && (
            <Card className="p-6">
              <SectionTitle eyebrow="Compensation" title="Salary Structure" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[0.7rem] text-muted-foreground uppercase font-semibold">Basic Pay</p>
                  <p className="font-mono text-base font-bold text-foreground mt-1">{currency(salary.basicSalary)}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[0.7rem] text-muted-foreground uppercase font-semibold">HRA</p>
                  <p className="font-mono text-base font-bold text-sage mt-1">+{currency(salary.hra || 0)}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[0.7rem] text-muted-foreground uppercase font-semibold">Allowances</p>
                  <p className="font-mono text-base font-bold text-sage mt-1">+{currency(salary.allowances || 0)}</p>
                </div>
                <div className="rounded-lg bg-muted/40 p-3">
                  <p className="text-[0.7rem] text-muted-foreground uppercase font-semibold">Net Pay</p>
                  <p className="font-mono text-base font-bold text-primary-deep mt-1">{currency(salary.netSalary || 0)}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Contact Details Update Form */}
          <Card className="p-6">
            <SectionTitle eyebrow="Preferences" title="Contact Information" />
            <form onSubmit={handleUpdate} className="space-y-4">
              <Field label="Phone Number">
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                />
              </Field>
              <Field label="Residential Address">
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State"
                />
              </Field>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saveLoading || !emp}>
                  <Save className="size-4" /> {saveLoading ? "Saving..." : "Update Details"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
