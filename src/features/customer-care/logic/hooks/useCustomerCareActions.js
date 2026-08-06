import {
  afterSalesGateway,
} from "@/features/after-sales/logic/api/afterSalesGateway";
import {
  customerCareGateway,
} from "@/features/customer-care/logic/api/customerCareGateway";
import {
  customerCareShippingGateway,
} from "@/features/customer-care/logic/api/customerCareShippingGateway";
import {
  customerCareCustomerSchema,
  customerCareTicketSchema,
} from "@/features/customer-care/logic/validation/customerCareSchemas";

const EMPTY_CUSTOMER_FORM = { id: "", fullName: "", phone: "", email: "", loyaltyTier: "", note: "" };

export default function useCustomerCareActions({
  can,
  canUseServiceViews,
  canUseSupervisorViews,
  customerForm,
  customers,
  getTicketTypeLabel,
  myPosOrders,
  onlineOrders,
  parseShippingAddress,
  selectedOnlineOrder,
  selectedOrder,
  serviceOrderForm,
  setCustomerTickets,
  setCustomerForm,
  setCustomers,
  setError,
  setLoading,
  setMessage,
  setOnlineOrders,
  setSelectedOnlineOrderId,
  setSelectedCustomerId,
  setActiveSection,
  setTicketForm,
  syncServiceOrderForm,
  ticketForm,
}) {
  function startCustomerCreate() {
    setSelectedCustomerId("");
    setCustomerForm(EMPTY_CUSTOMER_FORM);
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
    const validation = customerCareCustomerSchema.safeParse(customerForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu khách hàng không hợp lệ."); return; }
    if (!customerForm.fullName.trim()) { setError("Vui lòng nhập tên khách hàng."); return; }
    if (!customerForm.email.trim()) { setError("Vui lòng nhập email khách hàng để tạo hồ sơ POS."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const payload = {
        fullName: customerForm.fullName.trim(), phone: customerForm.phone.trim(),
        email: customerForm.email.trim(), loyaltyTier: customerForm.loyaltyTier.trim(),
        note: customerForm.note.trim(),
      };
      if (customerForm.id) {
        const updated = await customerCareGateway.updateCustomer(customerForm.id, payload);
        setCustomers((current) => current.map((item) => (String(item.id) === String(updated.id) ? updated : item)));
        setSelectedCustomerId(String(updated.id));
        setMessage("Đã cập nhật thông tin khách hàng.");
      } else {
        const created = await customerCareGateway.createCustomer(payload);
        setCustomers((current) => [created, ...current]);
        setSelectedCustomerId(String(created.id));
        setCustomerForm(EMPTY_CUSTOMER_FORM);
        setMessage("Đã tạo khách hàng mới cho đơn POS.");
      }
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function submitCustomerTicket() {
    const validation = customerCareTicketSchema.safeParse(ticketForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu yêu cầu không hợp lệ."); return; }
    const isOnline = canUseServiceViews && !canUseSupervisorViews;
    const sourceOrderId = isOnline ? ticketForm.orderId : (ticketForm.posOrderId || ticketForm.orderId);
    if (!isOnline && !sourceOrderId) { setError("Vui lòng chọn đơn hàng trước khi tạo yêu cầu."); return; }
    if (!isOnline && (!ticketForm.orderItemId || !ticketForm.productId)) { setError("Vui lòng chọn sản phẩm cần hậu mãi."); return; }
    if (["WARRANTY", "EXCHANGE"].includes(ticketForm.type) && ticketForm.componentType === "MAIN_DEVICE" && !ticketForm.serialNumber.trim()) {
      setError("Vui lòng chọn mã thiết bị cần bảo hành hoặc đổi mới."); return;
    }
    if (ticketForm.type === "EXCHANGE" && !ticketForm.originalBoxIntact) {
      setError("Đổi mới yêu cầu sản phẩm còn nguyên hộp và phụ kiện."); return;
    }
    if (!ticketForm.reason.trim()) { setError(isOnline ? "Vui lòng nhập nội dung khiếu nại." : "Vui lòng nhập lý do đổi trả hoặc bảo hành."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      if (isOnline) {
        const sourceOrder = sourceOrderId
          ? onlineOrders.find((order) => String(order.id) === String(sourceOrderId)) || selectedOnlineOrder
          : null;
        if (sourceOrderId && !sourceOrder) throw new Error("Đơn hàng đã chọn không còn hợp lệ.");
        const sourceItem = ticketForm.orderItemId
          ? sourceOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId))
          : null;
        if (ticketForm.orderItemId && !sourceItem) throw new Error("Sản phẩm đã chọn không còn hợp lệ.");
        const customer = customers.find((item) => String(item.id) === String(ticketForm.customerId));
        const created = await customerCareGateway.createCustomerTicket({
          customerId: Number(ticketForm.customerId || sourceOrder?.customer?.id),
          ...(sourceOrder ? { orderId: Number(sourceOrder.id) } : {}),
          ...(ticketForm.productId ? { productId: Number(ticketForm.productId) } : {}),
          type: "COMPLAINT",
          subject: sourceOrder
            ? `Khiếu nại liên quan đơn online #${sourceOrder.id}`
            : `Khiếu nại của ${customer?.fullName || customer?.name || "khách hàng"}`,
          message: [ticketForm.reason.trim(), ticketForm.note.trim()].filter(Boolean).join("\n\n"),
        });
        setCustomerTickets((current) => [created, ...current.filter((item) => Number(item.id) !== Number(created.id))]);
        setTicketForm((current) => ({ ...current, type: "COMPLAINT", orderId: "", orderItemId: "", productId: "", reason: "", note: "" }));
        setMessage(sourceOrder
          ? `Đã tạo yêu cầu khiếu nại liên quan đơn online #${sourceOrder.id}.`
          : "Đã tạo yêu cầu khiếu nại chung của khách hàng.");
        setActiveSection?.("tickets");
        return;
      }

      const sourceOrder = myPosOrders.find((order) => String(order.id) === String(sourceOrderId)) || selectedOrder;
      const sourceItem = sourceOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId));
      if (!sourceOrder || !sourceItem) throw new Error("Đơn hàng hoặc sản phẩm đã chọn không còn hợp lệ.");

      await afterSalesGateway.createCase({
        customerId: Number(ticketForm.customerId || sourceOrder.customer?.id),
        ...(isOnline
          ? { orderId: Number(sourceOrder.id), orderItemId: Number(sourceItem.id) }
          : { posOrderId: Number(sourceOrder.id), posOrderItemId: Number(sourceItem.id) }),
        productId: Number(ticketForm.productId),
        type: ticketForm.type,
        componentType: ticketForm.componentType,
        requestedQuantity: Number(ticketForm.requestedQuantity || 1),
        ...(ticketForm.serialNumber.trim() ? { deviceCode: ticketForm.serialNumber.trim() } : {}),
        originalBoxIntact: Boolean(ticketForm.originalBoxIntact),
        sealIntact: Boolean(ticketForm.sealIntact),
        unauthorizedRepair: Boolean(ticketForm.unauthorizedRepair),
        reason: [ticketForm.reason.trim(), ticketForm.note.trim()].filter(Boolean).join("\n\n"),
      });
      setTicketForm((current) => ({ ...current, reason: "", note: "", serialNumber: "", originalBoxIntact: false }));
      setMessage(`Đã tạo hồ sơ ${getTicketTypeLabel(ticketForm.type).toLowerCase()} trong hàng đợi hậu mãi.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function updateOnlineOrderStatus(id, status, details = {}) {
    if (!can("online_order.update")) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await customerCareGateway.updateOnlineOrderStatus(id, { status, ...details });
      setOnlineOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật đơn online.");
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function createShippingOrder(id) {
    if (!can("online_order.update")) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const created = await customerCareShippingGateway.createOrder(id);
      setOnlineOrders((await customerCareGateway.listOnlineOrders()) || []);
      setSelectedOnlineOrderId(String(created.id)); syncServiceOrderForm(created);
      setMessage(created.warning || `Đã tạo vận đơn ${created.shippingOrderCode}.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function simulateShippingDelivered(order) {
    if (!order?.shippingOrderCode) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await customerCareShippingGateway.sendMockWebhook({ shippingOrderCode: order.shippingOrderCode, status: "DELIVERED" });
      setOnlineOrders((await customerCareGateway.listOnlineOrders()) || []);
      setSelectedOnlineOrderId(String(updated.id)); syncServiceOrderForm(updated);
      setMessage(`Đã giả lập giao thành công vận đơn ${order.shippingOrderCode}.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  async function submitOnlineOrderUpdate() {
    if (!selectedOnlineOrder) { setError("Vui lòng chọn đơn online cần cập nhật."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const shipping = parseShippingAddress(selectedOnlineOrder.shippingAddress);
      const values = {
        customerName: serviceOrderForm.customerName.trim(), customerPhone: serviceOrderForm.customerPhone.trim(),
        customerEmail: serviceOrderForm.customerEmail.trim(), shippingAddressLine: serviceOrderForm.shippingAddressLine.trim(),
        note: serviceOrderForm.note.trim(), branchId: serviceOrderForm.branchId ? Number(serviceOrderForm.branchId) : undefined,
      };
      const payload = {
        ...(values.customerName && values.customerName !== String(shipping.name || selectedOnlineOrder.customer?.fullName || "").trim() ? { customerName: values.customerName } : {}),
        ...(values.customerPhone && values.customerPhone !== String(shipping.phone || selectedOnlineOrder.customer?.phone || "").trim() ? { customerPhone: values.customerPhone } : {}),
        ...(values.customerEmail && values.customerEmail !== String(shipping.email || selectedOnlineOrder.customer?.email || "").trim() ? { customerEmail: values.customerEmail } : {}),
        ...(values.shippingAddressLine && values.shippingAddressLine !== String(shipping.address || "").trim() ? { shippingAddressLine: values.shippingAddressLine } : {}),
        ...(values.note !== String(selectedOnlineOrder.note || "").trim() ? { note: values.note } : {}),
        ...(values.branchId && values.branchId !== Number(selectedOnlineOrder.branch?.id || 0) ? { branchId: values.branchId } : {}),
      };
      if (!Object.keys(payload).length) { setMessage(`Không có thay đổi nào để lưu cho đơn #${selectedOnlineOrder.id}.`); return; }
      const updated = await customerCareGateway.updateOnlineOrderDetails(selectedOnlineOrder.id, payload);
      setOnlineOrders((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      syncServiceOrderForm(updated); setMessage(`Đã cập nhật thông tin đơn online #${selectedOnlineOrder.id}.`);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  const requestWarehouseForOnlineOrder = (id) => updateOnlineOrderStatus(id, "PREPARING");

  async function updateCustomerTicketStatusAction(id, status, successMessage, resolution = "") {
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await customerCareGateway.updateCustomerTicketStatus(id, { status, ...(resolution.trim() ? { resolution: resolution.trim() } : {}) });
      setCustomerTickets((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(successMessage);
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }

  return { createShippingOrder, requestWarehouseForOnlineOrder, simulateShippingDelivered, startCustomerCreate, startCustomerEdit, submitCustomerForm, submitCustomerTicket, submitOnlineOrderUpdate, updateCustomerTicketStatusAction, updateOnlineOrderStatus };
}
