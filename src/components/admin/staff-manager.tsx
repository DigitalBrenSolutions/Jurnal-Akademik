"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/input";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { formatDate } from "@/lib/format";
import {
  staffRoleLabel,
  staffRoles,
  type StaffMember,
  type StaffRole,
} from "@/types/admin";
import type { Order } from "@/types/order";

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground disabled:cursor-not-allowed disabled:bg-muted-soft";

interface StaffRowProps {
  member: StaffMember;
  orders: Order[];
  canUpdate: boolean;
  canDeactivate: boolean;
  isCurrentStaff: boolean;
  onFeedback: (message: string) => void;
}

function StaffRow({
  member,
  orders,
  canUpdate,
  canDeactivate,
  isCurrentStaff,
  onFeedback,
}: StaffRowProps) {
  const [role, setRole] = useState<StaffRole>(member.role);
  const [status, setStatus] = useState<"active" | "inactive">(
    member.isActive ? "active" : "inactive",
  );

  const canManage = canUpdate || canDeactivate;

  const handleManage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onFeedback(
      `Perubahan data ${member.fullName} telah divalidasi, namun belum tersimpan karena backend belum terhubung.`,
    );
  };

  return (
    <tr className="border-b border-border/70 align-top last:border-0">
      <td className="py-3 pr-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-foreground">{member.fullName}</span>
          {member.phone ? (
            <span className="text-xs text-muted">{member.phone}</span>
          ) : null}
        </div>
      </td>
      <td className="py-3 pr-3 text-muted">{member.email}</td>
      <td className="py-3 pr-3">
        <Badge variant="primary">{staffRoleLabel[member.role]}</Badge>
      </td>
      <td className="py-3 pr-3">
        {member.isActive ? (
          <Badge variant="success">Aktif</Badge>
        ) : (
          <Badge variant="neutral">Nonaktif</Badge>
        )}
      </td>
      <td className="py-3 pr-3 text-foreground">{member.activeAssignments}</td>
      <td className="py-3 pr-3 text-foreground">{member.completedAssignments}</td>
      <td className="py-3 pr-3 text-foreground">
        {Math.round(member.onTimeRate * 100)}%
      </td>
      <td className="py-3 pr-3">
        <details className="group">
          <summary className="cursor-pointer text-xs font-medium text-secondary hover:underline">
            Penugasan ({orders.length})
          </summary>
          {orders.length === 0 ? (
            <p className="mt-2 text-xs text-muted">Belum ada penugasan.</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center gap-2 text-xs"
                >
                  <Link
                    href={`/admin/pesanan/${order.id}`}
                    className="font-medium text-foreground hover:text-secondary hover:underline"
                  >
                    {order.orderNumber}
                  </Link>
                  <OrderStatusBadge status={order.status} />
                  <span className="text-muted">
                    Tenggat {formatDate(order.deadlineAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </details>
      </td>
      <td className="py-3">
        {canManage ? (
          <details className="group">
            <summary className="cursor-pointer text-xs font-medium text-secondary hover:underline">
              Kelola
            </summary>
            {isCurrentStaff && member.role === "super_admin" ? (
              <p className="mt-2 max-w-[16rem] text-xs text-muted">
                Akun Anda sendiri sebagai Super Admin tidak dapat dinonaktifkan.
              </p>
            ) : null}
            <form onSubmit={handleManage} className="mt-2 flex flex-col gap-2">
              {canUpdate ? (
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`role-${member.id}`} className="text-xs">
                    Role
                  </Label>
                  <select
                    id={`role-${member.id}`}
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as StaffRole)
                    }
                    className={selectClassName}
                  >
                    {staffRoles.map((option) => (
                      <option key={option} value={option}>
                        {staffRoleLabel[option]}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              {canDeactivate ? (
                <div className="flex flex-col gap-1">
                  <Label htmlFor={`status-${member.id}`} className="text-xs">
                    Status akun
                  </Label>
                  <select
                    id={`status-${member.id}`}
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as "active" | "inactive")
                    }
                    className={selectClassName}
                  >
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </div>
              ) : null}
              <Button type="submit" variant="outline" size="sm">
                Simpan perubahan
              </Button>
            </form>
          </details>
        ) : (
          <span className="text-xs text-muted">—</span>
        )}
      </td>
    </tr>
  );
}

export function AdminStaffManager({
  staff,
  assignments,
  currentStaffId,
  canCreate,
  canUpdate,
  canDeactivate,
}: {
  staff: StaffMember[];
  assignments: Record<string, Order[]>;
  currentStaffId: string;
  canCreate: boolean;
  canUpdate: boolean;
  canDeactivate: boolean;
}) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<StaffRole>("super_admin");

  const roleOptions = useMemo(() => staffRoles, []);

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!fullName.trim() || !email.trim() || !role) {
      setFeedback(
        "Lengkapi nama lengkap, email, dan role sebelum menambahkan staf.",
      );
      return;
    }

    setFeedback(
      `Data staf "${fullName.trim()}" telah divalidasi, namun belum tersimpan karena backend belum terhubung.`,
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {feedback ? (
        <Alert variant="info" title="Belum tersimpan">
          {feedback}
        </Alert>
      ) : null}

      {canCreate ? (
        <Card>
          <CardHeader>
            <CardTitle>Tambah staf</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama lengkap" htmlFor="staf-nama-baru">
                <Input
                  id="staf-nama-baru"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Nama lengkap staf"
                />
              </Field>
              <Field label="Email" htmlFor="staf-email-baru">
                <Input
                  id="staf-email-baru"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@example.com"
                />
              </Field>
              <Field label="Telepon" htmlFor="staf-telepon-baru">
                <Input
                  id="staf-telepon-baru"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="08xxxxxxxxxx"
                />
              </Field>
              <Field label="Role" htmlFor="staf-role-baru">
                <select
                  id="staf-role-baru"
                  value={role}
                  onChange={(event) => setRole(event.target.value as StaffRole)}
                  className={selectClassName}
                >
                  {roleOptions.map((option) => (
                    <option key={option} value={option}>
                      {staffRoleLabel[option]}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit">Tambah staf</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Daftar staf</CardTitle>
        </CardHeader>
        <CardContent>
          {staff.length === 0 ? (
            <p className="text-sm text-muted">Belum ada staf terdaftar.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[64rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="py-2 pr-3 font-medium">Nama</th>
                    <th className="py-2 pr-3 font-medium">Email</th>
                    <th className="py-2 pr-3 font-medium">Role</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Tugas aktif</th>
                    <th className="py-2 pr-3 font-medium">Selesai</th>
                    <th className="py-2 pr-3 font-medium">Ketepatan waktu</th>
                    <th className="py-2 pr-3 font-medium">Penugasan</th>
                    <th className="py-2 font-medium">Kelola</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <StaffRow
                      key={member.id}
                      member={member}
                      orders={assignments[member.id] ?? []}
                      canUpdate={canUpdate}
                      canDeactivate={canDeactivate}
                      isCurrentStaff={member.id === currentStaffId}
                      onFeedback={setFeedback}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
