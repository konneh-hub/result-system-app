"use client";

import { useEffect, useMemo, useState } from "react";
import { ResourceManager } from "@/components/administration/ResourceManager";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { fetcher } from "@/lib/http/fetcher";

type Option = { label: string; value: string };

type OptionMapper<T> = (item: T) => Option;

function useOptions<T>(path: string, mapper: OptionMapper<T>) {
  const [options, setOptions] = useState<Option[]>([]);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const data = await fetcher<T[]>(path);
        if (!mounted) return;
        setOptions(data.map(mapper));
      } catch {
        if (!mounted) return;
        setOptions([]);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [path, mapper]);

  return options;
}

function formatDate(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export function UsersAdministrationManager() {
  const roleOptions = useOptions<{ id: string; name: string }>("/api/administration/roles", (role) => ({
    label: role.name,
    value: role.id,
  }));

  const [items, setItems] = useState<Record<string, any>[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState<Record<string, any>>({ name: "", email: "", roleId: "", password: "" });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended" | "deactivated">("all");

  const statusOptions = useMemo(
    () => [
      { value: "all", label: "All statuses" },
      { value: "active", label: "Active" },
      { value: "suspended", label: "Suspended" },
      { value: "deactivated", label: "Deactivated" },
    ],
    [],
  );

  useEffect(() => {
    setForm(selected ? { name: selected.name ?? "", email: selected.email ?? "", roleId: selected.roleId ?? "", password: "" } : { name: "", email: "", roleId: "", password: "" });
    setError(null);
  }, [selected]);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [page, limit, search, roleFilter, statusFilter]);

  async function loadUsers() {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        status: statusFilter,
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }
      if (roleFilter) {
        params.set("roleId", roleFilter);
      }

      const result = await fetcher<{ items: Record<string, any>[]; total: number }>(`/api/administration/users?${params.toString()}`);
      setItems(result.items);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  function updateField(name: string, value: any) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSelect(item: Record<string, any>) {
    setSelected(item);
  }

  function resetForm() {
    setSelected(null);
    setForm({ name: "", email: "", roleId: "", password: "" });
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    if (!form.name || !form.email || !form.roleId) {
      setError("Name, email, and role are required.");
      setSaving(false);
      return;
    }

    if (!selected && !form.password) {
      setError("Password is required when creating a new user.");
      setSaving(false);
      return;
    }

    if (form.password && form.password.length > 0 && form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      setSaving(false);
      return;
    }

    try {
      const payload = {
        ...form,
        roleId: form.roleId,
        id: selected?.id,
      };
      const method = selected ? "PATCH" : "POST";

      await fetcher(`/api/administration/users`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      await loadUsers();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function performAction(id: string, action: "activate" | "suspend" | "deactivate") {
    setSaving(true);
    setError(null);

    try {
      await fetcher(`/api/administration/users`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      await loadUsers();
      if (selected?.id === id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this user? This action will deactivate the account.")) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await fetcher(`/api/administration/users?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadUsers();
      if (selected?.id === id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const isFirstPage = page <= 1;
  const isLastPage = page >= totalPages;

  return (
    <div className="space-y-8">
      <Card title="User management" description="Invite, manage, and audit university users.">
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Directory filters</h3>
                  <p className="text-sm text-slate-600">Search and filter the user registry by name, role, or account status.</p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or email"
                />
                <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                  <option value="">All roles</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
                <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as any)}>
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{selected ? "Edit user" : "Create user"}</h3>
                  <p className="text-sm text-slate-600">{selected ? "Update user details and optionally set a new password." : "Add a new university account."}</p>
                </div>
                <Button type="button" variant="secondary" onClick={resetForm} className="h-10">
                  Clear
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Full name</label>
                  <Input
                    value={form.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Email address</label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="jane.doe@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Role</label>
                  <Select value={form.roleId} onChange={(event) => updateField("roleId", event.target.value)}>
                    <option value="">Select role</option>
                    {roleOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Password</label>
                  <Input
                    type="password"
                    value={form.password}
                    onChange={(event) => updateField("password", event.target.value)}
                    placeholder="Minimum 8 characters"
                  />
                  <p className="mt-1 text-xs text-slate-500">{selected ? "Leave blank to keep current password." : "A valid password is required for new users."}</p>
                </div>
              </div>

              {error ? <p className="rounded-md bg-rose-100 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={saving}>{selected ? "Update user" : "Create user"}</Button>
                {selected ? (
                  <Button type="button" variant="ghost" onClick={resetForm} disabled={saving}>
                    Cancel
                  </Button>
                ) : null}
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-slate-900">Name</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Email</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Role</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Status</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Last login</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Created</th>
                    <th className="px-4 py-3 font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-500">Loading users…</td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-6 text-center text-slate-500">No users found.</td>
                    </tr>
                  ) : (
                    items.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-slate-700">{user.name}</td>
                        <td className="px-4 py-3 text-slate-700">{user.email}</td>
                        <td className="px-4 py-3 text-slate-700">{user.role}</td>
                        <td className="px-4 py-3 text-slate-700 capitalize">{user.status}</td>
                        <td className="px-4 py-3 text-slate-700">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "—"}</td>
                        <td className="px-4 py-3 text-slate-700">{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-slate-700">
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="secondary" onClick={() => handleSelect(user)}>
                              Edit
                            </Button>
                            {user.status !== "active" ? (
                              <Button type="button" variant="ghost" onClick={() => performAction(user.id, "activate")}>Activate</Button>
                            ) : (
                              <>
                                <Button type="button" variant="ghost" onClick={() => performAction(user.id, "suspend")}>Suspend</Button>
                                <Button type="button" variant="ghost" onClick={() => performAction(user.id, "deactivate")}>Deactivate</Button>
                              </>
                            )}
                            <Button type="button" variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={() => handleDelete(user.id)}>
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-4 text-sm text-slate-700 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Showing {items.length} of {total} users. Page {page} of {totalPages}.
              </p>
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" onClick={() => setPage((prev) => Math.max(prev - 1, 1))} disabled={isFirstPage || loading}>
                  Previous
                </Button>
                <Button type="button" variant="secondary" onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))} disabled={isLastPage || loading}>
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function RolesAdministrationManager() {
  return (
    <ResourceManager
      title="Role management"
      description="Assign and customize permission sets for university roles."
      apiPath="/api/administration/roles"
      initialFormValues={{ name: "", description: "" }}
      fields={[
        { name: "name", label: "Role name", type: "text", placeholder: "Registrar", required: true },
        { name: "description", label: "Description", type: "textarea", placeholder: "Role description", helpText: "Role permissions are managed separately.", required: false },
      ]}
      columns={[
        { header: "Role", accessor: "name" },
        { header: "Description", accessor: "description" },
      ]}
      disableDelete={false}
    />
  );
}

export function FacultiesAdministrationManager() {
  return (
    <ResourceManager
      title="Faculty management"
      description="Manage university faculties and their academic units."
      apiPath="/api/administration/faculties"
      initialFormValues={{ name: "" }}
      fields={[{ name: "name", label: "Faculty name", type: "text", placeholder: "Faculty of Science", required: true }]}
      columns={[
        { header: "Faculty", accessor: "name" },
        { header: "Departments", accessor: "departments", render: (row) => String(row.departments?.length ?? 0) },
      ]}
    />
  );
}

export function DepartmentsAdministrationManager() {
  const facultyOptions = useOptions<{ id: string; name: string }>("/api/administration/faculties", (faculty) => ({
    label: faculty.name,
    value: faculty.id,
  }));

  return (
    <ResourceManager
      title="Department management"
      description="Organize departments and align them to faculties."
      apiPath="/api/administration/departments"
      initialFormValues={{ name: "", facultyId: "" }}
      fields={[
        { name: "name", label: "Department name", type: "text", placeholder: "Computer Science", required: true },
        { name: "facultyId", label: "Faculty", type: "select", options: facultyOptions, placeholder: "Select faculty", required: true },
      ]}
      columns={[
        { header: "Department", accessor: "name" },
        { header: "Faculty", accessor: "faculty" },
      ]}
      editFormValues={(item: Record<string, any>) => ({ name: item.name, facultyId: item.facultyId ?? "" })}
      transformSubmit={(form: Record<string, any>) => ({ name: form.name, facultyId: form.facultyId })}
    />
  );
}

export function ProgrammesAdministrationManager() {
  const departmentOptions = useOptions<{ id: string; name: string }>("/api/administration/departments", (department) => ({
    label: department.name,
    value: department.id,
  }));

  return (
    <ResourceManager
      title="Programme management"
      description="Manage academic programmes and study pathways."
      apiPath="/api/administration/programmes"
      initialFormValues={{ name: "", departmentId: "" }}
      fields={[
        { name: "name", label: "Programme name", type: "text", placeholder: "Bachelor of Science", required: true },
        { name: "departmentId", label: "Department", type: "select", options: departmentOptions, placeholder: "Select department", required: true },
      ]}
      columns={[
        { header: "Programme", accessor: "name" },
        { header: "Department", accessor: "department" },
      ]}
      editFormValues={(item: Record<string, any>) => ({ name: item.name, departmentId: item.departmentId ?? "" })}
      transformSubmit={(form: Record<string, any>) => ({ name: form.name, departmentId: form.departmentId })}
    />
  );
}

export function SessionsAdministrationManager() {
  return (
    <ResourceManager
      title="Academic sessions"
      description="Manage academic years and sessions."
      apiPath="/api/administration/sessions"
      initialFormValues={{ name: "", startDate: "", endDate: "" }}
      fields={[
        { name: "name", label: "Session", type: "text", placeholder: "2025/2026", required: true },
        { name: "startDate", label: "Start date", type: "date", required: true },
        { name: "endDate", label: "End date", type: "date", required: true },
      ]}
      columns={[
        { header: "Session", accessor: "name" },
        { header: "Start", accessor: "startDate", render: (row: Record<string, any>) => formatDate(row.startDate) },
        { header: "End", accessor: "endDate", render: (row: Record<string, any>) => formatDate(row.endDate) },
        { header: "Semesters", accessor: "semesters", render: (row: Record<string, any>) => String(row.semesters?.length ?? 0) },
      ]}
      editFormValues={(item: Record<string, any>) => ({
        name: item.name,
        startDate: formatDate(item.startDate),
        endDate: formatDate(item.endDate),
      })}
    />
  );
}

export function SemestersAdministrationManager() {
  const sessionOptions = useOptions<{ id: string; name: string }>("/api/administration/sessions", (session) => ({
    label: session.name,
    value: session.id,
  }));

  return (
    <ResourceManager
      title="Semester management"
      description="Manage semesters and academic session schedules."
      apiPath="/api/administration/semesters"
      initialFormValues={{ name: "", academicSessionId: "" }}
      fields={[
        { name: "name", label: "Semester name", type: "text", placeholder: "First Semester", required: true },
        { name: "academicSessionId", label: "Academic session", type: "select", options: sessionOptions, placeholder: "Select session", required: true },
      ]}
      columns={[
        { header: "Semester", accessor: "name" },
        { header: "Session", accessor: "academicSession" },
        { header: "Created", accessor: "createdAt", render: (row: Record<string, any>) => new Date(row.createdAt).toLocaleDateString() },
      ]}
      editFormValues={(item: Record<string, any>) => ({ name: item.name, academicSessionId: item.academicSessionId ?? "" })}
      transformSubmit={(form: Record<string, any>) => ({ name: form.name, academicSessionId: form.academicSessionId })}
    />
  );
}

export function GradingAdministrationManager() {
  return (
    <ResourceManager
      title="Grading policies"
      description="Manage how grades are computed and published."
      apiPath="/api/administration/grading"
      initialFormValues={{ name: "", description: "", isActive: true, effectiveFrom: "", effectiveTo: "" }}
      fields={[
        { name: "name", label: "Policy name", type: "text", placeholder: "Default Grade Policy", required: true },
        { name: "description", label: "Description", type: "textarea", placeholder: "Describe the policy." },
        { name: "isActive", label: "Active", type: "checkbox", placeholder: "Enable this policy" },
        { name: "effectiveFrom", label: "Effective from", type: "date" },
        { name: "effectiveTo", label: "Effective to", type: "date" },
      ]}
      columns={[
        { header: "Policy", accessor: "name" },
        { header: "Active", accessor: "isActive", render: (row: Record<string, any>) => (row.isActive ? "Yes" : "No") },
        { header: "From", accessor: "effectiveFrom", render: (row: Record<string, any>) => formatDate(row.effectiveFrom) },
        { header: "To", accessor: "effectiveTo", render: (row: Record<string, any>) => formatDate(row.effectiveTo) },
        { header: "Bands", accessor: "bands" },
      ]}
      editFormValues={(item: Record<string, any>) => ({
        name: item.name,
        description: item.description ?? "",
        isActive: item.isActive ?? true,
        effectiveFrom: formatDate(item.effectiveFrom),
        effectiveTo: formatDate(item.effectiveTo),
      })}
    />
  );
}

export function PermissionsAdministrationManager() {
  return (
    <ResourceManager
      title="Permission management"
      description="View and control access privileges for all university actions."
      apiPath="/api/administration/permissions"
      initialFormValues={{ action: "", resource: "", description: "" }}
      fields={[
        { name: "action", label: "Action", type: "text", placeholder: "read", required: true },
        { name: "resource", label: "Resource", type: "text", placeholder: "users", required: true },
        { name: "description", label: "Description", type: "textarea", placeholder: "What this permission controls." },
      ]}
      columns={[
        { header: "Action", accessor: "action" },
        { header: "Resource", accessor: "resource" },
        { header: "Description", accessor: "description" },
      ]}
      disableDelete={false}
    />
  );
}

export function AuditLogsAdministrationViewer() {
  const [logs, setLogs] = useState<Array<Record<string, any>>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetcher<Array<Record<string, any>>>("/api/administration/audit-logs");
        if (!mounted) return;
        setLogs(data);
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Card title="Audit logs" description="Review administrator and system events.">
      {error ? <p className="rounded-md bg-rose-100 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      <div className="overflow-hidden rounded-md border bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-900">Action</th>
              <th className="px-4 py-3 font-semibold text-slate-900">Entity</th>
              <th className="px-4 py-3 font-semibold text-slate-900">Target</th>
              <th className="px-4 py-3 font-semibold text-slate-900">Details</th>
              <th className="px-4 py-3 font-semibold text-slate-900">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No audit events found.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-700">{log.action}</td>
                  <td className="px-4 py-3 text-slate-700">{log.entityType}</td>
                  <td className="px-4 py-3 text-slate-700">{log.entityId}</td>
                  <td className="px-4 py-3 text-slate-700">{log.details}</td>
                  <td className="px-4 py-3 text-slate-700">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
