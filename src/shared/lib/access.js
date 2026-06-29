import { NAV_GROUPS } from "@/shared/config/navigation";

export function hasPermission(user, permission) {
  if (!permission) return true;
  return Boolean(user?.permissions?.includes(permission));
}

export function hasAnyPermission(user, permissions = []) {
  if (!permissions.length) return true;
  return permissions.some((permission) => hasPermission(user, permission));
}

export function getNavigationForUser(user) {
  return NAV_GROUPS
    .map((group) => ({
      ...group,
      children: group.children.filter((item) => hasPermission(user, item.permission)),
    }))
    .filter((group) => group.children.length > 0);
}

export function canAccessPath(user, pathname) {
  return NAV_GROUPS.some((group) =>
    group.children.some((item) => pathname.startsWith(item.href) && hasPermission(user, item.permission)),
  );
}

export function getFirstAllowedPath(user, fallback = "/login") {
  const groups = getNavigationForUser(user);
  return groups[0]?.children?.[0]?.href || fallback;
}
