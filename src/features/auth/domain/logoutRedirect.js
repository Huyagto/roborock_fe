export function getLogoutRedirectPath(pathname) {
  const path = String(pathname || "").split("?")[0];
  if (path === "/admin" || path.startsWith("/admin/")) return "/admin";
  if (path === "/staff" || path.startsWith("/staff/")) return "/staff";
  return null;
}