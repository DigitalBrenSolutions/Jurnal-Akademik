"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/input";
import { formatDateTime } from "@/lib/format";
import {
  adminNotificationCategoryLabel,
  type AdminNotificationCategory,
  type AdminNotificationItem,
} from "@/types/admin";
import { cn } from "@/lib/utils";

const categoryKeys = Object.keys(
  adminNotificationCategoryLabel,
) as AdminNotificationCategory[];

const selectClassName =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground";

type ReadState = "all" | "unread" | "read";

export function AdminNotificationsView({
  notifications,
}: {
  notifications: AdminNotificationItem[];
}) {
  const [category, setCategory] = useState<AdminNotificationCategory | "all">(
    "all",
  );
  const [readState, setReadState] = useState<ReadState>("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      notifications.filter((notification) => {
        const matchesCategory =
          category === "all" || notification.category === category;
        const matchesRead =
          readState === "all" ||
          (readState === "unread" ? !notification.isRead : notification.isRead);
        return matchesCategory && matchesRead;
      }),
    [notifications, category, readState],
  );

  const hasFilter = category !== "all" || readState !== "all";

  const resetFilters = () => {
    setCategory("all");
    setReadState("all");
  };

  return (
    <div className="flex flex-col gap-5">
      {feedback ? (
        <Alert variant="info" title="Belum tersimpan">
          {feedback}
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notif-kategori">Kategori</Label>
          <select
            id="notif-kategori"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as AdminNotificationCategory | "all")
            }
            className={selectClassName}
          >
            <option value="all">Semua kategori</option>
            {categoryKeys.map((key) => (
              <option key={key} value={key}>
                {adminNotificationCategoryLabel[key]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="notif-status-baca">Status baca</Label>
          <select
            id="notif-status-baca"
            value={readState}
            onChange={(event) => setReadState(event.target.value as ReadState)}
            className={selectClassName}
          >
            <option value="all">Semua</option>
            <option value="unread">Belum dibaca</option>
            <option value="read">Sudah dibaca</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" aria-live="polite">
          Menampilkan {filtered.length} dari {notifications.length} notifikasi.
        </p>
        <div className="flex items-center gap-4">
          {hasFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-secondary hover:underline"
            >
              Atur ulang filter
            </button>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFeedback(
                "Semua notifikasi telah divalidasi untuk ditandai sebagai dibaca, namun status belum tersimpan karena backend belum terhubung.",
              )
            }
          >
            Tandai semua dibaca
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            Tidak ada notifikasi yang cocok
          </p>
          <p className="mt-1 text-sm text-muted">
            Coba ubah kategori atau status baca.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((notification) => (
            <li key={notification.id}>
              <Card>
                <CardContent className="flex items-start gap-3 pt-5">
                  <span
                    className={cn(
                      "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full",
                      notification.isRead ? "bg-muted" : "bg-danger",
                    )}
                    aria-hidden="true"
                  />
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {notification.title}
                      </span>
                      <Badge variant="neutral">
                        {adminNotificationCategoryLabel[notification.category]}
                      </Badge>
                      {!notification.isRead ? (
                        <Badge variant="danger">Belum dibaca</Badge>
                      ) : null}
                    </div>
                    <p className="text-sm text-muted">{notification.message}</p>
                    <p className="text-xs text-muted">
                      {formatDateTime(notification.createdAt)}
                    </p>
                  </div>
                  {notification.href ? (
                    <Link
                      href={notification.href}
                      className="shrink-0 text-sm font-medium text-secondary hover:underline"
                    >
                      Buka
                    </Link>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
