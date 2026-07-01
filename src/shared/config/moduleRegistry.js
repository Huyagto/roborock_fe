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

export const ADMIN_MODULES = [
  // System Admin
  { id: "overview", label: "Tổng quan hệ thống", icon: LayoutDashboard, permissions: ["analytics.read"] },
  { id: "users", label: "Người dùng", icon: UsersRound, permissions: ["user.read"] },
  { id: "roles", label: "Phân quyền", icon: ShieldCheck, permissions: ["role.read"] },
  { id: "logs", label: "Nhật ký hệ thống", icon: FileText, permissions: ["audit_log.read"] },
  { id: "settings", label: "Cấu hình", icon: Settings, permissions: ["system.setting.read"] },

  // Product Manager
  { id: "products", label: "Sản phẩm", icon: Boxes, permissions: ["product.read"] },
  { id: "catalog", label: "Danh mục", icon: ClipboardList, permissions: ["category.read"] },
  { id: "media", label: "Media website", icon: Megaphone, permissions: ["banner.read", "video.read", "page_section.read"] },
  { id: "sections", label: "Nội dung trang", icon: FileText, permissions: ["page_section.read"] },

  // Operations & Inventory
  { id: "operations", label: "Vận hành", icon: LayoutDashboard, permissions: ["inventory.read"] },
  { id: "inventory", label: "Đa chi nhánh", icon: PackageCheck, permissions: ["inventory.read"] },
  { id: "approvals", label: "Phê duyệt", icon: ClipboardList, permissions: ["workflow.approve"] },

  // Supervisor
  { id: "branch", label: "Chi nhánh", icon: Building2, permissions: ["branch.read"] },
  { id: "staff", label: "Nhân sự", icon: UsersRound, permissions: ["user.read"] },
  
  // HR
  { id: "employees", label: "Nhân sự", icon: UsersRound, permissions: ["user.read"] },
  { id: "attendance", label: "Chấm công", icon: ClipboardList, permissions: ["hr.attendance.read"] },
  { id: "payroll", label: "Bảng lương", icon: WalletCards, permissions: ["hr.payroll.read"] },
  { id: "recruitment", label: "Tuyển dụng", icon: BriefcaseBusiness, permissions: ["hr.recruitment.read"] },

  // BOD business modules
  { id: "partners", label: "Đối tác", icon: Building2, permissions: ["partner.read"] },
  { id: "campaigns", label: "Chiến dịch", icon: Megaphone, permissions: ["marketing.campaign.read"] },
  { id: "leads", label: "Khách hàng", icon: Headphones, permissions: ["marketing.lead.read"] },
  { id: "contracts", label: "Hợp đồng", icon: FileText, permissions: ["contract.read"] },
  { id: "performance", label: "Hiệu suất", icon: Gauge, permissions: ["analytics.read"] },
  
  // Shared
  { id: "reports", label: "Báo cáo", icon: BarChart3, permissions: ["analytics.read"] },
];

export const STAFF_MODULES = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard, permissions: ["customer.read", "pos.sale.create", "inventory.read"] },

  // POS Staff
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "checkout", label: "Thanh toán", icon: CreditCard, permissions: ["pos.checkout.create"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["customer.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["customer.read"] },
  { id: "shift", label: "Ca làm việc", icon: ClipboardCheck, permissions: ["pos.shift.read", "pos.sale.create"] },

  // Service Staff
  { id: "tickets", label: "Phiếu hỗ trợ", icon: Headphones, permissions: ["repair.read"] },
  { id: "warranty", label: "Bảo hành", icon: ShieldCheck, permissions: ["warranty.read", "repair.read"] },
  { id: "appointments", label: "Lịch hẹn", icon: ClipboardList, permissions: ["appointment.read"] },
  { id: "handover", label: "Bàn giao", icon: PackageCheck, permissions: ["handover.read"] },

  { id: "notifications", label: "Thông báo", icon: LayoutDashboard, permissions: ["customer.read", "repair.read", "pos.sale.create"] },

  // Tech Staff
  { id: "repairs", label: "Sửa chữa", icon: Wrench, permissions: ["repair.update"] },
  { id: "diagnostics", label: "Chẩn đoán", icon: Stethoscope, permissions: ["repair.diagnose"] },
  { id: "parts", label: "Linh kiện", icon: Package, permissions: ["repair.part.read"] },
  { id: "quality", label: "Kiểm định", icon: ClipboardCheck, permissions: ["quality.read"] },
  { id: "settings", label: "Thiết lập kỹ thuật", icon: Settings, permissions: ["system.setting.read"] },

  // Warehouse Staff
  { id: "inventory", label: "Tồn kho", icon: Package, permissions: ["inventory.read"] },
  { id: "inbound", label: "Nhập hàng", icon: Truck, permissions: ["inventory.inbound.create"] },
  { id: "outbound", label: "Xuất hàng", icon: PackageCheck, permissions: ["inventory.outbound.create"] },
  { id: "stocktake", label: "Kiểm kê", icon: ClipboardList, permissions: ["stocktake.read"] },
  
  // Shared
  { id: "reports", label: "Báo cáo", icon: LayoutDashboard, permissions: ["analytics.read"] },
];
