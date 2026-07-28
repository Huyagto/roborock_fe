import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "./roleAccess";

export function getPostLoginPath(user, pathname, redirectPath) {
  const namespacePath = getLegacyDashboardPathForRole(getUserRoleValue(user));
  const redirectIsInternal = redirectPath.startsWith("/admin") || redirectPath.startsWith("/staff") || redirectPath.startsWith("/workbench");
  const redirectCrossesNamespace = namespacePath && (
    (redirectPath.startsWith("/admin") && namespacePath.startsWith("/staff/"))
    || (redirectPath.startsWith("/staff") && namespacePath.startsWith("/admin/"))
    || redirectPath.startsWith("/workbench")
  );
  if (redirectPath) return redirectIsInternal && redirectCrossesNamespace ? namespacePath : redirectPath;

  const isInternalLoginPath = pathname === "/admin" || pathname === "/staff" || pathname.startsWith("/admin/") || pathname.startsWith("/staff/");
  if (isInternalLoginPath && namespacePath) return namespacePath;
  return getDashboardPathForUser(user, "/");
}

export function getSafeRedirectPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "";
  if (value.startsWith("/login") || value.startsWith("/register")) return "";
  return value;
}
