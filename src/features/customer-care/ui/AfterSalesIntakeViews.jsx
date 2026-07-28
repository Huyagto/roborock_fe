import { useMemo, useState } from "react";

import styles from "@/features/customer-care/styles/CustomerCare.module.css";
import AfterSalesIntakeFields from "./AfterSalesIntakeFields";
import AfterSalesOrderSelector from "./AfterSalesOrderSelector";
import {
  filterOrdersByLookup,
} from "@/features/customer-care/logic/model/customerCarePresentation";

const COMPLETED_ONLINE_ORDER_STATUSES = new Set(["DELIVERED"]);

function CustomerSelector({ value, customers, getCustomerLabel, onChange }) {
  return (
    <label className={styles.fullSpan}>
      Khách hàng
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Chọn khách hàng</option>
        {customers.map((customer) => <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>)}
      </select>
    </label>
  );
}

export function ComplaintIntakeView({ contract }) {
  const {
    ticketForm, setTicketForm, selectedCustomerId, setSelectedCustomerId, customers,
    onlineOrders, syncServiceOrderForm, getCustomerLabel, submitCustomerTicket, loading,
    dateTime, money,
  } = contract;
  const [lookup, setLookup] = useState("");
  const customerId = ticketForm.customerId || selectedCustomerId || "";
  const normalizedLookup = lookup.trim().toLowerCase();
  const orders = useMemo(() => filterOrdersByLookup(
    customerId ? onlineOrders.filter((order) => String(order.customer?.id || order.customerId || "") === String(customerId)
      && COMPLETED_ONLINE_ORDER_STATUSES.has(String(order.status || ""))) : [],
    normalizedLookup,
    getCustomerLabel,
  ), [customerId, getCustomerLabel, normalizedLookup, onlineOrders]);
  const selectedOrder = customerId ? onlineOrders.find((order) => (
    String(order.id) === String(ticketForm.orderId)
    && String(order.customer?.id || order.customerId || "") === String(customerId)
    && COMPLETED_ONLINE_ORDER_STATUSES.has(String(order.status || ""))
  )) || null : null;
  const selectItem = (item) => setTicketForm((current) => ({
    ...current, orderItemId: String(item.id), productId: String(item.productId || item.product?.id || ""),
  }));

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Tạo yêu cầu khiếu nại</h2><p>Ghi nhận mọi phản ánh của khách hàng. Đơn hàng và sản phẩm chỉ cần chọn khi có liên quan.</p></div></div>
      <div className={styles.formGrid}>
        <CustomerSelector value={customerId} customers={customers} getCustomerLabel={getCustomerLabel} onChange={(nextCustomerId) => {
          setSelectedCustomerId?.(nextCustomerId);
          setTicketForm((current) => ({ ...current, customerId: nextCustomerId, orderId: "", orderItemId: "", productId: "", reason: "" }));
        }} />
        <AfterSalesOrderSelector
          lookup={lookup} onLookupChange={setLookup} lookupLabel="Tìm đơn liên quan (không bắt buộc)"
          lookupPlaceholder="Nhập mã đơn hoặc tên khách hàng" selectLabel="Đơn online liên quan (không bắt buộc)"
          emptyOption="Không gắn với đơn hàng" orders={orders} selectedOrderId={ticketForm.orderId}
          selectedOrder={selectedOrder} disabled={!customerId} dateTime={dateTime} money={money}
          radioName="onlineTicketProduct" selectedItemId={ticketForm.orderItemId} onSelectItem={selectItem}
          emptyText="Không tìm thấy đơn online phù hợp."
          onSelectOrder={(orderId) => {
            const order = onlineOrders.find((item) => String(item.id) === String(orderId));
            setTicketForm((current) => ({ ...current, customerId: String(order?.customer?.id || order?.customerId || customerId), orderId, orderItemId: "", productId: "" }));
            if (order) syncServiceOrderForm(order);
          }}
        />
        <label className={styles.fullSpan}>Nội dung khiếu nại<textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, type: "COMPLAINT", reason: event.target.value }))} placeholder="Mô tả vấn đề khách hàng đang gặp phải và mong muốn được hỗ trợ" /></label>
        <label className={styles.fullSpan}>Ghi chú thêm<textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách muốn được gọi lại trước 17h hoặc cần phản hồi qua email..." /></label>
        <div className={styles.formActions}><button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu khiếu nại</button></div>
      </div>
    </section>
  );
}

