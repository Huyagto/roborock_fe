"use client";

import {
  BarChart3,
  Bell,
  BellDot,
  BadgePercent,
  Boxes,
  ClipboardCheck,
  ClipboardPlus,
  ClipboardList,
  CreditCard,
  Eye,
  FileText,
  Headphones,
  LayoutDashboard,
  Package,
  PackageCheck,
  Printer,
  RefreshCcw,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  UsersRound,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/login/AuthContext";
import OverviewPage from "@/features/content-management/overview/OverviewPage";
import { permissionsApi } from "@/features/permissions/api";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import hrApi from "@/features/workbench/api/hrApi";
import bodApi from "@/features/workbench/api/bodApi";
import techApi from "@/features/workbench/api/techApi";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import AppRouteLoading from "@/components/loading/AppRouteLoading";
import styles from "./RoleWorkbenchPage.module.css";

import { ADMIN_MODULES, STAFF_MODULES } from "@/shared/config/moduleRegistry";
import { hasAnyPermission } from "@/shared/lib/access";

const STAFF_BRANCH_ROLES = new Set(["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"]);
const WORKBENCH_TABLE_PAGE_SIZE = 10;
const POS_PRODUCT_PAGE_SIZE = 9;

const ROLE_MODULE_IDS = {
  "system-admin": ["users", "roles", "logs", "settings"],
  "product-manager": ["products", "catalog", "media", "sections"],
  operations: ["overview", "operations", "inventory", "approvals", "reports"],
  bod: ["overview", "operations", "inventory", "approvals", "partners", "campaigns", "leads", "contracts", "performance", "reports", "logs"],
  hr: ["employees", "attendance", "payroll", "recruitment"],
  "pos-staff": ["overview", "sales", "customers", "orders", "warranty", "notifications"],
  "service-staff": ["overview", "customers", "onlineOrders", "tickets", "warranty", "appointments", "handover", "notifications"],
  "tech-staff": ["warranty", "appointments", "handover", "repairs", "diagnostics", "parts", "quality", "settings"],
  "warehouse-staff": ["overview", "inventory", "inbound", "outbound", "stocktake"],
  supervisor: ["branch", "staff", "inventory", "orders", "onlineOrders", "tickets", "approvals", "shift", "notifications", "reports"],
};

const SUPERVISOR_MODULES = [
  { id: "branch", label: "Chi nhánh", icon: LayoutDashboard, permissions: ["branch.read"] },
  { id: "staff", label: "Nhân sự chi nhánh", icon: UsersRound, permissions: ["user.read"] },
  { id: "inventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "orders", label: "Don tai quay", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["workflow.approve", "user.read"] },
  { id: "tickets", label: "Bao hanh / ho tro", icon: Headphones, permissions: ["repair.read"] },
  { id: "approvals", label: "Phê duyệt chi nhánh", icon: ClipboardList, permissions: ["workflow.approve"] },
  { id: "shift", label: "Ca làm việc", icon: ClipboardCheck, permissions: ["pos.sale.create", "user.read"] },
  { id: "notifications", label: "Thông báo điều phối", icon: Bell, permissions: ["workflow.approve", "user.read"] },
  { id: "reports", label: "Báo cáo chi nhánh", icon: BarChart3, permissions: ["analytics.read"] },
];

const POS_MODULES = [
  { id: "overview", label: "Dashboard cá nhân", icon: LayoutDashboard, permissions: ["pos.sale.create"] },
  { id: "sales", label: "Bán hàng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "customers", label: "Khách hàng", icon: UserCheck, permissions: ["pos.sale.create", "customer.read"] },
  { id: "orders", label: "Đơn tại quầy", icon: ReceiptText, permissions: ["pos.sale.read", "pos.sale.create"] },
  { id: "warranty", label: "Đổi trả / bảo hành", icon: ShieldCheck, permissions: ["pos.sale.create", "repair.read"] },
  { id: "notifications", label: "Thông báo nội bộ", icon: Bell, permissions: ["pos.sale.create"] },
];

const POS_PROMOTION_PRESETS = {
  POS10: { code: "POS10", label: "Giảm 10%", type: "percent", value: 10, description: "Áp dụng cho đơn tại quầy từ 2 sản phẩm." },
  MEMBER5: { code: "MEMBER5", label: "Ưu đãi khách thành viên", type: "percent", value: 5, description: "Giảm nhẹ cho khách đã có hồ sơ." },
  SAVE50: { code: "SAVE50", label: "Trừ 50.000đ", type: "fixed", value: 50000, description: "Dùng cho đơn từ 1.000.000đ." },
};

function moduleBelongsToRole(module, roleScope) {
  if (!roleScope) return true;
  const allowedIds = ROLE_MODULE_IDS[roleScope];
  return !allowedIds || allowedIds.includes(module.id);
}

function money(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0));
}

function moneyInput(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits ? money(digits) : "";
}

function getProductSalePrice(product) {
  return Number(product?.pricePos || product?.priceOnline || product?.price || 0);
}

function getProductBasePrice(product) {
  const candidates = [
    product?.priceOnline,
    product?.originalPrice,
    product?.listPrice,
    product?.price,
    product?.pricePos,
  ]
    .map((value) => Number(value || 0))
    .filter(Boolean);

  return candidates.length ? Math.max(...candidates) : getProductSalePrice(product);
}

function getPromotionLabel(product) {
  return product?.promotionName || product?.promotionLabel || product?.campaignName || "";
}

function getCustomerLabel(customer) {
  return customer?.fullName || customer?.name || customer?.email || customer?.phone || "Khách lẻ";
}

function getCustomerContact(customer) {
  return [customer?.phone, customer?.email].filter(Boolean).join(" • ") || "Chưa có thông tin liên hệ";
}

function getNotificationTitle(item) {
  return item?.title || item?.subject || item?.message || "Thông báo nội bộ";
}

function getNotificationBody(item) {
  return item?.body || item?.content || item?.description || item?.message || "";
}

function getTicketTypeLabel(type) {
  switch (String(type || "").toUpperCase()) {
    case "RETURN":
      return "Đổi trả";
    case "WARRANTY":
      return "Bảo hành";
    case "ORDER_SUPPORT":
      return "Hỗ trợ đơn";
    default:
      return type || "Yêu cầu";
  }
}

function getTechClassificationLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "USER_ERROR":
      return "Lỗi người dùng";
    case "TECHNICAL_ERROR":
      return "Lỗi kỹ thuật";
    case "MANUFACTURER_ERROR":
      return "Lỗi nhà sản xuất";
    default:
      return value || "Chưa phân loại";
  }
}

function getTechRecommendationLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "REPAIR":
      return "Sửa";
    case "REPLACE":
      return "Đổi";
    case "SEND_VENDOR":
      return "Gửi NCC";
    case "WARRANTY_REJECTED":
      return "Từ chối bảo hành";
    default:
      return value || "Chưa đề xuất";
  }
}

function getUserStatusLabel(value) {
  switch (String(value || "").toUpperCase()) {
    case "ACTIVE":
      return "Đang làm việc";
    case "INACTIVE":
      return "Tạm ngưng";
    case "BANNED":
      return "Đã khóa";
    default:
      return value || "Chưa rõ";
  }
}

function parseShippingAddress(value) {
  const [name = "", phone = "", email = "", ...rest] = String(value || "")
    .split("|")
    .map((part) => part.trim());

  return {
    name,
    phone,
    email,
    address: rest.join(" | "),
  };
}

function dateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function normalizeVietnameseText(value) {
  if (!value || typeof value !== "string") return value;
  if (!/[ÃÂÆÄÅ]/.test(value)) return value;

  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return decoded || value;
  } catch {
    return value;
  }
}

function getPosOrderStatusLabel(status) {
  switch (status) {
    case "PAID":
      return "Đã thanh toán - chờ warehouse lấy hàng";
    case "COMPLETED":
      return "Warehouse đã lấy hàng";
    case "CANCELLED":
      return "Đã hủy";
    case "PENDING_PAYMENT":
      return "Chờ thanh toán";
    default:
      return status;
  }
}

function Table({ columns, rows, emptyText = "Chưa có dữ liệu." }) {
  if (!rows.length) return <div className={styles.emptyBox}>{emptyText}</div>;

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PaginationControls({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;

  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={styles.paginationBar}>
      <span>{firstItem}-{lastItem} / {totalItems}</span>
      <div className={styles.paginationActions}>
        <button type="button" onClick={() => onPageChange(1)} disabled={page === 1}>Đầu</button>
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}>Trước</button>
        <strong>{page} / {totalPages}</strong>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Sau</button>
        <button type="button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages}>Cuối</button>
      </div>
    </div>
  );
}

function MetricGrid({ overview }) {
  const metrics = [
    { label: "Chi nhánh", value: overview.branchCount || 0 },
    { label: "SKU tồn kho", value: overview.inventorySkuCount || 0 },
    { label: "Đơn vị khả dụng", value: overview.availableUnits || 0 },
    { label: "Đơn vị lỗi", value: overview.faultyUnits || 0 },
    { label: "Transfer pending", value: overview.pendingTransfers || 0 },
    { label: "Kiểm kê draft", value: overview.stocktakingDrafts || 0 },
    { label: "Ca đang mở", value: overview.openShifts || 0 },
    { label: "Đơn online trễ", value: overview.pendingOrders || 0 },
  ];

  return (
    <div className={styles.metricGrid}>
      {metrics.map((metric) => (
        <article key={metric.label} className={styles.metricCard}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
        </article>
      ))}
      <article className={styles.metricCard}>
        <span>Doanh thu POS</span>
        <strong>{money(overview.posRevenue)}</strong>
      </article>
      <article className={styles.metricCard}>
        <span>Doanh thu online</span>
        <strong>{money(overview.onlineRevenue)}</strong>
      </article>
    </div>
  );
}

export default function RoleWorkbenchPage({ role: roleScope }) {
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const router = useRouter();
  const pathname = usePathname();
  const isBranchWorkbench = pathname.startsWith("/staff/") || roleScope === "supervisor";
  const isExecutiveWorkbench = roleScope === "operations" || roleScope === "bod";
  const registry = roleScope === "supervisor" ? SUPERVISOR_MODULES : roleScope === "pos-staff" ? POS_MODULES : isBranchWorkbench ? STAFF_MODULES : ADMIN_MODULES;
  const Shell = AdminWorkbenchShell;

  const availableItems = useMemo(() => {
    return registry.filter((module) => moduleBelongsToRole(module, roleScope) && hasAnyPermission(user, module.permissions));
  }, [roleScope, user, registry]);

  const items = availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Không có chức năng", icon: null }];
  const [activeId, setActiveId] = useState(items[0].id);
  const [overview, setOverview] = useState(null);
  const [branches, setBranches] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [inventoryHistory, setInventoryHistory] = useState([]);
  const [inventoryBranchId, setInventoryBranchId] = useState("");
  const [inventoryWarehouseId, setInventoryWarehouseId] = useState("");
  const [inventoryPage, setInventoryPage] = useState(1);
  const [inventorySearch, setInventorySearch] = useState("");
  const [selectedInventoryId, setSelectedInventoryId] = useState("");
  const [transfers, setTransfers] = useState([]);
  const [stocktakings, setStocktakings] = useState([]);
  const [faultyProducts, setFaultyProducts] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [posOrders, setPosOrders] = useState([]);
  const [pickRequests, setPickRequests] = useState([]);
  const [importReceipts, setImportReceipts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [procurementRequests, setProcurementRequests] = useState([]);
  const [onlineOrders, setOnlineOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bodSummary, setBodSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [partners, setPartners] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [leads, setLeads] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [diagnostics, setDiagnostics] = useState([]);
  const [parts, setParts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [customerTickets, setCustomerTickets] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [transferForm, setTransferForm] = useState({
    fromWarehouseId: "",
    toWarehouseId: "",
    productId: "",
    quantity: "1",
    note: "",
  });
  const [shiftForm, setShiftForm] = useState({
    branchId: "",
    name: "",
  });
  const [importForm, setImportForm] = useState({
    warehouseId: "",
    supplierId: "",
    productId: "",
    quantity: "1",
    importPrice: "0",
    note: "",
  });
  const [faultyForm, setFaultyForm] = useState({
    warehouseId: "",
    productId: "",
    quantity: "1",
    reason: "",
  });
  const [stocktakingForm, setStocktakingForm] = useState({
    warehouseId: "",
    productId: "",
    systemQuantity: "0",
    actualQuantity: "0",
    note: "",
  });
  const [procurementReceiveForm, setProcurementReceiveForm] = useState({
    requestId: "",
    quantity: "1",
    importPrice: "0",
  });
  const [opsFaultyEscalation, setOpsFaultyEscalation] = useState({
    faultyProductId: "",
    note: "",
  });
  const [posSaleForm, setPosSaleForm] = useState({
    branchId: "",
    shiftId: "",
    paymentMethod: "CASH",
    note: "",
  });
  const [posCart, setPosCart] = useState([]);
  const [posSearch, setPosSearch] = useState("");
  const [posCategory, setPosCategory] = useState("all");
  const [posPage, setPosPage] = useState(1);
  const [cashReceived, setCashReceived] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedOnlineOrderId, setSelectedOnlineOrderId] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [onlineOrderSearch, setOnlineOrderSearch] = useState("");
  const [onlineOrderStatusFilter, setOnlineOrderStatusFilter] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("");
  const [lastInvoiceOrderId, setLastInvoiceOrderId] = useState("");
  const [customerForm, setCustomerForm] = useState({
    id: "",
    fullName: "",
    phone: "",
    email: "",
    loyaltyTier: "",
    note: "",
  });
  const [ticketForm, setTicketForm] = useState({
    orderId: "",
    type: "RETURN",
    reason: "",
    note: "",
  });
  const [serviceOrderForm, setServiceOrderForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddressLine: "",
    note: "",
    branchId: "",
    trackingNumber: "",
  });
  const [candidateForm, setCandidateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    position: "",
    notes: "",
  });
  const [employeeEdit, setEmployeeEdit] = useState({
    userId: "",
    fullName: "",
    email: "",
    roleId: "",
    status: "ACTIVE",
    branchIds: [],
    password: "",
  });
  const [hrUserForm, setHrUserForm] = useState({
    fullName: "",
    email: "",
    password: "",
    roleId: "",
    status: "ACTIVE",
    branchIds: [],
  });
  const [hrEmployeeBranchFilter, setHrEmployeeBranchFilter] = useState("");
  const roleOptions = useMemo(() => {
    if (roles.length) return roles;

    const map = new Map();
    users.forEach((item) => {
      if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
    });
    return [...map.values()];
  }, [roles, users]);
  const hrAssignableRoleOptions = useMemo(() => {
    return roleOptions.filter((role) => role.name !== "CUSTOMER");
  }, [roleOptions]);
  const [shiftEditId, setShiftEditId] = useState("");
  const [shiftAssignment, setShiftAssignment] = useState({
    shiftId: "",
    staffId: "",
  });
  const [branchReportNote, setBranchReportNote] = useState("");
  const [techForm, setTechForm] = useState({
    diagnosticId: "",
    faultyProductId: "",
    issue: "",
    inspectionResult: "",
    classification: "TECHNICAL_ERROR",
    recommendation: "REPAIR",
    evidenceUrls: "",
    inspectionFormCode: "",
    status: "COMPLETED",
    faultyStatus: "REPAIRING",
    escalationTarget: "STORE_SUPERVISOR",
    escalationNote: "",
  });

  useEffect(() => {
    const targetPath = getDashboardPathForUser(user, "/");
    if (targetPath && targetPath !== pathname) router.replace(targetPath);
  }, [pathname, router, user]);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const tasks = [];

        if (can("inventory.read") || can("analytics.read") || can("pos.sale.create") || can("repair.read") || can("user.read") || can("branch.read") || can("customer.read")) {
          tasks.push(workbenchApi.getOverview().then((data) => mounted && setOverview(data)));
          tasks.push(workbenchApi.listBranches().then((data) => mounted && setBranches(data || [])));
        }

        if (can("inventory.read") || can("stocktake.read") || can("workflow.approve")) {
          tasks.push(workbenchApi.listWarehouses().then((data) => mounted && setWarehouses(data || [])));
        }

        if (can("inventory.read") || can("pos.sale.create")) {
          tasks.push(workbenchApi.listInventory().then((data) => mounted && setInventory(data || [])));
        }

        if (can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create")) {
          tasks.push(workbenchApi.listInventoryHistory().then((data) => mounted && setInventoryHistory(data || [])));
        }

        if (can("inventory.read")) {
          tasks.push(workbenchApi.listTransfers().then((data) => mounted && setTransfers(data || [])));
        }

        if (can("inventory.outbound.create")) {
          tasks.push(workbenchApi.listWarehousePickRequests().then((data) => mounted && setPickRequests(data || [])));
        }

        if (can("inventory.inbound.create") || can("workflow.approve")) {
          tasks.push(workbenchApi.listImportReceipts().then((data) => {
            if (!mounted) return;
            setImportReceipts(data?.items || []);
            setSuppliers(data?.suppliers || []);
          }));
        }

        if (can("stocktake.read") || can("workflow.approve")) {
          tasks.push(workbenchApi.listStocktakings().then((data) => mounted && setStocktakings(data || [])));
        }

        if (can("inventory.inbound.create") || can("workflow.approve") || can("inventory.read")) {
          tasks.push(workbenchApi.listProcurementRequests().then((data) => mounted && setProcurementRequests(data || [])));
        }

        if (can("repair.read") || can("workflow.approve")) {
          tasks.push(workbenchApi.listFaultyProducts().then((data) => mounted && setFaultyProducts(data || [])));
        }

        if (can("pos.sale.create") || can("pos.sale.read") || can("user.read")) {
          tasks.push(workbenchApi.listShifts().then((data) => mounted && setShifts(data || [])));
        }

        if (can("pos.sale.create") || can("pos.sale.read")) {
          tasks.push(workbenchApi.listPosOrders().then((data) => mounted && setPosOrders(data || [])));
        }

        if (can("customer.read") || can("pos.sale.create")) {
          tasks.push(
            workbenchApi.listCustomers()
              .then((data) => mounted && setCustomers(data || []))
              .catch(() => mounted && setCustomers([])),
          );
        }

        if (can("customer.read") || can("user.read") || can("workflow.approve")) {
          tasks.push(workbenchApi.listOnlineOrders().then((data) => mounted && setOnlineOrders(data || [])));
        }

        if (can("repair.read") || can("pos.sale.create") || can("workflow.approve")) {
          tasks.push(
            workbenchApi.listCustomerTickets()
              .then((data) => mounted && setCustomerTickets(data || []))
              .catch(() => mounted && setCustomerTickets([])),
          );
        }

        if (can("pos.sale.create") || can("customer.read") || can("repair.read") || can("workflow.approve") || can("user.read")) {
          tasks.push(
            workbenchApi.listNotifications()
              .then((data) => mounted && setNotifications(data || []))
              .catch(() => mounted && setNotifications([])),
          );
        }

        if (can("user.read")) {
          tasks.push(permissionsApi.listUsers({ scope: "backoffice" }).then((data) => mounted && setUsers(data || [])));
        }

        if (can("role.read") || can("user.update")) {
          tasks.push(permissionsApi.listRoles().then((data) => mounted && setRoles(data || [])));
        }

        if (can("audit_log.read")) {
          tasks.push(
            permissionsApi.listAuditLogs({ limit: roleScope === "hr" ? 50 : 8, page: 1 }).then((data) => mounted && setAuditLogs(data.items || [])),
          );
        }

        if (can("hr.attendance.read")) {
          tasks.push(hrApi.getAttendance().then((data) => mounted && setAttendances(data || [])));
        }
        if (can("hr.payroll.read")) {
          tasks.push(hrApi.getPayroll().then((data) => mounted && setPayrolls(data || [])));
        }
        if (can("hr.recruitment.read")) {
          tasks.push(hrApi.getCandidates().then((data) => mounted && setCandidates(data || [])));
        }

        if (roleScope === "bod" && (can("partner.read") || can("marketing.campaign.read") || can("marketing.lead.read") || can("contract.read") || can("analytics.read"))) {
          tasks.push(bodApi.getPartners().then((data) => mounted && setPartners(data || [])));
          tasks.push(bodApi.getCampaigns().then((data) => mounted && setCampaigns(data || [])));
          tasks.push(bodApi.getLeads().then((data) => mounted && setLeads(data || [])));
          tasks.push(bodApi.getContracts().then((data) => mounted && setContracts(data || [])));
          tasks.push(bodApi.getPerformanceSummary().then((data) => mounted && setBodSummary(data || null)));
        }

        if (can("repair.read")) {
          tasks.push(techApi.getAppointments().then((data) => mounted && setAppointments(data || [])));
          tasks.push(techApi.getDiagnostics().then((data) => mounted && setDiagnostics(data || [])));
        }

        if (can("repair.part.read")) {
          tasks.push(techApi.getParts().then((data) => mounted && setParts(data || [])));
        }

        await Promise.all(tasks);
      } catch (nextError) {
        if (mounted) setError(nextError.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void loadData();
    return () => {
      mounted = false;
    };
  }, [can, roleScope]);

  useEffect(() => {
    const shouldRefreshPos = can("pos.sale.create") || can("pos.sale.read");
    const shouldRefreshPickRequests = can("inventory.outbound.create");
    if (!shouldRefreshPos && !shouldRefreshPickRequests) return undefined;

    const timer = window.setInterval(async () => {
      try {
        const tasks = [];
        if (shouldRefreshPos) {
          tasks.push(workbenchApi.listPosOrders().then((data) => setPosOrders(data || [])));
        }
        if (shouldRefreshPickRequests) {
          tasks.push(workbenchApi.listWarehousePickRequests().then((data) => setPickRequests(data || [])));
        }
        await Promise.all(tasks);
      } catch {
        // Background refresh should stay silent to avoid interrupting workbench actions.
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [can]);

  useEffect(() => {
    if (roleScope !== "warehouse-staff") return;
    if (activeId === "outbound") return;
    if (!pickRequests.length) return;
    const timer = window.setTimeout(() => setActiveId("outbound"), 0);
    return () => window.clearTimeout(timer);
  }, [activeId, pickRequests.length, roleScope]);

  useEffect(() => {
    if (!shiftForm.branchId && branches.length) {
      window.setTimeout(() => setShiftForm((current) => ({ ...current, branchId: String(branches[0].id), name: `${branches[0].name} - Ca mới` })), 0);
    }
    if (!posSaleForm.branchId && branches.length) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, branchId: String(branches[0].id) })), 0);
    }
  }, [branches, posSaleForm.branchId, shiftForm.branchId]);

  useEffect(() => {
    if (roleScope !== "hr") return;
    if (hrUserForm.roleId || !hrAssignableRoleOptions.length) return;
    window.setTimeout(() => {
      setHrUserForm((current) => ({
        ...current,
        roleId: String(hrAssignableRoleOptions[0]?.id || ""),
      }));
    }, 0);
  }, [hrAssignableRoleOptions, hrUserForm.roleId, roleScope]);

  useEffect(() => {
    if (!transferForm.fromWarehouseId && warehouses.length) {
      window.setTimeout(() => {
        setTransferForm((current) => ({
          ...current,
          fromWarehouseId: String(warehouses[0].id),
          toWarehouseId: String(warehouses[1]?.id || warehouses[0].id),
        }));
        setImportForm((current) => ({ ...current, warehouseId: String(warehouses[0].id) }));
        setFaultyForm((current) => ({ ...current, warehouseId: String(warehouses[0].id) }));
        setStocktakingForm((current) => ({ ...current, warehouseId: String(warehouses[0].id) }));
      }, 0);
    }
    if (!transferForm.productId && inventory.length) {
      window.setTimeout(() => {
        setTransferForm((current) => ({ ...current, productId: String(inventory[0].product.id) }));
        setImportForm((current) => ({ ...current, productId: String(inventory[0].product.id) }));
        setFaultyForm((current) => ({ ...current, productId: String(inventory[0].product.id) }));
        setStocktakingForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          systemQuantity: String(inventory[0].availableQuantity),
        }));
      }, 0);
    }
  }, [inventory, transferForm.fromWarehouseId, transferForm.productId, warehouses]);

  useEffect(() => {
    if (!importForm.supplierId && suppliers.length) {
      window.setTimeout(() => setImportForm((current) => ({ ...current, supplierId: String(suppliers[0].id) })), 0);
    }
  }, [importForm.supplierId, suppliers]);

  useEffect(() => {
    const firstOpenShift = shifts.find((shift) => shift.status === "OPEN");
    if (!posSaleForm.shiftId && firstOpenShift) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, shiftId: String(firstOpenShift.id), branchId: String(firstOpenShift.branch.id) })), 0);
    }
  }, [posSaleForm.shiftId, shifts]);

  const currentInventoryProducts = useMemo(() => {
    const map = new Map();
    inventory.forEach((row) => map.set(row.product.id, row.product));
    return [...map.values()];
  }, [inventory]);

  const inventoryWarehouseOptions = useMemo(() => {
    if (!inventoryBranchId) return [];
    return warehouses.filter((warehouse) => String(warehouse.branch?.id || warehouse.branchId) === String(inventoryBranchId));
  }, [inventoryBranchId, warehouses]);

  const inventoryScopeLabel = useMemo(() => {
    if (inventoryWarehouseId) {
      const warehouse = warehouses.find((item) => String(item.id) === String(inventoryWarehouseId));
      return warehouse ? `${warehouse.branch?.name || "Chi nhánh"} / ${warehouse.name}` : "Kho đã chọn";
    }
    if (inventoryBranchId) {
      return branches.find((branch) => String(branch.id) === String(inventoryBranchId))?.name || "Chi nhánh đã chọn";
    }
    return "Tổng kho toàn hệ thống";
  }, [branches, inventoryBranchId, inventoryWarehouseId, warehouses]);

  const inventorySummaryRows = useMemo(() => {
    const filteredRows = inventory.filter((row) => {
      const rowBranchId = row.warehouse?.branch?.id;
      const rowWarehouseId = row.warehouse?.id;
      const matchesBranch = !inventoryBranchId || String(rowBranchId) === String(inventoryBranchId);
      const matchesWarehouse = !inventoryWarehouseId || String(rowWarehouseId) === String(inventoryWarehouseId);
      const query = inventorySearch.trim().toLowerCase();
      const matchesSearch = !query
        || row.product?.name?.toLowerCase().includes(query)
        || row.product?.sku?.toLowerCase().includes(query);
      return matchesBranch && matchesWarehouse && matchesSearch;
    });

    const map = new Map();
    filteredRows.forEach((row) => {
      const productId = row.product?.id || row.id;
      const current = map.get(productId) || {
        id: productId,
        product: row.product,
        availableQuantity: 0,
        faultyQuantity: 0,
        branchNames: new Set(),
        updatedAt: row.updatedAt,
      };

      current.availableQuantity += Number(row.availableQuantity || 0);
      current.faultyQuantity += Number(row.faultyQuantity || 0);
      if (row.warehouse?.branch?.name) current.branchNames.add(row.warehouse.branch.name);
      if (new Date(row.updatedAt) > new Date(current.updatedAt)) current.updatedAt = row.updatedAt;
      map.set(productId, current);
    });

    return [...map.values()].map((row) => {
      const branchNames = [...row.branchNames];
      return {
        ...row,
        scope: inventoryWarehouseId || inventoryBranchId
          ? inventoryScopeLabel
          : branchNames.length > 1
            ? `Toàn hệ thống (${branchNames.length} chi nhánh)`
            : branchNames[0] || "Toàn hệ thống",
      };
    });
  }, [inventory, inventoryBranchId, inventoryScopeLabel, inventorySearch, inventoryWarehouseId]);

  const inventoryTotalPages = Math.max(1, Math.ceil(inventorySummaryRows.length / WORKBENCH_TABLE_PAGE_SIZE));
  const safeInventoryPage = Math.min(inventoryPage, inventoryTotalPages);
  const pagedInventoryRows = useMemo(() => {
    const start = (safeInventoryPage - 1) * WORKBENCH_TABLE_PAGE_SIZE;
    return inventorySummaryRows.slice(start, start + WORKBENCH_TABLE_PAGE_SIZE);
  }, [inventorySummaryRows, safeInventoryPage]);

  const selectedInventoryRow = useMemo(() => {
    return inventorySummaryRows.find((row) => String(row.id) === String(selectedInventoryId))
      || pagedInventoryRows[0]
      || null;
  }, [inventorySummaryRows, pagedInventoryRows, selectedInventoryId]);

  const lowStockRows = useMemo(() => {
    return inventorySummaryRows
      .filter((row) => Number(row.availableQuantity || 0) <= 5)
      .sort((a, b) => Number(a.availableQuantity || 0) - Number(b.availableQuantity || 0));
  }, [inventorySummaryRows]);

  const inventoryHistoryRows = useMemo(() => {
    return inventoryHistory.filter((row) => {
      if (inventoryWarehouseId && String(row.warehouse?.id) !== String(inventoryWarehouseId)) return false;
      if (selectedInventoryRow && String(row.product?.id) !== String(selectedInventoryRow.product?.id)) return false;
      return true;
    });
  }, [inventoryHistory, inventoryWarehouseId, selectedInventoryRow]);

  const approvedProcurementRows = useMemo(() => {
    return procurementRequests.filter((item) => item.status === "BOD_APPROVED");
  }, [procurementRequests]);

  const scopedUsers = useMemo(() => {
    if (roleScope !== "supervisor") return users;

    const assignedBranchIds = new Set(branches.map((branch) => Number(branch.id)));
    if (!assignedBranchIds.size) return [];

    return users.filter((item) => {
      const itemBranches = item.branches || item.assignedBranches || [];
      return itemBranches.some((branch) => assignedBranchIds.has(Number(branch.id || branch.branchId)));
    });
  }, [branches, roleScope, users]);

  const hrVisibleUsers = useMemo(() => {
    if (roleScope !== "hr") return scopedUsers;
    if (!hrEmployeeBranchFilter) return scopedUsers;
    return scopedUsers.filter((item) => (
      (item.branches || []).some((branch) => String(branch.id || branch.branchId) === String(hrEmployeeBranchFilter))
    ));
  }, [hrEmployeeBranchFilter, roleScope, scopedUsers]);

  function startEmployeeEdit(employee) {
    setEmployeeEdit({
      userId: employee?.id ? String(employee.id) : "",
      fullName: employee?.fullName || "",
      email: employee?.email || "",
      roleId: employee?.role?.id ? String(employee.role.id) : "",
      status: employee?.status || "ACTIVE",
      branchIds: employee?.branches?.map((branch) => Number(branch.id)) || [],
      password: "",
    });
  }

  function cancelEmployeeEdit() {
    setEmployeeEdit({
      userId: "",
      fullName: "",
      email: "",
      roleId: "",
      status: "ACTIVE",
      branchIds: [],
      password: "",
    });
  }

  function toggleEmployeeBranch(branchId) {
    setEmployeeEdit((current) => {
      const numericBranchId = Number(branchId);
      const exists = current.branchIds.includes(numericBranchId);
      return {
        ...current,
        branchIds: exists
          ? current.branchIds.filter((item) => item !== numericBranchId)
          : [...current.branchIds, numericBranchId],
      };
    });
  }

  const posCartSubtotal = useMemo(() => {
    return posCart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  }, [posCart]);

  function updateCashReceived(value) {
    setCashReceived(String(value || "").replace(/\D/g, ""));
  }

  const hrShiftStaffOptions = useMemo(() => {
    if (roleScope !== "hr") return [];
    return users.filter((item) => ["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"].includes(String(item.role?.name || "")));
  }, [roleScope, users]);

  const hrAuditRows = useMemo(() => {
    if (roleScope !== "hr") return auditLogs;
    return auditLogs.filter((item) => (
      item.module === "access-management"
      || item.module === "workbench"
      || String(item.action || "").startsWith("user.")
      || String(item.action || "").startsWith("shift.")
    ));
  }, [auditLogs, roleScope]);

  const posScopedInventory = useMemo(() => {
    const branchId = String(posSaleForm.branchId || branches[0]?.id || "");
    if (!branchId) return inventory;
    return inventory.filter((row) => String(row.warehouse?.branch?.id || row.warehouse?.branchId) === branchId);
  }, [branches, inventory, posSaleForm.branchId]);

  const posInventoryRows = useMemo(() => {
    const map = new Map();

    posScopedInventory.forEach((row) => {
      const product = row.product || {};
      const productId = product.id || row.id;
      const current = map.get(productId) || {
        id: productId,
        product,
        availableQuantity: 0,
        faultyQuantity: 0,
        warehouses: [],
        updatedAt: row.updatedAt,
      };

      current.availableQuantity += Number(row.availableQuantity || 0);
      current.faultyQuantity += Number(row.faultyQuantity || 0);
      current.warehouses.push(row.warehouse?.name || row.warehouse?.code || "Kho chi nhánh");
      if (new Date(row.updatedAt) > new Date(current.updatedAt)) current.updatedAt = row.updatedAt;
      map.set(productId, current);
    });

    return [...map.values()];
  }, [posScopedInventory]);

  const posCategories = useMemo(() => {
    const map = new Map();
    posInventoryRows.forEach((row) => {
      const categoryName = row.product?.category?.name || row.product?.categoryName || "Khác";
      map.set(categoryName, (map.get(categoryName) || 0) + 1);
    });
    return [...map.entries()].map(([name, count]) => ({ name, count }));
  }, [posInventoryRows]);

  const filteredPosInventory = useMemo(() => {
    const query = posSearch.trim().toLowerCase();
    return posInventoryRows.filter((row) => {
      const product = row.product || {};
      const categoryName = product.category?.name || product.categoryName || "Khác";
      const matchesCategory = posCategory === "all" || categoryName === posCategory;
      const matchesSearch = !query
        || product.name?.toLowerCase().includes(query)
        || product.sku?.toLowerCase().includes(query)
        || getPromotionLabel(product).toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [posCategory, posInventoryRows, posSearch]);

  const posTotalPages = Math.max(1, Math.ceil(filteredPosInventory.length / POS_PRODUCT_PAGE_SIZE));
  const safePosPage = Math.min(posPage, posTotalPages);
  const pagedPosInventory = useMemo(() => {
    const start = (safePosPage - 1) * POS_PRODUCT_PAGE_SIZE;
    return filteredPosInventory.slice(start, start + POS_PRODUCT_PAGE_SIZE);
  }, [filteredPosInventory, safePosPage]);

  const pendingPosPickOrders = useMemo(() => {
    return posOrders.filter((order) => order.status === "PAID");
  }, [posOrders]);

  const completedPosPickOrders = useMemo(() => {
    return posOrders.filter((order) => order.status === "COMPLETED").slice(0, 6);
  }, [posOrders]);

  const selectedCustomer = useMemo(() => {
    return customers.find((item) => String(item.id) === String(selectedCustomerId)) || null;
  }, [customers, selectedCustomerId]);

  const selectedProductRow = useMemo(() => {
    if (!selectedProductId) return filteredPosInventory[0] || null;
    return filteredPosInventory.find((item) => String(item.id) === String(selectedProductId))
      || posInventoryRows.find((item) => String(item.id) === String(selectedProductId))
      || null;
  }, [filteredPosInventory, posInventoryRows, selectedProductId]);

  const normalizedPromoCode = promoCode.trim().toUpperCase();
  const appliedPromotion = POS_PROMOTION_PRESETS[normalizedPromoCode] || null;
  const promoDiscount = useMemo(() => {
    if (!appliedPromotion) return 0;
    if (appliedPromotion.code === "POS10" && posCart.length < 2) return 0;
    if (appliedPromotion.code === "SAVE50" && posCartSubtotal < 1000000) return 0;
    if (appliedPromotion.type === "percent") {
      return Math.round((posCartSubtotal * appliedPromotion.value) / 100);
    }
    return Math.min(posCartSubtotal, Number(appliedPromotion.value || 0));
  }, [appliedPromotion, posCart.length, posCartSubtotal]);
  const posCartTotal = Math.max(0, posCartSubtotal - promoDiscount);
  const cashChange = Math.max(0, Number(cashReceived || 0) - posCartTotal);
  const cashShortage = Math.max(0, posCartTotal - Number(cashReceived || 0));

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) => (
      getCustomerLabel(customer).toLowerCase().includes(query)
      || String(customer.phone || "").toLowerCase().includes(query)
      || String(customer.email || "").toLowerCase().includes(query)
    ));
  }, [customerSearch, customers]);

  const myPosOrders = useMemo(() => {
    const myId = String(user?.id || "");
    const myEmail = String(user?.email || "").toLowerCase();

    const filtered = posOrders.filter((order) => {
      const staffId = String(order.staff?.id || order.staffId || "");
      const staffEmail = String(order.staff?.email || order.staffEmail || "").toLowerCase();
      if (!myId && !myEmail) return true;
      return (myId && staffId === myId) || (myEmail && staffEmail === myEmail);
    });

    return filtered.length ? filtered : posOrders;
  }, [posOrders, user?.email, user?.id]);

  const filteredMyPosOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    if (!query) return myPosOrders;
    return myPosOrders.filter((order) => {
      const customerName = getCustomerLabel(order.customer);
      return (
        String(order.id).includes(query)
        || customerName.toLowerCase().includes(query)
        || (order.items || []).some((item) => item.product?.name?.toLowerCase().includes(query) || item.product?.sku?.toLowerCase().includes(query))
      );
    });
  }, [myPosOrders, orderSearch]);

  const selectedOrder = useMemo(() => {
    return filteredMyPosOrders.find((item) => String(item.id) === String(selectedOrderId))
      || myPosOrders.find((item) => String(item.id) === String(selectedOrderId))
      || filteredMyPosOrders[0]
      || null;
  }, [filteredMyPosOrders, myPosOrders, selectedOrderId]);

  const filteredOnlineOrders = useMemo(() => {
    const query = onlineOrderSearch.trim().toLowerCase();
    return onlineOrders.filter((order) => {
      if (onlineOrderStatusFilter && order.status !== onlineOrderStatusFilter) return false;
      if (!query) return true;
      const customerName = getCustomerLabel(order.customer).toLowerCase();
      const customerPhone = String(order.customer?.phone || "").toLowerCase();
      const shippingAddress = String(order.shippingAddress || "").toLowerCase();
      return (
        String(order.id).includes(query)
        || customerName.includes(query)
        || customerPhone.includes(query)
        || shippingAddress.includes(query)
        || (order.items || []).some((item) => item.product?.name?.toLowerCase().includes(query) || item.product?.sku?.toLowerCase().includes(query))
      );
    });
  }, [onlineOrderSearch, onlineOrderStatusFilter, onlineOrders]);

  const selectedOnlineOrder = useMemo(() => {
    return filteredOnlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
      || onlineOrders.find((item) => String(item.id) === String(selectedOnlineOrderId))
      || filteredOnlineOrders[0]
      || null;
  }, [filteredOnlineOrders, onlineOrders, selectedOnlineOrderId]);

  useEffect(() => {
    if (!selectedProductId && filteredPosInventory.length) {
      window.setTimeout(() => setSelectedProductId(String(filteredPosInventory[0].id)), 0);
    }
  }, [filteredPosInventory, selectedProductId]);

  useEffect(() => {
    if (!selectedInventoryId && inventorySummaryRows.length) {
      window.setTimeout(() => setSelectedInventoryId(String(inventorySummaryRows[0].id)), 0);
    }
  }, [inventorySummaryRows, selectedInventoryId]);

  useEffect(() => {
    if (!selectedOrderId && myPosOrders.length) {
      window.setTimeout(() => {
        setSelectedOrderId(String(myPosOrders[0].id));
        setTicketForm((current) => ({ ...current, orderId: String(myPosOrders[0].id) }));
      }, 0);
    }
  }, [myPosOrders, selectedOrderId]);

  const supervisorShiftStaffOptions = useMemo(() => {
    if (roleScope !== "supervisor") return [];
    return scopedUsers.filter((item) => ["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF"].includes(String(item.role?.name || "")));
  }, [roleScope, scopedUsers]);
  useEffect(() => {
    if (roleScope !== "supervisor") return;
    if (!shiftAssignment.shiftId && shifts.length) {
      window.setTimeout(() => setShiftAssignment((current) => ({ ...current, shiftId: String(shifts[0].id) })), 0);
    }
    if (!shiftAssignment.staffId && supervisorShiftStaffOptions.length) {
      window.setTimeout(() => setShiftAssignment((current) => ({ ...current, staffId: String(supervisorShiftStaffOptions[0].id) })), 0);
    }
  }, [roleScope, shiftAssignment.shiftId, shiftAssignment.staffId, shifts, supervisorShiftStaffOptions]);
