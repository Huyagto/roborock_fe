"use client";

import {
  BarChart3,
  Boxes,
  ClipboardList,
  CreditCard,
  Headphones,
  LayoutDashboard,
  Package,
  PackageCheck,
  ReceiptText,
  Search,
  ShoppingBag,
  UsersRound,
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
import StaffWorkbenchShell from "@/features/workbench/layout/StaffWorkbenchShell";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import styles from "./RoleWorkbenchPage.module.css";

import { ADMIN_MODULES, STAFF_MODULES } from "@/shared/config/moduleRegistry";
import { hasAnyPermission } from "@/shared/lib/access";

const STAFF_BRANCH_ROLES = new Set(["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF", "STORE_SUPERVISOR"]);

const ROLE_MODULE_IDS = {
  "system-admin": ["users", "roles", "logs", "settings"],
  "product-manager": ["products", "catalog", "media", "sections"],
  operations: ["overview", "operations", "inventory", "approvals", "reports"],
  hr: ["employees", "attendance", "payroll", "recruitment"],
  bdo: ["partners", "campaigns", "leads", "contracts", "performance", "reports"],
  "pos-staff": ["sales", "orders"],
  "service-staff": ["customers", "onlineOrders", "tickets", "warranty", "appointments", "handover"],
  "tech-staff": ["warranty", "appointments", "handover", "repairs", "diagnostics", "parts", "quality", "settings"],
  "warehouse-staff": ["inventory", "inbound", "outbound", "stocktake"],
  supervisor: ["branch", "staff", "inventory", "orders", "onlineOrders", "tickets", "approvals", "shift", "reports"],
};

const SUPERVISOR_MODULES = [
  { id: "branch", label: "Chi nhÃ¡nh", icon: LayoutDashboard, permissions: ["branch.read"] },
  { id: "staff", label: "NhÃ¢n sá»± chi nhÃ¡nh", icon: UsersRound, permissions: ["user.read"] },
  { id: "inventory", label: "TÃ¡Â»â€œn kho chi nhÃ¡nh", icon: Package, permissions: ["inventory.read"] },
  { id: "orders", label: "Don tai quay", icon: ReceiptText, permissions: ["pos.sale.read"] },
  { id: "onlineOrders", label: "ÄÆ¡n online", icon: ReceiptText, permissions: ["customer.read"] },
  { id: "tickets", label: "Bao hanh / ho tro", icon: Headphones, permissions: ["repair.read"] },
  { id: "approvals", label: "PhÃª duyÃ¡Â»â€¡t chi nhÃ¡nh", icon: ClipboardList, permissions: ["workflow.approve"] },
  { id: "reports", label: "BÃ¡o cÃ¡o chi nhÃ¡nh", icon: BarChart3, permissions: ["analytics.read"] },
];

const POS_MODULES = [
  { id: "sales", label: "BÃ¡n hÃ ng", icon: ShoppingBag, permissions: ["pos.sale.create"] },
  { id: "orders", label: "Lá»‹ch sá»­ bÃ¡n hÃ ng", icon: ReceiptText, permissions: ["pos.sale.read", "pos.sale.create"] },
];

function moduleBelongsToRole(module, roleScope) {
  if (!roleScope) return true;
  const allowedIds = ROLE_MODULE_IDS[roleScope];
  return !allowedIds || allowedIds.includes(module.id);
}

function money(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0));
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

