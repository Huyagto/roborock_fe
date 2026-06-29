export const API_ENDPOINTS = {
  auth: {
    loginAdmin: "/auth/login/admin",
    loginStaff: "/auth/login/staff",
    loginCustomer: "/auth/login/customer",
    register: "/auth/register",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
    events: "/auth/events",
    permissions: "/auth/permissions",
  },
  contentManagement: {
    products: "/content-management/products",
    categories: "/content-management/categories",
    banners: "/content-management/banners",
    videos: "/content-management/videos",
    pageSections: "/content-management/page-sections",
  },
  accessManagement: {
    users: "/access-management/users",
    userRole: (id) => `/access-management/users/${id}/role`,
    roles: "/access-management/roles",
    roleDetail: (id) => `/access-management/roles/${id}`,
    rolePermissions: (id) => `/access-management/roles/${id}/permissions`,
    permissions: "/access-management/permissions",
  },
};
