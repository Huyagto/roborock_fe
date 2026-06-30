"use client";

import {
  BarChart3,
  Bell,
  BellDot,
  BadgePercent,
  Boxes,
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
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/login/AuthContext";
import OverviewPage from "@/features/content-management/overview/OverviewPage";
import { permissionsApi } from "@/features/permissions/api";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import hrApi from "@/features/workbench/api/hrApi";
import bdoApi from "@/features/workbench/api/bdoApi";
import techApi from "@/features/workbench/api/techApi";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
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
  hr: ["employees", "attendance", "payroll", "recruitment"],
  bdo: ["partners", "campaigns", "leads", "contracts", "performance", "reports"],
  "pos-staff": ["overview", "sales", "customers", "orders", "warranty", "notifications"],
  "service-staff": ["customers", "onlineOrders", "tickets", "warranty", "appointments", "handover"],
  "tech-staff": ["warranty", "appointments", "handover", "repairs", "diagnostics", "parts", "quality", "settings"],
  "warehouse-staff": ["inventory", "inbound", "outbound", "stocktake"],
  supervisor: ["branch", "staff", "inventory", "orders", "onlineOrders", "tickets", "approvals", "shift", "reports"],
};

const SUPERVISOR_MODULES = [
  { id: "branch", label: "Chi nhánh", icon: LayoutDashboard, permissions: ["branch.read"] },
  { id: "staff", label: "Nhân sự chi nhánh", icon: UsersRound, permissions: ["user.read"] },
  { id: "inventory", label: "Tồn kho chi nhánh", icon: Package, permissions: ["inventory.read"] },
  { id: "orders", label: "Don tai quay", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "onlineOrders", label: "Đơn online", icon: ReceiptText, permissions: ["customer.read"] },
  { id: "tickets", label: "Bao hanh / ho tro", icon: Headphones, permissions: ["repair.read"] },
  { id: "approvals", label: "Phê duyệt chi nhánh", icon: ClipboardList, permissions: ["workflow.approve"] },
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
    default:
      return type || "Yêu cầu";
  }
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
  const [inventoryBranchId, setInventoryBranchId] = useState("");
  const [inventoryWarehouseId, setInventoryWarehouseId] = useState("");
  const [inventoryPage, setInventoryPage] = useState(1);
  const [transfers, setTransfers] = useState([]);
  const [stocktakings, setStocktakings] = useState([]);
  const [faultyProducts, setFaultyProducts] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [posOrders, setPosOrders] = useState([]);
  const [pickRequests, setPickRequests] = useState([]);
  const [importReceipts, setImportReceipts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [onlineOrders, setOnlineOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [bdoSummary, setBdoSummary] = useState(null);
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
  const [orderSearch, setOrderSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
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
  const [candidateForm, setCandidateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    position: "",
    notes: "",
  });
  const [employeeEdit, setEmployeeEdit] = useState({
    userId: "",
    roleId: "",
    branchIds: [],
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

        if (can("inventory.read") || can("stocktake.read")) {
          tasks.push(workbenchApi.listWarehouses().then((data) => mounted && setWarehouses(data || [])));
        }

        if (can("inventory.read") || can("pos.sale.create")) {
          tasks.push(workbenchApi.listInventory().then((data) => mounted && setInventory(data || [])));
        }

        if (can("inventory.read")) {
          tasks.push(workbenchApi.listTransfers().then((data) => mounted && setTransfers(data || [])));
        }

        if (can("inventory.outbound.create")) {
          tasks.push(workbenchApi.listWarehousePickRequests().then((data) => mounted && setPickRequests(data || [])));
        }

        if (can("inventory.inbound.create")) {
          tasks.push(workbenchApi.listImportReceipts().then((data) => {
            if (!mounted) return;
            setImportReceipts(data?.items || []);
            setSuppliers(data?.suppliers || []);
          }));
        }

        if (can("stocktake.read")) {
          tasks.push(workbenchApi.listStocktakings().then((data) => mounted && setStocktakings(data || [])));
        }

        if (can("repair.read")) {
          tasks.push(workbenchApi.listFaultyProducts().then((data) => mounted && setFaultyProducts(data || [])));
        }

        if (can("pos.sale.create") || can("pos.sale.read")) {
          tasks.push(workbenchApi.listShifts().then((data) => mounted && setShifts(data || [])));
          tasks.push(workbenchApi.listPosOrders().then((data) => mounted && setPosOrders(data || [])));
        }

        if (can("customer.read") || can("pos.sale.create")) {
          tasks.push(
            workbenchApi.listCustomers()
              .then((data) => mounted && setCustomers(data || []))
              .catch(() => mounted && setCustomers([])),
          );
        }

        if (can("customer.read")) {
          tasks.push(workbenchApi.listOnlineOrders().then((data) => mounted && setOnlineOrders(data || [])));
        }

        if (can("repair.read") || can("pos.sale.create")) {
          tasks.push(
            workbenchApi.listCustomerTickets()
              .then((data) => mounted && setCustomerTickets(data || []))
              .catch(() => mounted && setCustomerTickets([])),
          );
        }

        if (can("pos.sale.create") || can("customer.read") || can("repair.read")) {
          tasks.push(
            workbenchApi.listNotifications({ scope: "pos" })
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
            permissionsApi.listAuditLogs({ limit: 8, page: 1 }).then((data) => mounted && setAuditLogs(data.items || [])),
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

        if (can("bdo.read")) {
          tasks.push(bdoApi.getPartners().then((data) => mounted && setPartners(data || [])));
          tasks.push(bdoApi.getCampaigns().then((data) => mounted && setCampaigns(data || [])));
          tasks.push(bdoApi.getLeads().then((data) => mounted && setLeads(data || [])));
          tasks.push(bdoApi.getContracts().then((data) => mounted && setContracts(data || [])));
          tasks.push(bdoApi.getPerformanceSummary().then((data) => mounted && setBdoSummary(data || null)));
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
  }, [can]);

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
      return matchesBranch && matchesWarehouse;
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
  }, [inventory, inventoryBranchId, inventoryScopeLabel, inventoryWarehouseId]);

  const inventoryTotalPages = Math.max(1, Math.ceil(inventorySummaryRows.length / WORKBENCH_TABLE_PAGE_SIZE));
  const safeInventoryPage = Math.min(inventoryPage, inventoryTotalPages);
  const pagedInventoryRows = useMemo(() => {
    const start = (safeInventoryPage - 1) * WORKBENCH_TABLE_PAGE_SIZE;
    return inventorySummaryRows.slice(start, start + WORKBENCH_TABLE_PAGE_SIZE);
  }, [inventorySummaryRows, safeInventoryPage]);

  const scopedUsers = useMemo(() => {
    if (roleScope !== "supervisor") return users;

    const assignedBranchIds = new Set(branches.map((branch) => Number(branch.id)));
    if (!assignedBranchIds.size) return [];

    return users.filter((item) => {
      const itemBranches = item.branches || item.assignedBranches || [];
      return itemBranches.some((branch) => assignedBranchIds.has(Number(branch.id || branch.branchId)));
    });
  }, [branches, roleScope, users]);

  const roleOptions = useMemo(() => {
    if (roles.length) return roles;

    const map = new Map();
    users.forEach((item) => {
      if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
    });
    return [...map.values()];
  }, [roles, users]);

  function startEmployeeEdit(employee) {
    setEmployeeEdit({
      userId: employee?.id ? String(employee.id) : "",
      roleId: employee?.role?.id ? String(employee.role.id) : "",
      branchIds: employee?.branches?.map((branch) => Number(branch.id)) || [],
    });
  }

  function cancelEmployeeEdit() {
    setEmployeeEdit({ userId: "", roleId: "", branchIds: [] });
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

  useEffect(() => {
    if (!selectedProductId && filteredPosInventory.length) {
      window.setTimeout(() => setSelectedProductId(String(filteredPosInventory[0].id)), 0);
    }
  }, [filteredPosInventory, selectedProductId]);

  useEffect(() => {
    if (!selectedOrderId && myPosOrders.length) {
      window.setTimeout(() => {
        setSelectedOrderId(String(myPosOrders[0].id));
        setTicketForm((current) => ({ ...current, orderId: String(myPosOrders[0].id) }));
      }, 0);
    }
  }, [myPosOrders, selectedOrderId]);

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
    if (!can("inventory.outbound.create")) return;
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
      const payload = {
        orderId: Number(ticketForm.orderId),
        customerId: selectedOrder?.customer?.id ? Number(selectedOrder.customer.id) : undefined,
        type: ticketForm.type,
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

  async function saveEmployeeEdit() {
    if (!can("user.update") || !employeeEdit.userId) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      let updatedUser = users.find((item) => String(item.id) === String(employeeEdit.userId));

      if (employeeEdit.roleId && String(updatedUser?.role?.id || "") !== String(employeeEdit.roleId)) {
        updatedUser = await permissionsApi.updateUserRole(employeeEdit.userId, Number(employeeEdit.roleId));
      }

      updatedUser = await permissionsApi.replaceUserBranches(employeeEdit.userId, employeeEdit.branchIds);
      setUsers((current) => current.map((item) => (item.id === updatedUser.id ? updatedUser : item)));
      setMessage("Đã cập nhật vai trò và chi nhánh cho nhân viên.");
      cancelEmployeeEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function renderSection() {
    if (loading && !overview && !inventory.length && !faultyProducts.length && !shifts.length) {
      return <div className={styles.emptyBox}>Đang tải workbench...</div>;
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
          {can("inventory.outbound.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Tạo yêu cầu chuyển kho</h2>
                  <p>Warehouse staff và operations manager có thể tạo transfer mới.</p>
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
                  render: (row) => can("workflow.approve") && row.status === "PENDING" ? (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                    </div>
                  ) : can("workflow.approve") && row.status === "APPROVED" ? (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Nhận hàng</button>
                    </div>
                  ) : "-",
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
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "faulty" || activeId === "tickets" || activeId === "repairs") {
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
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Đơn do tôi tạo</h2>
                <p>Theo dõi đơn tại quầy, xem chi tiết, in hóa đơn và hủy đơn chưa thanh toán.</p>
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
              rows={posSaleHistoryRows}
              columns={[
                { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId}` },
                { key: "customerName", label: "Khách hàng" },
                { key: "itemsSummary", label: "Sản phẩm" },
                { key: "totalQuantity", label: "SL" },
                { key: "paymentMethod", label: "Thanh toán" },
                { key: "status", label: "Trạng thái", render: (row) => getPosOrderStatusLabel(row.status) },
                { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                {
                  key: "actions",
                  label: "Thao tác",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      <button type="button" onClick={() => setSelectedOrderId(String(row.orderId))}>
                        <Eye size={14} strokeWidth={2} />
                      </button>
                      <button type="button" onClick={() => printInvoice(myPosOrders.find((item) => Number(item.id) === Number(row.orderId)))}>
                        <Printer size={14} strokeWidth={2} />
                      </button>
                      <button type="button" onClick={() => exportInvoice(myPosOrders.find((item) => Number(item.id) === Number(row.orderId)))}>
                        <FileText size={14} strokeWidth={2} />
                      </button>
                      {row.status === "PENDING_PAYMENT" ? (
                        <button type="button" onClick={() => cancelPosOrder(row.orderId)} disabled={loading}>
                          Hủy
                        </button>
                      ) : null}
                    </div>
                  ),
                },
              ]}
              emptyText="Chưa có đơn POS nào do bạn tạo."
            />
          </section>

          {selectedOrder ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Chi tiết đơn #{selectedOrder.id}</h2>
                  <p>{getCustomerLabel(selectedOrder.customer)} • {getPosOrderStatusLabel(selectedOrder.status)}</p>
                </div>
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => printInvoice(selectedOrder)}>
                    <Printer size={14} strokeWidth={2} />
                  </button>
                  <button type="button" onClick={() => exportInvoice(selectedOrder)}>
                    <FileText size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
              <div className={styles.orderDetailGrid}>
                <div className={styles.orderDetailBlock}>
                  <span>Khách hàng</span>
                  <strong>{getCustomerLabel(selectedOrder.customer)}</strong>
                  <p>{getCustomerContact(selectedOrder.customer)}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Thanh toán</span>
                  <strong>{selectedOrder.paymentMethod || "-"}</strong>
                  <p>{selectedOrder.promoCode ? `Mã giảm giá: ${selectedOrder.promoCode}` : "Không dùng mã giảm giá"}</p>
                </div>
                <div className={styles.orderDetailBlock}>
                  <span>Chi nhánh</span>
                  <strong>{selectedOrder.branch?.name || branches[0]?.name || "-"}</strong>
                  <p>{dateTime(selectedOrder.createdAt)}</p>
                </div>
              </div>
              <div className={styles.orderItemsList}>
                {(selectedOrder.items || []).map((item, index) => (
                  <div key={item.id || `${selectedOrder.id}-${index}`} className={styles.orderItemRow}>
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

    if (activeId === "team" || activeId === "staff" || activeId === "employees" || activeId === "users") {
      const editingEmployee = users.find((item) => String(item.id) === String(employeeEdit.userId));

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
      const bdoTitles = {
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
              {bdoSummary ? (
                <>
                  <article className={styles.metricCard}><span>Khách hàng</span><strong>{bdoSummary.customers}</strong></article>
                  <article className={styles.metricCard}><span>Lead cần chăm sóc</span><strong>{bdoSummary.leads}</strong></article>
                  <article className={styles.metricCard}><span>Doanh thu online</span><strong>{money(bdoSummary.revenue)}</strong></article>
                  <article className={styles.metricCard}><span>Đơn hủy</span><strong>{bdoSummary.cancelled}</strong></article>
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
                rows={bdoSummary?.latestOrders || []}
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
              <div><h2>{bdoTitles[activeId]}</h2><p>Chức năng quản lý {bdoTitles[activeId].toLowerCase()} cho khối Phát triển Kinh doanh.</p></div>
            </div>
            <Table 
              columns={columnsMap[activeId]} 
              rows={rowsMap[activeId]} 
              emptyText={`Chưa có dữ liệu cho ${bdoTitles[activeId].toLowerCase()}.`} 
            />
          </section>
        </section>
      );
    }

    if (roleScope !== "pos-staff" && ["warranty", "appointments", "handover", "diagnostics", "parts", "quality", "settings"].includes(activeId)) {
      const techTitles = {
        warranty: "Yêu cầu bảo hành",
        appointments: "Lịch hẹn khách hàng",
        handover: "Bàn giao thiết bị",
        diagnostics: "Kết quả chẩn đoán",
        parts: "Quản lý linh kiện",
        quality: "Kiểm định chất lượng",
        settings: "Thiết lập kỹ thuật",
      };

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{techTitles[activeId]}</h2><p>Chức năng hỗ trợ kỹ thuật và dịch vụ khách hàng.</p></div>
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
                      {["REPAIRING", "WARRANTY", "DISPOSAL", "RESOLVED"].map((status) => (
                        <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                          {status}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
              {!faultyProducts.length && <div className={styles.emptyBox}>Chưa có hồ sơ kỹ thuật.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (activeId === "customers") {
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
                <button type="button" onClick={() => workbenchApi.listNotifications({ scope: "pos" }).then((data) => setNotifications(data || []))} disabled={loading}>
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
                      <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống POS"}</span>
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
              {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo nội bộ nào cho POS.</div> : null}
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
