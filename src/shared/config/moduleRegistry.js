import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileText,
  Gauge,
  Headphones,
  LayoutDashboard,
  Megaphone,
  Package,
  PackageCheck,
  ReceiptText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Stethoscope,
  Truck,
  UserCheck,
  UsersRound,
  Wrench,
} from "lucide-react";

function pickModules(modules, ids) {
  const idSet = new Set(ids);
  return modules.filter((module) => idSet.has(module.id));
}

export const ADMIN_MODULES = [
  { id: "workflowCenter", label: "Trung tâm nghiệp vụ", icon: ClipboardCheck, permissions: ["stock_shortage.read", "purchase_order.read", "after_sales.read", "supplier_return.read"] },
  { id: "overview", label: "Tổng quan hệ thống", icon: LayoutDashboard, permissions: ["analytics.read"] },
  { id: "users", label: "Người dùng", icon: UsersRound, permissions: ["user.read"] },
  { id: "roles", label: "Phân quyền", icon: ShieldCheck, permissions: ["role.read"] },
  { id: "logs", label: "Nhật ký hệ thống", icon: FileText, permissions: ["audit_log.read"] },
  { id: "settings", label: "Cấu hình", icon: Settings, permissions: ["system.setting.read"] },

  { id: "products", label: "Sản phẩm", icon: Boxes, permissions: ["product.read"] },
  { id: "catalog", label: "Danh mục", icon: ClipboardList, permissions: ["category.read"] },
  { id: "hiddenProducts", label: "Sản phẩm ẩn", icon: Boxes, permissions: ["product.read"] },
  { id: "sections", label: "Nội dung trang", icon: FileText, permissions: ["page_section.read"] },

  { id: "operations", label: "Trung tâm vận hành", icon: LayoutDashboard, permissions: ["inventory.read"] },
  { id: "inventory", label: "Tồn kho tổng", icon: PackageCheck, permissions: ["inventory.read"] },
  { id: "branchInventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "stockAlerts", label: "Cảnh báo tồn", icon: ClipboardList, permissions: ["inventory.read"] },
  { id: "transferHub", label: "Cung ứng", icon: Truck, permissions: ["inventory.read"] },
  { id: "faultyOps", label: "Hàng lỗi", icon: ShieldCheck, permissions: ["inventory.read"] },
  { id: "bodProcurement", label: "Nhập hàng từ nhà cung cấp", icon: Boxes, permissions: ["inventory.read"] },
  { id: "bodFaulty", label: "Hàng lỗi điều hành", icon: ShieldCheck, permissions: ["inventory.read"] },
  { id: "approvals", label: "Phê duyệt", icon: ClipboardList, permissions: ["workflow.approve"] },

  { id: "branch", label: "Chi nhánh", icon: Building2, permissions: ["branch.read"] },
  { id: "staff", label: "Tài khoản nội bộ", icon: UsersRound, permissions: ["user.read"] },

  { id: "partners", label: "Đối tác", icon: Building2, permissions: ["partner.read"] },
  { id: "campaigns", label: "Chiến dịch", icon: Megaphone, permissions: ["marketing.campaign.read"] },
  { id: "leads", label: "Khách hàng", icon: Headphones, permissions: ["marketing.lead.read"] },
  { id: "contracts", label: "Hợp đồng", icon: FileText, permissions: ["contract.read"] },
  { id: "performance", label: "Hiệu suất", icon: Gauge, permissions: ["analytics.read"] },

  { id: "reports", label: "Báo cáo", icon: BarChart3, permissions: ["analytics.read"] },
  { id: "notifications", label: "Thông báo", icon: Bell, permissions: ["notification.read"] },
];

export const STAFF_MODULES = [
  { id: "workflowCenter", label: "Trung tâm nghiệp vụ", icon: ClipboardCheck, permissions: ["stock_shortage.read", "purchase_order.read", "after_sales.read", "supplier_return.read"] },
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, permissions: ["customer.read", "pos.sale.create", "inventory.read"] },
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "checkout", label: "Thanh toán", icon: CreditCard, permissions: ["pos.checkout.create"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["customer.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["online_order.read"] },

  { id: "tickets", label: "Phiếu hỗ trợ", icon: Headphones, permissions: ["repair.read"] },
  { id: "warranty", label: "Bảo hành", icon: ShieldCheck, permissions: ["warranty.read", "repair.read"] },
  { id: "handover", label: "Bàn giao", icon: PackageCheck, permissions: ["handover.read", "repair.update"] },

  { id: "repairs", label: "Sửa chữa", icon: Wrench, permissions: ["repair.update"] },
  { id: "diagnostics", label: "Chẩn đoán", icon: Stethoscope, permissions: ["repair.diagnose"] },
  { id: "quality", label: "Kiểm định", icon: ClipboardCheck, permissions: ["quality.read", "repair.read"] },
  { id: "settings", label: "Thiết lập kỹ thuật", icon: Settings, permissions: ["system.setting.read"] },

  { id: "inventory", label: "Tồn kho", icon: Package, permissions: ["inventory.read"] },
  { id: "outboundQueue", label: "Hàng chờ xuất", icon: PackageCheck, permissions: ["inventory.outbound.create"] },
  { id: "inboundQueue", label: "Hàng chờ nhận", icon: PackageCheck, permissions: ["inventory.inbound.create", "inventory.outbound.create"] },
  { id: "transferCreate", label: "Đề nghị bổ sung hàng", icon: Truck, permissions: ["inventory.outbound.create"] },
  { id: "transferHistory", label: "Lịch sử chuyển kho", icon: ReceiptText, permissions: ["inventory.outbound.create"] },
  { id: "stocktake", label: "Kiểm kê", icon: ClipboardList, permissions: ["stocktake.read"] },

  { id: "notifications", label: "Thông báo", icon: Bell, permissions: ["notification.read"] },
  { id: "reports", label: "Báo cáo", icon: LayoutDashboard, permissions: ["analytics.read"] },
];

export const SUPERVISOR_MODULES = [
  { id: "workflowCenter", label: "Nghiệp vụ chi nhánh", tabLabel: "Hồ sơ theo dõi", icon: ClipboardCheck, permissions: ["stock_shortage.read", "after_sales.read"], groupTabs: true },
  { id: "approvals", label: "Việc cần duyệt", icon: ClipboardList, permissions: ["workflow.approve"], hidden: true, parentId: "workflowCenter" },
  { id: "branch", label: "Tổng quan chi nhánh", tabLabel: "Chi nhánh", icon: LayoutDashboard, permissions: ["branch.read"], groupTabs: true },
  { id: "staff", label: "Nhân sự & KPI", icon: UsersRound, permissions: ["user.read"], hidden: true, parentId: "branch" },
  { id: "reports", label: "Báo cáo", icon: BarChart3, permissions: ["analytics.read"], hidden: true, parentId: "branch" },
  { id: "inventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "orders", label: "Đơn hàng", tabLabel: "Tại quầy", icon: ReceiptText, permissions: ["pos.sale.read"], groupTabs: true },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["online_order.read"], hidden: true, parentId: "orders" },
  { id: "tickets", label: "Hậu mãi", icon: Headphones, permissions: ["repair.read"] },
  { id: "notifications", label: "Thông báo", icon: Bell, permissions: ["notification.read"] },
];

export const POS_MODULES = [
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["pos.sale.create", "customer.read"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read", "pos.sale.create"] },
  { id: "warranty", label: "Đổi trả / bảo hành", icon: ShieldCheck, permissions: ["pos.sale.create", "repair.read"], hidden: true, parentId: "orders" },
  { id: "notifications", label: "Thông báo nội bộ", icon: Bell, permissions: ["notification.read"] },
];

export const PRODUCT_MANAGER_MODULES = pickModules(ADMIN_MODULES, [
  "products",
  "catalog",
  "sections",
]);

const OPERATIONS_MODULE_OVERRIDES = {
  workflowCenter: { label: "Việc cần xử lý" },
  reports: { label: "Báo cáo" },
  inventory: { label: "Tồn kho", tabLabel: "Tồn kho tổng", groupTabs: true },
  stockAlerts: { label: "Cảnh báo tồn", hidden: true, parentId: "inventory" },
  transferHub: { label: "Cung ứng" },
  faultyOps: { label: "Hàng lỗi / NCC" },
};

export const OPERATIONS_MANAGER_MODULES = pickModules(ADMIN_MODULES, [
  "workflowCenter",
  "reports",
  "inventory",
  "stockAlerts",
  "transferHub",
  "faultyOps",
  "notifications",
]).map((module) => ({ ...module, ...(OPERATIONS_MODULE_OVERRIDES[module.id] || {}) }));

export const BOD_MODULES = pickModules(ADMIN_MODULES, [
  "workflowCenter",
  "reports",
  "bodProcurement",
  "bodFaulty",
  "approvals",
  "logs",
  "notifications",
]);

export const SERVICE_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "workflowCenter",
  "customers",
  "onlineOrders",
  "tickets",
  "warranty",
  "notifications",
]).map((module) => {
  if (module.id === "workflowCenter") return { ...module, label: "Hồ sơ hậu mãi", tabLabel: "Danh sách xử lý", groupTabs: true };
  if (module.id === "warranty") return { ...module, label: "Tiếp nhận yêu cầu", hidden: true, parentId: "workflowCenter" };
  if (module.id === "tickets") return { ...module, label: "Lịch sử hỗ trợ", hidden: true, parentId: "workflowCenter" };
  return module;
});

export const TECH_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "workflowCenter",
  "quality",
  "notifications",
]).map((module) => {
  if (module.id === "workflowCenter") return { ...module, label: "Công việc hậu mãi", tabLabel: "Hàng đợi", groupTabs: true };
  if (module.id === "quality") return { ...module, label: "Lịch sử kỹ thuật", hidden: true, parentId: "workflowCenter" };
  return module;
});

export const WAREHOUSE_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "workflowCenter",
  "inventory",
  "repairs",
  "outboundQueue",
  "inboundQueue",
  "transferCreate",
  "transferHistory",
  "stocktake",
  "notifications",
]).map((module) => {
  if (module.id === "repairs") return { ...module, label: "Kho hàng lỗi", permissions: ["after_sales.receive"] };
  if (module.id === "outboundQueue") return { ...module, label: "Xuất / nhận kho", tabLabel: "Hàng chờ xuất", groupTabs: true };
  if (module.id === "inboundQueue") return { ...module, label: "Hàng chờ nhận", tabLabel: "Hàng chờ nhận", hidden: true, parentId: "outboundQueue" };
  return module;
});
