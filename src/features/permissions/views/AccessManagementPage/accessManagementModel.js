export const AUDIT_PAGE_SIZE = 12;

export const STAFF_ROLE_NAMES = new Set([
  "POS_STAFF",
  "CUSTOMER_SERVICE_STAFF",
  "WAREHOUSE_STAFF",
  "TECHNICAL_STAFF",
]);

const ROLE_LABELS = {
  SYSTEM_ADMIN: "Quản trị hệ thống",
  BOD: "Ban điều hành",
  PRODUCT_MANAGER: "Quản lý sản phẩm",
  OPERATIONS_MANAGER: "Quản lý vận hành",
  STORE_SUPERVISOR: "Giám sát chi nhánh",
  POS_STAFF: "Nhân viên bán hàng",
  CUSTOMER_SERVICE_STAFF: "Chăm sóc khách hàng",
  TECHNICAL_STAFF: "Kỹ thuật viên",
  WAREHOUSE_STAFF: "Nhân viên kho",
};

const USER_STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Tạm ngưng",
  BANNED: "Đã khóa",
};

export function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatRoleLabel(roleName = "") {
  return ROLE_LABELS[roleName] || roleName
    .split("_")
    .map((chunk) => chunk.charAt(0) + chunk.slice(1).toLowerCase())
    .join(" ");
}

export function formatUserStatusLabel(status = "") {
  return USER_STATUS_LABELS[status] || status;
}

export function formatModuleLabel(moduleName = "") {
  return moduleName || "General";
}

export function filterRoles(roles, search) {
  const keyword = search.trim().toLowerCase();
  if (!keyword) return roles;
  return roles.filter((role) => [role.name, formatRoleLabel(role.name), role.roleGroupLabel, role.category]
    .filter(Boolean).join(" ").toLowerCase().includes(keyword));
}

export function filterPermissionModules(modules, search) {
  const keyword = search.trim().toLowerCase();
  if (!keyword) return modules;
  return modules.map((module) => ({
    ...module,
    permissions: module.permissions.filter((permission) => [
      permission.key,
      permission.name,
      permission.description,
      permission.actionKey,
      permission.moduleName,
    ].filter(Boolean).join(" ").toLowerCase().includes(keyword)),
  })).filter((module) => module.permissions.length);
}

export function filterUsers(users, { search, roleName, userGroup }) {
  const keyword = search.trim().toLowerCase();
  return users.filter((item) => {
    const isStaffRole = STAFF_ROLE_NAMES.has(item.role?.name);
    const matchesGroup = userGroup === "all" || (userGroup === "staff" ? isStaffRole : !isStaffRole);
    const matchesKeyword = !keyword || [item.fullName, item.email, item.role?.name]
      .filter(Boolean).join(" ").toLowerCase().includes(keyword);
    return matchesGroup && matchesKeyword && (!roleName || item.role?.name === roleName);
  });
}
