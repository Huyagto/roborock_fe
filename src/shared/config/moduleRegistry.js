import {
  BarChart3,
  Boxes,
  BriefcaseBusiness,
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
  WalletCards,
  Wrench,
} from "lucide-react";

function pickModules(modules, ids) {
  const idSet = new Set(ids);
  return modules.filter((module) => idSet.has(module.id));
}

export const ADMIN_MODULES = [
  { id: "overview", label: "Tổng quan hệ thống", icon: LayoutDashboard, permissions: ["analytics.read"] },
  { id: "users", label: "Người dùng", icon: UsersRound, permissions: ["user.read"] },
  { id: "roles", label: "Phân quyền", icon: ShieldCheck, permissions: ["role.read"] },
  { id: "logs", label: "Nhật ký hệ thống", icon: FileText, permissions: ["audit_log.read"] },
  { id: "settings", label: "Cấu hình", icon: Settings, permissions: ["system.setting.read"] },

  { id: "products", label: "Sản phẩm", icon: Boxes, permissions: ["product.read"] },
  { id: "catalog", label: "Danh mục", icon: ClipboardList, permissions: ["category.read"] },
  { id: "hiddenProducts", label: "Sản phẩm ẩn", icon: Boxes, permissions: ["product.read"] },
  { id: "media", label: "Media website", icon: Megaphone, permissions: ["banner.read", "video.read", "page_section.read"] },
  { id: "sections", label: "Nội dung trang", icon: FileText, permissions: ["page_section.read"] },

  { id: "operations", label: "Trung tâm vận hành", icon: LayoutDashboard, permissions: ["inventory.read"] },
  { id: "inventory", label: "Tồn kho tổng", icon: PackageCheck, permissions: ["inventory.read"] },
  { id: "branchInventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "stockAlerts", label: "Cảnh báo tồn", icon: ClipboardList, permissions: ["inventory.read"] },
  { id: "transferHub", label: "Điều phối kho", icon: Truck, permissions: ["inventory.read"] },
  { id: "procurementOps", label: "Yêu cầu nhập", icon: Boxes, permissions: ["inventory.read"] },
  { id: "faultyOps", label: "Hàng lỗi", icon: ShieldCheck, permissions: ["inventory.read"] },
  { id: "approvals", label: "Phê duyệt", icon: ClipboardList, permissions: ["workflow.approve"] },

  { id: "branch", label: "Chi nhánh", icon: Building2, permissions: ["branch.read"] },
  { id: "staff", label: "Nhân sự", icon: UsersRound, permissions: ["user.read"] },

  { id: "employees", label: "Nhân sự", icon: UsersRound, permissions: ["user.read"] },
  { id: "staffHistory", label: "Lịch sử nhân sự", icon: FileText, permissions: ["audit_log.read"] },
  { id: "attendance", label: "Chấm công", icon: ClipboardList, permissions: ["hr.attendance.read"] },
  { id: "payroll", label: "Bảng lương", icon: WalletCards, permissions: ["hr.payroll.read"] },
  { id: "recruitment", label: "Tuyển dụng", icon: BriefcaseBusiness, permissions: ["hr.recruitment.read"] },

  { id: "partners", label: "Đối tác", icon: Building2, permissions: ["partner.read"] },
  { id: "campaigns", label: "Chiến dịch", icon: Megaphone, permissions: ["marketing.campaign.read"] },
  { id: "leads", label: "Khách hàng", icon: Headphones, permissions: ["marketing.lead.read"] },
  { id: "contracts", label: "Hợp đồng", icon: FileText, permissions: ["contract.read"] },
  { id: "performance", label: "Hiệu suất", icon: Gauge, permissions: ["analytics.read"] },

  { id: "reports", label: "Báo cáo", icon: BarChart3, permissions: ["analytics.read"] },
];

export const STAFF_MODULES = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, permissions: ["customer.read", "pos.sale.create", "inventory.read"] },
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "checkout", label: "Thanh toán", icon: CreditCard, permissions: ["pos.checkout.create"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["customer.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["customer.read"] },
  { id: "shift", label: "Ca làm việc", icon: ClipboardCheck, permissions: ["shift.read", "pos.sale.create"] },

  { id: "tickets", label: "Phiếu hỗ trợ", icon: Headphones, permissions: ["repair.read"] },
  { id: "warranty", label: "Bảo hành", icon: ShieldCheck, permissions: ["warranty.read", "repair.read"] },
  { id: "appointments", label: "Lịch hẹn", icon: ClipboardList, permissions: ["appointment.read"] },
  { id: "handover", label: "Bàn giao", icon: PackageCheck, permissions: ["handover.read"] },
  { id: "notifications", label: "Thông báo", icon: LayoutDashboard, permissions: ["customer.read", "repair.read", "pos.sale.create"] },

  { id: "repairs", label: "Sửa chữa", icon: Wrench, permissions: ["repair.update"] },
  { id: "diagnostics", label: "Chẩn đoán", icon: Stethoscope, permissions: ["repair.diagnose"] },
  { id: "parts", label: "Linh kiện", icon: Package, permissions: ["repair.part.read"] },
  { id: "quality", label: "Kiểm định", icon: ClipboardCheck, permissions: ["quality.read"] },
  { id: "settings", label: "Thiết lập kỹ thuật", icon: Settings, permissions: ["system.setting.read"] },

  { id: "inventory", label: "Tồn kho", icon: Package, permissions: ["inventory.read"] },
  { id: "inbound", label: "Nhập hàng", icon: Truck, permissions: ["inventory.inbound.create"] },
  { id: "outboundQueue", label: "Yêu cầu lấy hàng", icon: PackageCheck, permissions: ["inventory.outbound.create"] },
  { id: "transferCreate", label: "Tạo chuyển kho", icon: Truck, permissions: ["inventory.outbound.create"] },
  { id: "transferHistory", label: "Lịch sử chuyển kho", icon: ReceiptText, permissions: ["inventory.outbound.create"] },
  { id: "stocktake", label: "Kiểm kê", icon: ClipboardList, permissions: ["stocktake.read"] },

  { id: "reports", label: "Báo cáo", icon: LayoutDashboard, permissions: ["analytics.read"] },
];

export const SUPERVISOR_MODULES = [
  { id: "branch", label: "Chi nhánh", icon: LayoutDashboard, permissions: ["branch.read"] },
  { id: "staff", label: "Nhân sự chi nhánh", icon: UsersRound, permissions: ["user.read"] },
  { id: "inventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["workflow.approve", "user.read"] },
  { id: "tickets", label: "Bảo hành / hỗ trợ", icon: Headphones, permissions: ["repair.read"] },
  { id: "approvals", label: "Phê duyệt chi nhánh", icon: ClipboardList, permissions: ["workflow.approve"] },
  { id: "shift", label: "Ca làm việc", icon: ClipboardCheck, permissions: ["pos.sale.create", "user.read"] },
  { id: "notifications", label: "Thông báo điều phối", icon: LayoutDashboard, permissions: ["workflow.approve", "user.read"] },
  { id: "reports", label: "Báo cáo chi nhánh", icon: BarChart3, permissions: ["analytics.read"] },
];

export const POS_MODULES = [
  { id: "overview", label: "Dashboard cá nhân", icon: LayoutDashboard, permissions: ["pos.sale.create"] },
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["pos.sale.create", "customer.read"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read", "pos.sale.create"] },
  { id: "warranty", label: "Đổi trả / bảo hành", icon: ShieldCheck, permissions: ["pos.sale.create", "repair.read"] },
  { id: "notifications", label: "Thông báo nội bộ", icon: LayoutDashboard, permissions: ["pos.sale.create"] },
];

export const PRODUCT_MANAGER_MODULES = pickModules(ADMIN_MODULES, [
  "products",
  "catalog",
  "hiddenProducts",
  "media",
  "sections",
]);

export const HR_MODULES = pickModules(ADMIN_MODULES, [
  "employees",
  "staffHistory",
  "attendance",
  "payroll",
  "recruitment",
]);

export const OPERATIONS_MANAGER_MODULES = pickModules(ADMIN_MODULES, [
  "overview",
  "reports",
  "operations",
  "inventory",
  "branchInventory",
  "stockAlerts",
  "transferHub",
  "procurementOps",
  "faultyOps",
  "approvals",
]);

export const BOD_MODULES = pickModules(ADMIN_MODULES, [
  "overview",
  "reports",
  "operations",
  "approvals",
  "partners",
  "campaigns",
  "leads",
  "contracts",
  "performance",
  "logs",
]);

export const SERVICE_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "customers",
  "onlineOrders",
  "tickets",
  "warranty",
  "notifications",
]);

export const TECH_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "warranty",
  "appointments",
  "handover",
  "repairs",
  "diagnostics",
  "parts",
  "quality",
  "notifications",
]);

export const WAREHOUSE_STAFF_MODULES = pickModules(STAFF_MODULES, [
  "inventory",
  "inbound",
  "outboundQueue",
  "transferCreate",
  "transferHistory",
  "stocktake",
  "notifications",
]);
