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
  const { posCartSubtotal, posInventoryRows, posCategories, filteredPosInventory, posTotalPages, safePosPage, pagedPosInventory, pendingPosPickOrders, completedPosPickOrders, selectedCustomer, selectedProductRow, appliedPromotion, promoDiscount, posCartTotal, cashChange, cashShortage, myPosOrders, filteredMyPosOrders, selectedOrder, posSaleHistoryRows, unreadNotificationsCount } = usePosWorkbenchViewModel({ branches, cashReceived, customers, inventory, notifications, orderSearch, posCart, posCategory, posOrders, posPage, posSaleForm, posSearch, promoCode, selectedCustomerId, selectedOrderId, selectedProductId, setSelectedOrderId, setSelectedProductId, setTicketForm, user });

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
      setTicketForm((current) => ({ ...current, orderId: String(decoratedOrder.id) }));
      setMessage(effectiveMode === "pending"
        ? "Đã lưu đơn chờ thanh toán để xử lý sau."
        : "Đã xác nhận thanh toán POS và tạo hóa đơn tại quầy.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }, [buildPosNote, can, cashShortage, ensurePosShiftForRequest, mergeLocalOrderMeta, posCart, posSaleForm.branchId, posSaleForm.paymentMethod, setCashReceived, setError, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setPromoCode, setPromoInput, setSelectedOrderId, setTicketForm]);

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
