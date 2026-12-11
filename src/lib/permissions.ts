import type { StaffRole } from "@/types/admin";

/**
 * Permission teknis sesuai PRD 7.3.
 *
 * PRD 7.2 menegaskan hak akses harus berbasis permission, bukan sekadar
 * menyembunyikan menu frontend. Modul ini menjadi satu-satunya sumber kebenaran
 * pemetaan role → permission; komponen UI hanya membacanya.
 */
export type Permission =
  | "dashboard.view"
  | "orders.view"
  | "orders.view_all"
  | "orders.view_assigned"
  | "orders.create"
  | "orders.update"
  | "orders.cancel"
  | "orders.assign"
  | "orders.change_status"
  | "customers.view"
  | "customers.update"
  | "customers.suspend"
  | "services.view"
  | "services.create"
  | "services.update"
  | "services.delete"
  | "payments.view"
  | "payments.verify"
  | "payments.refund"
  | "payments.export"
  | "documents.view"
  | "documents.download"
  | "documents.upload"
  | "documents.delete"
  | "staff.view"
  | "staff.create"
  | "staff.update"
  | "staff.deactivate"
  | "reports.view"
  | "reports.export"
  | "settings.view"
  | "settings.update"
  | "audit_logs.view";

export const allPermissions: Permission[] = [
  "dashboard.view",
  "orders.view",
  "orders.view_all",
  "orders.view_assigned",
  "orders.create",
  "orders.update",
  "orders.cancel",
  "orders.assign",
  "orders.change_status",
  "customers.view",
  "customers.update",
  "customers.suspend",
  "services.view",
  "services.create",
  "services.update",
  "services.delete",
  "payments.view",
  "payments.verify",
  "payments.refund",
  "payments.export",
  "documents.view",
  "documents.download",
  "documents.upload",
  "documents.delete",
  "staff.view",
  "staff.create",
  "staff.update",
  "staff.deactivate",
  "reports.view",
  "reports.export",
  "settings.view",
  "settings.update",
  "audit_logs.view",
];

/** Pemetaan role → permission mengikuti matriks PRD 7.2. */
export const rolePermissions: Record<StaffRole, Permission[]> = {
  super_admin: allPermissions,

  admin: [
    "dashboard.view",
    "orders.view",
    "orders.view_all",
    "orders.create",
    "orders.update",
    "orders.cancel",
    "orders.assign",
    "orders.change_status",
    "customers.view",
    "customers.update",
    "customers.suspend",
    "services.view",
    "services.create",
    "services.update",
    "services.delete",
    "payments.view",
    "documents.view",
    "documents.download",
    "documents.upload",
    "documents.delete",
    "reports.view",
    "staff.view",
    "settings.view",
    "audit_logs.view",
  ],

  customer_service: [
    "dashboard.view",
    "orders.view",
    "orders.view_all",
    "orders.update",
    "customers.view",
    "customers.update",
    "services.view",
    "payments.view",
    "documents.view",
    "documents.download",
  ],

  finance: [
    "dashboard.view",
    "orders.view",
    "orders.view_all",
    "customers.view",
    "services.view",
    "payments.view",
    "payments.verify",
    "payments.refund",
    "payments.export",
    "reports.view",
    "reports.export",
  ],

  operator: [
    "dashboard.view",
    "orders.view",
    "orders.view_assigned",
    "orders.change_status",
    "services.view",
    "documents.view",
    "documents.download",
    "documents.upload",
    "reports.view",
  ],

  customer: [],
};

export function hasPermission(role: StaffRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}

export function hasAnyPermission(
  role: StaffRole,
  permissions: Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}
