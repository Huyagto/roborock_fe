import { CONTENT_MODULE } from "@/shared/config/contentNavigation";

export const MODULE_NAV_GROUPS = [
  CONTENT_MODULE,
  {
    id: "access-management",
    label: "Quản lý truy cập",
    basePath: "/admin/system-admin",
    features: [
      { key: "users", label: "Người dùng", href: "/admin/system-admin", permission: "user.read" },
      { key: "roles", label: "Phân quyền", href: "/admin/system-admin", permission: "role.read" },
      { key: "permissions", label: "Permission catalog", href: "/admin/system-admin", permission: "role.read" },
    ],
  },
];

export const NAV_GROUPS = MODULE_NAV_GROUPS.map((group) => ({
  id: group.id,
  label: group.label,
  basePath: group.basePath,
  children: group.features
    .filter((feature) => feature.permission || feature.permissions?.length)
    .map((feature) => ({
      label: feature.label,
      href: feature.href || `${group.basePath}?section=${feature.key}`,
      permission: feature.permission,
      permissions: feature.permissions || [],
    })),
}));
