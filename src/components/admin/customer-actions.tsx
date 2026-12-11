"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Textarea } from "@/components/ui/input";
import {
  customerAccountStatusMeta,
  type CustomerAccountStatus,
} from "@/types/admin";

const statusOptions = Object.keys(customerAccountStatusMeta) as CustomerAccountStatus[];

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

export function AdminCustomerActions({
  customerId,
  status,
  canUpdate,
  canSuspend,
}: {
  customerId: string;
  status: CustomerAccountStatus;
  canUpdate: boolean;
  canSuspend: boolean;
}) {
  const [feedback, setFeedback] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <Alert variant="info" title="Belum tersimpan">
        Seluruh tindakan admin pada halaman ini belum tersimpan karena backend
        belum terhubung.
      </Alert>

      {feedback ? (
        <Alert variant="info" title="Belum tersimpan">
          {feedback}
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Tambah catatan layanan</CardTitle>
        </CardHeader>
        <CardContent>
          {canUpdate ? (
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Catatan layanan belum tersimpan karena backend belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="customerId" value={customerId} />
              <Field
                label="Catatan"
                htmlFor="aksi-catatan-layanan"
                hint="Catatan ini hanya terlihat oleh tim internal."
              >
                <Textarea
                  id="aksi-catatan-layanan"
                  name="note"
                  placeholder="Tulis catatan internal tentang pelanggan ini"
                  required
                />
              </Field>
              <Button type="submit" size="sm" className="w-fit">
                Simpan catatan
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted">
              Role Anda tidak memiliki izin untuk menambahkan catatan layanan
              (permission customers.update dibutuhkan).
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Status akun</CardTitle>
        </CardHeader>
        <CardContent>
          {canSuspend ? (
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Perubahan status belum tersimpan karena backend belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="customerId" value={customerId} />
              <Field label="Status akun" htmlFor="aksi-status-akun">
                <select
                  id="aksi-status-akun"
                  name="status"
                  defaultValue={status}
                  className={selectClassName}
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {customerAccountStatusMeta[option].label}
                    </option>
                  ))}
                </select>
              </Field>
              <Button type="submit" size="sm" className="w-fit">
                Perbarui status
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted">
              Role Anda tidak memiliki izin untuk mengubah status akun (permission
              customers.suspend dibutuhkan).
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
