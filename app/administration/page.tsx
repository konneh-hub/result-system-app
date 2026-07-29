import Link from "next/link";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/permissions/server";
import { Card } from "@/components/ui/card";

const sections = [
  { href: "/administration/users", title: "Users", description: "Manage university accounts and role assignments." },
  { href: "/administration/roles", title: "Roles", description: "Define RBAC roles and custom permissions." },
  { href: "/administration/permissions", title: "Permissions", description: "View and create permission rules." },
  { href: "/administration/faculties", title: "Faculties", description: "Organize faculties and academic units." },
  { href: "/administration/departments", title: "Departments", description: "Manage faculty departments." },
  { href: "/administration/programmes", title: "Programmes", description: "Manage academic programmes." },
  { href: "/administration/sessions", title: "Sessions", description: "Configure academic calendar sessions." },
  { href: "/administration/semesters", title: "Semesters", description: "Manage semesters within sessions." },
  { href: "/administration/grading", title: "Grading", description: "Maintain grading policies." },
  { href: "/administration/audit-logs", title: "Audit Logs", description: "Review recent admin actions and system events." },
] as const;

export default async function AdministrationIndexPage() {
  try {
    await requirePermission("read", "users");
  } catch {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-8">
      <Card title="Administration hub" description="Access and manage university administration resources.">
        <p className="text-sm text-slate-600">
          Use the links below to manage users, roles, academic structure, and system policies.
        </p>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="block rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 hover:shadow-md">
            <h3 className="text-lg font-semibold text-slate-900">{section.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
