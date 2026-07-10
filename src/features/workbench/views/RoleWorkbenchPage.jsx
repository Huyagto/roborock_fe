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
import bodApi from "@/features/workbench/api/bodApi";
import techApi from "@/features/workbench/api/techApi";
import useWorkbenchCapabilities from "@/features/workbench/hooks/useWorkbenchCapabilities";
import AdminWorkbenchShell from "@/features/workbench/layout/AdminWorkbenchShell";
import useApprovalsWorkbench from "@/features/workbench/hooks/useApprovalsWorkbench";
import useUserManagement from "@/features/workbench/hooks/useUserManagement";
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
  normalizeWorkbenchData,
  getOnlineOrderStatusLabel,
  getPosOrderStatusLabel,
  getWarehousePickRequestStatusLabel,
} from "@/features/workbench/utils/workbenchShared";
import {
  findSelectedProcurementOption,
  getProcurementProductId,
} from "@/features/workbench/utils/procurementOptionHelpers";
import {
  buildRevenuePeriodRows,
  getApprovedProcurementRows,
  getFilteredCustomers,
  getFilteredOnlineOrders,
  getInventoryHistoryRows,
  getInventoryScopeLabel,
  getInventorySummaryRows,
  getInventoryWarehouseOptions,
  getLatestDiagnosticByFaultyId,
  getLowStockRows,
  getOperationsBranchInventoryRows,
  getOperationsBranchRevenueRows,
  getOperationsOrderStatusRows,
  getOperationsSlowMovingRows,
  getOperationsTransferAvailabilityRows,
  getPagedRows,
  getReportRevenueSourceOrders,
  getReturnWarrantyRows,
  getScopedUsers,
  getSelectedInventoryRow,
  getSelectedOnlineOrder,
  getSelectedOnlineOrderHistory,
  getSelectedTechTicket,
  getSupervisorEmployeeSalesRows,
  getSupervisorOrderStatusRows,
  getTechFaultyReportRows,
  getTechFaultyRows,
  getTechHistoryRows,
  getTechWarrantyTickets,
  getUserRoleOptions,
} from "@/features/workbench/view-models";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import styles from "./RoleWorkbenchPage.module.css";

import { hasAnyPermission } from "@/shared/lib/access";

function normalizeImportReceiptsResponse(payload) {
  if (Array.isArray(payload)) {
    return {
      items: payload,
      suppliers: [],
    };
  }

  return {
    items: Array.isArray(payload?.items) ? payload.items : [],
    suppliers: Array.isArray(payload?.suppliers) ? payload.suppliers : [],
  };
}

function collectAssignedBranchIds(user, fallbackBranchId = "") {
  const rawBranches = [
    ...(Array.isArray(user?.branches) ? user.branches : []),
    ...(Array.isArray(user?.assignedBranches) ? user.assignedBranches : []),
    ...(Array.isArray(user?.userBranches) ? user.userBranches : []),
    user?.branch,
    user?.assignedBranch,
    user?.staffProfile?.branch,
  ].filter(Boolean);

  const ids = rawBranches
    .map((item) => item?.branch?.id || item?.id || item?.branchId || "")
    .filter(Boolean)
    .map((value) => String(value));

  if (!ids.length && fallbackBranchId) return [String(fallbackBranchId)];
  return [...new Set(ids)];
}

function getProductSupplierMeta(product, suppliers = []) {
  if (!product) {
    return { supplierId: "", supplierName: "Chưa gắn NCC" };
  }

  const directSupplier =
    product.supplier
    || product.defaultSupplier
    || product.preferredSupplier
    || product.vendor
    || null;
  const rawSupplierId =
    product.supplierId
    || product.defaultSupplierId
    || product.preferredSupplierId
    || directSupplier?.id
    || "";
  const normalizedSupplierId = rawSupplierId ? String(rawSupplierId) : "";
  const matchedSupplier = normalizedSupplierId
    ? suppliers.find((item) => String(item.id) === normalizedSupplierId)
    : null;
  const supplierName =
    matchedSupplier?.name
    || directSupplier?.name
    || directSupplier?.fullName
    || product.supplierName
    || "Chưa gắn NCC";

  return {
    supplierId: matchedSupplier?.id ? String(matchedSupplier.id) : normalizedSupplierId,
    supplierName,
  };
}

