export { getDashboardPathForRole } from "@/shared/config/roleDashboard";

export const ADMIN_ROLE_KEYS = {
  ADMIN: "system-admin",
  SYSTEM_ADMIN: "system-admin",
  BOD: "bdo",
  BDO: "bdo",
  HR_MANAGER: "hr",
  PRODUCT_MANAGER: "product-manager",
};

export const STAFF_ROLE_KEYS = {
  POS_STAFF: "pos-staff",
  SALES_STAFF: "pos-staff",
  CUSTOMER_SERVICE_STAFF: "service-staff",
  SERVICE_STAFF: "service-staff",
  TECHNICAL_STAFF: "tech-staff",
  TECH_STAFF: "tech-staff",
  WAREHOUSE_STAFF: "warehouse-staff",
};

export function normalizeRole(role) {
  return String(role || "").trim().toUpperCase();
}

export function getAdminRoleKey(role) {
  return ADMIN_ROLE_KEYS[normalizeRole(role)] || null;
}

export function getStaffRoleKey(role) {
  return STAFF_ROLE_KEYS[normalizeRole(role)] || null;
}

export function getLegacyDashboardPathForRole(role) {
  const adminRole = getAdminRoleKey(role);
  if (adminRole) return `/admin/${adminRole}`;

  const staffRole = getStaffRoleKey(role);
  if (staffRole) return `/staff/${staffRole}`;

  if (normalizeRole(role) === "CUSTOMER") return "/";
  return null;
}
