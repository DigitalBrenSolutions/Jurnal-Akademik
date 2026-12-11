"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { orderStatusMeta, type OrderStatus } from "@/types/order";
import { formatDateTime } from "@/lib/format";

const statusOptions = Object.keys(orderStatusMeta) as OrderStatus[];

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

export function AdminOrderActions({
  orderId,
  status,
  assignedStaffId,
  staff,
  internalNotes,
  canChangeStatus,
  canAssign,
  canCancel,
  canUpload,
}: {
  orderId: string;
  status: OrderStatus;
  assignedStaffId?: string;
  staff: { id: string; fullName: string }[];
  internalNotes: {
    id: string;
    authorName: string;
    note: string;
    createdAt: string;
  }[];
  canChangeStatus: boolean;
  canAssign: boolean;
  canCancel: boolean;
  canUpload: boolean;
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

      {canChangeStatus ? (
        <Card>
          <CardHeader>
            <CardTitle>Ubah status</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Perubahan status belum tersimpan karena backend belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="orderId" value={orderId} />
              <Field label="Status baru" htmlFor="aksi-status-baru">
                <select
                  id="aksi-status-baru"
                  name="status"
                  defaultValue=""
                  required
                  className={selectClassName}
                >
                  <option value="" disabled>
                    Pilih status
                  </option>
                  {statusOptions
                    .filter((option) => option !== status)
                    .map((option) => (
                      <option key={option} value={option}>
                        {orderStatusMeta[option].label}
                      </option>
                    ))}
                </select>
              </Field>
              <Button type="submit" size="sm">
                Simpan status
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {canAssign ? (
        <Card>
          <CardHeader>
            <CardTitle>Penugasan staf</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Penugasan staf belum tersimpan karena backend belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="orderId" value={orderId} />
              <Field label="Staf penanggung jawab" htmlFor="aksi-staf">
                <select
                  id="aksi-staf"
                  name="assignedStaffId"
                  defaultValue={assignedStaffId ?? ""}
                  className={selectClassName}
                >
                  <option value="">Belum ditugaskan</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.fullName}
                    </option>
                  ))}
                </select>
              </Field>
              <Button type="submit" size="sm">
                Simpan penugasan
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {canUpload ? (
        <Card>
          <CardHeader>
            <CardTitle>Unggah hasil pekerjaan</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Berkas belum tersimpan karena penyimpanan dokumen (object storage) belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="orderId" value={orderId} />
              <Field label="Berkas hasil" htmlFor="aksi-berkas">
                <Input id="aksi-berkas" name="file" type="file" required />
              </Field>
              <Field
                label="Catatan internal"
                htmlFor="aksi-berkas-catatan"
                hint="Catatan ini tidak ditampilkan kepada pelanggan."
              >
                <Textarea
                  id="aksi-berkas-catatan"
                  name="note"
                  placeholder="Catatan pengerjaan untuk tim internal"
                />
              </Field>
              <Button type="submit" size="sm">
                Unggah berkas
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Catatan internal</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {internalNotes.length === 0 ? (
            <p className="text-sm text-muted">Belum ada catatan internal.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {internalNotes.map((note) => (
                <li key={note.id} className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-foreground">
                    {note.authorName}
                  </span>
                  <p className="text-sm text-muted">{note.note}</p>
                  <span className="text-xs text-muted">
                    {formatDateTime(note.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setFeedback(
                "Catatan internal belum tersimpan karena backend belum terhubung.",
              );
            }}
          >
            <input type="hidden" name="orderId" value={orderId} />
            <Field label="Tambah catatan internal" htmlFor="aksi-catatan-baru">
              <Textarea
                id="aksi-catatan-baru"
                name="note"
                placeholder="Tulis catatan untuk tim internal"
                required
              />
            </Field>
            <Button type="submit" size="sm">
              Simpan catatan
            </Button>
          </form>
        </CardContent>
      </Card>

      {canCancel ? (
        <Card>
          <CardHeader>
            <CardTitle>Batalkan pesanan</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setFeedback(
                  "Pembatalan pesanan belum tersimpan karena backend belum terhubung.",
                );
              }}
            >
              <input type="hidden" name="orderId" value={orderId} />
              <Field
                label="Alasan pembatalan"
                htmlFor="aksi-alasan-batal"
                hint="Alasan dicatat pada audit log dan riwayat status."
              >
                <Textarea
                  id="aksi-alasan-batal"
                  name="reason"
                  placeholder="Jelaskan alasan pesanan dibatalkan"
                  required
                />
              </Field>
              <Button type="submit" variant="danger" size="sm" className="w-fit">
                Batalkan pesanan
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