function mergeProductWithSupplier(existingProduct, nextProduct, supplier = null) {
  if (!existingProduct && !nextProduct) return null;

  const mergedProduct = {
    ...(existingProduct || {}),
    ...(nextProduct || {}),
  };

  if (supplier?.id || supplier?.name) {
    mergedProduct.supplier = supplier;
    mergedProduct.supplierId = supplier?.id ? String(supplier.id) : String(mergedProduct.supplierId || "");
    mergedProduct.supplierName = supplier?.name || mergedProduct.supplierName || "";
  }

  return mergedProduct;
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
    canReadPartners,
    canReadCampaigns,
    canReadLeads,
    canReadContracts,
    canUseSupervisorViews,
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

  const items = useMemo(
    () => (availableItems.length > 0 ? availableItems : [{ id: "empty", label: "Không có chức năng", icon: null }]),
    [availableItems],
  );
  const [activeId, setActiveId] = useState(items[0].id);
  const previousVisibleItemIdsRef = useRef(items.map((item) => item.id));
  const sectionQueryString = searchParams.toString();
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
        const timer = window.setTimeout(() => {
          setError("");
          setMessage(
            nextItem.id === "empty"
              ? "Quyền truy cập vừa thay đổi. Hiện tại bạn không còn chức năng nào khả dụng trên workbench."
              : `Quyền truy cập vừa thay đổi. Hệ thống đã chuyển bạn sang "${nextItem.label}".`,
          );
          setActiveId(nextItem.id);
        }, 0);
        previousVisibleItemIdsRef.current = currentVisibleItemIds;
        return () => window.clearTimeout(timer);
      }
    }

    previousVisibleItemIdsRef.current = currentVisibleItemIds;
    return undefined;
  }, [activeId, items]);

  useEffect(() => {
    const supportsSectionQuery = pathname.startsWith("/admin/product-manager");
    if (!supportsSectionQuery) return;
    if (!items.length || !requestedSection) return;
    if (!items.some((item) => item.id === requestedSection)) return;
    if (requestedSection !== activeId) {
      const timer = window.setTimeout(() => setActiveId(requestedSection), 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [items, pathname, requestedSection]);

  useEffect(() => {
    const supportsSectionQuery = pathname.startsWith("/admin/product-manager");
    if (!supportsSectionQuery) return;
    if (!items.length || !items.some((item) => item.id === activeId)) return;
    const currentSectionQuery = searchParams.get("section") || "";
    if (currentSectionQuery && items.some((item) => item.id === currentSectionQuery) && currentSectionQuery !== activeId) return;
    if (currentSectionQuery === activeId) return;

    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", activeId);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [activeId, items, pathname, router, searchParams, sectionQueryString]);

  const handleActiveIdChange = useCallback((nextId) => {
    if (!nextId || nextId === activeId) return;

    setActiveId(nextId);

    if (!pathname.startsWith("/admin/product-manager")) return;
    if (!items.some((item) => item.id === nextId)) return;

    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", nextId);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [activeId, items, pathname, router, sectionQueryString]);

  const [transferForm, setTransferForm] = useState({
    fromWarehouseId: "",
    toWarehouseId: "",
    productId: "",
    quantity: "1",
    note: "",
    items: [createTransferLine()],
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
    customerId: "",
    posOrderId: "",
    orderItemId: "",
    productId: "",
    type: "RETURN",
    reason: "",
    note: "",
  });
  const [selectedCustomerHistory, setSelectedCustomerHistory] = useState(null);
  const [loadingCustomerHistory, setLoadingCustomerHistory] = useState(false);
  const [serviceOrderForm, setServiceOrderForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    shippingAddressLine: "",
    note: "",
    branchId: "",
    trackingNumber: "",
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

    const timer = window.setTimeout(() => {
      setPosCartHydrated(false);
      try {
        const stored = window.localStorage.getItem(posCartStorageKey);
        setPosCart(stored ? JSON.parse(stored) : []);
      } catch {
        setPosCart([]);
      } finally {
        setPosCartHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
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
        const failedLoads = [];
        const queueTask = (label, taskFactory) => {
          tasks.push(
            Promise.resolve()
              .then(taskFactory)
              .catch((nextError) => {
                failedLoads.push({
                  label,
                  message: nextError?.message || "Không thể tải dữ liệu.",
                });
              }),
          );
        };

        if (can("inventory.read") || can("analytics.read") || can("pos.sale.create") || can("repair.read") || can("user.read") || can("branch.read") || can("customer.read")) {
          queueTask("tổng quan", () => workbenchApi.getOverview().then((data) => mounted && setOverview(normalizeWorkbenchData(data))));
          queueTask("chi nhánh", () => workbenchApi.listBranches().then((data) => mounted && setBranches(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("stocktake.read") || can("workflow.approve")) {
          queueTask("kho", () => workbenchApi.listWarehouses().then((data) => mounted && setWarehouses(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("pos.sale.create")) {
          queueTask("tồn kho", () => workbenchApi.listInventory().then((data) => mounted && setInventory(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create")) {
          queueTask("lịch sử tồn kho", () => workbenchApi.listInventoryHistory().then((data) => mounted && setInventoryHistory(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.read")) {
          queueTask("transfer", () => workbenchApi.listTransfers().then((data) => mounted && setTransfers(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.outbound.create")) {
          queueTask("yêu cầu lấy hàng", () => workbenchApi.listWarehousePickRequests().then((data) => mounted && setPickRequests(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.inbound.create") || can("workflow.approve")) {
          queueTask("phiếu nhập", () => workbenchApi.listImportReceipts().then((data) => {
            if (!mounted) return;
            const normalized = normalizeWorkbenchData(normalizeImportReceiptsResponse(data));
            setImportReceipts(normalized.items);
            setSuppliers(normalized.suppliers);
          }));
        }

        if (can("stocktake.read") || can("workflow.approve")) {
          queueTask("kiểm kê", () => workbenchApi.listStocktakings().then((data) => mounted && setStocktakings(normalizeWorkbenchData(data || []))));
        }

        if (can("inventory.inbound.create") || can("workflow.approve") || can("inventory.read")) {
          queueTask("yêu cầu nhập hàng", () => workbenchApi.listProcurementRequests().then((data) => mounted && setProcurementRequests(normalizeWorkbenchData(data || []))));
        }

        if (can("repair.read") || can("workflow.approve") || canUseOperationsViews || canUseBodViews || canUseTechViews) {
          queueTask("hàng lỗi", () => workbenchApi.listFaultyProducts().then((data) => mounted && setFaultyProducts(normalizeWorkbenchData(data || []))));
        }

        if (can("pos.sale.create") || can("pos.sale.read") || can("user.read")) {
          queueTask("ca làm việc", () => workbenchApi.listShifts().then((data) => mounted && setShifts(normalizeWorkbenchData(data || []))));
        }

        if (can("pos.sale.create") || can("pos.sale.read") || can("analytics.read")) {
          queueTask("đơn POS", () => workbenchApi.listPosOrders().then((data) => mounted && setPosOrders(normalizeWorkbenchData(data || []))));
        }

        if (can("customer.read") || can("pos.sale.create")) {
          queueTask("khách hàng", () =>
            workbenchApi.listCustomers()
              .then((data) => mounted && setCustomers(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setCustomers([])),
          );
        }

        if (can("customer.read") || can("user.read") || can("workflow.approve")) {
          queueTask("đơn online", () => workbenchApi.listOnlineOrders().then((data) => mounted && setOnlineOrders(normalizeWorkbenchData(data || []))));
        }

        if (canUseServiceViews || can("repair.read") || can("pos.sale.create") || can("workflow.approve")) {
          queueTask("ticket khách hàng", () =>
            workbenchApi.listCustomerTickets()
              .then((data) => mounted && setCustomerTickets(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setCustomerTickets([])),
          );
        }

        if (can("pos.sale.create") || can("customer.read") || can("repair.read") || can("workflow.approve") || can("user.read")) {
          queueTask("thông báo", () =>
            workbenchApi.listNotifications()
              .then((data) => mounted && setNotifications(normalizeWorkbenchData(data || [])))
              .catch(() => mounted && setNotifications([])),
          );
        }

        if (can("user.read")) {
          queueTask("người dùng", () => permissionsApi.listUsers({ scope: "backoffice" }).then((data) => mounted && setUsers(normalizeWorkbenchData(data || []))));
        }

        if (can("role.read") || can("user.update")) {
          queueTask("role", () => permissionsApi.listRoles().then((data) => mounted && setRoles(normalizeWorkbenchData(data || []))));
        }

        if (can("audit_log.read")) {
          queueTask("audit log", () =>
            permissionsApi.listAuditLogs({ limit: 12, page: auditLogPage }).then((data) => {
              if (!mounted) return;
              setAuditLogs(data.items || []);
              setAuditLogPagination(data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 });
            }),
          );
        }

        if (canUseBodViews && (canReadPartners || canReadCampaigns || canReadLeads || canReadContracts || canReadAnalytics)) {
          queueTask("đối tác", () => bodApi.getPartners().then((data) => mounted && setPartners(data || [])));
          queueTask("chiến dịch", () => bodApi.getCampaigns().then((data) => mounted && setCampaigns(data || [])));
          queueTask("leads", () => bodApi.getLeads().then((data) => mounted && setLeads(data || [])));
          queueTask("hợp đồng", () => bodApi.getContracts().then((data) => mounted && setContracts(data || [])));
          queueTask("hiệu suất", () => bodApi.getPerformanceSummary().then((data) => mounted && setBodSummary(data || null)));
        }

        if (can("repair.read")) {
          queueTask("lịch hẹn kỹ thuật", () => techApi.getAppointments().then((data) => mounted && setAppointments(data || [])));
          queueTask("chẩn đoán kỹ thuật", () => techApi.getDiagnostics().then((data) => mounted && setDiagnostics(data || [])));
        }

        if (can("repair.part.read")) {
          queueTask("linh kiện", () => techApi.getParts().then((data) => mounted && setParts(data || [])));
        }

        await Promise.all(tasks);
        if (mounted && failedLoads.length) {
          const firstFailure = failedLoads[0];
          const suffix = failedLoads.length > 1 ? ` và ${failedLoads.length - 1} nguồn khác` : "";
          setError(`Không thể tải ${firstFailure.label}${suffix}. Các chức năng còn lại vẫn có thể tiếp tục dùng.`);
        }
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
  }, [auditLogPage, can, canReadCampaigns, canReadContracts, canReadLeads, canReadPartners, canReadAnalytics, canUseBodViews, canUseOperationsViews, canUseTechViews]);

  useEffect(() => {
    const shouldRefreshPos = can("pos.sale.create") || can("pos.sale.read");
    const shouldRefreshPickRequests = can("inventory.outbound.create");
    if (!shouldRefreshPos && !shouldRefreshPickRequests) return undefined;

    const timer = window.setInterval(async () => {
      try {
        const tasks = [];
        if (shouldRefreshPos) {
          tasks.push(workbenchApi.listPosOrders().then((data) => setPosOrders(normalizeWorkbenchData(data || []))));
        }
        if (shouldRefreshPickRequests) {
          tasks.push(workbenchApi.listWarehousePickRequests().then((data) => setPickRequests(normalizeWorkbenchData(data || []))));
        }
        await Promise.all(tasks);
      } catch {
        // Background refresh should stay silent to avoid interrupting workbench actions.
      }
    }, 10000);

    return () => window.clearInterval(timer);
  }, [can]);

  useEffect(() => {
    if (!posSaleForm.branchId && branches.length) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, branchId: String(branches[0].id) })), 0);
    }
  }, [branches, posSaleForm.branchId]);

  useEffect(() => {
    if (!transferForm.fromWarehouseId && warehouses.length) {
      window.setTimeout(() => {
        const firstWarehouse = warehouses[0];
        const firstCrossBranchWarehouse = warehouses.find((warehouse) => (
          String(warehouse.id) !== String(firstWarehouse?.id)
          && String(warehouse.branch?.id || warehouse.branchId || "") !== String(firstWarehouse?.branch?.id || firstWarehouse?.branchId || "")
        ));
        const fallbackDestinationWarehouse = warehouses.find((warehouse) => String(warehouse.id) !== String(firstWarehouse?.id));

        setTransferForm((current) => ({
          ...current,
          fromWarehouseId: String(firstWarehouse?.id || ""),
          toWarehouseId: String(firstCrossBranchWarehouse?.id || fallbackDestinationWarehouse?.id || firstWarehouse?.id || ""),
          items: current.items?.length ? current.items : [createTransferLine()],
        }));
        setImportForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || ""), items: current.items?.length ? current.items : [createImportLine()] }));
        setFaultyForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || "") }));
        setStocktakingForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || ""), items: current.items?.length ? current.items : [createStocktakingLine()] }));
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
    const timer = window.setTimeout(() => {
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
    }, 0);

    return () => window.clearTimeout(timer);
  }, [getInventorySystemQuantity, stocktakingForm.warehouseId]);

  useEffect(() => {
    const firstOpenShift = shifts.find((shift) => shift.status === "OPEN");
    if (!posSaleForm.shiftId && firstOpenShift) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, shiftId: String(firstOpenShift.id), branchId: String(firstOpenShift.branch.id) })), 0);
    }
  }, [posSaleForm.shiftId, shifts]);

  const currentInventoryProducts = useMemo(() => {
    const map = new Map();

    inventory.forEach((row) => {
      if (row?.product?.id) {
        const productId = String(row.product.id);
        map.set(productId, mergeProductWithSupplier(map.get(productId), row.product));
      }
    });

    procurementRequests.forEach((request) => {
      (request.items || []).forEach((item) => {
        const product = item?.product;
        const productId = product?.id || item?.productId;
        if (productId && product) {
          const normalizedProductId = String(productId);
          map.set(
            normalizedProductId,
            mergeProductWithSupplier(map.get(normalizedProductId), product, request?.supplier || null),
          );
        }
      });
    });

    importReceipts.forEach((receipt) => {
      (receipt.items || []).forEach((item) => {
        const product = item?.product;
        const productId = product?.id || item?.productId;
        if (productId && product) {
          const normalizedProductId = String(productId);
          map.set(
            normalizedProductId,
            mergeProductWithSupplier(map.get(normalizedProductId), product, receipt?.supplier || null),
          );
        }
      });
    });

    return [...map.values()];
  }, [importReceipts, inventory, procurementRequests]);

  const transferSourceInventoryRows = useMemo(() => {
    if (!transferForm.fromWarehouseId) return [];

    return inventory.filter(
      (row) => String(row.warehouse?.id || row.warehouseId) === String(transferForm.fromWarehouseId),
    );
  }, [inventory, transferForm.fromWarehouseId]);

  const transferSourceProductOptions = useMemo(() => {
    const options = new Map();

    transferSourceInventoryRows.forEach((row) => {
      const productId = String(row.product?.id || row.productId || "");
      if (!productId) return;

      const current = options.get(productId) || {
        id: productId,
        product: row.product,
        availableQuantity: 0,
        faultyQuantity: 0,
        warehouseName: row.warehouse?.name || "",
      };

      current.availableQuantity += Number(row.availableQuantity || 0);
      current.faultyQuantity += Number(row.faultyQuantity || 0);
      options.set(productId, current);
    });

    return [...options.values()]
      .filter((item) => item.product && Number(item.availableQuantity || 0) > 0)
      .map((item) => ({
        ...item,
        ...getProductSupplierMeta(item.product, suppliers),
      }))
      .sort((left, right) => {
        const quantityDiff = Number(right.availableQuantity || 0) - Number(left.availableQuantity || 0);
        if (quantityDiff !== 0) return quantityDiff;
        return String(left.product?.name || "").localeCompare(String(right.product?.name || ""), "vi");
      });
  }, [suppliers, transferSourceInventoryRows]);

  const transferSourceProductOptionMap = useMemo(() => {
    return new Map(transferSourceProductOptions.map((item) => [String(item.id), item]));
  }, [transferSourceProductOptions]);

  const procurementProductOptions = useMemo(() => {
    return currentInventoryProducts
      .map((product) => ({
        id: String(product.id),
        productId: String(product.id),
        product,
        ...getProductSupplierMeta(product, suppliers),
      }))
      .sort((left, right) => String(left.product?.name || "").localeCompare(String(right.product?.name || ""), "vi"));
  }, [currentInventoryProducts, suppliers]);

  const procurementProductOptionMap = useMemo(() => {
    const map = new Map();

    procurementProductOptions.forEach((option) => {
      const keys = [
        option.id,
        option.productId,
        option.product?.id,
        option.inventoryId,
      ].filter(Boolean);

      keys.forEach((key) => {
        map.set(String(key), option);
      });
    });

    return map;
  }, [procurementProductOptions]);

  const transferDestinationWarehouses = useMemo(() => {
    const sourceWarehouse = warehouses.find((warehouse) => String(warehouse.id) === String(transferForm.fromWarehouseId));
    const sourceBranchId = String(sourceWarehouse?.branch?.id || sourceWarehouse?.branchId || "");

    const crossBranchOptions = warehouses.filter((warehouse) => {
      if (String(warehouse.id) === String(transferForm.fromWarehouseId)) return false;
      return String(warehouse.branch?.id || warehouse.branchId || "") !== sourceBranchId;
    });

    if (crossBranchOptions.length) return crossBranchOptions;
    return warehouses.filter((warehouse) => String(warehouse.id) !== String(transferForm.fromWarehouseId));
  }, [transferForm.fromWarehouseId, warehouses]);

  useEffect(() => {
    if (!transferSourceProductOptions.length) return;

    const timer = window.setTimeout(() => {
      setTransferForm((current) => {
        const selectedIds = new Set();
        const nextItems = (current.items || [createTransferLine()]).map((item, index) => {
          const currentProductId = String(item.productId || "");
          const isAvailable = transferSourceProductOptionMap.has(currentProductId);
          const availableOptions = transferSourceProductOptions.filter(
            (option) => option.id === currentProductId || !selectedIds.has(option.id),
          );
          const fallbackOption = availableOptions[0] || transferSourceProductOptions[0];
          const nextProductId = isAvailable ? currentProductId : String(fallbackOption?.id || "");
          if (nextProductId) selectedIds.add(nextProductId);
          const maxQuantity = Number(transferSourceProductOptionMap.get(nextProductId)?.availableQuantity || 0);
          const requestedQuantity = Math.max(1, Number(item.quantity || 1));

          return {
            ...item,
            productId: nextProductId,
            quantity: String(maxQuantity > 0 ? Math.min(requestedQuantity, maxQuantity) : requestedQuantity),
          };
        });

        const firstProductId = String(nextItems[0]?.productId || transferSourceProductOptions[0]?.id || "");
        return {
          ...current,
          productId: firstProductId,
          items: nextItems,
        };
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [transferSourceProductOptionMap, transferSourceProductOptions]);

  useEffect(() => {
    if (!procurementProductOptions.length) return;

    const timer = window.setTimeout(() => {
      setImportForm((current) => {
        const selectedIds = new Set();
        const nextItems = (current.items || [createImportLine()]).map((item) => {
          const currentProductId = String(item.productId || "");
          const isAvailable = currentProductId && procurementProductOptionMap.has(currentProductId);
          const availableOptions = procurementProductOptions.filter(
            (option) => {
              const optionProductId = getProcurementProductId(option);
              return optionProductId === currentProductId || !selectedIds.has(optionProductId);
            },
          );
          const fallbackProductId = isAvailable
            ? currentProductId
            : getProcurementProductId(availableOptions[0] || procurementProductOptions[0]);

          if (fallbackProductId) {
            selectedIds.add(String(fallbackProductId));
          }

          return {
            ...item,
            productId: fallbackProductId,
          };
        });

        const firstProductId = String(nextItems[0]?.productId || getProcurementProductId(procurementProductOptions[0]));
        const supplierMeta = findSelectedProcurementOption({
          productId: firstProductId,
          procurementProductOptions,
          procurementProductOptionMap,
        });

        return {
          ...current,
          productId: firstProductId,
          supplierId: supplierMeta?.supplierId || "",
          items: nextItems,
        };
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [procurementProductOptionMap, procurementProductOptions]);

  useEffect(() => {
    if (!transferDestinationWarehouses.length) return;

    const hasCurrentDestination = transferDestinationWarehouses.some(
      (warehouse) => String(warehouse.id) === String(transferForm.toWarehouseId),
    );

    if (hasCurrentDestination) return;

    const timer = window.setTimeout(() => {
      setTransferForm((current) => ({
        ...current,
        toWarehouseId: String(transferDestinationWarehouses[0]?.id || ""),
      }));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [transferDestinationWarehouses, transferForm.toWarehouseId]);

  const inventoryWarehouseOptions = useMemo(
    () => getInventoryWarehouseOptions({ inventoryBranchId, warehouses }),
    [inventoryBranchId, warehouses],
  );

  const inventoryScopeLabel = useMemo(
    () => getInventoryScopeLabel({ branches, warehouses, inventoryBranchId, inventoryWarehouseId }),
    [branches, inventoryBranchId, inventoryWarehouseId, warehouses],
  );

  const inventorySummaryRows = useMemo(
    () => getInventorySummaryRows({
      inventory,
      inventoryBranchId,
      inventoryWarehouseId,
      inventorySearch,
      inventoryScopeLabel,
    }),
    [inventory, inventoryBranchId, inventoryScopeLabel, inventorySearch, inventoryWarehouseId],
  );

  const inventoryTotalPages = Math.max(1, Math.ceil(inventorySummaryRows.length / WORKBENCH_TABLE_PAGE_SIZE));
  const safeInventoryPage = Math.min(inventoryPage, inventoryTotalPages);
  const pagedInventoryRows = useMemo(
    () => getPagedRows(inventorySummaryRows, safeInventoryPage, WORKBENCH_TABLE_PAGE_SIZE),
    [inventorySummaryRows, safeInventoryPage],
  );

  const selectedInventoryRow = useMemo(
    () => getSelectedInventoryRow({ inventorySummaryRows, pagedInventoryRows, selectedInventoryId }),
    [inventorySummaryRows, pagedInventoryRows, selectedInventoryId],
  );

  const lowStockRows = useMemo(() => {
    const globalInventoryRows = getInventorySummaryRows({
      inventory,
      inventoryBranchId: "",
      inventoryWarehouseId: "",
      inventorySearch: "",
      inventoryScopeLabel: "Tổng kho toàn hệ thống",
    });

    return getLowStockRows(globalInventoryRows);
  }, [inventory]);

  const inventoryHistoryRows = useMemo(
    () => getInventoryHistoryRows({ inventoryHistory, inventoryWarehouseId, selectedInventoryRow }),
    [inventoryHistory, inventoryWarehouseId, selectedInventoryRow],
  );

  const approvedProcurementRows = useMemo(
    () => getApprovedProcurementRows(procurementRequests),
    [procurementRequests],
  );

  const scopedUsers = useMemo(
    () => getScopedUsers({ canUseSupervisorViews, users, branches }),
    [branches, canUseSupervisorViews, users],
  );

  const userRoleOptions = useMemo(
    () => getUserRoleOptions({ roles, users }),
    [roles, users],
  );

  const {
    employeeEdit,
    setEmployeeEdit,
    userCreateForm,
    setUserCreateForm,
    userBranchFilter,
    setUserBranchFilter,
    visibleUsers,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    submitUserCreate,
    toggleEmployeeStatus,
  } = useUserManagement({
    can,
    roles,
    users,
    scopedUsers,
    setUsers,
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

  const loadCustomerHistory = useCallback(async (customerId) => {
    if (!customerId) {
      setSelectedCustomerHistory(null);
      return null;
    }

    setLoadingCustomerHistory(true);
    try {
      const data = await workbenchApi.getCustomerHistory(customerId);
      setSelectedCustomerHistory(data || null);
      return data || null;
    } catch (nextError) {
      setSelectedCustomerHistory(null);
      setError(nextError.message || "Không tải được lịch sử đơn POS của khách hàng.");
      return null;
    } finally {
      setLoadingCustomerHistory(false);
    }
  }, [setError]);

  const filteredCustomers = useMemo(
    () => getFilteredCustomers({ customerSearch, customers }),
    [customerSearch, customers],
  );

  const filteredOnlineOrders = useMemo(
    () => getFilteredOnlineOrders({ onlineOrderSearch, onlineOrderStatusFilter, onlineOrders }),
    [onlineOrderSearch, onlineOrderStatusFilter, onlineOrders],
  );

  const selectedOnlineOrder = useMemo(
    () => getSelectedOnlineOrder({ filteredOnlineOrders, onlineOrders, selectedOnlineOrderId }),
    [filteredOnlineOrders, onlineOrders, selectedOnlineOrderId],
  );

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
    if (!selectedInventoryId) return;
    if (inventorySummaryRows.some((row) => String(row.id) === String(selectedInventoryId))) return;

    const timer = window.setTimeout(() => {
      setSelectedInventoryId("");
    }, 0);

    return () => window.clearTimeout(timer);
  }, [inventorySummaryRows, selectedInventoryId]);

  const currentWorkbenchBranchId = canCreatePosSale && !canUseSupervisorViews
    ? posSaleForm.branchId || branches[0]?.id || ""
    : canUseSupervisorViews
      ? branches[0]?.id || ""
      : isBranchWorkbench
        ? branches[0]?.id || ""
        : "";

  useEffect(() => {
    if (!isBranchWorkbench) return;
    if (!currentWorkbenchBranchId) return;
    if (inventoryBranchId) return;

    const timer = window.setTimeout(() => {
      setInventoryBranchId(String(currentWorkbenchBranchId));
      setInventoryWarehouseId("");
      setInventoryPage(1);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [currentWorkbenchBranchId, inventoryBranchId, isBranchWorkbench]);

  useEffect(() => {
    if (!selectedOrderId && myPosOrders.length) {
      window.setTimeout(() => {
        setSelectedOrderId(String(myPosOrders[0].id));
        setTicketForm((current) => ({ ...current, orderId: String(myPosOrders[0].id) }));
      }, 0);
    }
  }, [myPosOrders, selectedOrderId]);

  useEffect(() => {
    if (!selectedOnlineOrderId && filteredOnlineOrders.length) {
      window.setTimeout(() => syncServiceOrderForm(filteredOnlineOrders[0]), 0);
    }
  }, [filteredOnlineOrders, selectedOnlineOrderId, syncServiceOrderForm]);

  const returnWarrantyRows = useMemo(() => getReturnWarrantyRows(customerTickets), [customerTickets]);

  const latestDiagnosticByFaultyId = useMemo(
    () => getLatestDiagnosticByFaultyId(diagnostics),
    [diagnostics],
  );

  const techFaultyRows = useMemo(
    () => getTechFaultyRows({ faultyProducts, diagnostics, latestDiagnosticByFaultyId }),
    [faultyProducts, diagnostics, latestDiagnosticByFaultyId],
  );

  const techWarrantyTickets = useMemo(
    () => getTechWarrantyTickets(returnWarrantyRows),
    [returnWarrantyRows],
  );

  const selectedTechTicket = useMemo(
    () => getSelectedTechTicket({ techWarrantyTickets, selectedTechTicketId }),
    [selectedTechTicketId, techWarrantyTickets],
  );

  const techHistoryRows = useMemo(() => getTechHistoryRows(techFaultyRows), [techFaultyRows]);

  const techFaultyReportRows = useMemo(() => getTechFaultyReportRows(techFaultyRows), [techFaultyRows]);

  const assignedBranchIds = useMemo(
    () => collectAssignedBranchIds(user, currentWorkbenchBranchId),
    [currentWorkbenchBranchId, user],
  );

  const branchPosOrders = useMemo(() => {
    return canUseSupervisorViews ? posOrders : myPosOrders;
  }, [canUseSupervisorViews, myPosOrders, posOrders]);

  const supervisorOrderStatusRows = useMemo(
    () => getSupervisorOrderStatusRows({ canUseSupervisorViews, posOrders, onlineOrders }),
    [canUseSupervisorViews, onlineOrders, posOrders],
  );

  const supervisorEmployeeSalesRows = useMemo(
    () => getSupervisorEmployeeSalesRows({ canUseSupervisorViews, posOrders }),
    [canUseSupervisorViews, posOrders],
  );

  const supervisorTransferRows = useMemo(() => {
    if (!canUseSupervisorViews) return transfers;
    if (!assignedBranchIds.length) return transfers;

    return transfers.filter((item) => (
      assignedBranchIds.includes(String(item.fromWarehouse?.branch?.id || item.fromWarehouse?.branchId || ""))
      || assignedBranchIds.includes(String(item.toWarehouse?.branch?.id || item.toWarehouse?.branchId || ""))
    ));
  }, [assignedBranchIds, canUseSupervisorViews, transfers]);

  const warehouseTransferHistoryRows = useMemo(() => {
    if (!canUseWarehouseViews) return transfers;

    const scopedTransfers = !assignedBranchIds.length
      ? transfers
      : transfers.filter((item) => {
          const fromBranchId = String(item.fromWarehouse?.branch?.id || item.fromWarehouse?.branchId || "");
          const toBranchId = String(item.toWarehouse?.branch?.id || item.toWarehouse?.branchId || "");
          return assignedBranchIds.includes(fromBranchId) || assignedBranchIds.includes(toBranchId);
        });

    return scopedTransfers.filter((item) => !["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL"].includes(String(item.status || "").toUpperCase()));
  }, [assignedBranchIds, canUseWarehouseViews, transfers]);

  const operationsOrderStatusRows = useMemo(
    () => getOperationsOrderStatusRows({ isExecutiveWorkbench, posOrders, onlineOrders }),
    [isExecutiveWorkbench, onlineOrders, posOrders],
  );

  const operationsBranchRevenueRows = useMemo(
    () => getOperationsBranchRevenueRows({ isExecutiveWorkbench, branches, posOrders, onlineOrders }),
    [branches, isExecutiveWorkbench, onlineOrders, posOrders],
  );

  const reportRevenueSourceOrders = useMemo(
    () => getReportRevenueSourceOrders({ posOrders, onlineOrders }),
    [onlineOrders, posOrders],
  );

  const reportRevenueByDayRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "day").slice(0, 14);
  }, [reportRevenueSourceOrders]);

  const reportRevenueByMonthRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "month").slice(0, 12);
  }, [reportRevenueSourceOrders]);

  const reportRevenueByYearRows = useMemo(() => {
    return buildRevenuePeriodRows(reportRevenueSourceOrders, "year");
  }, [reportRevenueSourceOrders]);

  const operationsBranchInventoryRows = useMemo(
    () => getOperationsBranchInventoryRows({ isExecutiveWorkbench, inventory }),
    [inventory, isExecutiveWorkbench],
  );

  const operationsSlowMovingRows = useMemo(
    () => getOperationsSlowMovingRows({ isExecutiveWorkbench, inventorySummaryRows }),
    [inventorySummaryRows, isExecutiveWorkbench],
  );

  const operationsTransferAvailabilityRows = useMemo(
    () => getOperationsTransferAvailabilityRows({
      isExecutiveWorkbench,
      inventory,
      productId: transferForm.productId,
    }),
    [inventory, isExecutiveWorkbench, transferForm.productId],
  );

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

  const selectedOnlineOrderHistory = useMemo(
    () => getSelectedOnlineOrderHistory({ filteredServiceTickets, selectedOnlineOrder }),
    [filteredServiceTickets, selectedOnlineOrder],
  );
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
    setTransferForm((current) => {
      const selectedIds = new Set((current.items || []).map((item) => String(item.productId || "")).filter(Boolean));
      const nextProductId = transferSourceProductOptions.find((option) => !selectedIds.has(String(option.id)))?.id
        || current.items?.[0]?.productId
        || current.productId
        || transferForm.productId;

      return {
        ...current,
        items: [...(current.items || []), createTransferLine(nextProductId)],
      };
    });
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
      const supplierMeta = findSelectedProcurementOption({
        productId: firstItem.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });
      return {
        ...current,
        supplierId: supplierMeta?.supplierId || "",
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        importPrice: firstItem.importPrice === "" ? "0" : firstItem.importPrice,
        items: nextItems,
      };
    });
  }

  function addImportItem() {
    setImportForm((current) => {
      const selectedIds = new Set((current.items || []).map((item) => String(item.productId || "")).filter(Boolean));
      const nextProductId = getProcurementProductId(
        procurementProductOptions.find((option) => !selectedIds.has(getProcurementProductId(option))),
      )
        || current.items?.[0]?.productId
        || importForm.productId;

      return {
        ...current,
        items: [...(current.items || []), createImportLine(nextProductId)],
      };
    });
  }

  function removeImportItem(index) {
    setImportForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createImportLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      const supplierMeta = findSelectedProcurementOption({
        productId: firstItem.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });
      return {
        ...current,
        supplierId: supplierMeta?.supplierId || "",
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
    if (!transferForm.fromWarehouseId || !transferForm.toWarehouseId) {
      setError("Vui lòng chọn kho đi và kho đến.");
      return;
    }
    if (String(transferForm.fromWarehouseId) === String(transferForm.toWarehouseId)) {
      setError("Kho đi và kho đến phải khác nhau.");
      return;
    }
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

      if (!items.length) {
        setError("Vui lòng chọn ít nhất một sản phẩm để điều phối.");
        return;
      }

      const invalidQuantityItem = items.find((item) => {
        const option = transferSourceProductOptionMap.get(String(item.productId));
        return !option || Number(item.quantity) > Number(option.availableQuantity || 0);
      });
      if (invalidQuantityItem) {
        const option = transferSourceProductOptionMap.get(String(invalidQuantityItem.productId));
        setError(`Số lượng yêu cầu vượt tồn khả dụng của ${option?.product?.name || "sản phẩm đã chọn"}.`);
        return;
      }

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
      const primaryLine = importForm.items?.[0];
      const items = [{
        productId: Number(importForm.productId || primaryLine?.productId),
        quantity: Number(importForm.quantity || primaryLine?.quantity || 1),
        importPrice: 0,
      }];

      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng chọn sản phẩm và nhập số lượng hợp lệ cho phiếu nhập.");
        return;
      }

      const selectedProductMeta = findSelectedProcurementOption({
        productId: items[0]?.productId || importForm.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });

      const created = await workbenchApi.createImportReceipt({
        warehouseId: Number(importForm.warehouseId),
        supplierId: selectedProductMeta?.supplierId
          ? Number(selectedProductMeta.supplierId)
          : (importForm.supplierId ? Number(importForm.supplierId) : undefined),
        note: importForm.note,
        items,
      });
      setImportReceipts((current) => [created, ...current]);
      setImportForm((current) => ({
        ...current,
        supplierId: "",
        productId: getProcurementProductId(procurementProductOptions[0]),
        quantity: "1",
        importPrice: "0",
        note: "",
        items: [createImportLine(getProcurementProductId(procurementProductOptions[0]))],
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
            ? 0
            : Number(item.estimatedImportPrice || 0),
        })),
      });
      setProcurementRequests((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      const receipts = await workbenchApi.listImportReceipts();
      const normalizedReceipts = normalizeImportReceiptsResponse(receipts);
      setImportReceipts(normalizedReceipts.items);
      setSuppliers(normalizedReceipts.suppliers);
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
    const isOnlineServiceTicket = canUseServiceViews && !canUseSupervisorViews;
    if (isOnlineServiceTicket) {
      if (!ticketForm.customerId) {
        setError("Vui lòng chọn khách hàng trước khi tạo yêu cầu.");
        return;
      }
      if (!ticketForm.orderId) {
        setError("Vui lòng chọn đơn online trước khi tạo yêu cầu.");
        return;
      }
      if (!ticketForm.orderItemId || !ticketForm.productId) {
        setError("Vui lòng chọn sản phẩm cần đổi trả hoặc bảo hành.");
        return;
      }
    } else {
      if (!ticketForm.customerId) {
        setError("Vui lòng chọn khách hàng trước khi tạo yêu cầu.");
        return;
      }
      if (!ticketForm.posOrderId) {
        setError("Vui lòng chọn đơn POS trước khi tạo yêu cầu.");
        return;
      }
      if (!ticketForm.orderItemId || !ticketForm.productId) {
        setError("Vui lòng chọn sản phẩm cần đổi trả hoặc bảo hành.");
        return;
      }
    }
    if (!ticketForm.reason.trim()) {
      setError("Vui lòng nhập lý do đổi trả hoặc bảo hành.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const sourceOrder = isOnlineServiceTicket
        ? onlineOrders.find((order) => String(order.id) === String(ticketForm.orderId)) || selectedOnlineOrder
        : (selectedCustomerHistory?.posOrders || []).find((order) => String(order.id) === String(ticketForm.posOrderId)) || selectedOrder;
      if (isOnlineServiceTicket && String(sourceOrder?.status || "") !== "DELIVERED") {
        setError("Chỉ tạo đổi trả hoặc bảo hành cho đơn online đã giao hoàn tất.");
        return;
      }
      const selectedTicketItem = sourceOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId));
      if (isOnlineServiceTicket && (!selectedTicketItem || String(selectedTicketItem.productId || selectedTicketItem.product?.id || "") !== String(ticketForm.productId))) {
        setError("Sản phẩm không thuộc đơn online đã chọn.");
        return;
      }
      const defaultProductId = sourceOrder?.items?.length === 1
        ? Number(sourceOrder.items[0]?.product?.id || sourceOrder.items[0]?.productId || 0)
        : undefined;
      const subject = ticketForm.type === "RETURN" ? "Đổi trả đơn hàng" : "Yêu cầu bảo hành";
      const messageBody = isOnlineServiceTicket
        ? [
            `Đơn online: #${sourceOrder?.id || ticketForm.orderId}`,
            `Sản phẩm: ${selectedTicketItem?.product?.name || "-"}`,
            `SKU: ${selectedTicketItem?.product?.sku || "-"}`,
            `Số lượng đã mua: ${selectedTicketItem?.quantity || "-"}`,
            "",
            "Lý do:",
            ticketForm.reason.trim(),
            ticketForm.note.trim() ? `\nGhi chú:\n${ticketForm.note.trim()}` : "",
          ].filter(Boolean).join("\n")
        : [ticketForm.reason.trim(), ticketForm.note.trim()].filter(Boolean).join("\n\n");
      const payload = isOnlineServiceTicket
        ? {
            orderId: Number(ticketForm.orderId),
            branchId: sourceOrder?.branch?.id ? Number(sourceOrder.branch.id) : undefined,
            customerId: Number(ticketForm.customerId || sourceOrder?.customer?.id || sourceOrder?.customerId),
            orderItemId: Number(ticketForm.orderItemId),
            productId: Number(ticketForm.productId || defaultProductId),
            type: ticketForm.type,
            subject,
            message: messageBody,
            reason: ticketForm.reason.trim(),
            note: ticketForm.note.trim(),
          }
        : {
            customerId: Number(ticketForm.customerId),
            posOrderId: Number(ticketForm.posOrderId),
            orderItemId: Number(ticketForm.orderItemId),
            productId: Number(ticketForm.productId),
            type: ticketForm.type,
            reason: ticketForm.reason.trim(),
          };
      await workbenchApi.createCustomerTicket(payload);
      const refreshedTickets = await workbenchApi.listCustomerTickets();
      setCustomerTickets(Array.isArray(refreshedTickets) ? refreshedTickets : []);
      setTicketForm((current) => ({ ...current, orderItemId: "", productId: "", reason: "", note: "" }));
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
          }))
        : [{
            productId: Number(importForm.productId || importForm.items?.[0]?.productId),
            quantity: Number(importForm.quantity || importForm.items?.[0]?.quantity || 1),
          }];

      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng chọn sản phẩm hợp lệ và nhập số lượng lớn hơn 0.");
        return;
      }

      const supplierIds = [...new Set(
        items
          .map((item) => findSelectedProcurementOption({
            productId: item.productId,
            procurementProductOptions,
            procurementProductOptionMap,
          })?.supplierId || "")
          .filter(Boolean),
      )];

      if (supplierIds.length > 1) {
        setError("Một yêu cầu gửi BOD chỉ nên gom các sản phẩm cùng một nhà cung cấp.");
        return;
      }

      const created = await workbenchApi.createProcurementRequest({
        warehouseId: Number(importForm.warehouseId),
        ...(supplierIds[0] ? { supplierId: Number(supplierIds[0]) } : {}),
        note: importForm.note,
        items,
      });
      setProcurementRequests((current) => [created, ...current]);
      setImportForm((current) => ({
        ...current,
        supplierId: "",
        productId: getProcurementProductId(procurementProductOptions[0]),
        quantity: "1",
        importPrice: "",
        note: "",
        items: [createImportLine(getProcurementProductId(procurementProductOptions[0]))],
      }));
      setMessage(successMessage || "Đã tạo yêu cầu nhập hàng.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitSupervisorProcurementRequest() {
    return submitProcurementRequest("Đã tạo yêu cầu nhập kho gửi supervisor.");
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

  const itemsWithMeta = useMemo(() => {
    if (canUseBodViews) {
      const pendingBodProcurementCount = procurementRequests.filter((row) => String(row.status || "") === "WAITING_BOD_APPROVAL").length;
      const faultyCount = operationsFaultyRows.length;

      return items.map((item) => {
        let badge = "";
        if (item.id === "operations") badge = formatCountBadge(pendingBodProcurementCount + faultyCount);
        if (item.id === "bodProcurement") badge = formatCountBadge(procurementRequests.length);
        if (item.id === "bodImports") badge = formatCountBadge(importReceipts.length);
        if (item.id === "bodFaulty") badge = formatCountBadge(faultyCount);
        if (item.id === "approvals") badge = formatCountBadge(pendingBodProcurementCount);
        return badge ? { ...item, badge } : item;
      });
    }

    if (!canUseOperationsViews) return items;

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
  }, [items, canUseBodViews, canUseOperationsViews, transfers, procurementRequests, lowStockRows.length, operationsFaultyRows.length, notifications, importReceipts.length]);

  const navigationItems = useMemo(() => {
    if (!canUseWarehouseViews) return itemsWithMeta;

    const pendingPickCount = pickRequests.length;

    return itemsWithMeta.map((item) => {
      if (item.id === "outboundQueue") {
        return {
          ...item,
          badge: formatCountBadge(pendingPickCount),
        };
      }

      return item;
    });
  }, [canUseWarehouseViews, itemsWithMeta, pickRequests.length]);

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
    transferSourceProductOptions,
    transferSourceProductOptionMap,
    procurementProductOptions,
    procurementProductOptionMap,
    pickRequests,
    stocktakingForm,
    setStocktakingForm,
    stocktakings,
    faultyForm,
    setFaultyForm,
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
    selectedCustomerHistory,
    loadingCustomerHistory,
    loadCustomerHistory,
    filteredServiceTickets,
    ticketStatusFilter,
    setTicketStatusFilter,
    roles,
    auditLogs,
    auditLogPagination,
    setAuditLogPage,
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
    userCreateForm,
    setUserCreateForm,
    userBranchFilter,
    setUserBranchFilter,
    visibleUsers,
    branchReportNote,
    setBranchReportNote,
    supervisorOrderStatusRows,
    supervisorEmployeeSalesRows,
    supervisorTransferRows,
    warehouseTransferHistoryRows,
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
    selectedInventoryId,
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
    setActiveId: handleActiveIdChange,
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
    submitUserCreate,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    toggleEmployeeStatus,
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
    getOnlineOrderStatusLabel,
    getPosOrderStatusLabel,
    getWarehousePickRequestStatusLabel,
    user,
    pendingPosPickOrders,
    safePosPage,
    posTotalPages,
    exportTransferSlip,
  };

  return (
    <Shell
      user={user}
      pageTitle={navigationItems.find((item) => item.id === activeId)?.label || "Workbench"}
      items={navigationItems}
      activeId={activeId}
      assignedBranches={isBranchWorkbench ? branches : []}
      currentBranchId={currentWorkbenchBranchId}
      onSelect={handleActiveIdChange}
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

