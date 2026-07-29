"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { fetcher } from "@/lib/http/fetcher";

export type ResourceField = {
  name: string;
  label: string;
  type: "text" | "email" | "select" | "date" | "textarea" | "checkbox";
  options?: Array<{ label: string; value: string }>;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  disabled?: boolean;
};

export type ResourceColumn = {
  header: string;
  accessor: string;
  render?: (row: Record<string, any>) => React.ReactNode;
  className?: string;
};

export type ResourceManagerProps = {
  title: string;
  description: string;
  apiPath: string;
  fields: ResourceField[];
  columns: ResourceColumn[];
  initialFormValues?: Record<string, any>;
  editFormValues?: (item: Record<string, any>) => Record<string, any>;
  transformSubmit?: (form: Record<string, any>, selected?: Record<string, any>) => Record<string, any>;
  disableEdit?: boolean;
  disableDelete?: boolean;
};

export function ResourceManager({
  title,
  description,
  apiPath,
  fields,
  columns,
  initialFormValues = {},
  editFormValues,
  transformSubmit,
  disableEdit = false,
  disableDelete = false,
}: ResourceManagerProps) {
  const [items, setItems] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, any> | null>(null);
  const [form, setForm] = useState<Record<string, any>>(initialFormValues);

  const resetForm = () => {
    setSelected(null);
    setForm(initialFormValues);
    setError(null);
  };

  useEffect(() => {
    setForm(selected ? editFormValues?.(selected) ?? selected : initialFormValues);
  }, [selected, editFormValues, initialFormValues]);

  async function loadItems() {
    setLoading(true);
    setError(null);

    try {
      const data = await fetcher<Record<string, any>[]>(apiPath);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, [apiPath]);

  const formPayload = useMemo(() => {
    const payload = transformSubmit ? transformSubmit(form, selected ?? undefined) : { ...form };
    return selected?.id && !Object.prototype.hasOwnProperty.call(payload, "id")
      ? { ...payload, id: selected.id }
      : payload;
  }, [form, selected, transformSubmit]);

  const updateField = (name: string, value: any) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelect = (item: Record<string, any>) => {
    if (disableEdit) return;
    setSelected(item);
    setError(null);
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const method = selected?.id ? "PATCH" : "POST";
      await fetcher(apiPath, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formPayload),
      });
      await loadItems();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (disableDelete) return;
    if (!window.confirm("Delete this record? This action cannot be undone.")) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await fetcher(`${apiPath}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await loadItems();
      if (selected?.id === id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <Card title={title} description={description}>
        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">{selected ? `Edit ${title}` : `Create ${title}`}</h3>
                <p className="text-sm text-slate-600">{selected ? `Update an existing item or clear the form to create a new one.` : `Use the form to add a new record.`}</p>
              </div>
              <Button variant="secondary" type="button" onClick={resetForm} className="h-10">
                Clear
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-slate-700">
                    {field.label}
                    {field.required ? <span className="ml-1 text-rose-500">*</span> : null}
                  </label>
                  <div className="mt-2">
                    {field.type === "select" ? (
                      <Select
                        value={form[field.name] ?? ""}
                        disabled={field.disabled}
                        onChange={(event) => updateField(field.name, event.target.value)}
                        className="w-full"
                      >
                        <option value="">Select {field.label.toLowerCase()}</option>
                        {field.options?.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        value={form[field.name] ?? ""}
                        onChange={(event) => updateField(field.name, event.target.value)}
                        placeholder={field.placeholder}
                        className="min-h-[120px] w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200"
                      />
                    ) : field.type === "checkbox" ? (
                      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={!!form[field.name]}
                          disabled={field.disabled}
                          onChange={(event) => updateField(field.name, event.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                        />
                        {field.placeholder ?? field.label}
                      </label>
                    ) : (
                      <Input
                        type={field.type}
                        value={form[field.name] ?? ""}
                        placeholder={field.placeholder}
                        disabled={field.disabled}
                        onChange={(event) => updateField(field.name, event.target.value)}
                      />
                    )}
                  </div>
                  {field.helpText ? <p className="mt-1 text-xs text-slate-500">{field.helpText}</p> : null}
                </div>
              ))}

              {error ? <p className="rounded-md bg-rose-100 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={saving}>
                  {selected ? "Update" : "Create"}
                </Button>
                {selected ? (
                  <Button type="button" variant="secondary" onClick={resetForm} disabled={saving}>
                    Cancel Edit
                  </Button>
                ) : null}
              </div>
            </form>
          </div>

          <div>
            <div className="overflow-hidden rounded-md border bg-white shadow-sm">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    {columns.map((column) => (
                      <th key={column.accessor} className={"px-4 py-3 font-semibold text-slate-900 " + (column.className ?? "")}>{column.header}</th>
                    ))}
                    <th className="px-4 py-3 font-semibold text-slate-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-slate-500">
                        Loading...
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 1} className="px-4 py-6 text-center text-slate-500">
                        No records found.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        {columns.map((column) => (
                          <td key={column.accessor} className={"px-4 py-3 align-top text-slate-700 " + (column.className ?? "")}>{column.render ? column.render(item) : String(item[column.accessor] ?? "")}</td>
                        ))}
                        <td className="px-4 py-3 align-top text-slate-700">
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="secondary" onClick={() => handleSelect(item)}>
                              Edit
                            </Button>
                            {!disableDelete ? (
                              <Button type="button" variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={() => handleDelete(item.id)}>
                                Delete
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
