import { useCallback, useMemo } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import usePosWorkbenchViewModel from "./usePosWorkbenchViewModel";
import {
  POS_PROMOTION_PRESETS,
  getCustomerLabel,
  getProductBasePrice,
  getProductSalePrice,
  getPromotionLabel,
  money,
} from "@/features/workbench/utils/workbenchShared";

export default function usePosWorkbench({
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
}) {
<<<<<<< HEAD
  const { posCartSubtotal, posInventoryRows, posCategories, filteredPosInventory, posTotalPages, safePosPage, pagedPosInventory, pendingPosPickOrders, completedPosPickOrders, selectedCustomer, selectedProductRow, appliedPromotion, promoDiscount, posCartTotal, cashChange, cashShortage, myPosOrders, filteredMyPosOrders, selectedOrder, posSaleHistoryRows, unreadNotificationsCount } = usePosWorkbenchViewModel({ branches, cashReceived, customers, inventory, notifications, orderSearch, posCart, posCategory, posOrders, posPage, posSaleForm, posSearch, promoCode, selectedCustomerId, selectedOrderId, selectedProductId, setSelectedOrderId, setSelectedProductId, setTicketForm, user });
=======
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
      || filteredMyPosOrders[0]
      || null;
  }, [filteredMyPosOrders, myPosOrders, selectedOrderId]);

  useEffect(() => {
    if (!selectedProductId && filteredPosInventory.length) {
      window.setTimeout(() => setSelectedProductId(String(filteredPosInventory[0].id)), 0);
    }
  }, [filteredPosInventory, selectedProductId, setSelectedProductId]);

  useEffect(() => {
    if (!selectedOrderId && myPosOrders.length) {
      window.setTimeout(() => {
        setSelectedOrderId(String(myPosOrders[0].id));
        setTicketForm((current) => ({ ...current, posOrderId: String(myPosOrders[0].id) }));
      }, 0);
    }
  }, [myPosOrders, selectedOrderId, setSelectedOrderId, setTicketForm]);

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
>>>>>>> f38b3cfbd5a9e75d5da2187f5f377d08618dd6d0

  const updateCashReceived = useCallback((value) => {
    setCashReceived(String(value || "").replace(/\D/g, ""));
  }, [setCashReceived]);

  const addProductToCart = useCallback((productRow) => {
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
  }, [setPosCart]);

  const updateCartQuantity = useCallback((productId, quantity) => {
    const nextQuantity = Number(quantity);
    const stockLimit = posInventoryRows.find((item) => Number(item.product?.id || item.id) === Number(productId))?.availableQuantity || 0;
    setPosCart((current) => current
      .map((item) => item.productId === productId ? { ...item, quantity: Math.min(nextQuantity, stockLimit || nextQuantity) } : item)
      .filter((item) => item.quantity > 0));
  }, [posInventoryRows, setPosCart]);

  const applyPromoCode = useCallback(() => {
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
  }, [promoInput, setError, setMessage, setPromoCode]);

  const buildPosNote = useCallback((mode) => {
    const parts = [];
    if (posSaleForm.note.trim()) parts.push(posSaleForm.note.trim());
    if (selectedCustomer) parts.push(`Khách: ${getCustomerLabel(selectedCustomer)}`);
    if (promoCode) parts.push(`Mã giảm giá: ${promoCode}`);
    if (mode === "pending") parts.push("Đơn chờ thanh toán tại quầy");
    return parts.join(" | ");
  }, [posSaleForm.note, promoCode, selectedCustomer]);

  const mergeLocalOrderMeta = useCallback((order, mode = "paid") => {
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
  }, [cashChange, cashReceived, posCartSubtotal, posCartTotal, posSaleForm.paymentMethod, promoCode, promoDiscount, selectedCustomer]);

  const ensurePosShiftForRequest = useCallback(async () => {
    const branchId = Number(posSaleForm.branchId || branches[0]?.id);
    if (!branchId) {
      throw new Error("Chưa có chi nhánh làm việc để gửi yêu cầu lấy hàng.");
    }

    const openShift = shifts.find((shift) => shift.status === "OPEN" && Number(shift.branch?.id || shift.branchId) === branchId);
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
  }, [branches, posSaleForm.branchId, setPosSaleForm, setShifts, shifts]);

  const submitPosSale = useCallback(async (mode = "paid") => {
    if (!can("pos.sale.create")) return;
    if (!posCart.length) {
      setError("Vui lòng chọn sản phẩm vào giỏ POS.");
      return;
    }
    const effectiveMode = posSaleForm.paymentMethod === "CASH" ? "paid" : mode;

    if (posSaleForm.paymentMethod === "CASH" && effectiveMode === "paid" && cashShortage > 0) {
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
        customerId: selectedCustomer?.id ? Number(selectedCustomer.id) : undefined,
        paymentMethod: posSaleForm.paymentMethod,
        markAsPaid: effectiveMode !== "pending",
        note: buildPosNote(effectiveMode),
        items: posCart.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      });

      const decoratedOrder = mergeLocalOrderMeta(created, effectiveMode);
      setPosOrders((current) => [decoratedOrder, ...current]);
      setSelectedOrderId(String(decoratedOrder.id));
      setLastInvoiceOrderId(String(decoratedOrder.id));
      setPosCart([]);
      setCashReceived("");
      setPromoCode("");
      setPromoInput("");
      setPosSaleForm((current) => ({ ...current, note: "" }));
      setTicketForm((current) => ({
        ...current,
        customerId: selectedCustomer?.id ? String(selectedCustomer.id) : current.customerId,
        posOrderId: String(decoratedOrder.id),
      }));
      setMessage(effectiveMode === "pending"
        ? "Đã lưu đơn chờ thanh toán để xử lý sau."
        : "Đã xác nhận thanh toán POS và tạo hóa đơn tại quầy.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [buildPosNote, can, cashShortage, ensurePosShiftForRequest, mergeLocalOrderMeta, posCart, posSaleForm.branchId, posSaleForm.paymentMethod, selectedCustomer, setCashReceived, setError, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setPromoCode, setPromoInput, setSelectedOrderId, setTicketForm]);

  const requestWarehouseForPosProduct = useCallback(async (row) => {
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
  }, [can, ensurePosShiftForRequest, posSaleForm.branchId, setError, setLoading, setMessage, setPosOrders]);

  const cancelPosOrder = useCallback(async (id) => {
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
  }, [setError, setLoading, setMessage, setPosOrders]);

  const printInvoice = useCallback((order) => {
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
          <title>Hóa đơn POS #${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111827; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border-bottom: 1px solid #e5e7eb; padding: 8px; text-align: left; font-size: 13px; }
            h1, h2, p { margin: 0 0 8px; }
          </style>
        </head>
        <body>
          <h1>RoboPremium POS</h1>
          <p>Hóa đơn #${order.id}</p>
          <p>Khách hàng: ${getCustomerLabel(order.customer)}</p>
          <p>Chi nhánh: ${order.branch?.name || branches[0]?.name || "-"}</p>
          <p>Thanh toán: ${order.paymentMethod || "-"}</p>
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>SL</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <h2>Tổng thanh toán: ${money(order.totalAmount || 0)} đ</h2>
        </body>
      </html>
    `);
    popup.document.close();
    popup.focus();
    popup.print();
  }, [branches, setError]);

  const exportInvoice = useCallback((order) => {
    if (!order || typeof window === "undefined") return;
    const lines = [
      `Hóa đơn POS #${order.id}`,
      `Khách hàng: ${getCustomerLabel(order.customer)}`,
      `Thanh toán: ${order.paymentMethod || "-"}`,
      "",
      ...(order.items || []).map((item) => `${item.product?.name || "-"} | SL ${item.quantity} | ${money(item.price)} đ`),
      "",
      `Tổng thanh toán: ${money(order.totalAmount || 0)} đ`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `hoa-don-pos-${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  }, []);

  const posOrderRows = useMemo(() => {
    return posSaleHistoryRows;
  }, [posSaleHistoryRows]);

  return {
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
    posOrderRows,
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
  };
}
