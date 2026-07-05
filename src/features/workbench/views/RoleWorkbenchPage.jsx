"use client";

import {
  BarChart3,
  Boxes,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  Eye,
  FileText,
  Headphones,
  LayoutDashboard,
  Printer,
  ShieldCheck,
  Ticket,
  UsersRound,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/login/AuthContext";
import { permissionsApi } from "@/features/permissions/api";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import hrApi from "@/features/workbench/api/hrApi";
import bodApi from "@/features/workbench/api/bodApi";
import techApi from "@/features/workbench/api/techApi";
import useWorkbenchCapabilities from "@/features/workbench/hooks/useWorkbenchCapabilities";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";
import useApprovalsWorkbench from "@/features/workbench/hooks/useApprovalsWorkbench";
import useHrManagement from "@/features/workbench/hooks/useHrManagement";
import usePosWorkbench from "@/features/workbench/hooks/usePosWorkbench";
import WorkbenchSectionRenderer from "@/features/workbench/views/WorkbenchSectionRenderer";
import {
  STAFF_BRANCH_ROLES,
  WORKBENCH_TABLE_PAGE_SIZE,
  POS_CART_STORAGE_PREFIX,
  createTransferLine,
  createImportLine,
  createStocktakingLine,
  money,
  formatCountBadge,
  getCustomerLabel,
  getCustomerContact,
  getNotificationTitle,
  getNotificationBody,
  getTicketTypeLabel,
  getTechClassificationLabel,
  getTechRecommendationLabel,
  getUserStatusLabel,
  parseShippingAddress,
  dateTime,
  normalizeVietnameseText,
  getPosOrderStatusLabel,
} from "@/features/workbench/utils/workbenchShared";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import styles from "./RoleWorkbenchPage.module.css";

import { hasAnyPermission } from "@/shared/lib/access";

function formatRevenuePeriodLabel(key, period) {
  if (period === "day") {
    const [year, month, day] = String(key).split("-");
    return `${day}/${month}/${year}`;
  }

  if (period === "month") {
    const [year, month] = String(key).split("-");
    return `Tháng ${month}/${year}`;
  }

  return `Năm ${key}`;
}

function buildRevenuePeriodRows(orders, period) {
  const grouped = new Map();

  orders.forEach((order) => {
    const rawDate = order?.createdAt || order?.updatedAt;
    if (!rawDate) return;

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) return;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const key = period === "day" ? `${year}-${month}-${day}` : period === "month" ? `${year}-${month}` : String(year);
    const current = grouped.get(key) || {
      id: `${period}-${key}`,
      periodKey: key,
      periodLabel: formatRevenuePeriodLabel(key, period),
      totalRevenue: 0,
      posRevenue: 0,
      onlineRevenue: 0,
      totalOrders: 0,
      posOrders: 0,
      onlineOrders: 0,
    };

    const amount = Number(order.totalAmount || 0);
    const channel = order.__channel === "ONLINE" ? "ONLINE" : "POS";

    current.totalRevenue += amount;
    current.totalOrders += 1;

    if (channel === "ONLINE") {
      current.onlineRevenue += amount;
      current.onlineOrders += 1;
    } else {
      current.posRevenue += amount;
      current.posOrders += 1;
    }

    grouped.set(key, current);
  });

  return [...grouped.values()].sort((left, right) => right.periodKey.localeCompare(left.periodKey));
}

