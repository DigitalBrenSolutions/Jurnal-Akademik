"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { formatDateTime } from "@/lib/format";
import {
  staffRoleLabel,
  staffRoles,
  type AuditLogEntry,
  type StaffRole,
} from "@/types/admin";

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

export function AdminAuditLogTable({ entries }: { entries: AuditLogEntry[] }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<StaffRole | "all">("all");
  const [action, setAction] = useState<string>("all");

  const actionOptions = useMemo(
    () => [...new Set(entries.map((entry) => entry.action))].sort(),
    [entries],
  );

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return entries.filter((entry) => {
      const matchesRole = role === "all" || entry.actorRole === role;
      const matchesAction = action === "all" || entry.action === action;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        entry.actorName.toLowerCase().includes(normalizedQuery) ||
        entry.action.toLowerCase().includes(normalizedQuery) ||
        entry.description.toLowerCase().includes(normalizedQuery) ||
        (entry.referenceId?.toLowerCase().includes(normalizedQuery) ?? false);

      return matchesRole && matchesAction && matchesQuery;
    });
  }, [entries, query, role, action]);

  const resetFilters = () => {
    setQuery("");
    setRole("all");
    setAction("all");
  };

  const hasFilter = query.length > 0 || role !== "all" || action !== "all";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-cari">Cari catatan</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              id="audit-cari"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Aktor, aksi, deskripsi, atau referensi"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-role">Role aktor</Label>
          <select
            id="audit-role"
            value={role}
            onChange={(event) =>
              setRole(event.target.value as StaffRole | "all")
            }
            className={selectClassName}
          >
            <option value="all">Semua role</option>
            {staffRoles.map((option) => (
              <option key={option} value={option}>
                {staffRoleLabel[option]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audit-aksi">Aksi</Label>
          <select
            id="audit-aksi"
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className={selectClassName}
          >
            <option value="all">Semua aksi</option>
            {actionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {entries.length} catatan.
        </p>
        {hasFilter ? (
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-secondary hover:underline"
          >
            Atur ulang filter
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada catatan yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kata kunci, role, atau aksi.
          </p>
        </div>
      ) : (
        <Card>
          <CardContent className="overflow-x-auto pt-5">
            <table className="w-full min-w-[56rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                  <th className="py-2 pr-3 font-medium">Waktu</th>
                  <th className="py-2 pr-3 font-medium">Aktor</th>
                  <th className="py-2 pr-3 font-medium">Role</th>
                  <th className="py-2 pr-3 font-medium">Aksi</th>
                  <th className="py-2 pr-3 font-medium">Deskripsi</th>
                  <th className="py-2 pr-3 font-medium">Referensi</th>
                  <th className="py-2 font-medium">IP</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-border/70 last:border-0"
                  >
                    <td className="py-3 pr-3 text-xs text-muted">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="py-3 pr-3 text-foreground">
                      {entry.actorName}
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {staffRoleLabel[entry.actorRole]}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-mono text-xs text-foreground">
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {entry.description}
                    </td>
                    <td className="py-3 pr-3">
                      {entry.referenceId ? (
                        <span className="font-mono text-xs text-muted">
                          {entry.referenceType
                            ? `${entry.referenceType}/${entry.referenceId}`
                            : entry.referenceId}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="py-3 font-mono text-xs text-muted">
                      {entry.ipAddress}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