const syncServiceOrderForm = useCallback((order) => {
  if (!order) return;

  const shipping = parseShippingAddress(order.shippingAddress);

  setSelectedOnlineOrderId(String(order.id));

  setServiceOrderForm({
    customerName: shipping.name || order.customer?.fullName || "",
    customerPhone: shipping.phone || order.customer?.phone || "",
    customerEmail: shipping.email || order.customer?.email || "",
    shippingAddressLine: shipping.address || "",
    note: order.note || "",
    branchId: String(order.branch?.id || branches[0]?.id || ""),
    trackingNumber: order.trackingNumber || "",
  });

  setTicketForm((current) => ({
    ...current,
    orderId: String(order.id),
  }));
}, [branches]);

  useEffect(() => {
    if (!selectedOnlineOrderId && filteredOnlineOrders.length) {
      window.setTimeout(() => syncServiceOrderForm(filteredOnlineOrders[0]), 0);
    }
  }, [filteredOnlineOrders, selectedOnlineOrderId, syncServiceOrderForm]);

  const posSaleHistoryRows = useMemo(() => {
    return myPosOrders.map((order) => {
      const items = order.items || [];
      const totalQuantity = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      const serverTotal = Number(order.totalAmount || 0);
      const calculatedTotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
      const totalAmount = serverTotal || calculatedTotal;

      return {
        id: order.id,
        orderId: order.id,
        createdAt: order.createdAt,
        status: order.status,
        staff: order.staff || { fullName: "-" },
        branchName: order.branch?.name || "-",
        customerName: getCustomerLabel(order.customer),
        paymentMethod: order.paymentMethod || order.payment?.method || "-",
        totalQuantity,
        totalAmount,
        itemsSummary: items.slice(0, 2).map((item) => item.product?.name || "-").join(", "),
      };
    });
  }, [myPosOrders]);

  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((item) => !item.readAt && item.status !== "READ" && item.isRead !== true).length;
  }, [notifications]);

  const returnWarrantyRows = useMemo(() => {
    return customerTickets.filter((ticket) => ["RETURN", "WARRANTY"].includes(String(ticket.type || "").toUpperCase()));
  }, [customerTickets]);

  const latestDiagnosticByFaultyId = useMemo(() => {
    return diagnostics.reduce((accumulator, diagnostic) => {
      const key = String(diagnostic.faultyProductId || diagnostic.faultyProduct?.id || "");
      if (!key || accumulator[key]) return accumulator;
      accumulator[key] = diagnostic;
      return accumulator;
    }, {});
  }, [diagnostics]);

  const techFaultyRows = useMemo(() => {
    return faultyProducts.map((item) => ({
      ...item,
      latestDiagnostic: latestDiagnosticByFaultyId[String(item.id)] || null,
    }));
  }, [faultyProducts, latestDiagnosticByFaultyId]);

  const techWarrantyTickets = useMemo(() => {
    return returnWarrantyRows.filter((ticket) => ["ESCALATED_TO_TECH", "TECH_REVIEWING", "WAITING_CUSTOMER", "RESOLVED", "CLOSED", "OPEN", "SERVICE_REVIEWING"].includes(ticket.status));
  }, [returnWarrantyRows]);

  const techHistoryRows = useMemo(() => {
    return techFaultyRows
      .filter((item) => item.latestDiagnostic || item.status !== "PENDING")
      .map((item) => ({
        id: item.id,
        productName: item.product?.name || "-",
        sku: item.product?.sku || "-",
        branchName: item.warehouse?.branch?.name || "-",
        faultyStatus: item.status,
        classification: item.latestDiagnostic?.classification || "",
        recommendation: item.latestDiagnostic?.recommendation || "",
        inspectedAt: item.latestDiagnostic?.createdAt || item.resolvedAt || item.createdAt,
        inspectionFormCode: item.latestDiagnostic?.inspectionFormCode || "",
      }));
  }, [techFaultyRows]);

  const techFaultyReportRows = useMemo(() => {
    const grouped = techFaultyRows.reduce((accumulator, item) => {
      const key = String(item.product?.id || item.id);
      if (!accumulator[key]) {
        accumulator[key] = {
          id: key,
          productName: item.product?.name || "-",
          sku: item.product?.sku || "-",
          totalCases: 0,
          pendingCases: 0,
          resolvedCases: 0,
          userErrorCount: 0,
          technicalErrorCount: 0,
          manufacturerErrorCount: 0,
        };
      }

      accumulator[key].totalCases += Number(item.quantity || 1);
      if (item.status === "RESOLVED") {
        accumulator[key].resolvedCases += Number(item.quantity || 1);
      } else {
        accumulator[key].pendingCases += Number(item.quantity || 1);
      }

      switch (String(item.latestDiagnostic?.classification || "").toUpperCase()) {
        case "USER_ERROR":
          accumulator[key].userErrorCount += Number(item.quantity || 1);
          break;
        case "TECHNICAL_ERROR":
          accumulator[key].technicalErrorCount += Number(item.quantity || 1);
          break;
        case "MANUFACTURER_ERROR":
          accumulator[key].manufacturerErrorCount += Number(item.quantity || 1);
          break;
        default:
          break;
      }

      return accumulator;
    }, {});

    return Object.values(grouped).sort((left, right) => right.totalCases - left.totalCases);
  }, [techFaultyRows]);

  const branchPosOrders = useMemo(() => {
    return roleScope === "supervisor" ? posOrders : myPosOrders;
  }, [myPosOrders, posOrders, roleScope]);

  const supervisorOrderStatusRows = useMemo(() => {
    if (roleScope !== "supervisor") return [];

    const counters = {};
    [...posOrders, ...onlineOrders].forEach((item) => {
      const key = String(item.status || "UNKNOWN");
      counters[key] = (counters[key] || 0) + 1;
    });

    return Object.entries(counters).map(([status, count]) => ({
      id: status,
      status,
      count,
    }));
  }, [onlineOrders, posOrders, roleScope]);

  const supervisorEmployeeSalesRows = useMemo(() => {
    if (roleScope !== "supervisor") return [];

    const rows = {};
    posOrders.forEach((order) => {
      const staffId = String(order.staff?.id || "unknown");
      if (!rows[staffId]) {
        rows[staffId] = {
          id: staffId,
          staffName: order.staff?.fullName || "Chưa rõ",
          totalOrders: 0,
          totalRevenue: 0,
          paidOrders: 0,
          pendingOrders: 0,
        };
      }

      rows[staffId].totalOrders += 1;
      rows[staffId].totalRevenue += Number(order.totalAmount || 0);
      if (order.status === "PENDING_PAYMENT") {
        rows[staffId].pendingOrders += 1;
      }
      if (["PAID", "COMPLETED"].includes(order.status)) {
        rows[staffId].paidOrders += 1;
      }
    });

    return Object.values(rows).sort((left, right) => right.totalRevenue - left.totalRevenue);
  }, [posOrders, roleScope]);


  const pendingStocktakingApprovals = useMemo(() => {
    return stocktakings.filter((item) => item.status === "SUBMITTED");
  }, [stocktakings]);

  const supervisorTransferRows = useMemo(() => {
    if (roleScope !== "supervisor") return transfers;
    return transfers;
  }, [roleScope, transfers]);

  const operationsOrderStatusRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];

    const counters = {};
    [...posOrders, ...onlineOrders].forEach((item) => {
      const key = String(item.status || "UNKNOWN");
      counters[key] = (counters[key] || 0) + 1;
    });

    return Object.entries(counters)
      .map(([status, count]) => ({ id: status, status, count }))
      .sort((left, right) => right.count - left.count);
  }, [isExecutiveWorkbench, onlineOrders, posOrders]);

  const operationsBranchRevenueRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];

    const rows = new Map();
    branches.forEach((branch) => {
      rows.set(String(branch.id), {
        id: String(branch.id),
        branchName: branch.name,
        posRevenue: 0,
        onlineRevenue: 0,
        totalRevenue: 0,
        posOrders: 0,
        onlineOrders: 0,
        totalOrders: 0,
        avgOrderValue: 0,
      });
    });

    const ensureRow = (branch) => {
      const key = String(branch?.id || "unknown");
      if (!rows.has(key)) {
        rows.set(key, {
          id: key,
          branchName: branch?.name || "Chưa gắn chi nhánh",
          posRevenue: 0,
          onlineRevenue: 0,
          totalRevenue: 0,
          posOrders: 0,
          onlineOrders: 0,
          totalOrders: 0,
          avgOrderValue: 0,
        });
      }
      return rows.get(key);
    };

    posOrders.forEach((order) => {
      const row = ensureRow(order.branch);
      row.posOrders += 1;
      row.totalOrders += 1;
      row.posRevenue += Number(order.totalAmount || 0);
      row.totalRevenue += Number(order.totalAmount || 0);
    });

    onlineOrders.forEach((order) => {
      const row = ensureRow(order.branch);
      row.onlineOrders += 1;
      row.totalOrders += 1;
      row.onlineRevenue += Number(order.totalAmount || 0);
      row.totalRevenue += Number(order.totalAmount || 0);
    });

    return [...rows.values()]
      .map((row) => ({
        ...row,
        avgOrderValue: row.totalOrders ? Math.round(row.totalRevenue / row.totalOrders) : 0,
      }))
      .sort((left, right) => right.totalRevenue - left.totalRevenue);
  }, [branches, isExecutiveWorkbench, onlineOrders, posOrders]);

  const operationsBranchInventoryRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];

    const rows = new Map();
    inventory.forEach((item) => {
      const branch = item.warehouse?.branch;
      const key = String(branch?.id || "unknown");
      const current = rows.get(key) || {
        id: key,
        branchName: branch?.name || "Chưa gắn chi nhánh",
        skuCount: 0,
        warehouseCount: 0,
        availableQuantity: 0,
        faultyQuantity: 0,
        updatedAt: item.updatedAt,
        warehouseIds: new Set(),
        productIds: new Set(),
      };

      current.availableQuantity += Number(item.availableQuantity || 0);
      current.faultyQuantity += Number(item.faultyQuantity || 0);
      if (item.warehouse?.id) current.warehouseIds.add(item.warehouse.id);
      if (item.product?.id) current.productIds.add(item.product.id);
      if (new Date(item.updatedAt) > new Date(current.updatedAt)) current.updatedAt = item.updatedAt;
      rows.set(key, current);
    });

    return [...rows.values()]
      .map((row) => ({
        ...row,
        warehouseCount: row.warehouseIds.size,
        skuCount: row.productIds.size,
      }))
      .sort((left, right) => right.availableQuantity - left.availableQuantity);
  }, [inventory, isExecutiveWorkbench]);

  const operationsSlowMovingRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];

    const now = Date.now();
    return inventorySummaryRows
      .filter((row) => {
        const days = Math.floor((now - new Date(row.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
        return Number(row.availableQuantity || 0) > 0 && days >= 45;
      })
      .map((row) => ({
        ...row,
        agingDays: Math.floor((now - new Date(row.updatedAt).getTime()) / (1000 * 60 * 60 * 24)),
      }))
      .sort((left, right) => right.agingDays - left.agingDays);
  }, [inventorySummaryRows, isExecutiveWorkbench]);

  const operationsTransferAvailabilityRows = useMemo(() => {
    if (!isExecutiveWorkbench || !transferForm.productId) return [];

    const rows = new Map();
    inventory
      .filter((item) => String(item.product?.id) === String(transferForm.productId))
      .forEach((item) => {
        const branch = item.warehouse?.branch;
        const key = String(branch?.id || "unknown");
        const current = rows.get(key) || {
          id: key,
          branchName: branch?.name || "Chưa gắn chi nhánh",
          availableQuantity: 0,
          faultyQuantity: 0,
          warehouses: new Set(),
        };
        current.availableQuantity += Number(item.availableQuantity || 0);
        current.faultyQuantity += Number(item.faultyQuantity || 0);
        if (item.warehouse?.name) current.warehouses.add(item.warehouse.name);
        rows.set(key, current);
      });

    return [...rows.values()]
      .map((row) => ({ ...row, warehouses: [...row.warehouses].join(", ") }))
      .sort((left, right) => right.availableQuantity - left.availableQuantity);
  }, [inventory, isExecutiveWorkbench, transferForm.productId]);

  const operationsProcurementRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];
    return procurementRequests
      .filter((item) => !["COMPLETED", "REJECTED", "CANCELLED"].includes(String(item.status || "")))
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }, [isExecutiveWorkbench, procurementRequests]);

  const operationsFaultyRows = useMemo(() => {
    if (!isExecutiveWorkbench) return [];
    return faultyProducts
      .slice()
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  }, [faultyProducts, isExecutiveWorkbench]);

  const filteredServiceTickets = useMemo(() => {
    return customerTickets.filter((ticket) => {
      if (ticketStatusFilter && ticket.status !== ticketStatusFilter) return false;
      return true;
    });
  }, [customerTickets, ticketStatusFilter]);

  const selectedOnlineOrderHistory = useMemo(() => {
    if (!selectedOnlineOrder) return [];
    return filteredServiceTickets.filter((ticket) => (
      String(ticket.order?.id || ticket.orderId || "") === String(selectedOnlineOrder.id)
      || String(ticket.customer?.id || ticket.customerId || "") === String(selectedOnlineOrder.customer?.id || "")
    ));
  }, [filteredServiceTickets, selectedOnlineOrder]);



  function addProductToCart(productRow) {
    const product = productRow?.product || productRow;
    const maxQuantity = Number(productRow?.availableQuantity || product?.availableQuantity || 0);
    setPosCart((current) => {
      const existed = current.find((item) => item.productId === product.id);
      if (existed) {
        return current.map((item) => (
          item.productId === product.id
            ? { ...item, quantity: maxQuantity ? Math.min(item.quantity + 1, maxQuantity) : item.quantity + 1 }
            : item
        ));
      }
      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          imageSrc: product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url || "",
          price: getProductSalePrice(product),
          basePrice: getProductBasePrice(product),
          promotionLabel: getPromotionLabel(product),
          availableQuantity: maxQuantity,
          quantity: 1,
        },
      ];
    });
  }

  function updateCartQuantity(productId, quantity) {
    const nextQuantity = Number(quantity);
    const stockLimit = posInventoryRows.find((item) => Number(item.product?.id || item.id) === Number(productId))?.availableQuantity || 0;
    setPosCart((current) => current
      .map((item) => item.productId === productId ? { ...item, quantity: Math.min(nextQuantity, stockLimit || nextQuantity) } : item)
      .filter((item) => item.quantity > 0));
  }

  function applyPromoCode() {
    const nextCode = promoInput.trim().toUpperCase();
    if (!nextCode) {
      setPromoCode("");
      setMessage("Đã gỡ mã giảm giá.");
      return;
    }
    if (!POS_PROMOTION_PRESETS[nextCode]) {
      setError("Mã giảm giá không hợp lệ cho POS.");
      return;
    }
    setPromoCode(nextCode);
    setMessage(`Đã áp dụng ${POS_PROMOTION_PRESETS[nextCode].label}.`);
    setError("");
  }

  function startCustomerCreate() {
    setSelectedCustomerId("");
    setCustomerForm({
      id: "",
      fullName: "",
      phone: "",
      email: "",
      loyaltyTier: "",
      note: "",
    });
  }

  function startCustomerEdit(customer) {
    setCustomerForm({
      id: String(customer?.id || ""),
      fullName: customer?.fullName || customer?.name || "",
      phone: customer?.phone || "",
      email: customer?.email || "",
      loyaltyTier: customer?.loyaltyTier || customer?.tier || "",
      note: customer?.note || "",
    });
  }

  async function submitCustomerForm() {
    if (!customerForm.fullName.trim()) {
      setError("Vui lòng nhập tên khách hàng.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const payload = {
        fullName: customerForm.fullName.trim(),
        phone: customerForm.phone.trim(),
        email: customerForm.email.trim(),
        loyaltyTier: customerForm.loyaltyTier.trim(),
        note: customerForm.note.trim(),
      };

      if (customerForm.id) {
        const updated = await workbenchApi.updateCustomer(customerForm.id, payload);
        setCustomers((current) => current.map((item) => (String(item.id) === String(updated.id) ? updated : item)));
        setSelectedCustomerId(String(updated.id));
        setMessage("Đã cập nhật thông tin khách hàng.");
      } else {
        const created = await workbenchApi.createCustomer(payload);
        setCustomers((current) => [created, ...current]);
        setSelectedCustomerId(String(created.id));
        setMessage("Đã tạo khách hàng mới cho đơn POS.");
      }
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitTransfer() {
    if (!can("inventory.outbound.create") && roleScope !== "supervisor") return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createTransfer({
        fromWarehouseId: Number(transferForm.fromWarehouseId),
        toWarehouseId: Number(transferForm.toWarehouseId),
        note: transferForm.note,
        items: [
          {
            productId: Number(transferForm.productId),
            quantity: Number(transferForm.quantity),
          },
        ],
      });
      setTransfers((current) => [created, ...current]);
      setMessage("Đã tạo yêu cầu chuyển kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateTransferStatus(id, status) {
    if (!can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateTransferStatus(id, { status });
      setTransfers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật transfer.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitImportReceipt() {
    if (!can("inventory.inbound.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createImportReceipt({
        warehouseId: Number(importForm.warehouseId),
        supplierId: Number(importForm.supplierId),
        note: importForm.note,
        items: [{
          productId: Number(importForm.productId),
          quantity: Number(importForm.quantity),
          importPrice: Number(importForm.importPrice),
        }],
      });
      setImportReceipts((current) => [created, ...current]);
      setMessage("Đã tạo phiếu nhập kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktaking() {
    if (!can("stocktake.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createStocktaking({
        warehouseId: Number(stocktakingForm.warehouseId),
        note: stocktakingForm.note,
        items: [{
          productId: Number(stocktakingForm.productId),
          systemQuantity: Number(stocktakingForm.systemQuantity),
          actualQuantity: Number(stocktakingForm.actualQuantity),
        }],
      });
      setStocktakings((current) => [created, ...current]);
      setMessage("Đã tạo đợt kiểm kê.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitFaultyProduct() {
    if (!can("repair.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createFaultyProduct({
        warehouseId: Number(faultyForm.warehouseId),
        productId: Number(faultyForm.productId),
        quantity: Number(faultyForm.quantity),
        reason: faultyForm.reason,
      });
      setFaultyProducts((current) => [created, ...current]);
      setMessage("Da tao phieu loi.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktakingReport(id) {
    if (!can("stocktake.create")) return;
    const stocktaking = stocktakings.find((item) => Number(item.id) === Number(id));
    if (!stocktaking) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateStocktakingStatus(id, {
        status: "SUBMITTED",
        items: (stocktaking.items || []).map((item) => ({
          productId: Number(item.product?.id || item.productId),
          actualQuantity: Number(item.actualQuantity || 0),
        })),
      });
      setStocktakings((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã gửi báo cáo kiểm kê #${id} cho supervisor.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmProcurementReceipt(request) {
    if (!can("inventory.inbound.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const quantity = Math.max(1, Number(procurementReceiveForm.quantity || 0));
      const importPrice = Math.max(0, Number(procurementReceiveForm.importPrice || 0));
      const firstItem = request.items?.[0];
      const updated = await workbenchApi.updateProcurementRequestStatus(request.id, {
        status: "COMPLETED",
        items: firstItem ? [{
          productId: Number(firstItem.product?.id || firstItem.productId),
          quantity,
          estimatedImportPrice: importPrice,
        }] : undefined,
      });
      setProcurementRequests((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      const receipts = await workbenchApi.listImportReceipts();
      setImportReceipts(receipts?.items || []);
      setMessage(`Đã xác nhận nhập kho cho yêu cầu #${request.id}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function exportTransferSlip(transfer) {
    if (!transfer || typeof window === "undefined") return;
    const lines = [
      `Phieu xuat chuyen kho #${transfer.id}`,
      `Kho di: ${transfer.fromWarehouse?.branch?.name || "-"} / ${transfer.fromWarehouse?.name || "-"}`,
      `Kho den: ${transfer.toWarehouse?.branch?.name || "-"} / ${transfer.toWarehouse?.name || "-"}`,
      `Trang thai: ${transfer.status || "-"}`,
      `Ngay tao: ${dateTime(transfer.createdAt)}`,
      `Ghi chu: ${normalizeVietnameseText(transfer.note) || "-"}`,
      "",
      ...(transfer.items || []).map((item) => `${item.product?.name || "-"} (${item.product?.sku || "-"}) x ${item.quantity}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `phieu-chuyen-kho-${transfer.id}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  }

  function buildPosNote(mode) {
    const parts = [];
    if (posSaleForm.note.trim()) parts.push(posSaleForm.note.trim());
    if (selectedCustomer) parts.push(`Khách: ${getCustomerLabel(selectedCustomer)}`);
    if (promoCode) parts.push(`Mã giảm giá: ${promoCode}`);
    if (mode === "pending") parts.push("Đơn chờ thanh toán tại quầy");
    return parts.join(" | ");
  }

  function mergeLocalOrderMeta(order, mode = "paid") {
    return {
      ...order,
      customer: selectedCustomer || order.customer,
      paymentMethod: posSaleForm.paymentMethod,
      promoCode: promoCode || order.promoCode,
      promoDiscount,
      subtotalAmount: posCartSubtotal,
      totalAmount: mode === "pending" ? posCartTotal : Number(order.totalAmount || posCartTotal),
      amountReceived: Number(cashReceived || 0),
      changeAmount: cashChange,
      status: mode === "pending" ? "PENDING_PAYMENT" : order.status,
    };
  }

  async function submitPosSale(mode = "paid") {
    if (!can("pos.sale.create")) return;
    if (!posCart.length) {
      setError("Vui lòng chọn sản phẩm vào giỏ POS.");
      return;
    }
    if (posSaleForm.paymentMethod === "CASH" && mode === "paid" && cashShortage > 0) {
      setError("Số tiền khách đưa chưa đủ để xác nhận thanh toán.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const shift = await ensurePosShiftForRequest();
      const created = await workbenchApi.createPosSale({
        branchId: Number(shift.branch?.id || shift.branchId || posSaleForm.branchId),
        shiftId: Number(shift.id),
        paymentMethod: posSaleForm.paymentMethod,
        note: buildPosNote(mode),
        items: posCart.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      });

      let nextOrder = created;
      if (mode === "pending") {
        nextOrder = await workbenchApi.updatePosOrderStatus(created.id, { status: "PENDING_PAYMENT" });
      }

      const decoratedOrder = mergeLocalOrderMeta(nextOrder, mode);
      setPosOrders((current) => [decoratedOrder, ...current]);
      setSelectedOrderId(String(decoratedOrder.id));
      setLastInvoiceOrderId(String(decoratedOrder.id));
      setPosCart([]);
      setCashReceived("");
      setPromoCode("");
      setPromoInput("");
      setPosSaleForm((current) => ({ ...current, note: "" }));
      setTicketForm((current) => ({ ...current, orderId: String(decoratedOrder.id) }));
      setMessage(mode === "pending"
        ? "Đã lưu đơn chờ thanh toán để xử lý sau."
        : "Đã xác nhận thanh toán POS và tạo hóa đơn tại quầy.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function ensurePosShiftForRequest() {
    const branchId = Number(posSaleForm.branchId || branches[0]?.id);
    if (!branchId) {
      throw new Error("Chưa có chi nhánh làm việc để gửi yêu cầu lấy hàng.");
    }

    const openShift = shifts.find((shift) => (
      shift.status === "OPEN" &&
      Number(shift.branch?.id || shift.branchId) === branchId
    ));

    if (openShift) {
      return openShift;
    }

    const branch = branches.find((item) => Number(item.id) === branchId);
    const created = await workbenchApi.openShift({
      branchId,
      name: `${branch?.name || "POS"} - Ca tự động`,
    });

    setShifts((current) => [created, ...current]);
    setPosSaleForm((current) => ({
      ...current,
      branchId: String(branchId),
      shiftId: String(created.id),
    }));

    return { ...created, branchId };
  }

  async function requestWarehouseForPosProduct(row) {
    if (!can("pos.sale.create")) return;
    const product = row.product;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const shift = await ensurePosShiftForRequest();
      const created = await workbenchApi.createPosSale({
        branchId: Number(shift.branch?.id || shift.branchId || posSaleForm.branchId),
        shiftId: Number(shift.id),
        paymentMethod: "CASH",
        note: `Yêu cầu warehouse lấy hàng tại quầy: ${product.name}`,
        items: [{
          productId: Number(product.id),
          quantity: 1,
          price: Number(product.pricePos || product.priceOnline || 0),
        }],
      });
      setPosOrders((current) => [created, ...current]);
      setMessage(`Đã gửi yêu cầu lấy hàng cho warehouse: ${product.name}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function cancelPosOrder(id) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updatePosOrderStatus(id, { status: "CANCELLED" });
      setPosOrders((current) => current.map((item) => (Number(item.id) === Number(id) ? { ...item, ...updated } : item)));
      setMessage(`Đã hủy đơn #${id}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitCustomerTicket() {
    if (!ticketForm.orderId) {
      setError("Vui lòng chọn đơn hàng trước khi tạo yêu cầu.");
      return;
    }
    if (!ticketForm.reason.trim()) {
      setError("Vui lòng nhập lý do đổi trả hoặc bảo hành.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const sourceOrder = roleScope === "service-staff" ? selectedOnlineOrder : selectedOrder;
      const subject = ticketForm.type === "RETURN" ? "Đổi trả đơn hàng" : "Yêu cầu bảo hành";
      const messageBody = [ticketForm.reason.trim(), ticketForm.note.trim()].filter(Boolean).join("\n\n");
      const payload = {
        orderId: Number(ticketForm.orderId),
        customerId: sourceOrder?.customer?.id ? Number(sourceOrder.customer.id) : undefined,
        type: ticketForm.type,
        subject,
        message: messageBody,
        reason: ticketForm.reason.trim(),
        note: ticketForm.note.trim(),
      };
      const created = await workbenchApi.createCustomerTicket(payload);
      setCustomerTickets((current) => [created, ...current]);
      setTicketForm((current) => ({ ...current, reason: "", note: "" }));
      setMessage(`Đã tạo yêu cầu ${getTicketTypeLabel(ticketForm.type).toLowerCase()}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function markNotificationRead(id) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await workbenchApi.markNotificationRead(id);
      setNotifications((current) => current.map((item) => (
        Number(item.id) === Number(id)
          ? { ...item, readAt: new Date().toISOString(), status: "READ", isRead: true }
          : item
      )));
      setMessage("Đã đánh dấu thông báo là đã đọc.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function printInvoice(order) {
    if (!order || typeof window === "undefined") return;
    const popup = window.open("", "_blank", "width=820,height=920");
    if (!popup) {
      setError("Trình duyệt đang chặn cửa sổ in hóa đơn.");
      return;
    }

    const rows = (order.items || [])
      .map((item) => `
        <tr>
          <td>${item.product?.name || "-"}</td>
          <td>${item.quantity}</td>
          <td>${money(item.price)} đ</td>
          <td>${money(Number(item.price || 0) * Number(item.quantity || 0))} đ</td>
        </tr>
      `)
      .join("");

    popup.document.write(`
      <html lang="vi">
        <head>
          <title>Hoa don POS #${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border-bottom: 1px solid #e5e7eb; padding: 8px; text-align: left; font-size: 13px; }
            h1, h2, p { margin: 0 0 8px; }
          </style>
        </head>
        <body>
          <h1>RoboPremium POS</h1>
          <p>Hoa don #${order.id}</p>
          <p>Khach hang: ${getCustomerLabel(order.customer)}</p>
          <p>Chi nhanh: ${order.branch?.name || branches[0]?.name || "-"}</p>
          <p>Thanh toan: ${order.paymentMethod || "-"}</p>
          <table>
            <thead>
              <tr>
                <th>San pham</th>
                <th>SL</th>
                <th>Don gia</th>
                <th>Thanh tien</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <h2>Tong thanh toan: ${money(order.totalAmount || 0)} đ</h2>
        </body>
      </html>
    `);
    popup.document.close();
    popup.focus();
    popup.print();
  }

  function exportInvoice(order) {
    if (!order || typeof window === "undefined") return;
    const lines = [
      `Hoa don POS #${order.id}`,
      `Khach hang: ${getCustomerLabel(order.customer)}`,
      `Thanh toan: ${order.paymentMethod || "-"}`,
      `Ngay tao: ${dateTime(order.createdAt)}`,
      "",
      ...(order.items || []).map((item) => `${item.product?.name || "-"} | SL ${item.quantity} | ${money(item.price)} đ`),
      "",
      `Tong thanh toan: ${money(order.totalAmount || 0)} đ`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `hoa-don-pos-${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  }

  async function updateOnlineOrderStatus(id, status) {
    if (!can("customer.read") && !can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateOnlineOrderStatus(id, { status });
      setOnlineOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật đơn online.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitOnlineOrderUpdate() {
    if (!selectedOnlineOrder) {
      setError("Vui lòng chọn đơn online cần cập nhật.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateOnlineOrderDetails(selectedOnlineOrder.id, {
        customerName: serviceOrderForm.customerName.trim(),
        customerPhone: serviceOrderForm.customerPhone.trim(),
        customerEmail: serviceOrderForm.customerEmail.trim() || undefined,
        shippingAddressLine: serviceOrderForm.shippingAddressLine.trim(),
        note: serviceOrderForm.note.trim(),
        branchId: serviceOrderForm.branchId ? Number(serviceOrderForm.branchId) : undefined,
        trackingNumber: serviceOrderForm.trackingNumber.trim(),
      });
      setOnlineOrders((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      syncServiceOrderForm(updated);
      setMessage(`Đã cập nhật thông tin đơn online #${selectedOnlineOrder.id}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function requestWarehouseForOnlineOrder(id) {
    await updateOnlineOrderStatus(id, "PREPARING");
  }

  async function completePickRequest(type, id) {
    if (!can("inventory.outbound.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await workbenchApi.completeWarehousePickRequest(type, id);
      setPickRequests((current) => current.filter((item) => !(item.type === type && item.id === id)));
      if (type === "pos") {
        setPosOrders((current) => current.map((item) => (
          Number(item.id) === Number(id) ? { ...item, status: "COMPLETED" } : item
        )));
      }
      if (can("inventory.read")) {
        const nextInventory = await workbenchApi.listInventory();
        setInventory(nextInventory || []);
      }
      setMessage("Đã hoàn tất lấy hàng và cập nhật tồn kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitCandidate() {
    if (!can("hr.recruitment.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await hrApi.createCandidate(candidateForm);
      setCandidates((current) => [created, ...current]);
      setCandidateForm({ fullName: "", email: "", phone: "", position: "", notes: "" });
      setMessage("Đã thêm ứng viên.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function createShift() {
    if (!can("pos.sale.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.openShift({
        branchId: Number(shiftForm.branchId),
        name: shiftForm.name,
      });
      setShifts((current) => [created, ...current]);
      setMessage("Đã mở ca làm việc.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function closeShift(id) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const closed = await workbenchApi.closeShift(id);
      setShifts((current) => current.map((item) => (item.id === closed.id ? closed : item)));
      setMessage("Đã đóng ca làm việc.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function assignStaffToShift() {
    if (!["supervisor", "hr"].includes(roleScope)) return;
    if (!shiftAssignment.shiftId || !shiftAssignment.staffId) {
      setError("Vui lòng chọn ca làm và nhân viên cần gán.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.assignShiftStaff(shiftAssignment.shiftId, {
        staffId: Number(shiftAssignment.staffId),
      });
      setShifts((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage("Đã gán nhân viên vào ca làm.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveShiftConfig() {
    if (!shiftForm.branchId || !shiftForm.name.trim()) {
      setError("Vui lòng chọn chi nhánh và nhập tên ca làm.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (shiftEditId) {
        const updated = await workbenchApi.updateShift(shiftEditId, {
          branchId: Number(shiftForm.branchId),
          name: shiftForm.name.trim(),
        });
        setShifts((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
        setMessage("Đã cập nhật ca làm việc.");
      } else {
        const created = await workbenchApi.openShift({
          branchId: Number(shiftForm.branchId),
          name: shiftForm.name.trim(),
        });
        setShifts((current) => [created, ...current]);
        setMessage("Đã tạo ca làm việc.");
      }

      setShiftEditId("");
      setShiftForm((current) => ({ ...current, name: "" }));
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function startShiftEdit(shift) {
    setShiftEditId(String(shift?.id || ""));
    setShiftForm({
      branchId: String(shift?.branch?.id || ""),
      name: shift?.name || "",
    });
  }

  async function approveStocktakingReport(id) {
    if (!can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateStocktakingStatus(id, { status: "CONFIRMED" });
      setStocktakings((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã duyệt báo cáo kiểm kê #${id}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitBranchReport() {
    if (roleScope !== "supervisor") return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const report = await workbenchApi.sendBranchReport({ note: branchReportNote.trim() });
      setBranchReportNote("");
      setMessage(`Đã gửi báo cáo chi nhánh ${report?.branch?.name || ""} lên Operations Manager.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateCustomerTicketStatusAction(id, status, successMessage) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateCustomerTicketStatus(id, { status });
      setCustomerTickets((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(successMessage);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateProcurementStatusAction(id, status, successMessage) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateProcurementRequestStatus(id, { status });
      setProcurementRequests((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(successMessage);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitProcurementRequest(successMessage) {
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createProcurementRequest({
        warehouseId: Number(importForm.warehouseId),
        supplierId: importForm.supplierId ? Number(importForm.supplierId) : undefined,
        note: importForm.note,
        items: [{
          productId: Number(importForm.productId),
          quantity: Number(importForm.quantity),
          estimatedImportPrice: Number(importForm.importPrice || 0),
        }],
      });
      setProcurementRequests((current) => [created, ...current]);
      setMessage(successMessage || "Đã tạo yêu cầu nhập hàng.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateFaultyStatus(id, status) {
    if (!can("repair.update")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateFaultyStatus(id, { status });
      setFaultyProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật trạng thái phiếu lỗi.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitOpsFaultyEscalation() {
    if (roleScope !== "operations") return;
    if (!opsFaultyEscalation.faultyProductId) {
      setError("Vui lòng chọn case hàng lỗi cần gửi lên BOD.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await workbenchApi.escalateFaultyProduct({
        faultyProductId: Number(opsFaultyEscalation.faultyProductId),
        note: opsFaultyEscalation.note.trim(),
      });
      setOpsFaultyEscalation({ faultyProductId: "", note: "" });
      setMessage(`Đã gửi yêu cầu xử lý hàng lỗi #${opsFaultyEscalation.faultyProductId} lên BOD.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function preloadTechDiagnostic(item) {
    const latestDiagnostic = latestDiagnosticByFaultyId[String(item.id)] || null;
    setTechForm({
      diagnosticId: String(latestDiagnostic?.id || ""),
      faultyProductId: String(item.id),
      issue: latestDiagnostic?.issue || item.reason || "",
      inspectionResult: latestDiagnostic?.inspectionResult || "",
      classification: latestDiagnostic?.classification || "TECHNICAL_ERROR",
      recommendation: latestDiagnostic?.recommendation || "REPAIR",
      evidenceUrls: (latestDiagnostic?.evidenceUrls || []).join("\n"),
      inspectionFormCode: latestDiagnostic?.inspectionFormCode || `KT-${item.id}`,
      status: latestDiagnostic?.status || "COMPLETED",
      faultyStatus: latestDiagnostic?.faultyStatus || (item.status === "PENDING" ? "REPAIRING" : item.status || "REPAIRING"),
      escalationTarget: latestDiagnostic?.escalationTarget || "STORE_SUPERVISOR",
      escalationNote: latestDiagnostic?.escalationNote || "",
    });
    setActiveId("diagnostics");
  }

  async function acceptTechTicket(ticket) {
    if (!can("repair.update")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateCustomerTicketStatus(ticket.id, { status: "TECH_REVIEWING" });
      setCustomerTickets((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã tiếp nhận case #${ticket.id} cho kỹ thuật.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveTechDiagnostic() {
    if (!can("repair.diagnose")) return;
    if (!techForm.faultyProductId || !techForm.issue.trim() || !techForm.inspectionResult.trim()) {
      setError("Vui lòng chọn case lỗi, nhập mô tả lỗi và kết quả kiểm tra kỹ thuật.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await techApi.saveDiagnostic({
        diagnosticId: techForm.diagnosticId ? Number(techForm.diagnosticId) : undefined,
        faultyProductId: Number(techForm.faultyProductId),
        issue: techForm.issue.trim(),
        inspectionResult: techForm.inspectionResult.trim(),
        classification: techForm.classification,
        recommendation: techForm.recommendation,
        evidenceUrls: techForm.evidenceUrls,
        inspectionFormCode: techForm.inspectionFormCode.trim() || undefined,
        status: techForm.status,
        faultyStatus: techForm.faultyStatus,
      });

      const savedDiagnostic = response?.diagnostic || response;
      if (savedDiagnostic?.id) {
        setDiagnostics((current) => {
          const remaining = current.filter((item) => Number(item.id) !== Number(savedDiagnostic.id));
          return [savedDiagnostic, ...remaining];
        });
      }
      if (response?.faultyProduct?.id) {
        setFaultyProducts((current) => current.map((item) => (Number(item.id) === Number(response.faultyProduct.id) ? response.faultyProduct : item)));
      }

      setTechForm((current) => ({
        ...current,
        diagnosticId: String(savedDiagnostic?.id || current.diagnosticId || ""),
      }));
      setMessage("Đã lưu phiếu kiểm tra kỹ thuật.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function escalateTechCase() {
    if (!can("repair.update")) return;
    if (!techForm.faultyProductId) {
      setError("Vui lòng chọn case lỗi trước khi gửi yêu cầu xử lý.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const result = await techApi.escalateCase({
        faultyProductId: Number(techForm.faultyProductId),
        targetRole: techForm.escalationTarget,
        note: techForm.escalationNote.trim(),
      });
      setMessage(`Đã gửi yêu cầu xử lý lên ${techForm.escalationTarget}. Thông báo: ${result?.notifiedCount || 0} người.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveEmployeeEdit() {
    if (!can("user.update") || !employeeEdit.userId) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      let updatedUser = users.find((item) => String(item.id) === String(employeeEdit.userId));

      updatedUser = await permissionsApi.updateUser(employeeEdit.userId, {
        fullName: employeeEdit.fullName.trim(),
        email: employeeEdit.email.trim(),
        status: employeeEdit.status,
        ...(employeeEdit.password.trim() ? { password: employeeEdit.password.trim() } : {}),
      });

      if (employeeEdit.roleId && String(updatedUser?.role?.id || "") !== String(employeeEdit.roleId)) {
        updatedUser = await permissionsApi.updateUserRole(employeeEdit.userId, Number(employeeEdit.roleId));
      }

      updatedUser = await permissionsApi.replaceUserBranches(employeeEdit.userId, employeeEdit.branchIds);
      setUsers((current) => current.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
      setMessage("Đã cập nhật thông tin, vai trò và chi nhánh cho nhân viên.");
      cancelEmployeeEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitHrUserCreate() {
    if (!can("user.update")) return;
    if (!hrUserForm.fullName.trim() || !hrUserForm.email.trim() || !hrUserForm.password.trim() || !hrUserForm.roleId) {
      setError("Vui lòng nhập đầy đủ họ tên, email, mật khẩu và role cho nhân viên.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await permissionsApi.createUser({
        fullName: hrUserForm.fullName.trim(),
        email: hrUserForm.email.trim(),
        password: hrUserForm.password.trim(),
        roleId: Number(hrUserForm.roleId),
        status: hrUserForm.status,
        branchIds: hrUserForm.branchIds,
      });
      setUsers((current) => [created, ...current]);
      setHrUserForm({
        fullName: "",
        email: "",
        password: "",
        roleId: hrAssignableRoleOptions[0]?.id ? String(hrAssignableRoleOptions[0].id) : "",
        status: "ACTIVE",
        branchIds: [],
      });
      setMessage("Đã tạo tài khoản nhân viên.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleEmployeeStatus(user) {
    if (!can("user.update")) return;
    const nextStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await permissionsApi.updateUser(user.id, { status: nextStatus });
      setUsers((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(nextStatus === "ACTIVE" ? "Đã mở khóa tài khoản nhân viên." : "Đã khóa tài khoản nhân viên.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function renderSection() {
    if (loading && !overview && !inventory.length && !faultyProducts.length && !shifts.length) {
      return <AppRouteLoading variant={isBranchWorkbench ? "staff" : "admin"} fullscreen />;
    }

    if (activeId === "overview" || activeId === "reports") {
      if (roleScope === "pos-staff") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Dashboard cá nhân POS</h2>
                  <p>Theo dõi ca làm việc, đơn do bạn phụ trách và các việc cần xử lý tại quầy.</p>
                </div>
              </div>
              <div className={styles.metricGrid}>
                <article className={styles.metricCard}>
                  <span>Ca đang mở</span>
                  <strong>{shifts.filter((shift) => shift.status === "OPEN").length}</strong>
                </article>
                <article className={styles.metricCard}>
                  <span>Đơn của tôi</span>
                  <strong>{myPosOrders.length}</strong>
                </article>
                <article className={styles.metricCard}>
                  <span>Chờ thanh toán</span>
                  <strong>{myPosOrders.filter((order) => order.status === "PENDING_PAYMENT").length}</strong>
                </article>
                <article className={styles.metricCard}>
                  <span>Chờ kho lấy hàng</span>
                  <strong>{pendingPosPickOrders.length}</strong>
                </article>
                <article className={styles.metricCard}>
                  <span>Yêu cầu hậu mãi</span>
                  <strong>{returnWarrantyRows.length}</strong>
                </article>
                <article className={styles.metricCard}>
                  <span>Thông báo chưa đọc</span>
                  <strong>{unreadNotificationsCount}</strong>
                </article>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Cần xử lý ngay</h2>
                  <p>Những việc gần nhất liên quan tới thanh toán, giao kho và thông báo nội bộ.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                {pendingPosPickOrders.slice(0, 2).map((order) => (
                  <article key={`pick-${order.id}`} className={styles.ticketCard}>
                    <div className={styles.ticketTop}>
                      <strong>Đơn #{order.id}</strong>
                      <span>{getPosOrderStatusLabel(order.status)}</span>
                    </div>
                    <p>{(order.items || []).map((item) => item.product?.name).filter(Boolean).join(", ") || "Đơn tại quầy"}</p>
                    <div className={styles.ticketMeta}>
                      <span>{order.branch?.name || branches[0]?.name || "-"}</span>
                      <span>{dateTime(order.createdAt)}</span>
                    </div>
                  </article>
                ))}
                {notifications.slice(0, 2).map((item) => (
                  <article key={`note-${item.id}`} className={styles.ticketCard}>
                    <div className={styles.ticketTop}>
                      <strong>{getNotificationTitle(item)}</strong>
                      <span>{item.readAt || item.isRead ? "Đã đọc" : "Mới"}</span>
                    </div>
                    <p>{getNotificationBody(item) || "Thông báo nội bộ cho POS staff."}</p>
                    <div className={styles.ticketMeta}>
                      <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                      <span>{dateTime(item.createdAt)}</span>
                    </div>
                  </article>
                ))}
                {!pendingPosPickOrders.length && !notifications.length ? (
                  <div className={styles.emptyBox}>Hiện chưa có tác vụ nào cần theo dõi.</div>
                ) : null}
              </div>
            </section>
          </section>
        );
      }

      if (roleScope === "supervisor") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>{activeId === "reports" ? "Báo cáo chi nhánh" : "Tổng quan chi nhánh"}</h2>
                  <p>Theo dõi doanh thu, số đơn theo trạng thái, KPI nhân viên và gửi báo cáo lên cấp trên.</p>
                </div>
              </div>
              {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan chi nhánh.</div>}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Số đơn theo trạng thái</h2>
                  <p>Gồm đơn POS và đơn online trong phạm vi chi nhánh của supervisor.</p>
                </div>
              </div>
              <Table
                rows={supervisorOrderStatusRows}
                columns={[
                  { key: "status", label: "Trạng thái" },
                  { key: "count", label: "Số đơn" },
                ]}
                emptyText="Chưa có dữ liệu trạng thái đơn hàng."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Doanh thu theo nhân viên</h2>
                  <p>Báo cáo bán hàng theo nhân viên để theo dõi năng suất và hiệu quả ca làm.</p>
                </div>
              </div>
              <Table
                rows={supervisorEmployeeSalesRows}
                columns={[
                  { key: "staffName", label: "Nhân viên" },
                  { key: "totalOrders", label: "Tổng đơn" },
                  { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
                  { key: "pendingOrders", label: "Đơn chờ xử lý" },
                ]}
                emptyText="Chưa có dữ liệu doanh thu theo nhân viên."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Gửi báo cáo chi nhánh lên manager</h2>
                  <p>Supervisor có thể gửi báo cáo tóm tắt lên Operations Manager kèm ghi chú điều phối.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label className={styles.fullSpan}>
                  Ghi chú báo cáo
                  <textarea value={branchReportNote} onChange={(event) => setBranchReportNote(event.target.value)} placeholder="Ví dụ: thiếu hàng ở nhóm robot, cần điều phối tồn từ Q7..." />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitBranchReport} disabled={loading}>Gửi báo cáo chi nhánh</button>
                </div>
              </div>
            </section>
          </section>
        );
      }

      if (roleScope === "operations") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>{activeId === "reports" ? "Báo cáo vận hành" : "Dashboard vận hành"}</h2>
                  <p>Theo dõi doanh thu toàn hệ thống, hiệu suất chi nhánh, số đơn và tín hiệu điều phối tồn kho.</p>
                </div>
              </div>
              {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan vận hành.</div>}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Doanh thu theo chi nhánh</h2>
                  <p>Gộp doanh thu POS và online để nhìn nhanh hiệu quả từng điểm bán.</p>
                </div>
              </div>
              <Table
                rows={operationsBranchRevenueRows}
                columns={[
                  { key: "branchName", label: "Chi nhánh" },
                  { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
                  { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
                  { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => money(row.totalRevenue) },
                  { key: "totalOrders", label: "Tổng đơn" },
                  { key: "avgOrderValue", label: "TB / đơn", render: (row) => money(row.avgOrderValue) },
                ]}
                emptyText="Chưa có dữ liệu doanh thu theo chi nhánh."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Hiệu suất chi nhánh</h2>
                  <p>Số lượng đơn theo trạng thái và nhịp vận hành toàn hệ thống.</p>
                </div>
              </div>
              <Table
                rows={operationsOrderStatusRows}
                columns={[
                  { key: "status", label: "Trạng thái" },
                  { key: "count", label: "Số đơn" },
                ]}
                emptyText="Chưa có dữ liệu trạng thái đơn."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Cảnh báo thiếu hàng và chậm luân chuyển</h2>
                  <p>Hai nhóm SKU cần ưu tiên điều phối hoặc lên kế hoạch nhập hàng.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Cảnh báo thiếu hàng</strong>
                    <span>{lowStockRows.length} SKU</span>
                  </div>
                  <p>Các SKU khả dụng dưới hoặc bằng 5 trên phạm vi hệ thống.</p>
                </article>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Tồn kho chậm luân chuyển</strong>
                    <span>{operationsSlowMovingRows.length} SKU</span>
                  </div>
                  <p>Các SKU còn tồn và chưa biến động ít nhất 45 ngày.</p>
                </article>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Yêu cầu nhập cần xử lý</strong>
                    <span>{operationsProcurementRows.length}</span>
                  </div>
                  <p>Yêu cầu nhập từ supervisor hoặc đang chờ chuyển tiếp lên BOD.</p>
                </article>
              </div>
            </section>
          </section>
        );
      }

      if (roleScope === "bod") {
        const pendingBodProcurementRows = procurementRequests
          .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
          .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
        const branchReportLogs = auditLogs.filter((item) => String(item.action || "").includes("branch-report"));
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>{activeId === "reports" ? "Báo cáo điều hành" : "Dashboard điều hành"}</h2>
                  <p>Theo dõi doanh thu toàn hệ thống, tồn kho, hàng lỗi và các quyết định đang chờ phê duyệt ở cấp công ty.</p>
                </div>
              </div>
              {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan điều hành.</div>}
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Doanh thu theo chi nhánh</h2>
                  <p>Gộp doanh thu POS và online trên toàn hệ thống để so sánh nhanh hiệu quả từng chi nhánh.</p>
                </div>
              </div>
              <Table
                rows={operationsBranchRevenueRows}
                columns={[
                  { key: "branchName", label: "Chi nhánh" },
                  { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
                  { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
                  { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => money(row.totalRevenue) },
                  { key: "totalOrders", label: "Tổng đơn" },
                ]}
                emptyText="Chưa có dữ liệu doanh thu theo chi nhánh."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Báo cáo KPI và lợi nhuận</h2>
                  <p>Lợi nhuận sẽ hiển thị khi hệ thống có dữ liệu chi phí; hiện tại vẫn theo dõi được KPI vận hành, báo cáo manager và yêu cầu chờ duyệt.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Lợi nhuận</strong>
                    <span>Chưa có dữ liệu chi phí</span>
                  </div>
                  <p>Checklist này đã được giữ đúng: nếu chưa có cost data thì dashboard sẽ hiển thị trạng thái chờ dữ liệu thay vì tính sai.</p>
                </article>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Yêu cầu nhập chờ duyệt</strong>
                    <span>{pendingBodProcurementRows.length}</span>
                  </div>
                  <p>Các đề xuất nhập hàng từ Operations Manager đang chờ điều hành phê duyệt.</p>
                </article>
                <article className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>Báo cáo từ manager</strong>
                    <span>{branchReportLogs.length}</span>
                  </div>
                  <p>Báo cáo chi nhánh và vận hành đã được ghi nhận trong lịch sử để phục vụ quyết định điều hành.</p>
                </article>
              </div>
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          {activeId === "recruitment" && can("hr.recruitment.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Thêm ứng viên</h2><p>Ghi nhận ứng viên mới cho pipeline tuyển dụng.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Họ tên
                  <input value={candidateForm.fullName} onChange={(event) => setCandidateForm((current) => ({ ...current, fullName: event.target.value }))} />
                </label>
                <label>
                  Email
                  <input value={candidateForm.email} onChange={(event) => setCandidateForm((current) => ({ ...current, email: event.target.value }))} />
                </label>
                <label>
                  Điện thoại
                  <input value={candidateForm.phone} onChange={(event) => setCandidateForm((current) => ({ ...current, phone: event.target.value }))} />
                </label>
                <label>
                  Vị trí
                  <input value={candidateForm.position} onChange={(event) => setCandidateForm((current) => ({ ...current, position: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={candidateForm.notes} onChange={(event) => setCandidateForm((current) => ({ ...current, notes: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitCandidate} disabled={loading}>Thêm ứng viên</button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tổng quan</h2>
                <p>{overview?.scope === "global" ? "Phạm vi toàn hệ thống" : "Phạm vi theo chi nhánh được gắn"}</p>
              </div>
            </div>
            {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan.</div>}
          </section>
        </section>
      );
    }

    if (activeId === "inventory") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tồn kho</h2>
                <p>{inventoryScopeLabel}. Mặc định cộng tổng toàn hệ thống, chọn chi nhánh rồi chọn kho khi cần xem chi tiết.</p>
              </div>
            </div>
            <div className={styles.inventoryToolbar}>
              <label>
                Tìm SKU / sản phẩm
                <input
                  value={inventorySearch}
                  onChange={(event) => {
                    setInventorySearch(event.target.value);
                    setInventoryPage(1);
                  }}
                  placeholder="Nhập tên sản phẩm hoặc SKU"
                />
              </label>
              <label>
                Chi nhánh
                <select
                  value={inventoryBranchId}
                  onChange={(event) => {
                    setInventoryBranchId(event.target.value);
                    setInventoryWarehouseId("");
                    setInventoryPage(1);
                  }}
                >
                  <option value="">Tổng kho toàn hệ thống</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>{branch.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Kho của chi nhánh
                <select
                  value={inventoryWarehouseId}
                  onChange={(event) => {
                    setInventoryWarehouseId(event.target.value);
                    setInventoryPage(1);
                  }}
                  disabled={!inventoryBranchId}
                >
                  <option value="">Tất cả kho trong chi nhánh</option>
                  {inventoryWarehouseOptions.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
                  ))}
                </select>
              </label>
              <div className={styles.inventorySummary}>
                <span>SKU hiển thị</span>
                <strong>{inventorySummaryRows.length}</strong>
              </div>
              <div className={styles.inventorySummary}>
                <span>Khả dụng</span>
                <strong>{inventorySummaryRows.reduce((sum, row) => sum + Number(row.availableQuantity || 0), 0)}</strong>
              </div>
            </div>
            <Table
              rows={pagedInventoryRows}
              columns={[
                { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
                { key: "scope", label: "Phạm vi" },
                { key: "availableQuantity", label: "Khả dụng" },
                { key: "faultyQuantity", label: "Lỗi" },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
                {
                  key: "actions",
                  label: "Chi tiết",
                  render: (row) => (
                    <button type="button" className={styles.secondaryActionButton} onClick={() => setSelectedInventoryId(String(row.id))}>
                      <Eye size={14} strokeWidth={2} />
                    </button>
                  ),
                },
              ]}
              emptyText="Chưa có tồn kho trong phạm vi này."
            />
            <PaginationControls
              page={safeInventoryPage}
              totalPages={inventoryTotalPages}
              totalItems={inventorySummaryRows.length}
              pageSize={WORKBENCH_TABLE_PAGE_SIZE}
              onPageChange={setInventoryPage}
            />
          </section>

          {selectedInventoryRow ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Chi tiết SKU</h2>
                  <p>{selectedInventoryRow.product?.name} ({selectedInventoryRow.product?.sku})</p>
                </div>
              </div>
              <div className={styles.orderDetailGrid}>
                <div className={styles.orderDetailBlock}>
                  <span>Khả dụng</span>
                  <strong>{selectedInventoryRow.availableQuantity}</strong>
                  <p>Tồn khả dụng trong phạm vi đang lọc</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Hàng lỗi</span>
                  <strong>{selectedInventoryRow.faultyQuantity}</strong>
                  <p>Số lượng đang cách ly / lỗi</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Cập nhật</span>
                  <strong>{dateTime(selectedInventoryRow.updatedAt)}</strong>
                  <p>{selectedInventoryRow.scope}</p>
                </div>
              </div>
            </section>
          ) : null}

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Cảnh báo sắp hết hàng</h2>
                <p>Các SKU còn ít hơn hoặc bằng 5 đơn vị trong phạm vi đang xem.</p>
              </div>
            </div>
            <Table
              rows={lowStockRows}
              columns={[
                { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
                { key: "scope", label: "Phạm vi" },
                { key: "availableQuantity", label: "Khả dụng" },
                { key: "faultyQuantity", label: "Lỗi" },
              ]}
              emptyText="Chưa có cảnh báo sắp hết hàng."
            />
          </section>

          {roleScope === "operations" ? (
            <>
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Tồn kho theo chi nhánh</h2>
                    <p>Tổng hợp tồn khả dụng, hàng lỗi và số SKU của từng chi nhánh trên toàn hệ thống.</p>
                  </div>
                </div>
                <Table
                  rows={operationsBranchInventoryRows}
                  columns={[
                    { key: "branchName", label: "Chi nhánh" },
                    { key: "warehouseCount", label: "Số kho" },
                    { key: "skuCount", label: "SKU" },
                    { key: "availableQuantity", label: "Khả dụng" },
                    { key: "faultyQuantity", label: "Hàng lỗi" },
                    { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
                  ]}
                  emptyText="Chưa có dữ liệu tồn kho theo chi nhánh."
                />
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Báo cáo tồn kho chậm luân chuyển</h2>
                    <p>Các SKU còn tồn nhưng không biến động trong thời gian dài, cần lên kế hoạch xả hoặc điều phối.</p>
                  </div>
                </div>
                <Table
                  rows={operationsSlowMovingRows}
                  columns={[
                    { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
                    { key: "scope", label: "Phạm vi" },
                    { key: "availableQuantity", label: "Khả dụng" },
                    { key: "agingDays", label: "Số ngày đứng kho" },
                    { key: "updatedAt", label: "Lần cuối", render: (row) => dateTime(row.updatedAt) },
                  ]}
                  emptyText="Chưa có SKU chậm luân chuyển trong phạm vi đang xem."
                />
              </section>
            </>
          ) : null}

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Lịch sử nhập / xuất / tồn</h2>
                <p>Theo dõi biến động kho theo SKU đang chọn và kho đang lọc.</p>
              </div>
            </div>
            <Table
              rows={inventoryHistoryRows}
              columns={[
                { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
                { key: "type", label: "Loại giao dịch" },
                { key: "product", label: "SKU", render: (row) => `${row.product?.name || "-"} (${row.product?.sku || "-"})` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "quantity", label: "Số lượng" },
                { key: "creator", label: "Thực hiện", render: (row) => row.creator?.fullName || "-" },
              ]}
              emptyText="Chưa có lịch sử biến động kho trong phạm vi này."
            />
          </section>
        </section>
      );
    }

    if (activeId === "operations" && roleScope === "operations") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Điều phối chuyển kho liên chi nhánh</h2>
                <p>Kiểm tra chi nhánh nào còn hàng, tạo transfer và theo dõi điều phối xuyên hệ thống.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Kho đi
                <select value={transferForm.fromWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Kho đến
                <select value={transferForm.toWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, toWarehouseId: event.target.value }))}>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Sản phẩm
                <select value={transferForm.productId} onChange={(event) => setTransferForm((current) => ({ ...current, productId: event.target.value }))}>
                  {currentInventoryProducts.map((product) => (
                    <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                  ))}
                </select>
              </label>
              <label>
                Số lượng
                <input type="number" min="1" value={transferForm.quantity} onChange={(event) => setTransferForm((current) => ({ ...current, quantity: event.target.value }))} />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú điều phối
                <textarea value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: ưu tiên chuyển cho chi nhánh đang thiếu hàng để xử lý đơn tồn." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitTransfer} disabled={loading}>Tạo yêu cầu chuyển kho</button>
              </div>
            </div>
            <Table
              rows={operationsTransferAvailabilityRows}
              columns={[
                { key: "branchName", label: "Chi nhánh còn hàng" },
                { key: "availableQuantity", label: "Khả dụng" },
                { key: "faultyQuantity", label: "Hàng lỗi" },
                { key: "warehouses", label: "Kho hiện có" },
              ]}
              emptyText="Chọn sản phẩm để xem chi nhánh nào còn hàng khả dụng."
            />
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Yêu cầu nhập từ Store Supervisor</h2>
                <p>Ops có thể duyệt xử lý nội bộ, chuyển tiếp lên BOD hoặc từ chối yêu cầu nhập.</p>
              </div>
            </div>
            <Table
              rows={operationsProcurementRows}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "warehouse", label: "Kho yêu cầu", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
                { key: "status", label: "Trạng thái" },
                { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      {row.status === "SUPERVISOR_APPROVED" ? (
                        <>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã nhận xử lý yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt xử lý</button>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                        </>
                      ) : null}
                      {row.status === "OPS_REVIEWING" ? (
                        <>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                        </>
                      ) : null}
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có yêu cầu nhập hàng nào cần Ops xử lý."
            />
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tạo yêu cầu nhập hàng gửi BOD</h2>
                <p>Dùng khi không chi nhánh nào đủ hàng để điều phối và cần quyết định nhập cấp công ty.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Kho cần nhập
                <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Nhà cung cấp
                <select value={importForm.supplierId} onChange={(event) => setImportForm((current) => ({ ...current, supplierId: event.target.value }))}>
                  {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                </select>
              </label>
              <label>
                Sản phẩm
                <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                  {currentInventoryProducts.map((product) => (
                    <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                  ))}
                </select>
              </label>
              <label>
                Số lượng
                <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
              </label>
              <label>
                Giá dự kiến
                <input type="number" min="0" value={importForm.importPrice} onChange={(event) => setImportForm((current) => ({ ...current, importPrice: event.target.value }))} />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú
                <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Nêu rõ lý do thiếu hàng và phương án điều phối đã kiểm tra." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={() => submitProcurementRequest("Đã tạo yêu cầu nhập hàng gửi BOD.")} disabled={loading}>Tạo yêu cầu gửi BOD</button>
              </div>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Báo cáo hàng lỗi từ supervisor / technical</h2>
                <p>Danh sách case lỗi tập trung để Ops đánh giá và gửi quyết định xử lý lên BOD khi cần.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Case hàng lỗi
                <select value={opsFaultyEscalation.faultyProductId} onChange={(event) => setOpsFaultyEscalation((current) => ({ ...current, faultyProductId: event.target.value }))}>
                  <option value="">Chọn case lỗi</option>
                  {operationsFaultyRows.map((item) => (
                    <option key={item.id} value={item.id}>#{item.id} - {item.product?.name || "-"} - {item.warehouse?.branch?.name || "-"}</option>
                  ))}
                </select>
              </label>
              <label className={styles.fullSpan}>
                Ghi chú gửi BOD
                <textarea value={opsFaultyEscalation.note} onChange={(event) => setOpsFaultyEscalation((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: hàng lỗi nhà sản xuất, cần quyết định đổi NCC hoặc tiêu hủy..." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitOpsFaultyEscalation} disabled={loading}>Gửi yêu cầu xử lý hàng lỗi lên BOD</button>
              </div>
            </div>
            <Table
              rows={operationsFaultyRows}
              columns={[
                { key: "id", label: "Case", render: (row) => `#${row.id}` },
                { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "quantity", label: "SL" },
                { key: "status", label: "Trạng thái" },
                { key: "reporter", label: "Báo cáo bởi", render: (row) => row.reporter?.fullName || "-" },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              ]}
              emptyText="Chưa có báo cáo hàng lỗi nào."
            />
          </section>
        </section>
      );
    }

    if (activeId === "operations" && roleScope === "bod") {
      const bodSupplierProcurementRows = procurementRequests
        .slice()
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tạo phiếu nhập hàng từ nhà cung cấp</h2>
                <p>Điều hành có thể tạo trực tiếp procurement đã duyệt để chuyển sang luồng nhập kho từ nhà cung cấp.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Kho cần nhập
                <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                  {warehouses.map((warehouse) => (
                    <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Nhà cung cấp
                <select value={importForm.supplierId} onChange={(event) => setImportForm((current) => ({ ...current, supplierId: event.target.value }))}>
                  {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                </select>
              </label>
              <label>
                Sản phẩm
                <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                  {currentInventoryProducts.map((product) => (
                    <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                  ))}
                </select>
              </label>
              <label>
                Số lượng
                <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
              </label>
              <label>
                Giá dự kiến
                <input type="number" min="0" value={importForm.importPrice} onChange={(event) => setImportForm((current) => ({ ...current, importPrice: event.target.value }))} />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú
                <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi rõ nhu cầu nhập cấp công ty và nhà cung cấp dự kiến." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={() => submitProcurementRequest("Đã tạo phiếu nhập hàng từ nhà cung cấp.")} disabled={loading}>Tạo phiếu nhập NCC</button>
              </div>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Theo dõi trạng thái nhập hàng từ nhà cung cấp</h2>
                <p>Theo dõi toàn bộ procurement và phiếu nhập kho đã phát sinh từ quyết định điều hành.</p>
              </div>
            </div>
            <Table
              rows={bodSupplierProcurementRows}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
                { key: "status", label: "Trạng thái" },
                { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              ]}
              emptyText="Chưa có phiếu nhập hàng nào."
            />
            <Table
              rows={importReceipts}
              columns={[
                { key: "id", label: "Phiếu nhập", render: (row) => `#${row.id}` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
                { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                { key: "createdAt", label: "Nhập lúc", render: (row) => dateTime(row.createdAt) },
              ]}
              emptyText="Chưa có phiếu nhập kho nào."
            />
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Xử lý hàng lỗi cấp điều hành</h2>
                <p>Nhận case từ Operations Manager, duyệt phương án xử lý và quyết định gửi NCC hoặc hoàn tất case.</p>
              </div>
            </div>
            <Table
              rows={operationsFaultyRows}
              columns={[
                { key: "id", label: "Case", render: (row) => `#${row.id}` },
                { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "quantity", label: "SL" },
                { key: "status", label: "Trạng thái" },
                { key: "reporter", label: "Báo cáo bởi", render: (row) => row.reporter?.fullName || "-" },
                {
                  key: "actions",
                  label: "Phương án",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => updateFaultyStatus(row.id, "WARRANTY")} disabled={loading || row.status === "WARRANTY"}>Gửi NCC</button>
                      <button type="button" onClick={() => updateFaultyStatus(row.id, "DISPOSAL")} disabled={loading || row.status === "DISPOSAL"}>Tiêu hủy</button>
                      <button type="button" onClick={() => updateFaultyStatus(row.id, "RESOLVED")} disabled={loading || row.status === "RESOLVED"}>Hoàn tất</button>
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có case hàng lỗi nào cần điều hành xử lý."
            />
          </section>
        </section>
      );
    }

    if (activeId === "transfers" || activeId === "outbound") {
      return (
        <section className={styles.stack}>
          {can("inventory.outbound.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Yêu cầu lấy hàng</h2>
                  <p>Đơn POS và đơn online đang chờ warehouse lấy hàng, trừ tồn và bàn giao.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                {pickRequests.map((item) => (
                  <article key={`${item.type}-${item.id}`} className={styles.ticketCard}>
                    <div className={styles.ticketTop}>
                      <strong>{item.type === "pos" ? `POS #${item.id}` : `Online #${item.id}`}</strong>
                      <span>{item.type === "pos" ? "Chờ xác nhận lấy hàng" : item.status}</span>
                    </div>
                    <p>{item.type === "online" ? normalizeVietnameseText(item.shippingAddress) : normalizeVietnameseText(item.note) || "Đơn tại quầy đã thanh toán."}</p>
                    <div className={styles.ticketMeta}>
                      <span>{item.branch?.name}</span>
                      <span>{item.items?.length || 0} mặt hàng</span>
                      <span>{money(item.totalAmount)}</span>
                    </div>
                    <div className={styles.ticketActions}>
                      <button type="button" onClick={() => completePickRequest(item.type, item.id)} disabled={loading}>
                        Xác nhận đã lấy hàng
                      </button>
                    </div>
                  </article>
                ))}
                {!pickRequests.length && <div className={styles.emptyBox}>Chưa có yêu cầu lấy hàng.</div>}
              </div>
            </section>
          ) : null}
          {can("inventory.outbound.create") || roleScope === "supervisor" ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo yêu cầu chuyển kho</h2>
                  <p>{roleScope === "supervisor" ? "Supervisor tạo yêu cầu chuyển kho gửi Operations Manager và theo dõi phản hồi." : "Warehouse staff và operations manager có thể tạo transfer mới."}</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho đi
                  <select value={transferForm.fromWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, fromWarehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.branch.name} / {warehouse.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Kho đến
                  <select value={transferForm.toWarehouseId} onChange={(event) => setTransferForm((current) => ({ ...current, toWarehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.branch.name} / {warehouse.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Sản phẩm
                  <select value={transferForm.productId} onChange={(event) => setTransferForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} ({product.sku})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={transferForm.quantity} onChange={(event) => setTransferForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={transferForm.note} onChange={(event) => setTransferForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitTransfer} disabled={loading}>
                    Tạo transfer
                  </button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Danh sách transfer</h2>
                <p>Theo dõi chuyển kho trong phạm vi được truy cập.</p>
              </div>
            </div>
            <Table
              rows={transfers}
              columns={[
                { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId}` },
                { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
                { key: "status", label: "Trạng thái", render: (row) => row.status },
                { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      <button type="button" className={styles.secondaryActionButton} onClick={() => exportTransferSlip(row)}>
                        <FileText size={14} strokeWidth={2} />
                      </button>
                      {can("workflow.approve") && row.status === "PENDING" ? (
                        <>
                          <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                          <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                        </>
                      ) : null}
                      {can("workflow.approve") && row.status === "APPROVED" ? (
                        <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Nhận hàng</button>
                      ) : null}
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có transfer."
            />
          </section>
        </section>
      );
    }

    if (activeId === "stocktakings" || activeId === "stocktake") {
      return (
        <section className={styles.stack}>
          {can("stocktake.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo đợt kiểm kê</h2>
                  <p>Ghi nhận số lượng thực tế và chênh lệch với tồn hệ thống.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho
                  <select value={stocktakingForm.warehouseId} onChange={(event) => setStocktakingForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Sản phẩm
                  <select value={stocktakingForm.productId} onChange={(event) => setStocktakingForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                </label>
                <label>
                  Tồn hệ thống
                  <input type="number" min="0" value={stocktakingForm.systemQuantity} onChange={(event) => setStocktakingForm((current) => ({ ...current, systemQuantity: event.target.value }))} />
                </label>
                <label>
                  Tồn thực tế
                  <input type="number" min="0" value={stocktakingForm.actualQuantity} onChange={(event) => setStocktakingForm((current) => ({ ...current, actualQuantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={stocktakingForm.note} onChange={(event) => setStocktakingForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitStocktaking} disabled={loading}>Tạo kiểm kê</button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Kiểm kê</h2>
                <p>Danh sách đợt kiểm kê và trạng thái xác nhận.</p>
              </div>
            </div>
            <Table
              rows={stocktakings}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
                { key: "status", label: "Trạng thái" },
                { key: "items", label: "Sai lệch", render: (row) => row.items.filter((item) => item.actualQuantity !== item.systemQuantity).length },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                {
                  key: "actions",
                  label: "Báo cáo",
                  render: (row) => row.status === "DRAFT" ? (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => submitStocktakingReport(row.id)} disabled={loading}>Gửi supervisor</button>
                    </div>
                  ) : row.status === "SUBMITTED" ? "Đã gửi" : "Đã xác nhận",
                },
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "faulty" || activeId === "repairs" || (activeId === "tickets" && !["service-staff", "supervisor"].includes(roleScope))) {
      return (
        <section className={styles.stack}>
          {can("repair.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo phiếu lỗi</h2>
                  <p>Ghi nhận hàng lỗi từ kho, bảo hành hoặc hỗ trợ khách hàng.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho
                  <select value={faultyForm.warehouseId} onChange={(event) => setFaultyForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Sản phẩm
                  <select value={faultyForm.productId} onChange={(event) => setFaultyForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={faultyForm.quantity} onChange={(event) => setFaultyForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Lý do
                  <textarea value={faultyForm.reason} onChange={(event) => setFaultyForm((current) => ({ ...current, reason: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitFaultyProduct} disabled={loading}>Tạo phiếu lỗi</button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Phiếu lỗi / sửa chữa</h2>
                <p>Service staff có thể theo dõi, tech staff có thể đổi trạng thái.</p>
              </div>
            </div>
            <div className={styles.listCards}>
              {faultyProducts.map((item) => (
                <article key={item.id} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{item.product.name}</strong>
                    <span>{item.status}</span>
                  </div>
                  <p>{item.reason}</p>
                  <div className={styles.ticketMeta}>
                    <span>{item.warehouse.branch.name}</span>
                    <span>SL: {item.quantity}</span>
                    <span>{dateTime(item.createdAt)}</span>
                  </div>
                  {can("repair.update") ? (
                    <div className={styles.ticketActions}>
                      {["REPAIRING", "WARRANTY", "RESOLVED"].map((status) => (
                        <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                          {status}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
              {!faultyProducts.length && <div className={styles.emptyBox}>Chưa có phiếu lỗi.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (activeId === "shifts" || activeId === "shift") {
      return (
        <section className={styles.stack}>
          {roleScope === "supervisor" ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Phân ca nhân sự chi nhánh</h2>
                  <p>Quản lý lịch làm việc, mở ca mới và gán nhân viên vào từng ca đang vận hành.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Chi nhánh
                  <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Tên ca
                  <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={createShift} disabled={loading}>
                    Mở ca
                  </button>
                </div>
                <label>
                  Chọn ca
                  <select value={shiftAssignment.shiftId} onChange={(event) => setShiftAssignment((current) => ({ ...current, shiftId: event.target.value }))}>
                    {shifts.map((shift) => (
                      <option key={shift.id} value={shift.id}>{shift.name} - {shift.branch?.name || "-"}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Nhân viên
                  <select value={shiftAssignment.staffId} onChange={(event) => setShiftAssignment((current) => ({ ...current, staffId: event.target.value }))}>
                    {supervisorShiftStaffOptions.map((staff) => (
                      <option key={staff.id} value={staff.id}>{staff.fullName} - {staff.role?.name || "-"}</option>
                    ))}
                  </select>
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={assignStaffToShift} disabled={loading}>
                    Gán vào ca
                  </button>
                </div>
              </div>
            </section>
          ) : (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Mở ca mới</h2>
                  <p>Mở ca làm việc cho POS tại chi nhánh được gắn.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Chi nhánh
                  <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Tên ca
                  <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={createShift} disabled={loading}>
                    Mã ca
                  </button>
                </div>
              </div>
            </section>
          )}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Danh sách ca</h2>
                <p>Các ca đang mở và đã đóng trong phạm vi của bạn.</p>
              </div>
            </div>
            <div className={styles.listCards}>
              {shifts.map((item) => (
                <article key={item.id} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{item.name}</strong>
                    <span>{item.status}</span>
                  </div>
                  <p>{item.branch.name}</p>
                  <div className={styles.ticketMeta}>
                    <span>Mo: {dateTime(item.startTime)}</span>
                    <span>Doanh thu: {money(item.totalRevenue)}</span>
                  </div>
                  {item.shiftStaffs?.length ? (
                    <div className={styles.ticketMeta}>
                      <span>Nhân sự: {item.shiftStaffs.map((staffRow) => staffRow.staff?.fullName).filter(Boolean).join(", ")}</span>
                    </div>
                  ) : null}
                  {item.status === "OPEN" ? (
                    <div className={styles.ticketActions}>
                      <button type="button" onClick={() => closeShift(item.id)} disabled={loading}>
                        Đóng ca
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
              {!shifts.length && <div className={styles.emptyBox}>Chưa có ca làm việc.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (activeId === "posOrders" || activeId === "orders") {
      const posOrderRows = roleScope === "supervisor" ? posOrders : posSaleHistoryRows;
      const selectedBranchOrder = roleScope === "supervisor"
        ? posOrders.find((item) => String(item.id) === String(selectedOrderId)) || posOrders[0] || null
        : selectedOrder;

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>{roleScope === "supervisor" ? "Toàn bộ đơn tại quầy của chi nhánh" : "Đơn do tôi tạo"}</h2>
                <p>{roleScope === "supervisor" ? "Quản lý toàn bộ đơn POS của chi nhánh, duyệt hủy đơn khi vượt quyền nhân viên và xem doanh thu theo ca." : "Theo dõi đơn tại quầy, xem chi tiết, in hóa đơn và hủy đơn chưa thanh toán."}</p>
              </div>
            </div>
            <div className={styles.posOrderToolbar}>
              <div className={styles.posSearchBox}>
                <Search size={17} strokeWidth={2} />
                <input
                  value={orderSearch}
                  onChange={(event) => setOrderSearch(event.target.value)}
                  placeholder="Tìm theo mã đơn, khách hàng hoặc SKU"
                />
              </div>
            </div>
            <Table
              rows={posOrderRows}
              columns={[
                { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId || row.id}` },
                { key: "customerName", label: "Khách hàng", render: (row) => row.customerName || getCustomerLabel(row.customer) },
                { key: "itemsSummary", label: "Sản phẩm", render: (row) => row.itemsSummary || (row.items || []).slice(0, 2).map((item) => item.product?.name || "-").join(", ") },
                { key: "staff", label: "Nhân viên", render: (row) => row.staff?.fullName || "-" },
                { key: "totalQuantity", label: "SL", render: (row) => row.totalQuantity || (row.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0) },
                { key: "paymentMethod", label: "Thanh toán" },
                { key: "status", label: "Trạng thái", render: (row) => getPosOrderStatusLabel(row.status) },
                { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => setSelectedOrderId(String(row.orderId || row.id))}>
                        <Eye size={14} strokeWidth={2} />
                      </button>
                      <button type="button" onClick={() => printInvoice((roleScope === "supervisor" ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}>
                        <Printer size={14} strokeWidth={2} />
                      </button>
                      <button type="button" onClick={() => exportInvoice((roleScope === "supervisor" ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}>
                        <FileText size={14} strokeWidth={2} />
                      </button>
                      {["PENDING_PAYMENT", "PAID"].includes(row.status) ? (
                        <button type="button" onClick={() => cancelPosOrder(row.orderId || row.id)} disabled={loading}>
                          Hủy
                        </button>
                      ) : null}
                    </div>
                  ),
                },
              ]}
              emptyText={roleScope === "supervisor" ? "Chưa có đơn POS nào trong chi nhánh." : "Chưa có đơn POS nào do bạn tạo."}
            />
          </section>

          {selectedBranchOrder ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Chi tiết đơn #{selectedBranchOrder.id}</h2>
                  <p>{getCustomerLabel(selectedBranchOrder.customer)} • {getPosOrderStatusLabel(selectedBranchOrder.status)}</p>
                </div>
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => printInvoice(selectedBranchOrder)}>
                    <Printer size={14} strokeWidth={2} />
                  </button>
                  <button type="button" onClick={() => exportInvoice(selectedBranchOrder)}>
                    <FileText size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
              <div className={styles.orderDetailGrid}>
                <div className={styles.orderDetailBlock}>
                  <span>Khách hàng</span>
                  <strong>{getCustomerLabel(selectedBranchOrder.customer)}</strong>
                  <p>{getCustomerContact(selectedBranchOrder.customer)}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Thanh toán</span>
                  <strong>{selectedBranchOrder.paymentMethod || "-"}</strong>
                  <p>{selectedBranchOrder.promoCode ? `Mã giảm giá: ${selectedBranchOrder.promoCode}` : "Không dùng mã giảm giá"}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Chi nhánh</span>
                  <strong>{selectedBranchOrder.branch?.name || branches[0]?.name || "-"}</strong>
                  <p>{dateTime(selectedBranchOrder.createdAt)}</p>
                </div>
              </div>
              <div className={styles.orderItemsList}>
                {(selectedBranchOrder.items || []).map((item, index) => (
                  <div key={item.id || `${selectedBranchOrder.id}-${index}`} className={styles.orderItemRow}>
                    <div>
                      <strong>{item.product?.name || "-"}</strong>
                      <span>{item.product?.sku || "-"}</span>
                    </div>
                    <b>{item.quantity} x {money(item.price)} đ</b>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </section>
      );
    }

    if (activeId === "onlineOrders") {
      if (roleScope === "service-staff") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Đơn online CSKH</h2>
                  <p>Theo dõi đơn web, xác nhận đơn, cập nhật thông tin khách và chuyển xử lý cho chi nhánh.</p>
                </div>
              </div>
              <div className={styles.posCustomerLayout}>
                <div className={styles.posCustomerList}>
                  <div className={styles.posSearchBox}>
                    <Search size={17} strokeWidth={2} />
                    <input
                      value={onlineOrderSearch}
                      onChange={(event) => setOnlineOrderSearch(event.target.value)}
                      placeholder="Tìm theo mã đơn, khách hàng, số điện thoại, SKU hoặc địa chỉ"
                    />
                  </div>
                  <div className={styles.formGrid}>
                    <label>
                      Trạng thái
                      <select value={onlineOrderStatusFilter} onChange={(event) => setOnlineOrderStatusFilter(event.target.value)}>
                        <option value="">Tất cả trạng thái</option>
                        {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING", "DELIVERED", "CANCELLED"].map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className={styles.customerCardList}>
                    {filteredOnlineOrders.map((order) => (
                      <button
                        key={order.id}
                        type="button"
                        className={`${styles.customerCard} ${String(selectedOnlineOrderId) === String(order.id) ? styles.customerCardActive : ""}`}
                        onClick={() => syncServiceOrderForm(order)}
                      >
                        <strong>#{order.id} • {getCustomerLabel(order.customer)}</strong>
                        <span>{order.branch?.name || "-"} • {order.status}</span>
                        <small>{money(order.totalAmount)} đ • {dateTime(order.createdAt)}</small>
                      </button>
                    ))}
                    {!filteredOnlineOrders.length ? <div className={styles.emptyBox}>Chưa có đơn online phù hợp bộ lọc.</div> : null}
                  </div>
                </div>

                <section className={styles.customerFormPanel}>
                  {selectedOnlineOrder ? (
                    <>
                      <div className={styles.panelHeader}>
                        <div>
                          <h2>Chi tiết đơn #{selectedOnlineOrder.id}</h2>
                          <p>Khách {getCustomerLabel(selectedOnlineOrder.customer)} • Theo dõi giao hàng và cập nhật hồ sơ ngay tại đây.</p>
                        </div>
                      </div>
                      <div className={styles.orderDetailGrid}>
                        <div className={styles.orderDetailBlock}>
                          <span>Trạng thái hiện tại</span>
                          <strong>{selectedOnlineOrder.status}</strong>
                          <p>{selectedOnlineOrder.branch?.name || "-"}</p>
                        </div>
                        <div className={styles.orderDetailBlock}>
                          <span>Thanh toán</span>
                          <strong>{selectedOnlineOrder.paymentMethod || "-"}</strong>
                          <p>{money(selectedOnlineOrder.totalAmount)} đ</p>
                        </div>
                        <div className={styles.orderDetailBlock}>
                          <span>Vận đơn</span>
                          <strong>{selectedOnlineOrder.trackingNumber || "Chưa có mã vận đơn"}</strong>
                          <p>{dateTime(selectedOnlineOrder.createdAt)}</p>
                        </div>
                      </div>
                      <div className={styles.formGrid}>
                        <label>
                          Tên khách
                          <input value={serviceOrderForm.customerName} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerName: event.target.value }))} />
                        </label>
                        <label>
                          Số điện thoại
                          <input value={serviceOrderForm.customerPhone} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerPhone: event.target.value }))} />
                        </label>
                        <label>
                          Email
                          <input value={serviceOrderForm.customerEmail} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerEmail: event.target.value }))} />
                        </label>
                        <label>
                          Chi nhánh xử lý
                          <select value={serviceOrderForm.branchId} onChange={(event) => setServiceOrderForm((current) => ({ ...current, branchId: event.target.value }))}>
                            {branches.map((branch) => (
                              <option key={branch.id} value={branch.id}>{branch.name}</option>
                            ))}
                          </select>
                        </label>
                        <label className={styles.fullSpan}>
                          Địa chỉ giao hàng
                          <textarea value={serviceOrderForm.shippingAddressLine} onChange={(event) => setServiceOrderForm((current) => ({ ...current, shippingAddressLine: event.target.value }))} />
                        </label>
                        <label>
                          Mã vận đơn
                          <input value={serviceOrderForm.trackingNumber} onChange={(event) => setServiceOrderForm((current) => ({ ...current, trackingNumber: event.target.value }))} />
                        </label>
                        <label className={styles.fullSpan}>
                          Ghi chú nội bộ
                          <textarea value={serviceOrderForm.note} onChange={(event) => setServiceOrderForm((current) => ({ ...current, note: event.target.value }))} />
                        </label>
                        <div className={styles.formActions}>
                          <button type="button" onClick={submitOnlineOrderUpdate} disabled={loading}>Lưu thông tin đơn</button>
                        </div>
                      </div>
                      <div className={styles.inlineActions}>
                        {selectedOnlineOrder.status === "PENDING_CONFIRMATION" ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CONFIRMED")} disabled={loading}>Xác nhận đơn</button> : null}
                        {["CONFIRMED", "PENDING_CONFIRMATION"].includes(selectedOnlineOrder.status) ? <button type="button" onClick={() => requestWarehouseForOnlineOrder(selectedOnlineOrder.id)} disabled={loading}>Gửi yêu cầu xuất hàng</button> : null}
                        {selectedOnlineOrder.status === "READY_TO_SHIP" ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "SHIPPING")} disabled={loading}>Bắt đầu giao hàng</button> : null}
                        {selectedOnlineOrder.status === "SHIPPING" ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "DELIVERED")} disabled={loading}>Xác nhận đã giao</button> : null}
                        {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING"].includes(selectedOnlineOrder.status) ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CANCELLED")} disabled={loading}>Hủy đơn</button> : null}
                      </div>
                      <div className={styles.orderItemsList}>
                        {(selectedOnlineOrder.items || []).map((item, index) => (
                          <div key={item.id || `${selectedOnlineOrder.id}-${index}`} className={styles.orderItemRow}>
                            <div>
                              <strong>{item.product?.name || "-"}</strong>
                              <span>{item.product?.sku || "-"}</span>
                            </div>
                            <b>{item.quantity} x {money(item.price)} đ</b>
                          </div>
                        ))}
                      </div>
                      <section className={styles.panel}>
                        <div className={styles.panelHeader}>
                          <div>
                            <h2>Lịch sử chăm sóc và giao hàng</h2>
                            <p>Các cập nhật đơn và yêu cầu hậu mãi đã gắn với khách hàng này.</p>
                          </div>
                        </div>
                        <Table
                          rows={selectedOnlineOrderHistory}
                          columns={[
                            { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                            { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                            { key: "status", label: "Trạng thái" },
                            { key: "subject", label: "Nội dung" },
                            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                          ]}
                          emptyText="Chưa có lịch sử chăm sóc nào cho đơn này."
                        />
                        <Table
                          rows={selectedOnlineOrder.statusHistory || []}
                          columns={[
                            { key: "newStatus", label: "Trạng thái mới" },
                            { key: "oldStatus", label: "Từ trạng thái", render: (row) => row.oldStatus || "Khởi tạo" },
                            { key: "changer", label: "Người cập nhật", render: (row) => row.changer?.fullName || "-" },
                            { key: "changedAt", label: "Thời gian", render: (row) => dateTime(row.changedAt) },
                          ]}
                          emptyText="Chưa có lịch sử trạng thái giao hàng."
                        />
                      </section>
                    </>
                  ) : (
                    <div className={styles.emptyBox}>Chọn một đơn online để xem chi tiết.</div>
                  )}
                </section>
              </div>
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Đơn online</h2>
                <p>Service tiếp nhận đơn web và gửi yêu cầu warehouse lấy hàng khi cần xử lý.</p>
              </div>
            </div>
            <Table
              rows={onlineOrders}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "customer", label: "Khách hàng", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
                { key: "branch", label: "Chi nhánh", render: (row) => row.branch?.name || "-" },
                { key: "status", label: "Trạng thái" },
                { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      {["PENDING_CONFIRMATION", "CONFIRMED"].includes(row.status) ? (
                        <button type="button" onClick={() => requestWarehouseForOnlineOrder(row.id)} disabled={loading}>
                          Yêu cầu kho lấy hàng
                        </button>
                      ) : "-"}
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có đơn online."
            />
          </section>
        </section>
      );
    }

    if (activeId === "tickets" && roleScope === "service-staff") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Lịch sử chăm sóc khách hàng</h2>
                <p>Theo dõi các phiếu hỗ trợ, đổi trả và bảo hành phát sinh từ đơn online.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Trạng thái phiếu
                <select value={ticketStatusFilter} onChange={(event) => setTicketStatusFilter(event.target.value)}>
                  <option value="">Tất cả trạng thái</option>
                  {["OPEN", "SERVICE_REVIEWING", "ESCALATED_TO_TECH", "TECH_REVIEWING", "WAITING_CUSTOMER", "RESOLVED", "CLOSED", "CANCELLED"].map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
            </div>
            <Table
              rows={filteredServiceTickets}
              columns={[
                { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                { key: "customer", label: "Khách hàng", render: (row) => getCustomerLabel(row.customer) },
                { key: "order", label: "Đơn online", render: (row) => row.order?.id ? `#${row.order.id}` : "-" },
                { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                { key: "status", label: "Trạng thái" },
                { key: "subject", label: "Tiêu đề" },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
              ]}
              emptyText="Chưa có phiếu CSKH nào."
            />
          </section>
        </section>
      );
    }

    if (activeId === "tickets" && roleScope === "supervisor") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Duyệt đổi trả / bảo hành cấp chi nhánh</h2>
                <p>Xử lý các ticket hậu mãi, quyết định escalate kỹ thuật hoặc đóng case tại chi nhánh.</p>
              </div>
            </div>
            <Table
              rows={returnWarrantyRows}
              columns={[
                { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
                { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                { key: "status", label: "Trạng thái" },
                { key: "subject", label: "Tiêu đề" },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      {["OPEN", "SERVICE_REVIEWING", "WAITING_CUSTOMER", "TECH_REVIEWING", "ESCALATED_TO_TECH"].includes(row.status) ? (
                        <button type="button" onClick={() => updateCustomerTicketStatusAction(row.id, "RESOLVED", `Đã duyệt xử lý ticket #${row.id}.`)} disabled={loading}>
                          Duyệt
                        </button>
                      ) : null}
                      {["OPEN", "SERVICE_REVIEWING", "WAITING_CUSTOMER", "TECH_REVIEWING", "ESCALATED_TO_TECH"].includes(row.status) ? (
                        <button type="button" onClick={() => updateCustomerTicketStatusAction(row.id, "CANCELLED", `Đã từ chối ticket #${row.id}.`)} disabled={loading}>
                          Từ chối
                        </button>
                      ) : null}
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có ticket đổi trả / bảo hành cần supervisor duyệt."
            />
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Kho hàng lỗi của chi nhánh</h2>
                <p>Theo dõi sản phẩm lỗi, trạng thái xử lý và đề xuất từ kỹ thuật.</p>
              </div>
            </div>
            <Table
              rows={faultyProducts}
              columns={[
                { key: "id", label: "Case", render: (row) => `#${row.id}` },
                { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                { key: "quantity", label: "SL" },
                { key: "status", label: "Trạng thái" },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              ]}
              emptyText="Chưa có hàng lỗi trong chi nhánh."
            />
          </section>
        </section>
      );
    }

    if (activeId === "team" || activeId === "staff" || activeId === "employees" || activeId === "users") {
      const editingEmployee = users.find((item) => String(item.id) === String(employeeEdit.userId));

      if (roleScope === "hr") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo tài khoản nhân viên</h2>
                  <p>HR tạo tài khoản mới, gán vai trò và phân công chi nhánh ngay khi onboarding.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Họ tên
                  <input value={hrUserForm.fullName} onChange={(event) => setHrUserForm((current) => ({ ...current, fullName: event.target.value }))} />
                </label>
                <label>
                  Email
                  <input value={hrUserForm.email} onChange={(event) => setHrUserForm((current) => ({ ...current, email: event.target.value }))} />
                </label>
                <label>
                  Mật khẩu khởi tạo
                  <input type="password" value={hrUserForm.password} onChange={(event) => setHrUserForm((current) => ({ ...current, password: event.target.value }))} />
                </label>
                <label>
                  Vai trò
                  <select value={hrUserForm.roleId} onChange={(event) => setHrUserForm((current) => ({ ...current, roleId: event.target.value }))}>
                    <option value="">Chọn role</option>
                    {hrAssignableRoleOptions.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Trạng thái làm việc
                  <select value={hrUserForm.status} onChange={(event) => setHrUserForm((current) => ({ ...current, status: event.target.value }))}>
                    <option value="ACTIVE">Đang làm việc</option>
                    <option value="INACTIVE">Tạm ngưng</option>
                    <option value="BANNED">Khóa tài khoản</option>
                  </select>
                </label>
                <div className={styles.fullSpan}>
                  <span>Chi nhánh phụ trách</span>
                  <div className={styles.checkboxGrid}>
                    {branches.map((branch) => {
                      const checked = hrUserForm.branchIds.includes(Number(branch.id));
                      return (
                        <label key={branch.id} className={styles.checkboxItem}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setHrUserForm((current) => ({
                              ...current,
                              branchIds: checked
                                ? current.branchIds.filter((item) => item !== Number(branch.id))
                                : [...current.branchIds, Number(branch.id)],
                            }))}
                          />
                          <span>
                            <strong>{branch.name}</strong>
                            <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || "Chi nhánh"}</small>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitHrUserCreate} disabled={loading}>
                    Tạo tài khoản
                  </button>
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách nhân sự toàn hệ thống</h2>
                  <p>HR có thể xem toàn bộ nhân viên, lọc theo chi nhánh, cập nhật thông tin, role, trạng thái và lịch sử luân chuyển.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Lọc theo chi nhánh
                  <select value={hrEmployeeBranchFilter} onChange={(event) => setHrEmployeeBranchFilter(event.target.value)}>
                    <option value="">Tất cả chi nhánh</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <Table
                rows={hrVisibleUsers}
                columns={[
                  {
                    key: "fullName",
                    label: "Họ tên",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <input
                        className={styles.inlineSelect}
                        value={employeeEdit.fullName}
                        onChange={(event) => setEmployeeEdit((current) => ({ ...current, fullName: event.target.value }))}
                      />
                    ) : row.fullName,
                  },
                  {
                    key: "email",
                    label: "Email",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <input
                        className={styles.inlineSelect}
                        value={employeeEdit.email}
                        onChange={(event) => setEmployeeEdit((current) => ({ ...current, email: event.target.value }))}
                      />
                    ) : row.email,
                  },
                  {
                    key: "role",
                    label: "Role",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <select
                        className={styles.inlineSelect}
                        value={employeeEdit.roleId}
                        onChange={(event) => setEmployeeEdit((current) => ({ ...current, roleId: event.target.value }))}
                      >
                        {hrAssignableRoleOptions.map((role) => (
                          <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                      </select>
                    ) : row.role?.name || "-",
                  },
                  {
                    key: "status",
                    label: "Trạng thái",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <select
                        className={styles.inlineSelect}
                        value={employeeEdit.status}
                        onChange={(event) => setEmployeeEdit((current) => ({ ...current, status: event.target.value }))}
                      >
                        <option value="ACTIVE">Đang làm việc</option>
                        <option value="INACTIVE">Tạm ngưng</option>
                        <option value="BANNED">Khóa tài khoản</option>
                      </select>
                    ) : getUserStatusLabel(row.status),
                  },
                  {
                    key: "branches",
                    label: "Chi nhánh",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <div className={styles.checkboxGrid}>
                        {branches.map((branch) => (
                          <label key={branch.id} className={styles.checkboxItem}>
                            <input
                              type="checkbox"
                              checked={employeeEdit.branchIds.includes(Number(branch.id))}
                              onChange={() => toggleEmployeeBranch(branch.id)}
                            />
                            <span>{branch.name}</span>
                          </label>
                        ))}
                      </div>
                    ) : row.branches?.map((branch) => branch.name).join(", ") || "-",
                  },
                  {
                    key: "password",
                    label: "Reset mật khẩu",
                    render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                      <input
                        className={styles.inlineSelect}
                        type="password"
                        placeholder="Để trống nếu không đổi"
                        value={employeeEdit.password}
                        onChange={(event) => setEmployeeEdit((current) => ({ ...current, password: event.target.value }))}
                      />
                    ) : "-",
                  },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        {String(row.id) === String(employeeEdit.userId) ? (
                          <>
                            <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.roleId}>
                              Lưu
                            </button>
                            <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                              Hủy
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>
                              Sửa
                            </button>
                            <button type="button" onClick={() => toggleEmployeeStatus(row)} disabled={loading}>
                              {row.status === "ACTIVE" ? "Khóa" : "Mở khóa"}
                            </button>
                          </>
                        )}
                      </div>
                    ),
                  },
                ]}
                emptyText="Chưa có danh sách nhân sự."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Lịch sử thay đổi role / chi nhánh và log nhân sự</h2>
                  <p>Theo dõi thao tác tạo user, cập nhật hồ sơ, gán chi nhánh và phân ca để phục vụ kiểm soát nội bộ.</p>
                </div>
              </div>
              <Table
                rows={hrAuditRows}
                columns={[
                  { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
                  { key: "action", label: "Hành động" },
                  { key: "module", label: "Phân hệ" },
                  { key: "user", label: "Người thao tác", render: (row) => row.user?.fullName || row.user?.email || "-" },
                  { key: "description", label: "Nội dung", render: (row) => row.description || "-" },
                ]}
                emptyText="Chưa có lịch sử thay đổi nhân sự."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          {false && can("user.update") && editingEmployee ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Sửa nhân viên</h2>
                  <p>Cập nhật vai trò và chi nhánh làm việc cho {editingEmployee.fullName}.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Vai trò
                  <select value={employeeEdit.roleId} onChange={(event) => setEmployeeEdit((current) => ({ ...current, roleId: event.target.value }))}>
                    {roleOptions.map((role) => (
                      <option key={role.id} value={role.id}>{role.name}</option>
                    ))}
                  </select>
                </label>
                <div className={styles.fullSpan}>
                  <div className={styles.checkboxGrid}>
                    {branches.map((branch) => (
                      <label key={branch.id} className={styles.checkboxItem}>
                        <input
                          type="checkbox"
                          checked={employeeEdit.branchIds.includes(Number(branch.id))}
                          onChange={() => toggleEmployeeBranch(branch.id)}
                        />
                        <span>
                          <strong>{branch.name}</strong>
                          <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || branch.status || "Chi nhánh"}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.userId}>
                    Lưu thay đổi
                  </button>
                  <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                    Hủy
                  </button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Nhân sự hệ thống</h2>
                <p>{roleScope === "supervisor" ? "Nhân sự trong phạm vi chi nhánh." : "Danh sách user backoffice."}</p>
              </div>
            </div>
            <Table
              rows={scopedUsers}
              columns={[
                { key: "fullName", label: "Họ tên" },
                { key: "email", label: "Email" },
                {
                  key: "role",
                  label: "Role",
                  render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                    <select
                      className={styles.inlineSelect}
                      value={employeeEdit.roleId}
                      onChange={(event) => setEmployeeEdit((current) => ({ ...current, roleId: event.target.value }))}
                    >
                      {roleOptions.map((role) => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  ) : row.role?.name || "-",
                },
                {
                  key: "branches",
                  label: "Chi nhánh",
                  render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                    <select
                      className={styles.inlineSelect}
                      value={employeeEdit.branchIds[0] || ""}
                      onChange={(event) => setEmployeeEdit((current) => ({ ...current, branchIds: event.target.value ? [Number(event.target.value)] : [] }))}
                    >
                      <option value="">Chưa gán chi nhánh</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>{branch.name}</option>
                      ))}
                    </select>
                  ) : row.branches?.map((branch) => branch.name).join(", ") || "-",
                },
                { key: "status", label: "Trạng thái" },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => can("user.update") ? (
                    <div className={styles.inlineActions}>
                      {String(row.id) === String(employeeEdit.userId) ? (
                        <>
                          <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.roleId}>
                            Lưu
                          </button>
                          <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                            Hủy
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>
                          Sửa
                        </button>
                      )}
                    </div>
                  ) : "-",
                },
              ]}
              emptyText="Chưa có danh sách nhân sự."
            />
          </section>
          {roleScope === "supervisor" ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>KPI và báo cáo bán hàng theo nhân viên</h2>
                  <p>Tổng hợp số đơn, doanh thu và tỷ lệ đơn chờ xử lý của từng nhân viên tại chi nhánh.</p>
                </div>
              </div>
              <Table
                rows={supervisorEmployeeSalesRows}
                columns={[
                  { key: "staffName", label: "Nhân viên" },
                  { key: "totalOrders", label: "Tổng đơn" },
                  { key: "paidOrders", label: "Đơn thành công" },
                  { key: "pendingOrders", label: "Chờ xử lý" },
                  { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
                ]}
                emptyText="Chưa có dữ liệu KPI nhân viên trong chi nhánh."
              />
            </section>
          ) : null}
        </section>
      );

      return (
        <section className={styles.stack}>
          {can("user.update") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Phân công chi nhánh</h2>
                  <p>HR quyết định nhân viên staff được làm việc tại một hoặc nhiều chi nhánh.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label className={styles.fullSpan}>
                  Nhân viên staff
                  <select value={employeeEdit.userId} onChange={(event) => startEmployeeEdit(users.find((item) => String(item.id) === String(event.target.value)))}>
                    <option value="">Chọn nhân viên</option>
                    {scopedUsers.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.fullName} - {item.role?.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className={styles.fullSpan}>
                  <div className={styles.checkboxGrid}>
                    {branches.map((branch) => (
                      <label key={branch.id} className={styles.checkboxItem}>
                        <input
                          type="checkbox"
                          checked={employeeEdit.branchIds.includes(Number(branch.id))}
                          onChange={() => toggleEmployeeBranch(branch.id)}
                          disabled={!employeeEdit.userId}
                        />
                        <span>
                          <strong>{branch.name}</strong>
                          <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || branch.status || "Chi nhánh"}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.userId}>
                    Lưu phân công
                  </button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Nhân sự hệ thống</h2>
                <p>{can("user.read") ? "Danh sách user backoffice." : "Nhân sự trong phạm vi chi nhánh."}</p>
              </div>
            </div>
            <Table
              rows={scopedUsers}
              columns={[
                { key: "fullName", label: "Họ tên" },
                { key: "email", label: "Email" },
                { key: "role", label: "Role", render: (row) => row.role?.name || "-" },
                { key: "branches", label: "Chi nhánh", render: (row) => row.branches?.map((branch) => branch.name).join(", ") || "-" },
                { key: "status", label: "Trạng thái" },
              ]}
              emptyText="Chưa có danh sách nhân sự."
            />
          </section>
        </section>
      );
    }

    if (activeId === "roles") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Role catalog</h2>
                <p>Danh sách role chuẩn và số permission đang gắn.</p>
              </div>
            </div>
            <Table
              rows={roles}
              columns={[
                { key: "name", label: "Role" },
                { key: "roleGroupLabel", label: "Nhom" },
                { key: "permissions", label: "Permission", render: (row) => row.permissions?.length || 0 },
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "branches" || activeId === "branch") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Chi nhánh</h2>
                <p>Danh sách chi nhánh và kho gắn kèm.</p>
              </div>
            </div>
            <Table
              rows={branches}
              columns={[
                { key: "name", label: "Ten chi nhanh" },
                { key: "location", label: "Khu vuc", render: (row) => [row.city, row.district].filter(Boolean).join(" / ") || "-" },
                { key: "manager", label: "Quản lý", render: (row) => row.manager?.fullName || "-" },
                { key: "warehouses", label: "Kho", render: (row) => row.warehouses.map((warehouse) => warehouse.name).join(", ") || "-" },
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "notifications") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Thông báo điều phối từ cấp trên</h2>
                <p>Theo dõi các yêu cầu điều phối, phê duyệt và báo cáo được gửi xuống chi nhánh.</p>
              </div>
            </div>
            <div className={styles.listCards}>
              {notifications.map((item) => (
                <article key={item.id} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{getNotificationTitle(item)}</strong>
                    <span>{item.isRead ? "Đã đọc" : "Mới"}</span>
                  </div>
                  <p>{getNotificationBody(item)}</p>
                  <div className={styles.ticketMeta}>
                    <span>{dateTime(item.createdAt)}</span>
                  </div>
                  {!item.isRead ? (
                    <div className={styles.ticketActions}>
                      <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>Đánh dấu đã đọc</button>
                    </div>
                  ) : null}
                </article>
              ))}
              {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo điều phối nào.</div> : null}
            </div>
          </section>
        </section>
      );
    }

    if (activeId === "audit" || activeId === "logs") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Audit moi nhat</h2>
                <p>Theo dõi các thay đổi quan trọng toàn hệ thống.</p>
              </div>
            </div>
            <div className={styles.listCards}>
              {auditLogs.map((item) => (
                <article key={item.id} className={styles.ticketCard}>
                  <div className={styles.ticketTop}>
                    <strong>{item.module}</strong>
                    <span>{item.action}</span>
                  </div>
                  <p>{item.description || "Audit event"}</p>
                  <div className={styles.ticketMeta}>
                    <span>{item.user?.email || "-"}</span>
                    <span>{dateTime(item.createdAt)}</span>
                  </div>
                </article>
              ))}
              {!auditLogs.length && <div className={styles.emptyBox}>Chưa có audit log.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (["attendance", "payroll", "recruitment"].includes(activeId)) {
      if (roleScope === "hr" && activeId === "attendance") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Quản lý ca làm và lịch làm việc</h2>
                  <p>HR tạo ca, cập nhật ca, gán nhân viên và theo dõi toàn bộ lịch làm việc giữa các chi nhánh.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Chi nhánh
                  <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Tên ca
                  <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveShiftConfig} disabled={loading}>
                    {shiftEditId ? "Lưu cập nhật ca" : "Tạo ca làm"}
                  </button>
                  {shiftEditId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShiftEditId("");
                        setShiftForm((current) => ({
                          ...current,
                          name: branches.find((branch) => String(branch.id) === String(current.branchId))?.name
                            ? `${branches.find((branch) => String(branch.id) === String(current.branchId))?.name} - Ca mới`
                            : "",
                        }));
                      }}
                      disabled={loading}
                    >
                      Hủy chỉnh sửa
                    </button>
                  ) : null}
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Gán ca cho nhân viên</h2>
                  <p>Phân ca cho nhân viên theo chi nhánh, hỗ trợ supervisor và các bộ phận vận hành tại cửa hàng.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Ca làm
                  <select value={shiftAssignment.shiftId} onChange={(event) => setShiftAssignment((current) => ({ ...current, shiftId: event.target.value }))}>
                    <option value="">Chọn ca</option>
                    {shifts.map((shift) => (
                      <option key={shift.id} value={shift.id}>
                        {shift.name} - {shift.branch?.name || "-"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Nhân viên
                  <select value={shiftAssignment.staffId} onChange={(event) => setShiftAssignment((current) => ({ ...current, staffId: event.target.value }))}>
                    <option value="">Chọn nhân viên</option>
                    {hrShiftStaffOptions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.fullName} - {item.role?.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={assignStaffToShift} disabled={loading}>
                    Gán ca
                  </button>
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Lịch làm việc</h2>
                  <p>Danh sách ca đã tạo, trạng thái vận hành và nhân sự đang được phân công.</p>
                </div>
              </div>
              <Table
                rows={shifts}
                columns={[
                  { key: "name", label: "Ca làm" },
                  { key: "branch", label: "Chi nhánh", render: (row) => row.branch?.name || "-" },
                  { key: "status", label: "Trạng thái" },
                  { key: "startTime", label: "Bắt đầu", render: (row) => dateTime(row.startTime || row.createdAt) },
                  {
                    key: "staffs",
                    label: "Nhân viên",
                    render: (row) => row.staffs?.map((item) => item.staff?.fullName || item.user?.fullName || "-").join(", ") || "Chưa gán",
                  },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        <button type="button" onClick={() => startShiftEdit(row)} disabled={loading}>
                          Sửa ca
                        </button>
                        {row.status !== "CLOSED" ? (
                          <button type="button" onClick={() => closeShift(row.id)} disabled={loading}>
                            Đóng ca
                          </button>
                        ) : null}
                      </div>
                    ),
                  },
                ]}
                emptyText="Chưa có ca làm việc nào."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Chấm công</h2>
                  <p>HR xem chấm công toàn hệ thống để đối soát lịch làm việc và trạng thái làm việc.</p>
                </div>
              </div>
              <Table
                rows={attendances}
                columns={[
                  { key: "id", label: "Mã" },
                  { key: "name", label: "Nhân viên", render: (row) => row.user?.fullName || "-" },
                  { key: "date", label: "Ngày", render: (row) => dateTime(row.date) },
                  { key: "checkIn", label: "Check-in", render: (row) => dateTime(row.checkIn) },
                  { key: "status", label: "Trạng thái" },
                ]}
                emptyText="Chưa có dữ liệu chấm công."
              />
            </section>
          </section>
        );
      }

      if (roleScope === "hr" && activeId === "recruitment") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo hồ sơ ứng viên</h2>
                  <p>HR tạo và theo dõi pipeline tuyển dụng ngay trên dashboard.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Họ tên
                  <input value={candidateForm.fullName} onChange={(event) => setCandidateForm((current) => ({ ...current, fullName: event.target.value }))} />
                </label>
                <label>
                  Email
                  <input value={candidateForm.email} onChange={(event) => setCandidateForm((current) => ({ ...current, email: event.target.value }))} />
                </label>
                <label>
                  Số điện thoại
                  <input value={candidateForm.phone} onChange={(event) => setCandidateForm((current) => ({ ...current, phone: event.target.value }))} />
                </label>
                <label>
                  Vị trí
                  <input value={candidateForm.position} onChange={(event) => setCandidateForm((current) => ({ ...current, position: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={candidateForm.notes} onChange={(event) => setCandidateForm((current) => ({ ...current, notes: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitCandidate} disabled={loading}>
                    Thêm ứng viên
                  </button>
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách ứng viên</h2>
                  <p>Theo dõi trạng thái tuyển dụng và vị trí ứng tuyển của từng ứng viên.</p>
                </div>
              </div>
              <Table
                columns={[
                  { key: "id", label: "Mã" },
                  { key: "fullName", label: "Họ tên" },
                  { key: "email", label: "Email" },
                  { key: "phone", label: "Số điện thoại" },
                  { key: "position", label: "Vị trí" },
                  { key: "status", label: "Trạng thái" },
                ]}
                rows={candidates}
                emptyText="Chưa có dữ liệu tuyển dụng."
              />
            </section>
          </section>
        );
      }

      const hrTitles = {
        attendance: "Chấm công",
        payroll: "Bảng lương",
        recruitment: "Tuyển dụng"
      };

      const columnsMap = {
        attendance: [
          { key: "id", label: "Mã" },
          { key: "name", label: "Tên Nhân Viên", render: (row) => row.user?.fullName },
          { key: "date", label: "Ngày", render: (row) => dateTime(row.date) },
          { key: "checkIn", label: "Check-in", render: (row) => dateTime(row.checkIn) },
          { key: "status", label: "Trạng thái" }
        ],
        payroll: [
          { key: "id", label: "Mã" },
          { key: "name", label: "Tên Nhân Viên", render: (row) => row.user?.fullName },
          { key: "period", label: "Kỳ lương", render: (row) => `${row.month}/${row.year}` },
          { key: "netSalary", label: "Thực lãnh", render: (row) => money(row.netSalary) },
          { key: "status", label: "Trạng thái" }
        ],
        recruitment: [
          { key: "id", label: "Mã" },
          { key: "fullName", label: "Họ Tên" },
          { key: "position", label: "Vị trí" },
          { key: "status", label: "Trạng thái" }
        ]
      };

      const rowsMap = {
        attendance: attendances,
        payroll: payrolls,
        recruitment: candidates
      };

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{hrTitles[activeId]}</h2><p>Chức năng quản lý {hrTitles[activeId].toLowerCase()} cho khối Nhân sự.</p></div>
            </div>
            <Table 
              columns={columnsMap[activeId]} 
              rows={rowsMap[activeId]} 
              emptyText={`Chưa có dữ liệu cho ${hrTitles[activeId].toLowerCase()}.`} 
            />
          </section>
        </section>
      );
    }

    if (["partners", "campaigns", "leads", "contracts", "performance"].includes(activeId)) {
      const bodTitles = {
        partners: "Đối tác",
        campaigns: "Chiến dịch Marketing",
        leads: "Khách hàng tiềm năng",
        contracts: "Hợp đồng",
        performance: "Hiệu suất & KPI"
      };

      const columnsMap = {
        partners: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên đối tác" },
          { key: "type", label: "Loại" },
          { key: "status", label: "Trạng thái" }
        ],
        campaigns: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên chiến dịch" },
          { key: "partner", label: "Đối tác", render: (row) => row.partner?.name || "-" },
          { key: "status", label: "Trạng thái" }
        ],
        leads: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên Khách Hàng" },
          { key: "phone", label: "Số ĐT" },
          { key: "status", label: "Trạng thái" }
        ],
        contracts: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "title", label: "Hợp đồng" },
          { key: "partner", label: "Đối tác", render: (row) => row.partner?.name || "-" },
          { key: "value", label: "Giá trị", render: (row) => money(row.value) },
          { key: "status", label: "Trạng thái" }
        ]
      };

      const rowsMap = {
        partners,
        campaigns,
        leads,
        contracts
      };

      if (activeId === "performance") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Hiệu suất & KPI</h2><p>Báo cáo tổng quan về hiệu suất chiến dịch.</p></div>
              </div>
              <div className={styles.metricGrid}>
              {bodSummary ? (
                <>
                  <article className={styles.metricCard}><span>Khách hàng</span><strong>{bodSummary.customers}</strong></article>
                  <article className={styles.metricCard}><span>Lead cần chăm sóc</span><strong>{bodSummary.leads}</strong></article>
                  <article className={styles.metricCard}><span>Doanh thu online</span><strong>{money(bodSummary.revenue)}</strong></article>
                  <article className={styles.metricCard}><span>Đơn hủy</span><strong>{bodSummary.cancelled}</strong></article>
                </>
              ) : <p>Đang tải dữ liệu...</p>}
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Đơn hàng gần đây</h2></div>
              </div>
              <Table 
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "amount", label: "Giá trị", render: (row) => money(row.totalAmount) },
                  { key: "status", label: "Trạng thái" },
                ]}
                rows={bodSummary?.latestOrders || []}
                emptyText="Chưa có dữ liệu."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{bodTitles[activeId]}</h2><p>Chức năng quản lý {bodTitles[activeId].toLowerCase()} cho khối điều hành.</p></div>
            </div>
            <Table 
              columns={columnsMap[activeId]} 
              rows={rowsMap[activeId]} 
              emptyText={`Chưa có dữ liệu cho ${bodTitles[activeId].toLowerCase()}.`} 
            />
          </section>
        </section>
      );
    }

    if (roleScope === "tech-staff" && ["warranty", "appointments", "handover", "diagnostics", "parts", "quality", "settings"].includes(activeId)) {
      if (activeId === "warranty") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách yêu cầu bảo hành</h2>
                  <p>Tiếp nhận case bảo hành đã được service đẩy sang kỹ thuật và cập nhật tiến độ xử lý.</p>
                </div>
              </div>
              <Table
                rows={techWarrantyTickets}
                columns={[
                  { key: "id", label: "Case", render: (row) => `#${row.id}` },
                  { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                  { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
                  { key: "subject", label: "Mô tả" },
                  { key: "status", label: "Trạng thái" },
                  { key: "assignedTech", label: "Tech", render: (row) => row.assignedTech?.fullName || "-" },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        <button type="button" onClick={() => acceptTechTicket(row)} disabled={loading || row.status === "TECH_REVIEWING"}>
                          Tiếp nhận
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const linkedFaulty = techFaultyRows.find((item) => String(item.product?.id || "") === String(row.product?.id || ""));
                            if (linkedFaulty) preloadTechDiagnostic(linkedFaulty);
                          }}
                        >
                          Kiểm tra
                        </button>
                      </div>
                    ),
                  },
                ]}
                emptyText="Chưa có yêu cầu bảo hành nào cần kỹ thuật xử lý."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách sản phẩm lỗi</h2>
                  <p>Quản lý kho hàng lỗi, cập nhật trạng thái và mở nhanh phiếu kiểm tra kỹ thuật.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                {techFaultyRows.map((item) => (
                  <article key={item.id} className={styles.ticketCard}>
                    <div className={styles.ticketTop}>
                      <strong>{item.product?.name || "-"}</strong>
                      <span>{item.status}</span>
                    </div>
                    <p>{item.reason}</p>
                    <div className={styles.ticketMeta}>
                      <span>{item.warehouse?.branch?.name || "-"}</span>
                      <span>SL: {item.quantity}</span>
                      <span>{dateTime(item.createdAt)}</span>
                    </div>
                    <div className={styles.ticketMeta}>
                      <span>{getTechClassificationLabel(item.latestDiagnostic?.classification)}</span>
                      <span>{getTechRecommendationLabel(item.latestDiagnostic?.recommendation)}</span>
                    </div>
                    <div className={styles.ticketActions}>
                      <button type="button" onClick={() => preloadTechDiagnostic(item)}>Lập phiếu KT</button>
                      {["REPAIRING", "WARRANTY", "DISPOSAL", "RESOLVED"].map((status) => (
                        <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                          {status}
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
                {!techFaultyRows.length ? <div className={styles.emptyBox}>Chưa có sản phẩm lỗi nào trong phạm vi chi nhánh.</div> : null}
              </div>
            </section>
          </section>
        );
      }

      if (activeId === "diagnostics") {
        const selectedFaultyCase = techFaultyRows.find((item) => String(item.id) === String(techForm.faultyProductId)) || techFaultyRows[0] || null;

        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Phiếu kiểm tra kỹ thuật</h2>
                  <p>Cập nhật kết quả kiểm tra, phân loại lỗi, đính kèm minh chứng và đề xuất hướng xử lý.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Case hàng lỗi
                  <select value={techForm.faultyProductId} onChange={(event) => setTechForm((current) => ({ ...current, faultyProductId: event.target.value }))}>
                    <option value="">Chọn case lỗi</option>
                    {techFaultyRows.map((item) => (
                      <option key={item.id} value={item.id}>
                        #{item.id} - {item.product?.name || "-"} - {item.warehouse?.branch?.name || "-"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Mã phiếu kiểm tra
                  <input value={techForm.inspectionFormCode} onChange={(event) => setTechForm((current) => ({ ...current, inspectionFormCode: event.target.value }))} placeholder="KT-001" />
                </label>
                <label className={styles.fullSpan}>
                  Mô tả lỗi / hiện tượng
                  <textarea value={techForm.issue} onChange={(event) => setTechForm((current) => ({ ...current, issue: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Kết quả kiểm tra kỹ thuật
                  <textarea value={techForm.inspectionResult} onChange={(event) => setTechForm((current) => ({ ...current, inspectionResult: event.target.value }))} />
                </label>
                <label>
                  Phân loại lỗi
                  <select value={techForm.classification} onChange={(event) => setTechForm((current) => ({ ...current, classification: event.target.value }))}>
                    <option value="USER_ERROR">Lỗi người dùng</option>
                    <option value="TECHNICAL_ERROR">Lỗi kỹ thuật</option>
                    <option value="MANUFACTURER_ERROR">Lỗi nhà sản xuất</option>
                  </select>
                </label>
                <label>
                  Đề xuất xử lý
                  <select value={techForm.recommendation} onChange={(event) => setTechForm((current) => ({ ...current, recommendation: event.target.value }))}>
                    <option value="REPAIR">Sửa</option>
                    <option value="REPLACE">Đổi</option>
                    <option value="SEND_VENDOR">Gửi NCC</option>
                    <option value="WARRANTY_REJECTED">Từ chối bảo hành</option>
                  </select>
                </label>
                <label>
                  Trạng thái xử lý lỗi
                  <select value={techForm.faultyStatus} onChange={(event) => setTechForm((current) => ({ ...current, faultyStatus: event.target.value }))}>
                    <option value="REPAIRING">REPAIRING</option>
                    <option value="WARRANTY">WARRANTY</option>
                    <option value="DISPOSAL">DISPOSAL</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </label>
                <label>
                  Trạng thái phiếu KT
                  <select value={techForm.status} onChange={(event) => setTechForm((current) => ({ ...current, status: event.target.value }))}>
                    <option value="DRAFT">DRAFT</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="ESCALATED">ESCALATED</option>
                  </select>
                </label>
                <label className={styles.fullSpan}>
                  Hình ảnh / video minh chứng
                  <textarea
                    value={techForm.evidenceUrls}
                    onChange={(event) => setTechForm((current) => ({ ...current, evidenceUrls: event.target.value }))}
                    placeholder="Mỗi dòng một URL hình ảnh hoặc video minh chứng"
                  />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveTechDiagnostic} disabled={loading}>Lưu phiếu kỹ thuật</button>
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Case đang chọn</h2>
                  <p>Tổng hợp nhanh sản phẩm lỗi, kho lỗi và biên bản mới nhất.</p>
                </div>
              </div>
              {selectedFaultyCase ? (
                <div className={styles.orderDetailGrid}>
                  <div className={styles.orderDetailBlock}>
                    <span>Sản phẩm</span>
                    <strong>{selectedFaultyCase.product?.name || "-"}</strong>
                    <p>{selectedFaultyCase.product?.sku || "-"}</p>
                  </div>
                  <div className={styles.orderDetailBlock}>
                    <span>Kho lỗi</span>
                    <strong>{selectedFaultyCase.warehouse?.name || "-"}</strong>
                    <p>{selectedFaultyCase.warehouse?.branch?.name || "-"}</p>
                  </div>
                  <div className={styles.orderDetailBlock}>
                    <span>Biên bản gần nhất</span>
                    <strong>{selectedFaultyCase.latestDiagnostic?.inspectionFormCode || "-"}</strong>
                    <p>{dateTime(selectedFaultyCase.latestDiagnostic?.createdAt || selectedFaultyCase.createdAt)}</p>
                  </div>
                </div>
              ) : (
                <div className={styles.emptyBox}>Chọn một case để bắt đầu kiểm tra kỹ thuật.</div>
              )}
            </section>
          </section>
        );
      }

      if (activeId === "settings" || activeId === "handover") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Escalation xử lý hàng lỗi</h2>
                  <p>Gửi yêu cầu xử lý hàng lỗi lên supervisor, operations manager hoặc BOD khi cần phê duyệt thêm.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Case lỗi
                  <select value={techForm.faultyProductId} onChange={(event) => setTechForm((current) => ({ ...current, faultyProductId: event.target.value }))}>
                    <option value="">Chọn case lỗi</option>
                    {techFaultyRows.map((item) => (
                      <option key={item.id} value={item.id}>
                        #{item.id} - {item.product?.name || "-"}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Gửi lên
                  <select value={techForm.escalationTarget} onChange={(event) => setTechForm((current) => ({ ...current, escalationTarget: event.target.value }))}>
                    <option value="STORE_SUPERVISOR">STORE_SUPERVISOR</option>
                    <option value="OPERATIONS_MANAGER">OPERATIONS_MANAGER</option>
                    <option value="BOD">BOD</option>
                  </select>
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú escalation
                  <textarea value={techForm.escalationNote} onChange={(event) => setTechForm((current) => ({ ...current, escalationNote: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={escalateTechCase} disabled={loading}>Gửi yêu cầu xử lý</button>
                </div>
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Handover / đề xuất xử lý</h2>
                  <p>Theo dõi đề xuất sửa, đổi, gửi NCC hoặc từ chối bảo hành theo từng case.</p>
                </div>
              </div>
              <Table
                rows={techFaultyRows}
                columns={[
                  { key: "id", label: "Case", render: (row) => `#${row.id}` },
                  { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
                  { key: "warehouse", label: "Kho lỗi", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.latestDiagnostic?.classification) },
                  { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.latestDiagnostic?.recommendation) },
                ]}
                emptyText="Chưa có case handover nào."
              />
            </section>
          </section>
        );
      }

      if (activeId === "appointments") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Lịch hẹn kỹ thuật</h2>
                  <p>Theo dõi lịch hẹn khách hàng liên quan đến bảo hành và kiểm tra thiết bị.</p>
                </div>
              </div>
              <Table
                rows={appointments}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "customer", label: "Khách", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
                  { key: "serviceType", label: "Dịch vụ" },
                  { key: "scheduleAt", label: "Lịch hẹn", render: (row) => dateTime(row.scheduleAt) },
                  { key: "status", label: "Trạng thái" },
                  { key: "notes", label: "Ghi chú" },
                ]}
                emptyText="Chưa có lịch hẹn kỹ thuật nào."
              />
            </section>
          </section>
        );
      }

      if (activeId === "parts") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Kho linh kiện kỹ thuật</h2>
                  <p>Theo dõi linh kiện phục vụ sửa chữa để đối chiếu với đề xuất xử lý.</p>
                </div>
              </div>
              <Table
                rows={parts}
                columns={[
                  { key: "sku", label: "SKU" },
                  { key: "name", label: "Linh kiện" },
                  { key: "quantity", label: "Tồn" },
                  { key: "price", label: "Giá", render: (row) => money(row.price) },
                  { key: "status", label: "Trạng thái" },
                ]}
                emptyText="Chưa có dữ liệu linh kiện."
              />
            </section>
          </section>
        );
      }

      if (activeId === "quality") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Lịch sử xử lý bảo hành</h2>
                  <p>Xem lại các phiếu kiểm tra và kết quả xử lý gần đây của kỹ thuật.</p>
                </div>
              </div>
              <Table
                rows={techHistoryRows}
                columns={[
                  { key: "id", label: "Case", render: (row) => `#${row.id}` },
                  { key: "productName", label: "Sản phẩm" },
                  { key: "sku", label: "SKU" },
                  { key: "branchName", label: "Chi nhánh" },
                  { key: "faultyStatus", label: "Trạng thái" },
                  { key: "classification", label: "Phân loại", render: (row) => getTechClassificationLabel(row.classification) },
                  { key: "recommendation", label: "Đề xuất", render: (row) => getTechRecommendationLabel(row.recommendation) },
                  { key: "inspectionFormCode", label: "Phiếu KT" },
                  { key: "inspectedAt", label: "Cập nhật", render: (row) => dateTime(row.inspectedAt) },
                ]}
                emptyText="Chưa có lịch sử xử lý bảo hành."
              />
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Báo cáo số lượng lỗi theo sản phẩm</h2>
                  <p>Tổng hợp nhanh số case lỗi, trạng thái xử lý và phân loại lỗi theo từng SKU.</p>
                </div>
              </div>
              <Table
                rows={techFaultyReportRows}
                columns={[
                  { key: "productName", label: "Sản phẩm" },
                  { key: "sku", label: "SKU" },
                  { key: "totalCases", label: "Tổng lỗi" },
                  { key: "pendingCases", label: "Đang mở" },
                  { key: "resolvedCases", label: "Đã xử lý" },
                  { key: "userErrorCount", label: "Lỗi người dùng" },
                  { key: "technicalErrorCount", label: "Lỗi kỹ thuật" },
                  { key: "manufacturerErrorCount", label: "Lỗi NSX" },
                ]}
                emptyText="Chưa có dữ liệu báo cáo lỗi theo sản phẩm."
              />
            </section>
          </section>
        );
      }
    }

    if (activeId === "customers") {
      if (roleScope === "service-staff") {
        const selectedCustomer = customers.find((customer) => String(customer.id) === String(selectedCustomerId)) || filteredCustomers[0] || null;
        const customerRelatedTickets = filteredServiceTickets.filter((ticket) => String(ticket.customer?.id || ticket.customerId || "") === String(selectedCustomer?.id || ""));

        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Khách hàng online</h2>
                  <p>Xem hồ sơ cơ bản, đơn gần đây và lịch sử CSKH của khách.</p>
                </div>
              </div>
              <div className={styles.posCustomerLayout}>
                <div className={styles.posCustomerList}>
                  <div className={styles.posSearchBox}>
                    <Search size={17} strokeWidth={2} />
                    <input value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="Tìm theo tên, số điện thoại hoặc email" />
                  </div>
                  <div className={styles.customerCardList}>
                    {filteredCustomers.map((customer) => (
                      <button
                        key={customer.id}
                        type="button"
                        className={`${styles.customerCard} ${String(selectedCustomer?.id) === String(customer.id) ? styles.customerCardActive : ""}`}
                        onClick={() => setSelectedCustomerId(String(customer.id))}
                      >
                        <strong>{getCustomerLabel(customer)}</strong>
                        <span>{getCustomerContact(customer)}</span>
                        <small>{customer.orders?.length || 0} đơn gần đây</small>
                      </button>
                    ))}
                  </div>
                </div>
                <section className={styles.customerFormPanel}>
                  {selectedCustomer ? (
                    <>
                      <div className={styles.orderDetailGrid}>
                        <div className={styles.orderDetailBlock}>
                          <span>Khách hàng</span>
                          <strong>{getCustomerLabel(selectedCustomer)}</strong>
                          <p>{getCustomerContact(selectedCustomer)}</p>
                        </div>
                        <div className={styles.orderDetailBlock}>
                          <span>Trạng thái</span>
                          <strong>{selectedCustomer.status || "ACTIVE"}</strong>
                          <p>{dateTime(selectedCustomer.createdAt)}</p>
                        </div>
                        <div className={styles.orderDetailBlock}>
                          <span>Phiếu CSKH</span>
                          <strong>{customerRelatedTickets.length}</strong>
                          <p>Gồm hỗ trợ đơn, đổi trả, bảo hành</p>
                        </div>
                      </div>
                      <Table
                        rows={selectedCustomer.orders || []}
                        columns={[
                          { key: "id", label: "Đơn", render: (row) => `#${row.id}` },
                          { key: "status", label: "Trạng thái" },
                          { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                          { key: "createdAt", label: "Ngày tạo", render: (row) => dateTime(row.createdAt) },
                        ]}
                        emptyText="Khách chưa có đơn online gần đây."
                      />
                      <Table
                        rows={customerRelatedTickets}
                        columns={[
                          { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                          { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                          { key: "status", label: "Trạng thái" },
                          { key: "subject", label: "Tiêu đề" },
                          { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                        ]}
                        emptyText="Chưa có lịch sử chăm sóc cho khách này."
                      />
                    </>
                  ) : (
                    <div className={styles.emptyBox}>Chọn một khách hàng để xem hồ sơ.</div>
                  )}
                </section>
              </div>
            </section>
          </section>
        );
      }

      if (roleScope === "supervisor") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Toàn bộ đơn online của chi nhánh</h2>
                  <p>Xem số đơn theo trạng thái, duyệt hủy đơn vượt quyền nhân viên và theo dõi tiến độ xử lý.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Trạng thái
                  <select value={onlineOrderStatusFilter} onChange={(event) => setOnlineOrderStatusFilter(event.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING", "DELIVERED", "CANCELLED"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <Table
                rows={filteredOnlineOrders}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "customer", label: "Khách hàng", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
                  { key: "status", label: "Trạng thái" },
                  { key: "assignedStaff", label: "Phụ trách", render: (row) => row.assignedStaff?.fullName || "-" },
                  { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                  { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        {row.status === "PENDING_CONFIRMATION" ? (
                          <button type="button" onClick={() => updateOnlineOrderStatus(row.id, "CONFIRMED")} disabled={loading}>Xác nhận</button>
                        ) : null}
                        {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING"].includes(row.status) ? (
                          <button type="button" onClick={() => updateOnlineOrderStatus(row.id, "CANCELLED")} disabled={loading}>Duyệt hủy</button>
                        ) : null}
                      </div>
                    ),
                  },
                ]}
                emptyText="Chưa có đơn online trong chi nhánh."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Khách hàng tại quầy</h2>
                <p>Chọn khách cho đơn, tạo mới nhanh và cập nhật hồ sơ cơ bản khi cần.</p>
              </div>
            </div>
            <div className={styles.posCustomerLayout}>
              <div className={styles.posCustomerList}>
                <div className={styles.posSearchBox}>
                  <Search size={17} strokeWidth={2} />
                  <input
                    value={customerSearch}
                    onChange={(event) => setCustomerSearch(event.target.value)}
                    placeholder="Tìm khách theo tên, số điện thoại hoặc email"
                  />
                </div>
                <div className={styles.customerCardList}>
                  {filteredCustomers.map((customer) => (
                    <button
                      key={customer.id}
                      type="button"
                      className={`${styles.customerCard} ${String(selectedCustomerId) === String(customer.id) ? styles.customerCardActive : ""}`}
                      onClick={() => {
                        setSelectedCustomerId(String(customer.id));
                        startCustomerEdit(customer);
                      }}
                    >
                      <strong>{getCustomerLabel(customer)}</strong>
                      <span>{getCustomerContact(customer)}</span>
                      <small>{customer.loyaltyTier || customer.status || "Khách lẻ / walk-in"}</small>
                    </button>
                  ))}
                  {!filteredCustomers.length ? <div className={styles.emptyBox}>Chưa tìm thấy khách hàng phù hợp.</div> : null}
                </div>
              </div>

              <section className={styles.customerFormPanel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>{customerForm.id ? "Cập nhật khách hàng" : "Tạo khách hàng mới"}</h2>
                    <p>Phần này phục vụ trực tiếp cho đơn POS đang thao tác.</p>
                  </div>
                  <div className={styles.inlineActions}>
                    <button type="button" onClick={startCustomerCreate}>
                      <ClipboardPlus size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
                <div className={styles.formGrid}>
                  <label>
                    Họ tên
                    <input value={customerForm.fullName} onChange={(event) => setCustomerForm((current) => ({ ...current, fullName: event.target.value }))} />
                  </label>
                  <label>
                    Số điện thoại
                    <input value={customerForm.phone} onChange={(event) => setCustomerForm((current) => ({ ...current, phone: event.target.value }))} />
                  </label>
                  <label>
                    Email
                    <input value={customerForm.email} onChange={(event) => setCustomerForm((current) => ({ ...current, email: event.target.value }))} />
                  </label>
                  <label>
                    Hạng khách
                    <input value={customerForm.loyaltyTier} onChange={(event) => setCustomerForm((current) => ({ ...current, loyaltyTier: event.target.value }))} placeholder="Member / VIP / Walk-in" />
                  </label>
                  <label className={styles.fullSpan}>
                    Ghi chú
                    <textarea value={customerForm.note} onChange={(event) => setCustomerForm((current) => ({ ...current, note: event.target.value }))} />
                  </label>
                  <div className={styles.formActions}>
                    <button type="button" onClick={submitCustomerForm} disabled={loading}>
                      {customerForm.id ? "Lưu cập nhật" : "Tạo khách hàng"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </section>
        </section>
      );
    }

    if (activeId === "warranty") {
      if (roleScope === "service-staff") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo yêu cầu đổi trả / bảo hành</h2>
                  <p>Gắn trực tiếp yêu cầu hậu mãi vào đơn online đang phụ trách.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Chọn đơn online
                  <select value={ticketForm.orderId} onChange={(event) => {
                    setTicketForm((current) => ({ ...current, orderId: event.target.value }));
                    const nextOrder = onlineOrders.find((order) => String(order.id) === String(event.target.value));
                    if (nextOrder) syncServiceOrderForm(nextOrder);
                  }}>
                    <option value="">Chọn đơn online</option>
                    {onlineOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        #{order.id} - {getCustomerLabel(order.customer)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Loại yêu cầu
                  <select value={ticketForm.type} onChange={(event) => setTicketForm((current) => ({ ...current, type: event.target.value }))}>
                    <option value="RETURN">Đổi trả</option>
                    <option value="WARRANTY">Bảo hành</option>
                  </select>
                </label>
                <label className={styles.fullSpan}>
                  Lý do
                  <textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Mô tả tình trạng đơn, sản phẩm hoặc yêu cầu của khách" />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú thêm
                  <textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách muốn gọi lại trước 17h, đổi model tương đương..." />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu</button>
                </div>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách hậu mãi đã tạo</h2>
                  <p>Theo dõi trạng thái đổi trả và bảo hành của khách online.</p>
                </div>
              </div>
              <Table
                rows={returnWarrantyRows}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                  { key: "order", label: "Đơn", render: (row) => `#${row.order?.id || row.orderId || "-"}` },
                  { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
                  { key: "status", label: "Trạng thái" },
                  { key: "subject", label: "Nội dung" },
                  { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                ]}
                emptyText="Chưa có yêu cầu đổi trả hoặc bảo hành nào."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Đổi trả và bảo hành</h2>
                <p>Tạo yêu cầu sau bán hàng từ các đơn do bạn đã lập tại quầy.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Chọn đơn
                <select value={ticketForm.orderId} onChange={(event) => setTicketForm((current) => ({ ...current, orderId: event.target.value }))}>
                  <option value="">Chọn đơn bán tại quầy</option>
                  {myPosOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      #{order.id} - {getCustomerLabel(order.customer)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Loại yêu cầu
                <select value={ticketForm.type} onChange={(event) => setTicketForm((current) => ({ ...current, type: event.target.value }))}>
                  <option value="RETURN">Đổi trả</option>
                  <option value="WARRANTY">Bảo hành</option>
                </select>
              </label>
              <label className={styles.fullSpan}>
                Lý do
                <textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Mô tả lỗi, tình trạng máy hoặc mong muốn đổi trả của khách" />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú thêm
                <textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách mang đủ phụ kiện, cần gọi lại trước 18h..." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu</button>
              </div>
            </div>
          </section>

          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Trạng thái yêu cầu</h2>
                <p>Theo dõi tất cả hồ sơ đổi trả và bảo hành bạn đã tiếp nhận.</p>
              </div>
            </div>
            <Table
              rows={returnWarrantyRows}
              columns={[
                { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                { key: "order", label: "Đơn", render: (row) => `#${row.order?.id || row.orderId || "-"}` },
                { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
                { key: "status", label: "Trạng thái" },
                { key: "reason", label: "Nội dung", render: (row) => row.reason || row.note || "-" },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              ]}
              emptyText="Chưa có yêu cầu đổi trả hoặc bảo hành."
            />
          </section>
        </section>
      );
    }

    if (activeId === "notifications") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Thông báo nội bộ</h2>
                <p>Các thông báo liên quan đến đơn hàng, kho lấy hàng và phối hợp hậu mãi.</p>
              </div>
              <div className={styles.inlineActions}>
                <button type="button" onClick={() => workbenchApi.listNotifications().then((data) => setNotifications(data || []))} disabled={loading}>
                  <RefreshCcw size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
            <div className={styles.notificationListPanel}>
              {notifications.map((item) => (
                <article key={item.id} className={`${styles.notificationCard} ${!item.readAt && item.isRead !== true ? styles.notificationCardUnread : ""}`}>
                  <div className={styles.notificationCardHeader}>
                    <div>
                      <strong>{getNotificationTitle(item)}</strong>
                      <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                    </div>
                    {!item.readAt && item.isRead !== true ? <BellDot size={16} strokeWidth={2} /> : null}
                  </div>
                  <p>{getNotificationBody(item) || "Thông báo này chưa có mô tả chi tiết."}</p>
                  <div className={styles.ticketMeta}>
                    <span>{dateTime(item.createdAt)}</span>
                    {!item.readAt && item.isRead !== true ? (
                      <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>Đánh dấu đã đọc</button>
                    ) : (
                      <span>Đã đọc</span>
                    )}
                  </div>
                </article>
              ))}
              {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo nội bộ nào.</div> : null}
            </div>
          </section>
        </section>
      );
    }

    if (["sales", "checkout"].includes(activeId)) {
      return (
        <section className={styles.posWorkbench}>
          <section className={styles.posLayout}>
            <section className={`${styles.panel} ${styles.posCatalog}`}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Phần mềm bán hàng (POS)</h2>
                  <p>Tìm kiếm sản phẩm, xem chi tiết, kiểm tra tồn kho chi nhánh và tạo đơn bán tại quầy.</p>
                </div>
              </div>

              <div className={styles.posInfoBar}>
                <div className={styles.posInfoChip}><Package size={14} strokeWidth={2} /> Tồn chi nhánh: {posInventoryRows.reduce((sum, row) => sum + Number(row.availableQuantity || 0), 0)}</div>
                <div className={styles.posInfoChip}><ShoppingBag size={14} strokeWidth={2} /> SKU hiển thị: {filteredPosInventory.length}</div>
                <div className={styles.posInfoChip}><Bell size={14} strokeWidth={2} /> Chưa đọc: {unreadNotificationsCount}</div>
              </div>

              <div className={styles.posToolbar}>
                <div className={styles.posSearchBox}>
                  <Search size={17} strokeWidth={2} />
                  <input
                    value={posSearch}
                    onChange={(event) => {
                      setPosSearch(event.target.value);
                      setPosPage(1);
                    }}
                    placeholder="Tìm sản phẩm theo tên, SKU hoặc chương trình khuyến mãi"
                  />
                </div>
                <div className={styles.posCategoryTabs}>
                  <button
                    type="button"
                    className={posCategory === "all" ? styles.posCategoryActive : ""}
                    onClick={() => {
                      setPosCategory("all");
                      setPosPage(1);
                    }}
                  >
                    Tất cả ({posInventoryRows.length})
                  </button>
                  {posCategories.map((category) => (
                    <button
                      key={category.name}
                      type="button"
                      className={posCategory === category.name ? styles.posCategoryActive : ""}
                      onClick={() => {
                        setPosCategory(category.name);
                        setPosPage(1);
                      }}
                    >
                      {category.name} ({category.count})
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.productGrid}>
                {pagedPosInventory.map((row) => {
                  const product = row.product;
                  const imageSrc = product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url;
                  const isOutOfStock = Number(row.availableQuantity || 0) <= 0;
                  const salePrice = getProductSalePrice(product);
                  const basePrice = getProductBasePrice(product);
                  const promoLabel = getPromotionLabel(product);
                  return (
                    <article
                      key={row.id}
                      className={`${styles.productTile} ${isOutOfStock ? styles.productTileDisabled : ""} ${String(selectedProductId) === String(row.id) ? styles.productTileSelected : ""}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedProductId(String(row.id))}
                    >
                      <span className={styles.productMedia}>
                        {imageSrc ? <img src={imageSrc} alt={product.name} /> : <span className={styles.productImageFallback}>{product.name}</span>}
                        {isOutOfStock ? <em>HẾT HÀNG</em> : null}
                      </span>
                      <span className={styles.productSku}>{product.sku}</span>
                      <strong>{product.name}</strong>
                      {promoLabel ? <span className={styles.productPromoLabel}>{promoLabel}</span> : null}
                      <span className={styles.productFooter}>
                        <b>{money(salePrice)} đ</b>
                        <small>TỒN: {row.availableQuantity}</small>
                      </span>
                      <div className={styles.productMetaRow}>
                        {basePrice > salePrice ? <span className={styles.strikePrice}>{money(basePrice)} đ</span> : <span>{row.warehouses.length} kho</span>}
                        <button type="button" className={styles.secondaryActionButton} onClick={(event) => { event.stopPropagation(); setSelectedProductId(String(row.id)); }}>
                          <Eye size={14} strokeWidth={2} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className={styles.productRequestButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          addProductToCart(row);
                        }}
                        disabled={loading || isOutOfStock}
                      >
                        Thêm vào đơn
                      </button>
                    </article>
                  );
                })}
                {!filteredPosInventory.length ? <div className={styles.emptyBox}>Không có sản phẩm phù hợp trong tồn kho chi nhánh.</div> : null}
              </div>

              <PaginationControls
                page={safePosPage}
                totalPages={posTotalPages}
                totalItems={filteredPosInventory.length}
                pageSize={POS_PRODUCT_PAGE_SIZE}
                onPageChange={setPosPage}
              />

              {selectedProductRow ? (
                <section className={styles.productInspector}>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>Chi tiết sản phẩm</h2>
                      <p>Giá bán, khuyến mãi và tồn kho tại chi nhánh hiện tại.</p>
                    </div>
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => requestWarehouseForPosProduct(selectedProductRow)} disabled={loading || Number(selectedProductRow.availableQuantity || 0) <= 0}>
                        <PackageCheck size={14} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                  <div className={styles.productInspectorGrid}>
                    <div className={styles.productInspectorVisual}>
                      {(selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url) ? (
                        <img src={selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url} alt={selectedProductRow.product.name} />
                      ) : (
                        <span>{selectedProductRow.product.name}</span>
                      )}
                    </div>
                    <div className={styles.productInspectorContent}>
                      <strong>{selectedProductRow.product.name}</strong>
                      <span>{selectedProductRow.product.sku}</span>
                      <div className={styles.productInspectorMeta}>
                        <div><span>Giá bán</span><b>{money(getProductSalePrice(selectedProductRow.product))} đ</b></div>
                        <div><span>Giá niêm yết</span><b>{money(getProductBasePrice(selectedProductRow.product))} đ</b></div>
                        <div><span>Tồn chi nhánh</span><b>{selectedProductRow.availableQuantity}</b></div>
                        <div><span>Kho đang giữ</span><b>{selectedProductRow.warehouses.join(", ")}</b></div>
                      </div>
                      <p>{getPromotionLabel(selectedProductRow.product) || "Sản phẩm hiện chưa có chương trình khuyến mãi riêng trong dữ liệu."}</p>
                      <div className={styles.inlineActions}>
                        <button type="button" onClick={() => addProductToCart(selectedProductRow)} disabled={loading || Number(selectedProductRow.availableQuantity || 0) <= 0}>
                          <ShoppingBag size={14} strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}
            </section>

            <aside className={`${styles.panel} ${styles.posCartPanel}`}>
              <div className={styles.posCartHeader}>
                <span>{posCart.length}</span>
                <h2>GIỎ HÀNG THANH TOÁN</h2>
              </div>

              <div className={styles.checkoutBox}>
                <div className={styles.customerPicker}>
                  <div className={styles.customerPickerHeader}>
                    <span>KHÁCH HÀNG CỦA ĐƠN</span>
                    <button type="button" className={styles.secondaryActionButton} onClick={() => setActiveId("customers")}>
                      <UserCheck size={14} strokeWidth={2} />
                    </button>
                  </div>
                  <select value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)}>
                    <option value="">Khách lẻ / vãng lai</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
                    ))}
                  </select>
                  <small>{selectedCustomer ? getCustomerContact(selectedCustomer) : "Chưa gắn khách hàng cho đơn này."}</small>
                </div>

                <div className={styles.promoBox}>
                  <span>MÃ GIẢM GIÁ</span>
                  <div className={styles.promoInputRow}>
                    <input value={promoInput} onChange={(event) => setPromoInput(event.target.value.toUpperCase())} placeholder="Nhập mã: POS10 / MEMBER5 / SAVE50" />
                    <button type="button" className={styles.secondaryActionButton} onClick={applyPromoCode}>
                      <BadgePercent size={14} strokeWidth={2} />
                    </button>
                  </div>
                  <div className={styles.promoChipRow}>
                    {Object.values(POS_PROMOTION_PRESETS).map((promo) => (
                      <button key={promo.code} type="button" className={`${styles.promoChip} ${promoCode === promo.code ? styles.promoChipActive : ""}`} onClick={() => { setPromoInput(promo.code); setPromoCode(promo.code); }}>
                        {promo.code}
                      </button>
                    ))}
                  </div>
                  {appliedPromotion ? <small>{appliedPromotion.description}</small> : null}
                </div>
              </div>

              <div className={styles.cartList}>
                {posCart.map((item) => (
                  <div key={item.productId} className={styles.cartLine}>
                    <div className={styles.cartThumb}>
                      {item.imageSrc ? <img src={item.imageSrc} alt={item.name} /> : <span>{item.name}</span>}
                    </div>
                    <div className={styles.cartInfo}>
                      <strong>{item.name}</strong>
                      <span>{item.sku}</span>
                      <small>{money(item.price)} đ</small>
                    </div>
                    <div className={styles.cartControls}>
                      <div className={styles.cartStepper}>
                        <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}>-</button>
                        <strong>{item.quantity}</strong>
                        <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}>+</button>
                      </div>
                      <button type="button" className={styles.cartRemoveButton} onClick={() => updateCartQuantity(item.productId, 0)}>Xóa</button>
                    </div>
                  </div>
                ))}
                {!posCart.length ? (
                  <div className={styles.posEmptyCart}>
                    <ReceiptText size={22} strokeWidth={1.8} />
                    <p>Giỏ hàng trống. Chọn một sản phẩm ở cột trái để xem chi tiết rồi thêm vào đơn.</p>
                  </div>
                ) : null}
              </div>

              <div className={styles.checkoutBox}>
                <div className={styles.paymentMethodGroup}>
                  <span>HÌNH THỨC KHÁCH CHỌN</span>
                  <div>
                    {[
                      ["CASH", "Tiền mặt"],
                      ["CARD", "Cà thẻ"],
                      ["BANK_TRANSFER", "MOMO / CK"],
                    ].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className={posSaleForm.paymentMethod === value ? styles.paymentMethodActive : ""}
                        onClick={() => setPosSaleForm((current) => ({ ...current, paymentMethod: value }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.cashRow}>
                  <label>
                    TIỀN KHÁCH ĐƯA
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={moneyInput(cashReceived)}
                      onChange={(event) => updateCashReceived(event.target.value)}
                      placeholder="0"
                    />
                  </label>
                  <div>
                    <span>TIỀN THỐI KHÁCH</span>
                    <strong>{money(cashChange)} d</strong>
                    {posSaleForm.paymentMethod === "CASH" && cashShortage > 0 ? <small className={styles.warningText}>Thiếu {money(cashShortage)} đ</small> : null}
                  </div>
                </div>

                <textarea
                  value={posSaleForm.note}
                  onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))}
                  placeholder="Ghi chú hóa đơn, yêu cầu gói hàng, dặn kho chuẩn bị..."
                />

                <div className={styles.checkoutSummary}>
                  <span>Tạm tính hàng:</span>
                  <strong>{money(posCartSubtotal)} d</strong>
                  <span>Giảm giá:</span>
                  <strong>{money(promoDiscount)} d</strong>
                  <span>Tổng phải thanh toán:</span>
                  <b>{money(posCartTotal)} d</b>
                </div>

                <div className={styles.invoiceActions}>
                  <button type="button" onClick={() => submitPosSale("pending")} disabled={loading || !posCart.length}>LƯU CHỜ THANH TOÁN</button>
                  <button type="button" onClick={() => submitPosSale("paid")} disabled={loading || !posCart.length}>XÁC NHẬN THANH TOÁN</button>
                  <button type="button" className={styles.secondaryLargeButton} onClick={() => printInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                    <Printer size={14} strokeWidth={2} />
                    In hóa đơn
                  </button>
                  <button type="button" className={styles.secondaryLargeButton} onClick={() => exportInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                    <FileText size={14} strokeWidth={2} />
                    Xuất hóa đơn
                  </button>
                </div>
              </div>
            </aside>
          </section>
        </section>
      );
    }

    if (["products", "catalog", "media", "sections"].includes(activeId)) {
      const sectionMap = {
        products: "products",
        catalog: "categories",
        media: "media",
        sections: "sections",
      };

      return (
        <section className={styles.cmsEmbed}>
          <OverviewPage embedded initialSection={sectionMap[activeId]} />
        </section>
      );
    }

    if (["inbound", "approvals"].includes(activeId)) {
      const otherTitles = {
        inbound: "Phiếu nhập kho",
        approvals: "Phê duyệt yêu cầu"
      };

      if (activeId === "inbound") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Tạo phiếu nhập kho</h2><p>Nhập hàng từ nhà cung cấp vào kho chi nhánh.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho nhập
                  <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Nhà cung cấp
                  <select value={importForm.supplierId} onChange={(event) => setImportForm((current) => ({ ...current, supplierId: event.target.value }))}>
                    {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                  </select>
                </label>
                <label>
                  Sản phẩm
                  <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label>
                  Giá nhập
                  <input type="number" min="0" value={importForm.importPrice} onChange={(event) => setImportForm((current) => ({ ...current, importPrice: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitImportReceipt} disabled={loading}>Tạo phiếu nhập</button>
                </div>
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Yêu cầu nhập đã được duyệt</h2><p>Xác nhận nhập kho cho các procurement request đã được phê duyệt.</p></div>
              </div>
              <div className={styles.listCards}>
                {approvedProcurementRows.map((request) => {
                  const firstItem = request.items?.[0];
                  const isSelected = String(procurementReceiveForm.requestId) === String(request.id);
                  return (
                    <article key={request.id} className={styles.ticketCard}>
                      <div className={styles.ticketTop}>
                        <strong>Yêu cầu #{request.id}</strong>
                        <span>{request.status}</span>
                      </div>
                      <p>{request.warehouse?.branch?.name || "-"} / {request.warehouse?.name || "-"} • {request.items?.length || 0} mặt hàng</p>
                      <div className={styles.ticketMeta}>
                        <span>{request.supplier?.name || "Chưa gắn NCC"}</span>
                        <span>{dateTime(request.bodApprovedAt || request.createdAt)}</span>
                      </div>
                      <div className={styles.formGrid}>
                        <label>
                          Số lượng thực nhập
                          <input
                            type="number"
                            min="1"
                            value={isSelected ? procurementReceiveForm.quantity : firstItem?.quantity || 1}
                            onFocus={() => setProcurementReceiveForm({
                              requestId: String(request.id),
                              quantity: String(firstItem?.quantity || 1),
                              importPrice: String(firstItem?.estimatedImportPrice || 0),
                            })}
                            onChange={(event) => setProcurementReceiveForm((current) => ({ ...current, requestId: String(request.id), quantity: event.target.value }))}
                          />
                        </label>
                        <label>
                          Giá nhập thực tế
                          <input
                            type="number"
                            min="0"
                            value={isSelected ? procurementReceiveForm.importPrice : firstItem?.estimatedImportPrice || 0}
                            onFocus={() => setProcurementReceiveForm({
                              requestId: String(request.id),
                              quantity: String(firstItem?.quantity || 1),
                              importPrice: String(firstItem?.estimatedImportPrice || 0),
                            })}
                            onChange={(event) => setProcurementReceiveForm((current) => ({ ...current, requestId: String(request.id), importPrice: event.target.value }))}
                          />
                        </label>
                        <div className={styles.formActions}>
                          <button type="button" onClick={() => confirmProcurementReceipt(request)} disabled={loading}>Xác nhận nhập kho</button>
                        </div>
                      </div>
                    </article>
                  );
                })}
                {!approvedProcurementRows.length ? <div className={styles.emptyBox}>Chưa có yêu cầu nhập nào chờ warehouse xác nhận.</div> : null}
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Lịch sử nhập kho</h2><p>Các phiếu nhập trong phạm vi của bạn.</p></div>
              </div>
              <Table
                rows={importReceipts}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
                  { key: "supplier", label: "NCC", render: (row) => row.supplier.name },
                  { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                  { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                ]}
                emptyText="Chưa có phiếu nhập."
              />
            </section>
          </section>
        );
      }

      if (activeId === "approvals") {
        if (roleScope === "operations") {
          return (
            <section className={styles.stack}>
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Luồng chuyển kho liên chi nhánh</h2><p>Theo dõi trạng thái transfer và xác nhận hoàn tất khi chi nhánh đã bàn giao xong.</p></div>
                </div>
                <Table
                  rows={transfers}
                  columns={[
                    { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                    { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
                    { key: "status", label: "Trạng thái" },
                    { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                    { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                    {
                      key: "actions",
                      label: "Thao tác",
                      render: (row) => (
                        <div className={styles.inlineActions}>
                          {row.status === "APPROVED" ? (
                            <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Xác nhận hoàn tất</button>
                          ) : null}
                        </div>
                      ),
                    },
                  ]}
                  emptyText="Chưa có transfer nào trong hệ thống."
                />
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Duyệt yêu cầu nhập từ supervisor</h2><p>Đánh dấu Ops đang xử lý, chuyển lên BOD hoặc từ chối theo tình trạng tồn kho thực tế.</p></div>
                </div>
                <Table
                  rows={operationsProcurementRows}
                  columns={[
                    { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                    { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                    { key: "status", label: "Trạng thái" },
                    { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
                    { key: "items", label: "Mặt hàng", render: (row) => row.items?.map((item) => item.product?.name).filter(Boolean).join(", ") || "-" },
                    {
                      key: "actions",
                      label: "Thao tác",
                      render: (row) => (
                        <div className={styles.inlineActions}>
                          {row.status === "SUPERVISOR_APPROVED" ? (
                            <>
                              <button type="button" onClick={() => updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã nhận xử lý yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt</button>
                              <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                              <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                            </>
                          ) : null}
                          {row.status === "OPS_REVIEWING" ? (
                            <>
                              <button type="button" onClick={() => updateProcurementStatusAction(row.id, "WAITING_BOD_APPROVAL", `Đã chuyển yêu cầu nhập #${row.id} lên BOD.`)} disabled={loading}>Gửi BOD</button>
                              <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                            </>
                          ) : null}
                        </div>
                      ),
                    },
                  ]}
                  emptyText="Chưa có yêu cầu nhập hàng nào cần phê duyệt."
                />
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Thông báo và báo cáo điều phối</h2><p>Nhận thông báo báo cáo chi nhánh, escalation kỹ thuật và các cập nhật cần phối hợp.</p></div>
                </div>
                <div className={styles.notificationListPanel}>
                  {notifications.map((item) => (
                    <article key={item.id} className={`${styles.notificationCard} ${!item.readAt && item.isRead !== true ? styles.notificationCardUnread : ""}`}>
                      <div className={styles.notificationCardHeader}>
                        <div>
                          <strong>{getNotificationTitle(item)}</strong>
                          <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                        </div>
                        {!item.readAt && item.isRead !== true ? <BellDot size={16} strokeWidth={2} /> : null}
                      </div>
                      <p>{getNotificationBody(item) || "Thông báo điều phối chưa có mô tả chi tiết."}</p>
                      <div className={styles.ticketMeta}>
                        <span>{dateTime(item.createdAt)}</span>
                        {!item.readAt && item.isRead !== true ? (
                          <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>Đánh dấu đã đọc</button>
                        ) : (
                          <span>Đã đọc</span>
                        )}
                      </div>
                    </article>
                  ))}
                  {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo vận hành nào.</div> : null}
                </div>
              </section>
            </section>
          );
        }

        if (roleScope === "bod") {
          const pendingBodProcurementRows = procurementRequests
            .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
            .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
          const branchReportLogs = auditLogs
            .filter((item) => String(item.action || "").includes("branch-report"))
            .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
          return (
            <section className={styles.stack}>
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Duyệt yêu cầu nhập từ Operations Manager</h2><p>Phê duyệt hoặc từ chối các procurement đã được chuyển lên cấp điều hành.</p></div>
                </div>
                <Table
                  rows={pendingBodProcurementRows}
                  columns={[
                    { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                    { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                    { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
                    { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
                    { key: "items", label: "Mặt hàng", render: (row) => row.items?.map((item) => item.product?.name).filter(Boolean).join(", ") || "-" },
                    {
                      key: "actions",
                      label: "Thao tác",
                      render: (row) => (
                        <div className={styles.inlineActions}>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "BOD_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt</button>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                        </div>
                      ),
                    },
                  ]}
                  emptyText="Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt."
                />
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Báo cáo tổng hợp từ manager</h2><p>Các báo cáo và đề xuất gửi lên được tổng hợp trong lịch sử để điều hành rà soát lại quyết định.</p></div>
                </div>
                <div className={styles.listCards}>
                  {branchReportLogs.map((item) => (
                    <article key={item.id} className={styles.ticketCard}>
                      <div className={styles.ticketTop}>
                        <strong>{item.description || "Báo cáo manager"}</strong>
                        <span>{item.user?.email || "-"}</span>
                      </div>
                      <p>{item.action}</p>
                      <div className={styles.ticketMeta}>
                        <span>{dateTime(item.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                  {!branchReportLogs.length ? <div className={styles.emptyBox}>Chưa có báo cáo manager nào được ghi nhận.</div> : null}
                </div>
              </section>
            </section>
          );
        }

        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>{otherTitles[activeId]}</h2><p>Duyệt, từ chối hoặc hoàn tất transfer giữa các kho.</p></div>
              </div>
              <Table
                rows={transfers}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        {row.status === "PENDING" ? (
                          <>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                          </>
                        ) : null}
                        {row.status === "APPROVED" ? (
                          <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Hoàn tất</button>
                        ) : null}
                      </div>
                    ),
                  },
                ]}
                emptyText="Chưa có yêu cầu phê duyệt."
              />
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Duyệt báo cáo chênh lệch kho</h2><p>Xác nhận các báo cáo kiểm kê đã được warehouse gửi lên supervisor.</p></div>
              </div>
              <Table
                rows={pendingStocktakingApprovals}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Sai lệch", render: (row) => row.items?.filter((item) => Number(item.actualQuantity) !== Number(item.systemQuantity)).length || 0 },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <button type="button" onClick={() => approveStocktakingReport(row.id)} disabled={loading}>Duyệt báo cáo</button>
                    ),
                  },
                ]}
                emptyText="Chưa có báo cáo kiểm kê nào chờ duyệt."
              />
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Yêu cầu nhập hàng gửi Operations Manager</h2><p>Tạo và duyệt các procurement request ở cấp chi nhánh trước khi chuyển lên Operations Manager.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho yêu cầu
                  <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Nhà cung cấp
                  <select value={importForm.supplierId} onChange={(event) => setImportForm((current) => ({ ...current, supplierId: event.target.value }))}>
                    {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                  </select>
                </label>
                <label>
                  Sản phẩm
                  <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label>
                  Giá dự kiến
                  <input type="number" min="0" value={importForm.importPrice} onChange={(event) => setImportForm((current) => ({ ...current, importPrice: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={async () => {
                      setLoading(true);
                      setMessage("");
                      setError("");
                      try {
                        const created = await workbenchApi.createProcurementRequest({
                          warehouseId: Number(importForm.warehouseId),
                          supplierId: importForm.supplierId ? Number(importForm.supplierId) : undefined,
                          note: importForm.note,
                          items: [{
                            productId: Number(importForm.productId),
                            quantity: Number(importForm.quantity),
                            estimatedImportPrice: Number(importForm.importPrice || 0),
                          }],
                        });
                        setProcurementRequests((current) => [created, ...current]);
                        setMessage("Đã tạo yêu cầu nhập hàng gửi Operations Manager.");
                      } catch (nextError) {
                        setError(nextError.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                  >
                    Tạo yêu cầu nhập hàng
                  </button>
                </div>
              </div>
              <Table
                rows={procurementRequests}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => row.status === "PENDING_SUPERVISOR_APPROVAL" ? (
                      <div className={styles.inlineActions}>
                        <button type="button" onClick={() => updateProcurementStatusAction(row.id, "SUPERVISOR_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt</button>
                        <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                      </div>
                    ) : row.status,
                  },
                ]}
                emptyText="Chưa có yêu cầu nhập hàng."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{otherTitles[activeId]}</h2><p>Chức năng hệ thống.</p></div>
            </div>
            <Table columns={[{ key: "id", label: "Mã" }, { key: "desc", label: "Mô tả" }, { key: "status", label: "Trạng thái" }]} rows={[]} emptyText={`Chưa có dữ liệu: ${otherTitles[activeId]}.`} />
          </section>
        </section>
      );
    }

    return <div className={styles.emptyBox}>Section chưa hỗ trợ.</div>;
  }

  const currentWorkbenchBranchId = roleScope === "pos-staff"
    ? posSaleForm.branchId || branches[0]?.id || ""
    : roleScope === "supervisor"
      ? shiftForm.branchId || branches[0]?.id || ""
      : isBranchWorkbench
        ? branches[0]?.id || ""
        : "";

  return (
    <Shell
      user={user}
      pageTitle={items.find((item) => item.id === activeId)?.label || "Workbench"}
      items={items}
      activeId={activeId}
      assignedBranches={isBranchWorkbench ? branches : []}
      currentBranchId={currentWorkbenchBranchId}
      onSelect={setActiveId}
      onLogout={logout}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          {renderSection()}
        </section>
      )}
    />
  );
}
