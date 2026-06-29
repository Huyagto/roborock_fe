export const ROLE_DASHBOARD_PATHS = {
  ADMIN: "/admin/system-admin",
  SYSTEM_ADMIN: "/admin/system-admin",
  BOD: "/admin/bdo",
  HR_MANAGER: "/admin/hr",
  PRODUCT_MANAGER: "/admin/product-manager",
  POS_STAFF: "/staff/pos-staff",
  SALES_STAFF: "/staff/pos-staff",
  CUSTOMER_SERVICE_STAFF: "/staff/service-staff",
  SERVICE_STAFF: "/staff/service-staff",
  TECHNICAL_STAFF: "/staff/tech-staff",
  TECH_STAFF: "/staff/tech-staff",
  WAREHOUSE_STAFF: "/staff/warehouse-staff",
  CUSTOMER: "/",
};

export function getDashboardPathForRole(role) {
  return ROLE_DASHBOARD_PATHS[String(role || "").trim().toUpperCase()] || null;
}
