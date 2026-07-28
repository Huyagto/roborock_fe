import { useEffect, useMemo } from "react";
import { getCustomerLabel } from "@/shared/lib/commercePresentation";
import { POS_PRODUCT_PAGE_SIZE } from "@/features/pos/logic/model/posConstants";
import {
  POS_PROMOTION_PRESETS,
  getPromotionLabel,
} from "@/features/pos/logic/model/posModel";

export default function usePosWorkbenchViewModel({ branches, cashReceived, customers, inventory, notifications, orderSearch, posCart, posCategory, posOrders, posPage, posSaleForm, posSearch, promoCode, selectedCustomerId, selectedOrderId, selectedProductId, setSelectedProductId, user }) {
  const posCartSubtotal = useMemo(() => {
    return posCart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  }, [posCart]);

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
        reservedQuantity: 0,
        sellableQuantity: 0,
        faultyQuantity: 0,
        warehouses: [],
        updatedAt: row.updatedAt,
      };

      const availableQuantity = Math.max(Number(row.availableQuantity || 0), 0);
      const reservedQuantity = Math.max(Number(row.reservedQuantity || 0), 0);
      const sellableQuantity = Math.min(
        availableQuantity,
        Math.max(Number(row.sellableQuantity ?? availableQuantity - reservedQuantity), 0),
      );
      current.availableQuantity += availableQuantity;
      current.reservedQuantity += reservedQuantity;
      current.sellableQuantity += sellableQuantity;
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
      const isVisible = product.status === "ACTIVE" && ["ACTIVE", "OUT_OF_STOCK"].includes(product.displayStatus);
      return isVisible && matchesCategory && matchesSearch;
    }).sort((left, right) => {
      const orderDifference = Number(right.product?.sortOrder || 0) - Number(left.product?.sortOrder || 0);
      if (orderDifference !== 0) return orderDifference;

      return String(left.product?.name || "").localeCompare(String(right.product?.name || ""), "vi");
    });
  }, [posCategory, posInventoryRows, posSearch]);

  const posTotalPages = Math.max(1, Math.ceil(filteredPosInventory.length / POS_PRODUCT_PAGE_SIZE));
  const safePosPage = Math.min(posPage, posTotalPages);
  const pagedPosInventory = useMemo(() => {
    const start = (safePosPage - 1) * POS_PRODUCT_PAGE_SIZE;
    return filteredPosInventory.slice(start, start + POS_PRODUCT_PAGE_SIZE);
  }, [filteredPosInventory, safePosPage]);

  const pendingPosPickOrders = useMemo(() => posOrders.filter((order) => order.status === "PAID"), [posOrders]);
  const completedPosPickOrders = useMemo(() => posOrders.filter((order) => order.status === "COMPLETED").slice(0, 6), [posOrders]);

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
      || null;
  }, [filteredMyPosOrders, myPosOrders, selectedOrderId]);

  useEffect(() => {
    if (!selectedProductId && filteredPosInventory.length) {
      window.setTimeout(() => setSelectedProductId(String(filteredPosInventory[0].id)), 0);
    }
  }, [filteredPosInventory, selectedProductId, setSelectedProductId]);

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


  return { posCartSubtotal, posScopedInventory, posInventoryRows, posCategories, filteredPosInventory, posTotalPages, safePosPage, pagedPosInventory, pendingPosPickOrders, completedPosPickOrders, selectedCustomer, selectedProductRow, normalizedPromoCode, appliedPromotion, promoDiscount, posCartTotal, cashChange, cashShortage, myPosOrders, filteredMyPosOrders, selectedOrder, posSaleHistoryRows, unreadNotificationsCount };
}
