const CONTENT_MANAGER_PERMISSIONS = [
  "product.read",
  "category.read",
  "banner.read",
  "video.read",
  "page_section.read",
];

export const ROUTE_ACCESS = [
  {
    path: "/admin/product-manager",
    scope: "admin",
    match: "prefix",
    permissions: CONTENT_MANAGER_PERMISSIONS,
    mode: "any",
  },
  {
    path: "/admin/system-admin",
    scope: "admin",
    match: "prefix",
    permissions: ["user.read", "role.read", "permission.assign", "role.update"],
    mode: "any",
  },
  {
    path: "/admin/hr",
    scope: "admin",
    match: "prefix",
    permissions: ["user.read", "user.update"],
    mode: "any",
  },
  {
    path: "/admin/operations",
    scope: "admin",
    match: "prefix",
    permissions: ["inventory.read", "stocktake.read", "analytics.read"],
    mode: "any",
  },
  {
    path: "/admin/supervisor",
    scope: "admin",
    match: "prefix",
    permissions: ["inventory.read", "pos.sale.create", "repair.read", "user.read"],
    mode: "any",
  },
  {
    path: "/admin/bod",
    scope: "admin",
    match: "prefix",
    permissions: ["analytics.read", "audit_log.read", "inventory.read", "workflow.approve", "partner.read", "marketing.campaign.read", "marketing.lead.read", "contract.read"],
    mode: "any",
  },
  {
    path: "/staff/pos-staff",
    scope: "staff",
    match: "prefix",
    permissions: ["pos.sale.create", "pos.checkout.create"],
    mode: "any",
  },
  {
    path: "/staff/service-staff",
    scope: "staff",
    match: "prefix",
    permissions: ["repair.read"],
    mode: "any",
  },
  {
    path: "/staff/tech-staff",
    scope: "staff",
    match: "prefix",
    permissions: ["repair.read", "repair.update", "repair.part.read"],
    mode: "any",
  },
  {
    path: "/staff/warehouse-staff",
    scope: "staff",
    match: "prefix",
    permissions: ["inventory.read", "inventory.inbound.create", "inventory.outbound.create", "stocktake.read"],
    mode: "any",
  },
];

export function getRoutesByScope(scope) {
  return ROUTE_ACCESS.filter((route) => route.scope === scope);
}
