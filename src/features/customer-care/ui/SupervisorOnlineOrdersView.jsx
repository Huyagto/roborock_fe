import { useState } from "react";
import { Search } from "lucide-react";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import Modal from "@/shared/ui/overlay/Modal";
import {
  parseShippingAddress,
} from "@/shared/lib/commercePresentation";
import {
  getOnlineOrderPaymentLabel,
  ONLINE_ORDER_STATUS_OPTIONS,
} from "@/features/customer-care/logic/model/customerCarePresentation";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";

function SupervisorOrderDetails({ order, getCustomerLabel, getOnlineOrderStatusLabel, money, dateTime, onClose }) {
  const shipping = parseShippingAddress(order.shippingAddress);
  return (
    <Modal open onClose={onClose} title={`Chi tiết đơn online #${order.id}`} description="Thông tin chỉ đọc của đơn thuộc phạm vi chi nhánh." className={styles.auditLogModal}>
      <div className={styles.auditLogDetail}>
        <div className={styles.orderDetailGrid}>
          <div className={styles.orderDetailBlock}><span>Trạng thái</span><strong>{getOnlineOrderStatusLabel(order.status)}</strong><p>{order.branch?.name || "-"}</p></div>
          <div className={styles.orderDetailBlock}>
            <span>Thanh toán</span>
            <strong>{order.paymentMethod || "-"}</strong>
            <p>{getOnlineOrderPaymentLabel(order) || `${money(order.totalAmount)} đ`}</p>
            {getOnlineOrderPaymentLabel(order) ? <p>{money(order.totalAmount)} đ</p> : null}
          </div>
          <div className={styles.orderDetailBlock}><span>Vận đơn</span><strong>{order.shippingOrderCode || "Chưa tạo vận đơn"}</strong><p>{order.shippingProvider || "-"}</p></div>
        </div>
        <div className={styles.orderDetailGrid}>
          <div className={styles.orderDetailBlock}><span>Khách hàng</span><strong>{shipping.name || getCustomerLabel(order.customer)}</strong><p>{shipping.phone || order.customer?.phone || "-"}</p></div>
          <div className={styles.orderDetailBlock}><span>Email</span><strong>{shipping.email || order.customer?.email || "-"}</strong><p>Tạo lúc {dateTime(order.createdAt)}</p></div>
          <div className={styles.orderDetailBlock}><span>Chi nhánh xử lý</span><strong>{order.branch?.name || "Chưa phân chi nhánh"}</strong><p>Cập nhật {dateTime(order.updatedAt || order.createdAt)}</p></div>
        </div>
        <div className={styles.auditLogDetailBlock}><span>Địa chỉ giao hàng</span><p>{shipping.address || "Chưa có địa chỉ giao hàng."}</p></div>
        <div className={styles.auditLogDetailBlock}><span>Ghi chú</span><p>{order.note || "Không có ghi chú."}</p></div>
        <div className={styles.auditLogDetailBlock}>
          <span>Sản phẩm trong đơn</span>
          <div className={styles.orderItemsList}>
            {(order.items || []).map((item, index) => <div key={item.id || `${order.id}-${index}`} className={styles.orderItemRow}><div><strong>{item.product?.name || "-"}</strong><span>{item.product?.sku || "-"}</span></div><b>{Number(item.quantity || 0)} × {money(item.price)} đ</b></div>)}
            {!order.items?.length ? <div className={styles.emptyBox}>Đơn chưa có sản phẩm.</div> : null}
          </div>
        </div>
        {order.status === "SHIPPING" && order.trackingUrl ? <a href={order.trackingUrl} target="_blank" rel="noreferrer">Theo dõi vận đơn</a> : null}
      </div>
    </Modal>
  );
}

export default function SupervisorOnlineOrdersView({
  onlineOrderSearch, setOnlineOrderSearch, onlineOrderStatusFilter, setOnlineOrderStatusFilter,
  filteredOnlineOrders, onlineOrders, getCustomerLabel, getOnlineOrderStatusLabel, money, dateTime, Table,
}) {
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const selectedOrder = onlineOrders.find((order) => String(order.id) === selectedOrderId) || null;
  return (
    <>
      <section className={styles.stack}><section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Danh sách đơn online</h2><p>Theo dõi đơn thuộc phạm vi chi nhánh và mở chi tiết ở chế độ chỉ đọc.</p></div></div>
        <div className={styles.posSearchBox}><Search size={17} /><input value={onlineOrderSearch} onChange={(event) => setOnlineOrderSearch(event.target.value)} placeholder="Tìm theo mã đơn, khách hàng, số điện thoại, SKU hoặc địa chỉ" /></div>
        <div className={styles.formGrid}><label>Trạng thái<select value={onlineOrderStatusFilter} onChange={(event) => setOnlineOrderStatusFilter(event.target.value)}><option value="">Tất cả trạng thái</option>{ONLINE_ORDER_STATUS_OPTIONS.map((status) => <option key={status} value={status}>{getOnlineOrderStatusLabel(status)}</option>)}</select></label></div>
        <Table rows={filteredOnlineOrders} columns={[
          { key: "id", label: "Mã", render: (order) => `#${order.id}` },
          { key: "customer", label: "Khách hàng", render: (order) => getCustomerLabel(order.customer) },
          { key: "branch", label: "Chi nhánh", render: (order) => order.branch?.name || "-" },
          { key: "status", label: "Trạng thái", render: (order) => getOnlineOrderStatusLabel(order.status) },
          { key: "total", label: "Tổng tiền", render: (order) => `${money(order.totalAmount)} đ` },
          { key: "payment", label: "Thanh toán", render: (order) => getOnlineOrderPaymentLabel(order) || order.paymentMethod || "-" },
          { key: "createdAt", label: "Ngày tạo", render: (order) => dateTime(order.createdAt) },
          { key: "actions", label: "Thao tác", render: (order) => <div className={styles.inlineActions}><ViewDetailsButton label={`Xem chi tiết đơn online #${order.id}`} onClick={() => setSelectedOrderId(String(order.id))} /></div> },
        ]} emptyText="Chưa có đơn online phù hợp bộ lọc." />
      </section></section>
      {selectedOrder ? <SupervisorOrderDetails order={selectedOrder} getCustomerLabel={getCustomerLabel} getOnlineOrderStatusLabel={getOnlineOrderStatusLabel} money={money} dateTime={dateTime} onClose={() => setSelectedOrderId("")} /> : null}
    </>
  );
}