export default function RoleWorkbenchPage({ role: initialRoleScope }) {
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const posCartStorageKey = useMemo(
    () => `${POS_CART_STORAGE_PREFIX}:${user?.id || user?.email || "guest"}`,
    [user?.email, user?.id],
  );
  const capabilities = useWorkbenchCapabilities({ user, roleScope: initialRoleScope, pathname, can });
  const resolvedRoleScope = capabilities.roleScope;
  const {
    registry,
    isBranchWorkbench,
    isExecutiveWorkbench,
    canReadInventory,
    canReadAnalytics,
    canReadUsers,
    canCreatePosSale,
    canReadRepairs,
    canUpdateRepairs,
    canReadRepairParts,
    canCreateInbound,
    canCreateOutbound,
    canReadAuditLogs,
    canReadHrAttendance,
    canReadHrPayroll,
    canReadHrRecruitment,
    canReadPartners,
    canReadCampaigns,
    canReadLeads,
    canReadContracts,
    canUseSupervisorViews,
    canUseHrViews,
    canUseServiceViews,
    canUseTechViews,
    canUseWarehouseViews,
    canUseOperationsViews,
    canUseBodViews,
  } = capabilities;
  const Shell = AdminWorkbenchShell;

  const availableItems = useMemo(() => {
    return registry.filter((module) => hasAnyPermission(user, module.permissions));
  }, [user, registry]);

  const items = availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Không có chức năng", icon: null }];
  const [activeId, setActiveId] = useState(items[0].id);
  const previousVisibleItemIdsRef = useRef(items.map((item) => item.id));
  const requestedSection = searchParams.get("section") || "";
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
  const [auditLogPagination, setAuditLogPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [auditLogPage, setAuditLogPage] = useState(1);
  const [staffChangeHistory, setStaffChangeHistory] = useState([]);
  const [staffChangePagination, setStaffChangePagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [staffChangePage, setStaffChangePage] = useState(1);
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

  useEffect(() => {
    if (!items.length) return undefined;

    const previousVisibleItemIds = previousVisibleItemIdsRef.current;
    const currentVisibleItemIds = items.map((item) => item.id);
    const hadActiveSectionBefore = previousVisibleItemIds.includes(activeId);
    const hasActiveSectionNow = currentVisibleItemIds.includes(activeId);

    if (previousVisibleItemIds.length && hadActiveSectionBefore && !hasActiveSectionNow) {
      const nextItem = items[0] || null;
      if (nextItem && nextItem.id !== activeId) {
        setError("");
        setMessage(
          nextItem.id === "empty"
            ? "Quyền truy cập vừa thay đổi. Hiện tại bạn không còn chức năng nào khả dụng trên workbench."
            : `Quyền truy cập vừa thay đổi. Hệ thống đã chuyển bạn sang "${nextItem.label}".`,
        );
        setActiveId(nextItem.id);
      }
    }

    previousVisibleItemIdsRef.current = currentVisibleItemIds;
    return undefined;
  }, [activeId, items]);

  useEffect(() => {
    if (!items.length || !requestedSection) return;
    if (!items.some((item) => item.id === requestedSection)) return;
    if (requestedSection !== activeId) {
      setActiveId(requestedSection);
    }
  }, [activeId, items, requestedSection]);

  useEffect(() => {
    const supportsSectionQuery = pathname.startsWith("/workbench") || pathname.startsWith("/admin/product-manager");
    if (!supportsSectionQuery) return;
    if (!items.length || !items.some((item) => item.id === activeId)) return;
    if (requestedSection === activeId) return;

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set("section", activeId);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [activeId, items, pathname, requestedSection, router, searchParams]);

  const [transferForm, setTransferForm] = useState({
    fromWarehouseId: "",
    toWarehouseId: "",
    productId: "",
    quantity: "1",
    note: "",
    items: [createTransferLine()],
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
    items: [createImportLine()],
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
    items: [createStocktakingLine()],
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
  const [posCartHydrated, setPosCartHydrated] = useState(false);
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
  const [selectedTechTicketId, setSelectedTechTicketId] = useState("");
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
    if (typeof window === "undefined") return;
    if (!canCreatePosSale) return;

    setPosCartHydrated(false);
    try {
      const stored = window.localStorage.getItem(posCartStorageKey);
      setPosCart(stored ? JSON.parse(stored) : []);
    } catch {
      setPosCart([]);
    } finally {
      setPosCartHydrated(true);
    }
  }, [canCreatePosSale, posCartStorageKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!canCreatePosSale) return;
    if (!posCartHydrated) return;

    if (posCart.length) {
      window.localStorage.setItem(posCartStorageKey, JSON.stringify(posCart));
      return;
    }

    window.localStorage.removeItem(posCartStorageKey);
  }, [canCreatePosSale, posCart, posCartHydrated, posCartStorageKey]);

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
            permissionsApi.listAuditLogs({ limit: canUseHrViews ? 20 : 12, page: auditLogPage }).then((data) => {
              if (!mounted) return;
              setAuditLogs(data.items || []);
              setAuditLogPagination(data.pagination || { page: 1, limit: canUseHrViews ? 20 : 12, total: 0, totalPages: 1 });
            }),
          );
        }

        if (canUseHrViews && can("audit_log.read")) {
          tasks.push(
            permissionsApi.listStaffChangeHistory({ limit: 20, page: staffChangePage }).then((data) => {
              if (!mounted) return;
              setStaffChangeHistory(data.items || []);
              setStaffChangePagination(data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
            }),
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

        if (canUseBodViews && (canReadPartners || canReadCampaigns || canReadLeads || canReadContracts || canReadAnalytics)) {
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
  }, [auditLogPage, can, canReadCampaigns, canReadContracts, canReadLeads, canReadPartners, canReadAnalytics, canUseBodViews, canUseHrViews, staffChangePage]);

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
    if (!canUseWarehouseViews) return;
    if (activeId === "outbound") return;
    if (!pickRequests.length) return;
    const timer = window.setTimeout(() => setActiveId("outbound"), 0);
    return () => window.clearTimeout(timer);
  }, [activeId, canUseWarehouseViews, pickRequests.length]);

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
          items: current.items?.length ? current.items : [createTransferLine()],
        }));
        setImportForm((current) => ({ ...current, warehouseId: String(warehouses[0].id), items: current.items?.length ? current.items : [createImportLine()] }));
        setFaultyForm((current) => ({ ...current, warehouseId: String(warehouses[0].id) }));
        setStocktakingForm((current) => ({ ...current, warehouseId: String(warehouses[0].id), items: current.items?.length ? current.items : [createStocktakingLine()] }));
      }, 0);
    }
    if (!transferForm.productId && inventory.length) {
      window.setTimeout(() => {
        setTransferForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(inventory[0].product.id) } : item)),
        }));
        setImportForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(inventory[0].product.id) } : item)),
        }));
        setFaultyForm((current) => ({ ...current, productId: String(inventory[0].product.id) }));
        setStocktakingForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          systemQuantity: String(inventory[0].availableQuantity),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId
            ? {
                ...item,
                productId: String(inventory[0].product.id),
                systemQuantity: String(inventory[0].availableQuantity),
              }
            : item)),
        }));
      }, 0);
    }
  }, [inventory, transferForm.fromWarehouseId, transferForm.productId, warehouses]);

  useEffect(() => {
    if (!importForm.supplierId && suppliers.length) {
      window.setTimeout(() => setImportForm((current) => ({ ...current, supplierId: String(suppliers[0].id) })), 0);
    }
  }, [importForm.supplierId, suppliers]);

  const getInventorySystemQuantity = useCallback((warehouseId, productId) => {
    if (!warehouseId || !productId) return 0;
    return Number(
      inventory.find((row) => (
        String(row.warehouse?.id || row.warehouseId) === String(warehouseId)
        && String(row.product?.id || row.productId) === String(productId)
      ))?.availableQuantity || 0,
    );
  }, [inventory]);

  useEffect(() => {
    setStocktakingForm((current) => {
      const nextItems = (current.items || []).map((item) => ({
        ...item,
        systemQuantity: String(getInventorySystemQuantity(current.warehouseId, item.productId)),
      }));
      const firstItem = nextItems[0] || createStocktakingLine();
      return {
        ...current,
        systemQuantity: firstItem.systemQuantity,
        items: nextItems,
      };
    });
  }, [getInventorySystemQuantity, stocktakingForm.warehouseId]);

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

  const transferDestinationWarehouses = useMemo(() => {
    return warehouses.filter((warehouse) => String(warehouse.id) !== String(transferForm.fromWarehouseId));
  }, [transferForm.fromWarehouseId, warehouses]);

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
    if (!canUseSupervisorViews) return users;

    const assignedBranchIds = new Set(branches.map((branch) => Number(branch.id)));
    if (!assignedBranchIds.size) return [];

    return users.filter((item) => {
      const itemBranches = item.branches || item.assignedBranches || [];
      return itemBranches.some((branch) => assignedBranchIds.has(Number(branch.id || branch.branchId)));
    });
  }, [branches, canUseSupervisorViews, users]);

  const userRoleOptions = useMemo(() => {
    if (roles.length) return roles;

    const map = new Map();
    users.forEach((item) => {
      if (item.role?.id && item.role?.name) map.set(item.role.id, item.role);
    });
    return [...map.values()];
  }, [roles, users]);

  const {
    candidateForm,
    setCandidateForm,
    employeeEdit,
    setEmployeeEdit,
    hrUserForm,
    setHrUserForm,
    hrEmployeeBranchFilter,
    setHrEmployeeBranchFilter,
    hrAssignableRoleOptions,
    hrVisibleUsers,
    hrShiftStaffOptions,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitHrUserCreate,
    toggleEmployeeStatus,
    submitCandidate,
  } = useHrManagement({
    can,
    canUseHrViews,
    roles,
    users,
    branches,
    scopedUsers,
    setUsers,
    setCandidates,
    setLoading,
    setMessage,
    setError,
  });

  const {
    posCartSubtotal,
    posInventoryRows,
    posCategories,
    filteredPosInventory,
    posTotalPages,
    safePosPage,
    pagedPosInventory,
    pendingPosPickOrders,
    completedPosPickOrders,
    selectedCustomer,
    selectedProductRow,
    appliedPromotion,
    promoDiscount,
    posCartTotal,
    cashChange,
    cashShortage,
    myPosOrders,
    filteredMyPosOrders,
    selectedOrder,
    posSaleHistoryRows,
    unreadNotificationsCount,
    updateCashReceived,
    addProductToCart,
    updateCartQuantity,
    applyPromoCode,
    submitPosSale,
    requestWarehouseForPosProduct,
    cancelPosOrder,
    printInvoice,
    exportInvoice,
  } = usePosWorkbench({
    can,
    user,
    branches,
    inventory,
    customers,
    notifications,
    shifts,
    posOrders,
    posSaleForm,
    setPosSaleForm,
    posCart,
    setPosCart,
    posSearch,
    posCategory,
    posPage,
    cashReceived,
    setCashReceived,
    promoCode,
    setPromoCode,
    promoInput,
    setPromoInput,
    selectedCustomerId,
    selectedProductId,
    selectedOrderId,
    orderSearch,
    setSelectedProductId,
    setSelectedOrderId,
    setTicketForm,
    setPosOrders,
    setShifts,
    setLastInvoiceOrderId,
    setLoading,
    setMessage,
    setError,
  });

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) => (
      getCustomerLabel(customer).toLowerCase().includes(query)
      || String(customer.phone || "").toLowerCase().includes(query)
      || String(customer.email || "").toLowerCase().includes(query)
    ));
  }, [customerSearch, customers]);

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

  // Shared form sync helpers live above the effects that depend on them
  // so the component stays safe from use-before-initialization regressions.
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
    if (!canUseSupervisorViews) return [];
    return scopedUsers.filter((item) => ["POS_STAFF", "CUSTOMER_SERVICE_STAFF", "WAREHOUSE_STAFF", "TECHNICAL_STAFF"].includes(String(item.role?.name || "")));
  }, [canUseSupervisorViews, scopedUsers]);
  useEffect(() => {
    if (!canUseSupervisorViews) return;
    if (!shiftAssignment.shiftId && shifts.length) {
      window.setTimeout(() => setShiftAssignment((current) => ({ ...current, shiftId: String(shifts[0].id) })), 0);
    }
    if (!shiftAssignment.staffId && supervisorShiftStaffOptions.length) {
      window.setTimeout(() => setShiftAssignment((current) => ({ ...current, staffId: String(supervisorShiftStaffOptions[0].id) })), 0);
    }
  }, [canUseSupervisorViews, shiftAssignment.shiftId, shiftAssignment.staffId, shifts, supervisorShiftStaffOptions]);

  useEffect(() => {
    if (!selectedOnlineOrderId && filteredOnlineOrders.length) {
      window.setTimeout(() => syncServiceOrderForm(filteredOnlineOrders[0]), 0);
    }
  }, [filteredOnlineOrders, selectedOnlineOrderId, syncServiceOrderForm]);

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

  const selectedTechTicket = useMemo(() => {
    return techWarrantyTickets.find((ticket) => String(ticket.id) === String(selectedTechTicketId)) || techWarrantyTickets[0] || null;
  }, [selectedTechTicketId, techWarrantyTickets]);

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
    return canUseSupervisorViews ? posOrders : myPosOrders;
  }, [canUseSupervisorViews, myPosOrders, posOrders]);

  const supervisorOrderStatusRows = useMemo(() => {
    if (!canUseSupervisorViews) return [];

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
  }, [canUseSupervisorViews, onlineOrders, posOrders]);

  const supervisorEmployeeSalesRows = useMemo(() => {
    if (!canUseSupervisorViews) return [];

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
  }, [canUseSupervisorViews, posOrders]);

  const supervisorTransferRows = useMemo(() => {
    if (!canUseSupervisorViews) return transfers;
    return transfers;
  }, [canUseSupervisorViews, transfers]);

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

  const reportRevenueSourceOrders = useMemo(() => (
    [
      ...posOrders.map((order) => ({ ...order, __channel: "POS" })),
      ...onlineOrders.map((order) => ({ ...order, __channel: "ONLINE" })),
    ]
  ), [onlineOrders, posOrders]);

  const reportRevenueByDayRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "day").slice(0, 14);
  }, [reportRevenueSourceOrders]);

  const reportRevenueByMonthRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "month").slice(0, 12);
  }, [reportRevenueSourceOrders]);

  const reportRevenueByYearRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "year");
  }, [reportRevenueSourceOrders]);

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

  const {
    pendingStocktakingApprovals,
    operationsProcurementRows,
    operationsFaultyRows,
    markNotificationRead,
    approveStocktakingReport,
    submitBranchReport,
    updateProcurementStatusAction,
    updateFaultyStatus,
    submitOpsFaultyEscalation,
  } = useApprovalsWorkbench({
    can,
    canUseSupervisorViews,
    isExecutiveWorkbench,
    notifications,
    stocktakings,
    procurementRequests,
    faultyProducts,
    branchReportNote,
    setBranchReportNote,
    setNotifications,
    setStocktakings,
    setProcurementRequests,
    setFaultyProducts,
    opsFaultyEscalation,
    setOpsFaultyEscalation,
    setLoading,
    setMessage,
    setError,
    branches,
  });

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
  function updateTransferItem(index, field, value) {
    setTransferForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      ));
      const firstItem = nextItems[0] || createTransferLine();
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        items: nextItems,
      };
    });
  }

  function addTransferItem() {
    setTransferForm((current) => ({
      ...current,
      items: [...(current.items || []), createTransferLine(current.items?.[0]?.productId || transferForm.productId)],
    }));
  }

  function removeTransferItem(index) {
    setTransferForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createTransferLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        items: fallbackItems,
      };
    });
  }

  function updateImportItem(index, field, value) {
    setImportForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      ));
      const firstItem = nextItems[0] || createImportLine();
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        importPrice: firstItem.importPrice === "" ? "0" : firstItem.importPrice,
        items: nextItems,
      };
    });
  }

  function addImportItem() {
    setImportForm((current) => ({
      ...current,
      items: [...(current.items || []), createImportLine(current.items?.[0]?.productId || importForm.productId)],
    }));
  }

  function removeImportItem(index) {
    setImportForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createImportLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        importPrice: firstItem.importPrice === "" ? "0" : firstItem.importPrice,
        items: fallbackItems,
      };
    });
  }

  function updateStocktakingItem(index, field, value) {
    setStocktakingForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const nextItem = { ...item, [field]: value };
        if (field === "productId") {
          nextItem.systemQuantity = String(getInventorySystemQuantity(current.warehouseId, value));
        }
        return nextItem;
      });
      const firstItem = nextItems[0] || createStocktakingLine();
      return {
        ...current,
        productId: firstItem.productId,
        systemQuantity: firstItem.systemQuantity,
        actualQuantity: firstItem.actualQuantity,
        items: nextItems,
      };
    });
  }

  function addStocktakingItem() {
    setStocktakingForm((current) => ({
      ...current,
      items: [
        ...(current.items || []),
        createStocktakingLine(current.items?.[0]?.productId || current.productId, getInventorySystemQuantity(current.warehouseId, current.items?.[0]?.productId || current.productId)),
      ],
    }));
  }

  function removeStocktakingItem(index) {
    setStocktakingForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createStocktakingLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      return {
        ...current,
        productId: firstItem.productId,
        systemQuantity: firstItem.systemQuantity,
        actualQuantity: firstItem.actualQuantity,
        items: fallbackItems,
      };
    });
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
    if (!customerForm.email.trim()) {
      setError("Vui lòng nhập email khách hàng để tạo hồ sơ POS.");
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
        setCustomerForm({
          id: "",
          fullName: "",
          phone: "",
          email: "",
          loyaltyTier: "",
          note: "",
        });
        setMessage("Đã tạo khách hàng mới cho đơn POS.");
      }
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitTransfer() {
    if (!canCreateOutbound && !canUseSupervisorViews) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (transferForm.items || []).length > 1
        ? (transferForm.items || [])
          .filter((item) => item.productId && Number(item.quantity) > 0)
          .map((item) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity),
          }))
        : [{
            productId: Number(transferForm.productId || transferForm.items?.[0]?.productId),
            quantity: Number(transferForm.quantity || transferForm.items?.[0]?.quantity || 1),
          }];

      const created = await workbenchApi.createTransfer({
        fromWarehouseId: Number(transferForm.fromWarehouseId),
        toWarehouseId: Number(transferForm.toWarehouseId),
        note: transferForm.note,
        items,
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
    if (!importForm.warehouseId) {
      setError("Vui lòng chọn kho nhập.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (importForm.items || []).length > 1
        ? (importForm.items || [])
          .filter((item) => item.productId && Number(item.quantity) > 0)
          .map((item) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity),
            importPrice: Number(item.importPrice || 0),
          }))
        : [{
            productId: Number(importForm.productId || importForm.items?.[0]?.productId),
            quantity: Number(importForm.quantity || importForm.items?.[0]?.quantity || 1),
            importPrice: Number(importForm.importPrice || importForm.items?.[0]?.importPrice || 0),
          }];

      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng chọn sản phẩm và nhập số lượng hợp lệ cho phiếu nhập.");
        return;
      }

      const created = await workbenchApi.createImportReceipt({
        warehouseId: Number(importForm.warehouseId),
        supplierId: Number(importForm.supplierId),
        note: importForm.note,
        items,
      });
      setImportReceipts((current) => [created, ...current]);
      setImportForm((current) => ({
        ...current,
        productId: String(inventory[0]?.product?.id || ""),
        quantity: "1",
        importPrice: "0",
        note: "",
        items: [createImportLine(String(inventory[0]?.product?.id || ""))],
      }));
      setMessage("Đã tạo phiếu nhập kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktaking() {
    if (!can("stocktake.create")) return;
    if (!stocktakingForm.warehouseId) {
      setError("Vui lòng chọn kho để tạo kiểm kê.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (stocktakingForm.items || []).length > 1
        ? (stocktakingForm.items || [])
          .filter((item) => item.productId)
          .map((item) => ({
            productId: Number(item.productId),
            actualQuantity: Number(item.actualQuantity || 0),
          }))
        : [{
            productId: Number(stocktakingForm.productId || stocktakingForm.items?.[0]?.productId),
            actualQuantity: Number(stocktakingForm.actualQuantity || stocktakingForm.items?.[0]?.actualQuantity || 0),
          }];

      if (!items.length || items.some((item) => !item.productId)) {
        setError("Vui lòng chọn ít nhất một sản phẩm để kiểm kê.");
        return;
      }

      const created = await workbenchApi.createStocktaking({
        warehouseId: Number(stocktakingForm.warehouseId),
        note: stocktakingForm.note,
        items,
      });
      setStocktakings((current) => [created, ...current]);
      setStocktakingForm((current) => ({
        ...current,
        productId: String(inventory[0]?.product?.id || ""),
        systemQuantity: String(inventory[0]?.availableQuantity || 0),
        actualQuantity: "0",
        note: "",
        items: [createStocktakingLine(String(inventory[0]?.product?.id || ""), String(inventory[0]?.availableQuantity || 0))],
      }));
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
      setMessage("Đã tạo phiếu lỗi.");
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
      const updated = await workbenchApi.updateProcurementRequestStatus(request.id, {
        status: "COMPLETED",
        items: (request.items || []).map((item, index) => ({
          productId: Number(item.product?.id || item.productId),
          quantity: index === 0
            ? Math.max(1, Number(procurementReceiveForm.quantity || item.quantity || 0))
            : Number(item.quantity || 0),
          estimatedImportPrice: index === 0
            ? Math.max(0, Number(procurementReceiveForm.importPrice || item.estimatedImportPrice || 0))
            : Number(item.estimatedImportPrice || 0),
        })),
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
      `Phiếu xuất chuyển kho #${transfer.id}`,
      `Kho đi: ${transfer.fromWarehouse?.branch?.name || "-"} / ${transfer.fromWarehouse?.name || "-"}`,
      `Kho đến: ${transfer.toWarehouse?.branch?.name || "-"} / ${transfer.toWarehouse?.name || "-"}`,
      `Trạng thái: ${transfer.status || "-"}`,
      `Ngày tạo: ${dateTime(transfer.createdAt)}`,
      `Ghi chú: ${normalizeVietnameseText(transfer.note) || "-"}`,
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
      const sourceOrder = canUseServiceViews && !canUseSupervisorViews ? selectedOnlineOrder : selectedOrder;
      const subject = ticketForm.type === "RETURN" ? "Đổi trả đơn hàng" : "Yêu cầu bảo hành";
      const messageBody = [ticketForm.reason.trim(), ticketForm.note.trim()].filter(Boolean).join("\n\n");
      const payload = {
        ...(canUseServiceViews && !canUseSupervisorViews
          ? { orderId: Number(ticketForm.orderId) }
          : { posOrderId: Number(ticketForm.orderId) }),
        branchId: sourceOrder?.branch?.id ? Number(sourceOrder.branch.id) : undefined,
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

  async function createShippingOrder(id) {
    if (!can("customer.read") && !can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const created = await workbenchApi.createShippingOrder(id);
      const refreshed = await workbenchApi.listOnlineOrders();
      setOnlineOrders(refreshed || []);
      setSelectedOnlineOrderId(String(created.id));
      syncServiceOrderForm(created);
      setMessage(created.warning || `Đã tạo vận đơn ${created.shippingOrderCode}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function simulateShippingDelivered(order) {
    if (!order?.shippingOrderCode) return;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const updated = await workbenchApi.sendMockShippingWebhook({
        shippingOrderCode: order.shippingOrderCode,
        status: "DELIVERED",
      });
      const refreshed = await workbenchApi.listOnlineOrders();
      setOnlineOrders(refreshed || []);
      setSelectedOnlineOrderId(String(updated.id));
      syncServiceOrderForm(updated);
      setMessage(`Đã giả lập giao thành công vận đơn ${order.shippingOrderCode}.`);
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
      const currentShipping = parseShippingAddress(selectedOnlineOrder.shippingAddress);
      const nextCustomerName = serviceOrderForm.customerName.trim();
      const nextCustomerPhone = serviceOrderForm.customerPhone.trim();
      const nextCustomerEmail = serviceOrderForm.customerEmail.trim();
      const nextShippingAddress = serviceOrderForm.shippingAddressLine.trim();
      const nextNote = serviceOrderForm.note.trim();
      const nextBranchId = serviceOrderForm.branchId ? Number(serviceOrderForm.branchId) : undefined;

      const payload = {
        ...(nextCustomerName && nextCustomerName !== String(currentShipping.name || selectedOnlineOrder.customer?.fullName || "").trim()
          ? { customerName: nextCustomerName }
          : {}),
        ...(nextCustomerPhone && nextCustomerPhone !== String(currentShipping.phone || selectedOnlineOrder.customer?.phone || "").trim()
          ? { customerPhone: nextCustomerPhone }
          : {}),
        ...(nextCustomerEmail && nextCustomerEmail !== String(currentShipping.email || selectedOnlineOrder.customer?.email || "").trim()
          ? { customerEmail: nextCustomerEmail }
          : {}),
        ...(nextShippingAddress && nextShippingAddress !== String(currentShipping.address || "").trim()
          ? { shippingAddressLine: nextShippingAddress }
          : {}),
        ...(nextNote !== String(selectedOnlineOrder.note || "").trim() ? { note: nextNote } : {}),
        ...(nextBranchId && nextBranchId !== Number(selectedOnlineOrder.branch?.id || 0) ? { branchId: nextBranchId } : {}),
      };

      if (!Object.keys(payload).length) {
        setMessage(`Không có thay đổi nào để lưu cho đơn #${selectedOnlineOrder.id}.`);
        setLoading(false);
        return;
      }

      const updated = await workbenchApi.updateOnlineOrderDetails(selectedOnlineOrder.id, payload);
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
      setMessage(
        type === "online"
          ? "Đã xuất hàng và bàn giao cho shipper mock."
          : "Đã hoàn tất lấy hàng và cập nhật tồn kho.",
      );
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
    if (!canUseSupervisorViews && !canUseHrViews) return;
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

  async function submitProcurementRequest(successMessage) {
    if (!importForm.warehouseId) {
      setError("Vui lòng chọn kho cần nhập.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (importForm.items || []).length > 1
        ? (importForm.items || [])
          .filter((item) => item.productId && Number(item.quantity) > 0)
          .map((item) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity),
            estimatedImportPrice: item.importPrice === "" ? undefined : Number(item.importPrice || 0),
          }))
        : [{
            productId: Number(importForm.productId || importForm.items?.[0]?.productId),
            quantity: Number(importForm.quantity || importForm.items?.[0]?.quantity || 1),
            estimatedImportPrice: importForm.importPrice === "" ? undefined : Number(importForm.importPrice || importForm.items?.[0]?.importPrice || 0),
          }];

      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng thêm ít nhất một sản phẩm hợp lệ cho yêu cầu nhập hàng.");
        return;
      }

      const created = await workbenchApi.createProcurementRequest({
        warehouseId: Number(importForm.warehouseId),
        supplierId: importForm.supplierId ? Number(importForm.supplierId) : undefined,
        note: importForm.note,
        items,
      });
      setProcurementRequests((current) => [created, ...current]);
      setImportForm((current) => ({
        ...current,
        productId: String(inventory[0]?.product?.id || ""),
        quantity: "1",
        importPrice: "0",
        note: "",
        items: [createImportLine(String(inventory[0]?.product?.id || ""))],
      }));
      setMessage(successMessage || "Đã tạo yêu cầu nhập hàng.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitSupervisorProcurementRequest() {
    return submitProcurementRequest("Đã tạo yêu cầu nhập hàng gửi Operations Manager.");
  }

  async function refreshNotifications() {
    try {
      const data = await workbenchApi.listNotifications();
      setNotifications(data || []);
    } catch (nextError) {
      setError(nextError.message);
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

  const currentWorkbenchBranchId = canCreatePosSale && !canUseSupervisorViews
    ? posSaleForm.branchId || branches[0]?.id || ""
    : canUseSupervisorViews
      ? shiftForm.branchId || branches[0]?.id || ""
      : isBranchWorkbench
        ? branches[0]?.id || ""
        : "";
  const itemsWithMeta = useMemo(() => {
    if (!canUseOperationsViews || canUseBodViews) return items;

    const pendingTransferCount = transfers.filter((row) => String(row.status || "") === "APPROVED").length;
    const pendingProcurementCount = procurementRequests.filter((row) => ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || ""))).length;
    const lowStockCount = lowStockRows.length;
    const faultyCount = operationsFaultyRows.length;
    const unreadNotificationCount = notifications.filter((item) => !item.readAt && item.isRead !== true).length;

    return items.map((item) => {
      let badge = "";
      if (item.id === "stockAlerts") badge = formatCountBadge(lowStockCount);
      if (item.id === "transferHub") badge = formatCountBadge(pendingTransferCount);
      if (item.id === "procurementOps") badge = formatCountBadge(pendingProcurementCount);
      if (item.id === "faultyOps") badge = formatCountBadge(faultyCount);
      if (item.id === "approvals") badge = formatCountBadge(pendingTransferCount + pendingProcurementCount + unreadNotificationCount);
      return badge ? { ...item, badge } : item;
    });
  }, [items, canUseBodViews, canUseOperationsViews, transfers, procurementRequests, lowStockRows.length, operationsFaultyRows.length, notifications]);

  const sectionRendererProps = {
    activeId,
    loading,
    overview,
    inventory,
    faultyProducts,
    shifts,
    isBranchWorkbench,
    can,
    canCreatePosSale,
    canUseSupervisorViews,
    canUseOperationsViews,
    canUseBodViews,
    canUseServiceViews,
    canUseHrViews,
    canUseTechViews,
    canCreateOutbound,
    branches,
    transfers,
    notifications,
    procurementRequests,
    lowStockRows,
    operationsSlowMovingRows,
    operationsBranchRevenueRows,
    operationsOrderStatusRows,
    operationsBranchInventoryRows,
    operationsTransferAvailabilityRows,
    operationsProcurementRows,
    operationsFaultyRows,
    warehouses,
    currentInventoryProducts,
    pickRequests,
    stocktakingForm,
    setStocktakingForm,
    stocktakings,
    faultyForm,
    setFaultyForm,
    shiftForm,
    setShiftForm,
    shiftAssignment,
    setShiftAssignment,
    posOrders,
    posSaleHistoryRows,
    selectedOrderId,
    setSelectedOrderId,
    selectedOrder,
    orderSearch,
    setOrderSearch,
    filteredOnlineOrders,
    selectedOnlineOrderId,
    selectedOnlineOrder,
    selectedOnlineOrderHistory,
    onlineOrderSearch,
    setOnlineOrderSearch,
    onlineOrderStatusFilter,
    setOnlineOrderStatusFilter,
    serviceOrderForm,
    setServiceOrderForm,
    onlineOrders,
    ticketForm,
    setTicketForm,
    filteredServiceTickets,
    ticketStatusFilter,
    setTicketStatusFilter,
    roles,
    auditLogs,
    auditLogPagination,
    setAuditLogPage,
    staffChangeHistory,
    staffChangePagination,
    setStaffChangePage,
    attendances,
    payrolls,
    candidateForm,
    setCandidateForm,
    candidates,
    bodSummary,
    partners,
    campaigns,
    leads,
    contracts,
    techWarrantyTickets,
    setSelectedTechTicketId,
    acceptTechTicket,
    techFaultyRows,
    preloadTechDiagnostic,
    updateFaultyStatus,
    selectedTechTicket,
    techForm,
    setTechForm,
    saveTechDiagnostic,
    escalateTechCase,
    appointments,
    parts,
    techHistoryRows,
    techFaultyReportRows,
    customerSearch,
    setCustomerSearch,
    filteredCustomers,
    selectedCustomerId,
    setSelectedCustomerId,
    customers,
    customerForm,
    setCustomerForm,
    returnWarrantyRows,
    posInventoryRows,
    filteredPosInventory,
    unreadNotificationsCount,
    posSearch,
    setPosSearch,
    setPosPage,
    posCategory,
    setPosCategory,
    posCategories,
    pagedPosInventory,
    selectedProductId,
    setSelectedProductId,
    selectedProductRow,
    posCart,
    selectedCustomer,
    promoInput,
    setPromoInput,
    promoCode,
    setPromoCode,
    appliedPromotion,
    posSaleForm,
    setPosSaleForm,
    cashReceived,
    myPosOrders,
    lastInvoiceOrderId,
    importForm,
    importReceipts,
    setImportForm,
    suppliers,
    procurementReceiveForm,
    setProcurementReceiveForm,
    approvedProcurementRows,
    pendingStocktakingApprovals,
    scopedUsers,
    employeeEdit,
    setEmployeeEdit,
    userRoleOptions,
    hrUserForm,
    setHrUserForm,
    hrAssignableRoleOptions,
    hrEmployeeBranchFilter,
    setHrEmployeeBranchFilter,
    hrVisibleUsers,
    hrShiftStaffOptions,
    branchReportNote,
    setBranchReportNote,
    supervisorOrderStatusRows,
    supervisorEmployeeSalesRows,
    opsFaultyEscalation,
    setOpsFaultyEscalation,
    transferForm,
    setTransferForm,
    transferDestinationWarehouses,
    inventoryScopeLabel,
    inventorySearch,
    setInventorySearch,
    setInventoryPage,
    inventoryBranchId,
    setInventoryBranchId,
    setInventoryWarehouseId,
    inventoryWarehouseId,
    inventoryWarehouseOptions,
    inventorySummaryRows,
    pagedInventoryRows,
    setSelectedInventoryId,
    safeInventoryPage,
    inventoryTotalPages,
    pageSize: WORKBENCH_TABLE_PAGE_SIZE,
    selectedInventoryRow,
    inventoryHistoryRows,
    reportRevenueByDayRows,
    reportRevenueByMonthRows,
    reportRevenueByYearRows,
    submitBranchReport,
    setActiveId,
    submitTransfer,
    addTransferItem,
    removeTransferItem,
    updateTransferItem,
    submitProcurementRequest,
    addImportItem,
    removeImportItem,
    updateImportItem,
    completePickRequest,
    submitStocktaking,
    submitStocktakingReport,
    approveStocktakingReport,
    addStocktakingItem,
    removeStocktakingItem,
    updateStocktakingItem,
    submitFaultyProduct,
    createShift,
    closeShift,
    supervisorShiftStaffOptions,
    assignStaffToShift,
    printInvoice,
    exportInvoice,
    cancelPosOrder,
    syncServiceOrderForm,
    submitOnlineOrderUpdate,
    updateOnlineOrderStatus,
    createShippingOrder,
    simulateShippingDelivered,
    requestWarehouseForOnlineOrder,
    submitCustomerTicket,
    updateCustomerTicketStatusAction,
    submitHrUserCreate,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    toggleEmployeeStatus,
    saveShiftConfig,
    startShiftEdit,
    shiftEditId,
    setShiftEditId,
    submitCandidate,
    startCustomerEdit,
    startCustomerCreate,
    submitCustomerForm,
    markNotificationRead,
    refreshNotifications,
    addProductToCart,
    requestWarehouseForPosProduct,
    applyPromoCode,
    updateCartQuantity,
    updateCashReceived,
    cashChange,
    cashShortage,
    posCartSubtotal,
    promoDiscount,
    posCartTotal,
    submitPosSale,
    submitImportReceipt,
    confirmProcurementReceipt,
    updateTransferStatus,
    updateProcurementStatusAction,
    submitOpsFaultyEscalation,
    submitSupervisorProcurementRequest,
    money,
    formatCountBadge,
    getCustomerLabel,
    getCustomerContact,
    getNotificationTitle,
    getNotificationBody,
    getTicketTypeLabel,
    getTechClassificationLabel,
    getTechRecommendationLabel,
    getUserStatusLabel,
    dateTime,
    normalizeVietnameseText,
    getPosOrderStatusLabel,
    user,
    pendingPosPickOrders,
    safePosPage,
    posTotalPages,
    exportTransferSlip,
  };

  return (
    <Shell
      user={user}
      pageTitle={itemsWithMeta.find((item) => item.id === activeId)?.label || "Workbench"}
      items={itemsWithMeta}
      activeId={activeId}
      assignedBranches={isBranchWorkbench ? branches : []}
      currentBranchId={currentWorkbenchBranchId}
      onSelect={setActiveId}
      onLogout={logout}
      renderContent={() => (
        <section className={styles.page}>
          {message ? <div className={styles.successBox}>{message}</div> : null}
          {error ? <div className={styles.errorBox}>{error}</div> : null}
          <WorkbenchSectionRenderer {...sectionRendererProps} />
        </section>
      )}
    />
  );
}

