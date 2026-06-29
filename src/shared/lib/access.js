import { NAV_GROUPS } from "@/shared/config/navigation";
import { ROUTE_ACCESS } from "@/shared/config/routeAccess";

export function hasPermission(user, permission) {
  if (!permission) return true;
  return Boolean(user?.permissions?.includes(permission));
}

export function hasAnyPermission(user, permissions = []) {
  if (!permissions.length) return true;
  return permissions.some((permission) => hasPermission(user, permission));
}

export function hasAllPermissions(user, permissions = []) {
  if (!permissions.length) return true;
  return permissions.every((permission) => hasPermission(user, permission));
}

function matchesRoute(pathname, route) {
  if (!pathname || !route?.path) return false;
  if (route.match === "exact") return pathname === route.path;
  return pathname === route.path || pathname.startsWith(`${route.path}/`);
}

function hasRoutePermission(user, route) {
  const permissions = route?.permissions || [];
  if (!permissions.length) return true;
  return route.mode === "all" ? hasAllPermissions(user, permissions) : hasAnyPermission(user, permissions);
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
  const matchedRoute = [...ROUTE_ACCESS]
    .sort((left, right) => right.path.length - left.path.length)
    .find((route) => matchesRoute(pathname, route));

  if (matchedRoute) return hasRoutePermission(user, matchedRoute);

  return NAV_GROUPS.some((group) =>
    group.children.some((item) => pathname.startsWith(item.href) && hasPermission(user, item.permission)),
  );
}

export function getFirstAllowedPath(user, fallback = "/login", scope) {
  const route = ROUTE_ACCESS.find((item) => (!scope || item.scope === scope) && hasRoutePermission(user, item));
  if (route) return route.path;

  const groups = getNavigationForUser(user);
  return groups[0]?.children?.[0]?.href || fallback;
}