export function WarrantyIntakeView({ contract }) {
  const {
    ticketForm, setTicketForm, setSelectedOrderId, selectedCustomerId, setSelectedCustomerId,
    customers, selectedCustomerHistory, loadingCustomerHistory, loadCustomerHistory,
    getCustomerLabel, submitCustomerTicket, loading, dateTime, money,
  } = contract;
  const [lookup, setLookup] = useState("");
  const normalizedLookup = lookup.trim().toLowerCase();
  const orders = useMemo(() => filterOrdersByLookup(selectedCustomerHistory?.posOrders || [], normalizedLookup, getCustomerLabel), [getCustomerLabel, normalizedLookup, selectedCustomerHistory]);
  const selectedOrder = (selectedCustomerHistory?.posOrders || []).find((order) => String(order.id) === String(ticketForm.posOrderId)) || null;
  const selectedItem = selectedOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId));

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Đổi trả và bảo hành</h2><p>Tạo yêu cầu sau bán hàng từ các đơn do bạn đã lập tại quầy.</p></div></div>
      <div className={styles.formGrid}>
        <CustomerSelector value={ticketForm.customerId || selectedCustomerId || ""} customers={customers} getCustomerLabel={getCustomerLabel} onChange={async (customerId) => {
          setSelectedCustomerId?.(customerId);
          setTicketForm((current) => ({ ...current, customerId, posOrderId: "", orderItemId: "", productId: "", reason: "" }));
          await loadCustomerHistory?.(customerId);
        }} />
        <AfterSalesOrderSelector
          lookup={lookup} onLookupChange={setLookup} lookupLabel="Tìm đơn theo mã" lookupPlaceholder="Nhập mã đơn POS hoặc tên khách hàng"
          selectLabel="Chọn đơn" emptyOption="Chọn đơn bán tại quầy" orders={orders} selectedOrderId={ticketForm.posOrderId}
          selectedOrder={selectedOrder} disabled={!ticketForm.customerId || loadingCustomerHistory} dateTime={dateTime} money={money}
          radioName="posTicketProduct" selectedItemId={ticketForm.orderItemId}
          onSelectItem={(item) => setTicketForm((current) => ({ ...current, orderItemId: String(item.id), productId: String(item.productId || item.product?.id || ""), serialNumber: "", requestedQuantity: "1" }))}
          emptyText="Không tìm thấy đơn POS phù hợp."
          onSelectOrder={(orderId) => {
            setTicketForm((current) => ({ ...current, posOrderId: orderId, orderItemId: "", productId: "", serialNumber: "" }));
            setSelectedOrderId?.(String(orderId || ""));
          }}
        >
          <label>Loại yêu cầu<select value={ticketForm.type} onChange={(event) => setTicketForm((current) => ({ ...current, type: event.target.value }))}><option value="RETURN">Trả hàng / hoàn tiền ngoại lệ</option><option value="EXCHANGE">Đổi mới trong 15 ngày</option><option value="WARRANTY">Bảo hành</option></select></label>
        </AfterSalesOrderSelector>
        <AfterSalesIntakeFields form={ticketForm} setForm={setTicketForm} maxQuantity={selectedItem?.quantity || 1} deviceUnits={selectedItem?.deviceUnits || []} />
        <label className={styles.fullSpan}>Lý do<textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Mô tả lỗi, tình trạng máy hoặc mong muốn đổi trả của khách" /></label>
        <label className={styles.fullSpan}>Ghi chú thêm<textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách mang đủ phụ kiện, cần gọi lại trước 18h..." /></label>
        <div className={styles.formActions}><button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu</button></div>
      </div>
    </section>
  );
}