function Table({ columns, rows, emptyText = "ChÆ°a cÃ³ dá»¯ liÃ¡Â»â€¡u." }) {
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

function MetricGrid({ overview }) {
  const metrics = [
    { label: "Chi nhÃ¡nh", value: overview.branchCount || 0 },
    { label: "SKU tá»“n kho", value: overview.inventorySkuCount || 0 },
    { label: "ÄÆ¡n vÃ¡Â»â€¹ kháº£ dá»¥ng", value: overview.availableUnits || 0 },
    { label: "ÄÆ¡n vÃ¡Â»â€¹ lÃ¡Â»â€”i", value: overview.faultyUnits || 0 },
    { label: "Transfer pending", value: overview.pendingTransfers || 0 },
    { label: "KiÃ¡Â»Æ’m kÃª draft", value: overview.stocktakingDrafts || 0 },
    { label: "Ca Ä‘ang má»Ÿ", value: overview.openShifts || 0 },
    { label: "ÄÆ¡n online trÃ¡Â»â€¦", value: overview.pendingOrders || 0 },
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
  const Shell = isBranchWorkbench ? StaffWorkbenchShell : AdminWorkbenchShell;

  const availableItems = useMemo(() => {
    return registry.filter((module) => moduleBelongsToRole(module, roleScope) && hasAnyPermission(user, module.permissions));
  }, [roleScope, user, registry]);

  const items = availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Kh?ng c? ch?c n?ng", icon: null }];
  const [activeId, setActiveId] = useState(items[0].id);
  const [overview, setOverview] = useState(null);
  const [branches, setBranches] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState([]);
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
  const [cashReceived, setCashReceived] = useState("");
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

        if (can("customer.read")) {
          tasks.push(workbenchApi.listCustomers().then((data) => mounted && setCustomers(data || [])));
          tasks.push(workbenchApi.listOnlineOrders().then((data) => mounted && setOnlineOrders(data || [])));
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
    setActiveId("outbound");
  }, [activeId, pickRequests.length, roleScope]);

  useEffect(() => {
    if (!shiftForm.branchId && branches.length) {
      window.setTimeout(() => setShiftForm((current) => ({ ...current, branchId: String(branches[0].id), name: `${branches[0].name} - Ca mÃ¡Â»â€ºi` })), 0);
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

  const posCartTotal = useMemo(() => {
    return posCart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  }, [posCart]);
  const cashChange = Math.max(0, Number(cashReceived || 0) - posCartTotal);
  const posCategories = useMemo(() => {
    const map = new Map();
    inventory.forEach((row) => {
      const categoryName = row.product?.category?.name || row.product?.categoryName || "Khac";
      map.set(categoryName, (map.get(categoryName) || 0) + 1);
    });
    return [...map.entries()].map(([name, count]) => ({ name, count }));
  }, [inventory]);
  const filteredPosInventory = useMemo(() => {
    const query = posSearch.trim().toLowerCase();
    return inventory.filter((row) => {
      const product = row.product || {};
      const categoryName = product.category?.name || product.categoryName || "Khac";
      const matchesCategory = posCategory === "all" || categoryName === posCategory;
      const matchesSearch = !query
        || product.name?.toLowerCase().includes(query)
        || product.sku?.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [inventory, posCategory, posSearch]);

  const pendingPosPickOrders = useMemo(() => {
    return posOrders.filter((order) => order.status === "PAID");
  }, [posOrders]);

  const completedPosPickOrders = useMemo(() => {
    return posOrders.filter((order) => order.status === "COMPLETED").slice(0, 6);
  }, [posOrders]);

  const posSaleHistoryRows = useMemo(() => {
    return posOrders.flatMap((order) => (order.items || []).map((item) => ({
      id: `${order.id}-${item.id}`,
      orderId: order.id,
      createdAt: order.createdAt,
      status: order.status,
      staff: order.staff || { fullName: "-" },
      branchName: order.branch?.name || "-",
      productName: item.product?.name || "-",
      sku: item.product?.sku || "-",
      quantity: item.quantity,
      price: item.price,
      lineTotal: Number(item.price || 0) * Number(item.quantity || 0),
      totalAmount: Number(item.price || 0) * Number(item.quantity || 0),
    })));
  }, [posOrders]);

  function addProductToCart(product) {
    setPosCart((current) => {
      const existed = current.find((item) => item.productId === product.id);
      if (existed) {
        return current.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [
        ...current,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          price: Number(product.pricePos || product.priceOnline || 0),
          quantity: 1,
        },
      ];
    });
  }

  function updateCartQuantity(productId, quantity) {
    const nextQuantity = Number(quantity);
    setPosCart((current) => current
      .map((item) => item.productId === productId ? { ...item, quantity: nextQuantity } : item)
      .filter((item) => item.quantity > 0));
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
      setMessage("ÄÃ£ táº¡o yÃªu cáº§u chuyá»ƒn kho.");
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
      setMessage("ÄÃ£ cáº­p nháº­t transfer.");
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
      setMessage("ÄÃ£ táº¡o phiáº¿u nháº­p kho.");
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
      setMessage("?? t?o ??t ki?m k?.");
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

  async function submitPosSale() {
    if (!can("pos.sale.create")) return;
    if (!posCart.length) {
      setError("Vui lÃ²ng chá»n sáº£n pháº©m vÃ o giá» POS.");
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
        note: posSaleForm.note,
        items: posCart.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      });
      setPosOrders((current) => [created, ...current]);
      setPosCart([]);
      setMessage("ÄÃ£ thanh toÃ¡n POS vÃ  gá»­i yÃªu cáº§u láº¥y hÃ ng Ä‘áº¿n warehouse.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function ensurePosShiftForRequest() {
    const branchId = Number(posSaleForm.branchId || branches[0]?.id);
    if (!branchId) {
      throw new Error("ChÆ°a cÃ³ chi nhÃ¡nh lÃ m viá»‡c Ä‘á»ƒ gá»­i yÃªu cáº§u láº¥y hÃ ng.");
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
      name: `${branch?.name || "POS"} - Ca tá»± Ä‘á»™ng`,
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
        note: `YÃªu cáº§u warehouse láº¥y hÃ ng táº¡i quáº§y: ${product.name}`,
        items: [{
          productId: Number(product.id),
          quantity: 1,
          price: Number(product.pricePos || product.priceOnline || 0),
        }],
      });
      setPosOrders((current) => [created, ...current]);
      setMessage(`ÄÃ£ gá»­i yÃªu cáº§u láº¥y hÃ ng cho warehouse: ${product.name}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateOnlineOrderStatus(id, status) {
    if (!can("customer.read") && !can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateOnlineOrderStatus(id, { status });
      setOnlineOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("ÄÃ£ cáº­p nháº­t Ä‘Æ¡n online.");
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
      setMessage("ÄÃ£ hoÃ n táº¥t láº¥y hÃ ng vÃ  cáº­p nháº­t tá»“n kho.");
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
      setMessage("ÄÃ£ thÃªm á»©ng viÃªn.");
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
      setMessage("ÄÃ£ mÃ¡Â»Å¸ ca lÃ m viá»‡c.");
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
      setMessage("ÄÃ£ Ä‘Ã³ng ca lÃ m viá»‡c.");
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
      setMessage("ÄÃ£ cáº­p nháº­t tráº¡ng thÃ¡i phiáº¿u lÃ¡Â»â€”i.");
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
      setMessage("ÄÃ£ cáº­p nháº­t vai trÃ² vÃ  chi nhÃ¡nh cho nhÃ¢n viÃªn.");
      cancelEmployeeEdit();
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function renderSection() {
    if (loading && !overview && !inventory.length && !faultyProducts.length && !shifts.length) {
      return <div className={styles.emptyBox}>Äang táº£i workbench...</div>;
    }

    if (activeId === "overview" || activeId === "reports") {
      return (
        <section className={styles.stack}>
          {activeId === "recruitment" && can("hr.recruitment.create") ? (
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>ThÃªm á»©ng viÃªn</h2><p>Ghi nháº­n á»©ng viÃªn mÃ¡Â»â€ºi cho pipeline tuyÃ¡Â»Æ’n dá»¥ng.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Há» tÃªn
                  <input value={candidateForm.fullName} onChange={(event) => setCandidateForm((current) => ({ ...current, fullName: event.target.value }))} />
                </label>
                <label>
                  Email
                  <input value={candidateForm.email} onChange={(event) => setCandidateForm((current) => ({ ...current, email: event.target.value }))} />
                </label>
                <label>
                  ÄiÃ¡Â»â€¡n thoáº¡i
                  <input value={candidateForm.phone} onChange={(event) => setCandidateForm((current) => ({ ...current, phone: event.target.value }))} />
                </label>
                <label>
                  VÃ¡Â»â€¹ trÃ­
                  <input value={candidateForm.position} onChange={(event) => setCandidateForm((current) => ({ ...current, position: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chÃº
                  <textarea value={candidateForm.notes} onChange={(event) => setCandidateForm((current) => ({ ...current, notes: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitCandidate} disabled={loading}>ThÃªm á»©ng viÃªn</button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tá»•ng quan</h2>
                <p>{overview?.scope === "global" ? "Pháº¡m vi toÃ n há»‡ thá»‘ng" : "Pháº¡m vi theo chi nhÃ¡nh Ä‘Æ°á»£c gáº¯n"}</p>
              </div>
            </div>
            {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>ChÆ°a cÃ³ tÃ¡Â»â€¢ng quan.</div>}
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
                <p>Danh sách tồn kho theo kho và chi nhánh được phép truy cập.</p>
              </div>
            </div>
            <Table
              rows={inventory}
              columns={[
                { key: "product", label: "Sản phẩm", render: (row) => `${row.product.name} (${row.product.sku})` },
                { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
                { key: "availableQuantity", label: "Khả dụng" },
                { key: "faultyQuantity", label: "Lỗi" },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
              ]}
              emptyText="Chưa có tồn kho trong phạm vi này."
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
                  <h2>Táº¡o phiáº¿u lÃ¡Â»â€”i</h2>
                  <p>Ghi nháº­n hÃ ng lÃ¡Â»â€”i tá»« kho, báº£o hÃ nh hoáº·c há»— trá»£ khÃ¡ch hÃ ng.</p>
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
                  Sáº£n pháº©m
                  <select value={faultyForm.productId} onChange={(event) => setFaultyForm((current) => ({ ...current, productId: event.target.value }))}>
                    {currentInventoryProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                    ))}
                  </select>
                </label>
                <label>
                  SÃ¡Â»â€˜ lÆ°á»£ng
                  <input type="number" min="1" value={faultyForm.quantity} onChange={(event) => setFaultyForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  LÃ½ do
                  <textarea value={faultyForm.reason} onChange={(event) => setFaultyForm((current) => ({ ...current, reason: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitFaultyProduct} disabled={loading}>Táº¡o phiáº¿u lÃ¡Â»â€”i</button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Phiáº¿u lÃ¡Â»â€”i / sá»­a chá»¯a</h2>
                <p>Service staff cÃ³ thá»ƒ theo dÃµi, tech staff cÃ³ thá»ƒ Ä‘á»•i tráº¡ng thÃ¡i.</p>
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
              {!faultyProducts.length && <div className={styles.emptyBox}>ChÆ°a cÃ³ phiáº¿u lÃ¡Â»â€”i.</div>}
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
                <h2>Má»Ÿ ca mÃ¡Â»â€ºi</h2>
                <p>Má»Ÿ ca lÃ m viá»‡c cho POS táº¡i chi nhÃ¡nh Ä‘Æ°á»£c gáº¯n.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Chi nhÃ¡nh
                <select value={shiftForm.branchId} onChange={(event) => setShiftForm((current) => ({ ...current, branchId: event.target.value }))}>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                TÃªn ca
                <input value={shiftForm.name} onChange={(event) => setShiftForm((current) => ({ ...current, name: event.target.value }))} />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={createShift} disabled={loading}>
                  MÃ£ ca
                </button>
              </div>
            </div>
          </section>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Danh sÃ¡ch ca</h2>
                <p>CÃ¡c ca Ä‘ang má»Ÿ vÃ  Ä‘Ã£ Ä‘Ã³ng trong pháº¡m vi cá»§a báº¡n.</p>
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
                        ÄÃ³ng ca
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
              {!shifts.length && <div className={styles.emptyBox}>ChÆ°a cÃ³ ca lÃ m viá»‡c.</div>}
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
                <h2>POS orders</h2>
                <p>Danh sÃ¡ch Ä‘Æ¡n hÃ ng táº¡i quáº§y vÃ  thanh toÃ¡n.</p>
              </div>
            </div>
            <Table
              rows={posSaleHistoryRows}
              columns={[
                { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
                { key: "productName", label: "Sáº£n pháº©m" },
                { key: "staff", label: "NhÃ¢n viÃªn", render: (row) => row.staff.fullName },
                { key: "status", label: "Tráº¡ng thÃ¡i" },
                { key: "totalAmount", label: "Tá»•ng tiá»n", render: (row) => money(row.totalAmount) },
                { key: "createdAt", label: "Táº¡o lÃºc", render: (row) => dateTime(row.createdAt) },
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "onlineOrders") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>ÄÆ¡n online</h2>
                <p>Service tiáº¿p nháº­n Ä‘Æ¡n web vÃ  gá»­i yÃªu cáº§u warehouse láº¥y hÃ ng khi cáº§n xá»­ lÃ½.</p>
              </div>
            </div>
            <Table
              rows={onlineOrders}
              columns={[
                { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
                { key: "customer", label: "KhÃ¡ch hÃ ng", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
                { key: "branch", label: "Chi nhÃ¡nh", render: (row) => row.branch?.name || "-" },
                { key: "status", label: "Tráº¡ng thÃ¡i" },
                { key: "totalAmount", label: "Tá»•ng tiá»n", render: (row) => money(row.totalAmount) },
                {
                  key: "actions",
                  label: "Thao tÃ¡c",
                  render: (row) => (
                    <div className={styles.inlineActions}>
                      {["PENDING_CONFIRMATION", "CONFIRMED"].includes(row.status) ? (
                        <button type="button" onClick={() => requestWarehouseForOnlineOrder(row.id)} disabled={loading}>
                          YÃªu cáº§u kho láº¥y hÃ ng
                        </button>
                      ) : "-"}
                    </div>
                  ),
                },
              ]}
              emptyText="ChÆ°a cÃ³ Ä‘Æ¡n online."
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
                  <h2>Sá»­a nhÃ¢n viÃªn</h2>
                  <p>Cáº­p nháº­t vai trÃ² vÃ  chi nhÃ¡nh lÃ m viá»‡c cho {editingEmployee.fullName}.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Vai trÃ²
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
                          <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || branch.status || "Chi nhÃ¡nh"}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.userId}>
                    LÆ°u thay Ä‘á»•i
                  </button>
                  <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                    Há»§y
                  </button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>NhÃ¢n sá»± há»‡ thá»‘ng</h2>
                <p>{roleScope === "supervisor" ? "NhÃ¢n sá»± trong pháº¡m vi chi nhÃ¡nh." : "Danh sÃ¡ch user backoffice."}</p>
              </div>
            </div>
            <Table
              rows={scopedUsers}
              columns={[
                { key: "fullName", label: "Há» tÃªn" },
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
                  label: "Chi nhÃ¡nh",
                  render: (row) => String(row.id) === String(employeeEdit.userId) ? (
                    <select
                      className={styles.inlineSelect}
                      value={employeeEdit.branchIds[0] || ""}
                      onChange={(event) => setEmployeeEdit((current) => ({ ...current, branchIds: event.target.value ? [Number(event.target.value)] : [] }))}
                    >
                      <option value="">ChÆ°a gÃ¡n chi nhÃ¡nh</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>{branch.name}</option>
                      ))}
                    </select>
                  ) : row.branches?.map((branch) => branch.name).join(", ") || "-",
                },
                { key: "status", label: "Tráº¡ng thÃ¡i" },
                {
                  key: "actions",
                  label: "Thao tÃ¡c",
                  render: (row) => can("user.update") ? (
                    <div className={styles.inlineActions}>
                      {String(row.id) === String(employeeEdit.userId) ? (
                        <>
                          <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.roleId}>
                            LÆ°u
                          </button>
                          <button type="button" onClick={cancelEmployeeEdit} disabled={loading}>
                            Há»§y
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => startEmployeeEdit(row)} disabled={loading}>
                          Sá»­a
                        </button>
                      )}
                    </div>
                  ) : "-",
                },
              ]}
              emptyText="ChÆ°a cÃ³ danh sÃ¡ch nhÃ¢n sá»±."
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
                  <h2>PhÃ¢n cÃ´ng chi nhÃ¡nh</h2>
                  <p>HR quyáº¿t Ä‘á»‹nh nhÃ¢n viÃªn staff Ä‘Æ°á»£c lÃ m viá»‡c táº¡i má»™t hoáº·c nhiá»u chi nhÃ¡nh.</p>
                </div>
              </div>
              <div className={styles.formGrid}>
                <label className={styles.fullSpan}>
                  NhÃ¢n viÃªn staff
                  <select value={employeeEdit.userId} onChange={(event) => startEmployeeEdit(users.find((item) => String(item.id) === String(event.target.value)))}>
                    <option value="">Chá»n nhÃ¢n viÃªn</option>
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
                          <small>{[branch.city, branch.district].filter(Boolean).join(" / ") || branch.status || "Chi nhÃ¡nh"}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={saveEmployeeEdit} disabled={loading || !employeeEdit.userId}>
                    LÆ°u phÃ¢n cÃ´ng
                  </button>
                </div>
              </div>
            </section>
          ) : null}
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>NhÃ¢n sá»± há»‡ thá»‘ng</h2>
                <p>{can("user.read") ? "Danh sÃ¡ch user backoffice." : "NhÃ¢n sá»± trong pháº¡m vi chi nhÃ¡nh."}</p>
              </div>
            </div>
            <Table
              rows={scopedUsers}
              columns={[
                { key: "fullName", label: "Há» tÃªn" },
                { key: "email", label: "Email" },
                { key: "role", label: "Role", render: (row) => row.role?.name || "-" },
                { key: "branches", label: "Chi nhÃ¡nh", render: (row) => row.branches?.map((branch) => branch.name).join(", ") || "-" },
                { key: "status", label: "Tráº¡ng thÃ¡i" },
              ]}
              emptyText="ChÆ°a cÃ³ danh sÃ¡ch nhÃ¢n sá»±."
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
                <p>Danh sÃ¡ch role chuáº©n vÃ  sá»‘ permission Ä‘ang gáº¯n.</p>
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
                <h2>Chi nhÃ¡nh</h2>
                <p>Danh sÃ¡ch chi nhÃ¡nh vÃ  kho gáº¯n kÃ¨m.</p>
              </div>
            </div>
            <Table
              rows={branches}
              columns={[
                { key: "name", label: "Ten chi nhanh" },
                { key: "location", label: "Khu vuc", render: (row) => [row.city, row.district].filter(Boolean).join(" / ") || "-" },
                { key: "manager", label: "Quáº£n lÃ½", render: (row) => row.manager?.fullName || "-" },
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
                <p>Theo dÃµi cÃ¡c thay Ä‘á»•i quan trá»ng toÃ n há»‡ thá»‘ng.</p>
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
              {!auditLogs.length && <div className={styles.emptyBox}>ChÆ°a cÃ³ audit log.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (["attendance", "payroll", "recruitment"].includes(activeId)) {
      const hrTitles = {
        attendance: "Cháº¥m cÃ´ng",
        payroll: "Báº£ng lÆ°Æ¡ng",
        recruitment: "TuyÃ¡Â»Æ’n dá»¥ng"
      };

      const columnsMap = {
        attendance: [
          { key: "id", label: "MÃ£" },
          { key: "name", label: "TÃªn NhÃ¢n ViÃªn", render: (row) => row.user?.fullName },
          { key: "date", label: "NgÃ y", render: (row) => dateTime(row.date) },
          { key: "checkIn", label: "Check-in", render: (row) => dateTime(row.checkIn) },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
        ],
        payroll: [
          { key: "id", label: "MÃ£" },
          { key: "name", label: "TÃªn NhÃ¢n ViÃªn", render: (row) => row.user?.fullName },
          { key: "period", label: "Ká»³ lÆ°Æ¡ng", render: (row) => `${row.month}/${row.year}` },
          { key: "netSalary", label: "Thá»±c lÃ£nh", render: (row) => money(row.netSalary) },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
        ],
        recruitment: [
          { key: "id", label: "MÃ£" },
          { key: "fullName", label: "Há» TÃªn" },
          { key: "position", label: "VÃ¡Â»â€¹ trÃ­" },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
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
              <div><h2>{hrTitles[activeId]}</h2><p>Chá»©c nÄƒng quáº£n lÃ½ {hrTitles[activeId].toLowerCase()} cho khá»‘i NhÃ¢n sá»±.</p></div>
            </div>
            <Table 
              columns={columnsMap[activeId]} 
              rows={rowsMap[activeId]} 
              emptyText={`ChÆ°a cÃ³ dá»¯ liÃ¡Â»â€¡u cho ${hrTitles[activeId].toLowerCase()}.`} 
            />
          </section>
        </section>
      );
    }

    if (["partners", "campaigns", "leads", "contracts", "performance"].includes(activeId)) {
      const bdoTitles = {
        partners: "Ã„ÂÃ¡Â»â€˜i tÃ¡c",
        campaigns: "Chiáº¿n dÃ¡Â»â€¹ch Marketing",
        leads: "KhÃ¡ch hÃ ng tiá»m nÄƒng",
        contracts: "Há»£p Ä‘á»“ng",
        performance: "HiÃ¡Â»â€¡u suáº¥t & KPI"
      };

      const columnsMap = {
        partners: [
          { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
          { key: "name", label: "TÃªn Ã„â€˜Ã¡Â»â€˜i tÃ¡c" },
          { key: "type", label: "Loáº¡i" },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
        ],
        campaigns: [
          { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
          { key: "name", label: "TÃªn chiáº¿n dÃ¡Â»â€¹ch" },
          { key: "partner", label: "Ã„ÂÃ¡Â»â€˜i tÃ¡c", render: (row) => row.partner?.name || "-" },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
        ],
        leads: [
          { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
          { key: "name", label: "TÃªn KhÃ¡ch HÃ ng" },
          { key: "phone", label: "SÃ¡Â»â€˜ ÄT" },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
        ],
        contracts: [
          { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
          { key: "title", label: "Há»£p Ä‘á»“ng" },
          { key: "partner", label: "Ã„ÂÃ¡Â»â€˜i tÃ¡c", render: (row) => row.partner?.name || "-" },
          { key: "value", label: "GiÃ¡ trÃ¡Â»â€¹", render: (row) => money(row.value) },
          { key: "status", label: "Tráº¡ng thÃ¡i" }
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
                <div><h2>HiÃ¡Â»â€¡u suáº¥t & KPI</h2><p>BÃ¡o cÃ¡o tÃ¡Â»â€¢ng quan vá» hiÃ¡Â»â€¡u suáº¥t chiáº¿n dÃ¡Â»â€¹ch.</p></div>
              </div>
              <div className={styles.metricGrid}>
              {bdoSummary ? (
                <>
                  <article className={styles.metricCard}><span>KhÃ¡ch hÃ ng</span><strong>{bdoSummary.customers}</strong></article>
                  <article className={styles.metricCard}><span>Lead cáº§n chÄƒm sÃ³c</span><strong>{bdoSummary.leads}</strong></article>
                  <article className={styles.metricCard}><span>Doanh thu online</span><strong>{money(bdoSummary.revenue)}</strong></article>
                  <article className={styles.metricCard}><span>ÄÆ¡n há»§y</span><strong>{bdoSummary.cancelled}</strong></article>
                </>
              ) : <p>Äang táº£i dá»¯ liÃ¡Â»â€¡u...</p>}
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>ÄÆ¡n hÃ ng gáº§n Ä‘Ã¢y</h2></div>
              </div>
              <Table 
                columns={[
                  { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
                  { key: "amount", label: "GiÃ¡ trÃ¡Â»â€¹", render: (row) => money(row.totalAmount) },
                  { key: "status", label: "Tráº¡ng thÃ¡i" },
                ]}
                rows={bdoSummary?.latestOrders || []}
                emptyText="ChÆ°a cÃ³ dá»¯ liÃ¡Â»â€¡u."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{bdoTitles[activeId]}</h2><p>Chá»©c nÄƒng quáº£n lÃ½ {bdoTitles[activeId].toLowerCase()} cho khá»‘i PhÃ¡t triá»ƒn Kinh doanh.</p></div>
            </div>
            <Table 
              columns={columnsMap[activeId]} 
              rows={rowsMap[activeId]} 
              emptyText={`ChÆ°a cÃ³ dá»¯ liÃ¡Â»â€¡u cho ${bdoTitles[activeId].toLowerCase()}.`} 
            />
          </section>
        </section>
      );
    }

    if (["warranty", "appointments", "handover", "diagnostics", "parts", "quality", "settings"].includes(activeId)) {
      const techTitles = {
        warranty: "YÃªu cáº§u báº£o hÃ nh",
        appointments: "LÃ¡Â»â€¹ch háº¹n khÃ¡ch hÃ ng",
        handover: "BÃ n giao thiáº¿t bÃ¡Â»â€¹",
        diagnostics: "Káº¿t quáº£ cháº©n Ä‘oÃ¡n",
        parts: "Quáº£n lÃ½ linh kiÃ¡Â»â€¡n",
        quality: "Kiá»ƒm Ä‘á»‹nh cháº¥t lÆ°á»£ng",
        settings: "Thiáº¿t láº­p ká»¹ thuáº­t",
      };

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{techTitles[activeId]}</h2><p>Chá»©c nÄƒng há»— trá»£ ká»¹ thuáº­t vÃ  dá»‹ch vá»¥ khÃ¡ch hÃ ng.</p></div>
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
              {!faultyProducts.length && <div className={styles.emptyBox}>ChÆ°a cÃ³ hÃ¡Â»â€œ sÆ¡ ká»¹ thuáº­t.</div>}
            </div>
          </section>
        </section>
      );
    }

    if (["sales", "checkout", "customers"].includes(activeId)) {
      const posTitles = {
        sales: "Pháº§n má»m bÃ¡n hÃ ng (POS)",
        checkout: "Thanh toÃ¡n táº¡i quáº§y",
        customers: "ThÃ´ng tin khÃ¡ch hÃ ng"
      };

      if (activeId === "customers") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>{posTitles[activeId]}</h2>
                  <p>Danh sÃ¡ch khÃ¡ch hÃ ng vÃ  lá»‹ch sá»­ Ä‘Æ¡n gáº§n nháº¥t.</p>
                </div>
              </div>
              <Table
                rows={customers}
                columns={[
                  { key: "fullName", label: "KhÃ¡ch hÃ ng" },
                  { key: "email", label: "Email" },
                  { key: "status", label: "Tráº¡ng thÃ¡i" },
                  { key: "orders", label: "ÄÆ¡n gáº§n nháº¥t", render: (row) => `${row.orders?.length || 0} ??n` },
                ]}
                emptyText="ChÆ°a cÃ³ khÃ¡ch hÃ ng."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.posWorkbench}>
          <section className={styles.posLayout}>
            <div className={styles.posCatalog}>
              <div className={styles.posToolbar}>
                <div className={styles.posSearchBox}>
                  <Search size={21} strokeWidth={2} />
                  <input
                    value={posSearch}
                    onChange={(event) => setPosSearch(event.target.value)}
                    placeholder="TÃ¬m sáº£n pháº©m theo tÃªn hoáº·c SKU (GÃµ / hoáº·c Ctrl+K Ä‘á»ƒ nhanh)"
                  />
                </div>
                <div className={styles.posCategoryTabs}>
                  <button
                    type="button"
                    className={posCategory === "all" ? styles.posCategoryActive : ""}
                    onClick={() => setPosCategory("all")}
                  >
                    Táº¥t cáº£ ({inventory.length})
                  </button>
                  {posCategories.map((category) => (
                    <button
                      key={category.name}
                      type="button"
                      className={posCategory === category.name ? styles.posCategoryActive : ""}
                      onClick={() => setPosCategory(category.name)}
                    >
                      {category.name} ({category.count})
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.productGrid}>
                {filteredPosInventory.map((row) => {
                  const product = row.product;
                  const imageSrc = product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url;
                  const isOutOfStock = Number(row.availableQuantity || 0) <= 0;
                  return (
                    <article
                      key={row.id}
                      className={`${styles.productTile} ${isOutOfStock ? styles.productTileDisabled : ""}`}
                      role="button"
                      tabIndex={isOutOfStock ? -1 : 0}
                      onClick={() => !isOutOfStock && addProductToCart(product)}
                      onKeyDown={(event) => {
                        if (!isOutOfStock && (event.key === "Enter" || event.key === " ")) {
                          event.preventDefault();
                          addProductToCart(product);
                        }
                      }}
                    >
                      <span className={styles.productMedia}>
                        {imageSrc ? <img src={imageSrc} alt={product.name} /> : <span className={styles.productImageFallback}>{product.name}</span>}
                        {isOutOfStock ? <em>Háº¾T HÃ€NG</em> : null}
                      </span>
                      <span className={styles.productSku}>{product.sku}</span>
                      <strong>{product.name}</strong>
                      <span className={styles.productFooter}>
                        <b>{money(product.pricePos || product.priceOnline)} d</b>
                        <small>Tá»’N: {row.availableQuantity}</small>
                      </span>
                      <button
                        type="button"
                        className={styles.productRequestButton}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!isOutOfStock) requestWarehouseForPosProduct(row);
                        }}
                        disabled={loading || isOutOfStock}
                      >
                        YÃªu cáº§u láº¥y hÃ ng
                      </button>
                    </article>
                  );
                })}
                {!filteredPosInventory.length && <div className={styles.emptyBox}>KhÃ´ng cÃ³ sáº£n pháº©m phÃ¹ há»£p trong tá»“n kho chi nhÃ¡nh.</div>}
              </div>
            </div>

            <aside className={styles.posCartPanel}>
              <div className={styles.posCartHeader}>
                <span>{posCart.length}</span>
                <h2>GIá»Ž HÃ€NG THANH TOÃN</h2>
              </div>
              <div className={styles.cartList}>
                {posCart.map((item) => (
                  <div key={item.productId} className={styles.cartLine}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.sku}</span>
                      <small>{money(item.price)} d</small>
                    </div>
                    <input type="number" min="0" value={item.quantity} onChange={(event) => updateCartQuantity(item.productId, event.target.value)} />
                  </div>
                ))}
                {!posCart.length && (
                  <div className={styles.posEmptyCart}>
                    <ReceiptText size={28} strokeWidth={1.8} />
                    <p>Giá» hÃ ng trá»‘ng. Click vÃ o sáº£n pháº©m trÆ°ng bÃ y bÃªn trÃ¡i Ä‘á»ƒ thanh toÃ¡n nhanh táº¡i quáº§y.</p>
                  </div>
                )}
              </div>
              <div className={styles.checkoutBox}>
                <div className={styles.paymentMethodGroup}>
                  <span>HÃŒNH THá»¨C KHÃCH CHá»ŒN</span>
                  <div>
                    {[
                      ["CASH", "Tiá»n máº·t"],
                      ["CARD", "CÃ  tháº»"],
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
                    TIá»€N KHÃCH ÄÆ¯A
                    <input
                      type="number"
                      min="0"
                      value={cashReceived}
                      onChange={(event) => setCashReceived(event.target.value)}
                      placeholder="Nháº­p sá»‘ tiá»n..."
                    />
                  </label>
                  <div>
                    <span>TIá»€N THá»I KHÃCH</span>
                    <strong>{money(cashChange)} d</strong>
                  </div>
                </div>
                <textarea
                  value={posSaleForm.note}
                  onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))}
                  placeholder="Ghi chÃº hÃ³a Ä‘Æ¡n (vd: KhÃ¡ch muá»‘n Ä‘á»•i vá» há»™p)..."
                />
                <div className={styles.checkoutSummary}>
                  <span>Táº¡m tÃ­nh hÃ ng:</span>
                  <strong>{money(posCartTotal)} d</strong>
                  <span>Tá»•ng pháº£i thanh toÃ¡n:</span>
                  <b>{money(posCartTotal)} d</b>
                </div>
                <div className={styles.formActions}>
                  <button type="button" onClick={submitPosSale} disabled={loading || !posCart.length}>XÃC NHáº¬N & THU TIá»€N Táº I QUáº¦Y</button>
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
        inbound: "Phiáº¿u nháº­p kho",
        approvals: "PhÃª duyÃ¡Â»â€¡t yÃªu cáº§u"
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
                <div><h2>{otherTitles[activeId]}</h2><p>DuyÃ¡Â»â€¡t, tá»« chÃ¡Â»â€˜i hoáº·c hoÃ n táº¥t transfer giá»¯a cÃ¡c kho.</p></div>
              </div>
              <Table
                rows={transfers}
                columns={[
                  { key: "id", label: "MÃ£", render: (row) => `#${row.id}` },
                  { key: "route", label: "Tuyáº¿n", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
                  { key: "status", label: "Tráº¡ng thÃ¡i" },
                  { key: "items", label: "Máº·t hÃ ng", render: (row) => `${row.items.length} item` },
                  {
                    key: "actions",
                    label: "Thao tÃ¡c",
                    render: (row) => (
                      <div className={styles.inlineActions}>
                        {row.status === "PENDING" ? (
                          <>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>DuyÃ¡Â»â€¡t</button>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Tá»« chÃ¡Â»â€˜i</button>
                          </>
                        ) : null}
                        {row.status === "APPROVED" ? (
                          <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>HoÃ n táº¥t</button>
                        ) : null}
                      </div>
                    ),
                  },
                ]}
                emptyText="ChÆ°a cÃ³ yÃªu cáº§u phÃª duyÃ¡Â»â€¡t."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{otherTitles[activeId]}</h2><p>Chá»©c nÄƒng há»‡ thá»‘ng.</p></div>
            </div>
            <Table columns={[{ key: "id", label: "MÃ£" }, { key: "desc", label: "MÃ´ táº£" }, { key: "status", label: "Tráº¡ng thÃ¡i" }]} rows={[]} emptyText={`ChÆ°a cÃ³ dá»¯ liÃ¡Â»â€¡u: ${otherTitles[activeId]}.`} />
          </section>
        </section>
      );
    }

    return <div className={styles.emptyBox}>Section chÆ°a há»— trá»£.</div>;
  }

  return (
    <Shell
      user={user}
      pageTitle={items.find((item) => item.id === activeId)?.label || "Workbench"}
      items={items}
      activeId={activeId}
      assignedBranches={isBranchWorkbench ? branches : []}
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
