import { Search } from "lucide-react";
import styles from "../views/RoleWorkbenchPage.module.css";

export default function OnlineOrdersSection({
  canUseServiceViews,
  canUseSupervisorViews,
  onlineOrderSearch,
  setOnlineOrderSearch,
  onlineOrderStatusFilter,
  setOnlineOrderStatusFilter,
  filteredOnlineOrders,
  syncServiceOrderForm,
  getCustomerLabel,
  money,
  dateTime,
  selectedOnlineOrderId,
  selectedOnlineOrder,
  selectedOnlineOrderHistory,
  serviceOrderForm,
  setServiceOrderForm,
  branches,
  submitOnlineOrderUpdate,
  loading,
  updateOnlineOrderStatus,
  createShippingOrder,
  simulateShippingDelivered,
  requestWarehouseForOnlineOrder,
  Table,
  getTicketTypeLabel,
  onlineOrders,
}) {
  if (canUseServiceViews || canUseSupervisorViews) {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Đơn online CSKH</h2>
              <p>Theo dõi đơn web, xác nhận đơn, cập nhật thông tin khách và chuyển xử lý cho chi nhánh.</p>
            </div>
          </div>
          <div className={styles.posCustomerLayout}>
            <div className={styles.posCustomerList}>
              <div className={styles.posSearchBox}>
                <Search size={17} strokeWidth={2} />
                <input
                  value={onlineOrderSearch}
                  onChange={(event) => setOnlineOrderSearch(event.target.value)}
                  placeholder="Tìm theo mã đơn, khách hàng, số điện thoại, SKU hoặc địa chỉ"
                />
              </div>
              <div className={styles.formGrid}>
                <label>
                  Trạng thái
                  <select value={onlineOrderStatusFilter} onChange={(event) => setOnlineOrderStatusFilter(event.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING", "DELIVERED", "CANCELLED"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={styles.customerCardList}>
                {filteredOnlineOrders.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    className={`${styles.customerCard} ${String(selectedOnlineOrderId) === String(order.id) ? styles.customerCardActive : ""}`}
                    onClick={() => syncServiceOrderForm(order)}
                  >
                    <strong>#{order.id} • {getCustomerLabel(order.customer)}</strong>
                    <span>{order.branch?.name || "-"} • {order.status}</span>
                    <small>{money(order.totalAmount)} đ • {dateTime(order.createdAt)}</small>
                  </button>
                ))}
                {!filteredOnlineOrders.length ? <div className={styles.emptyBox}>Chưa có đơn online phù hợp bộ lọc.</div> : null}
              </div>
            </div>

            <section className={styles.customerFormPanel}>
              {selectedOnlineOrder ? (
                <>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>Chi tiết đơn #{selectedOnlineOrder.id}</h2>
                      <p>Khách {getCustomerLabel(selectedOnlineOrder.customer)} • Theo dõi giao hàng và cập nhật hồ sơ ngay tại đây.</p>
                    </div>
                  </div>
                  <div className={styles.orderDetailGrid}>
                    <div className={styles.orderDetailBlock}>
                      <span>Trạng thái hiện tại</span>
                      <strong>{selectedOnlineOrder.status}</strong>
                      <p>{selectedOnlineOrder.branch?.name || "-"}</p>
                    </div>
                    <div className={styles.orderDetailBlock}>
                      <span>Thanh toán</span>
                      <strong>{selectedOnlineOrder.paymentMethod || "-"}</strong>
                      <p>{money(selectedOnlineOrder.totalAmount)} đ</p>
                    </div>
                    <div className={styles.orderDetailBlock}>
                      <span>Vận đơn</span>
                      <strong>{selectedOnlineOrder.shippingOrderCode || "Chưa tạo (chỉ tạo sau khi kho hoàn tất)"}</strong>
                      <p>{selectedOnlineOrder.shippingProvider || "-"}</p>
                      {selectedOnlineOrder.trackingUrl ? (
                        <a href={selectedOnlineOrder.trackingUrl} target="_blank" rel="noreferrer">Theo dõi vận đơn</a>
                      ) : null}
                    </div>
                  </div>
                  <div className={styles.formGrid}>
                    <label>
                      Tên khách
                      <input value={serviceOrderForm.customerName} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerName: event.target.value }))} />
                    </label>
                    <label>
                      Số điện thoại
                      <input value={serviceOrderForm.customerPhone} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerPhone: event.target.value }))} />
                    </label>
                    <label>
                      Email
                      <input value={serviceOrderForm.customerEmail} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerEmail: event.target.value }))} />
                    </label>
                    <label>
                      Chi nhánh xử lý
                      <select value={serviceOrderForm.branchId} onChange={(event) => setServiceOrderForm((current) => ({ ...current, branchId: event.target.value }))}>
                        {branches.map((branch) => (
                          <option key={branch.id} value={branch.id}>{branch.name}</option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.fullSpan}>
                      Địa chỉ giao hàng
                      <textarea value={serviceOrderForm.shippingAddressLine} onChange={(event) => setServiceOrderForm((current) => ({ ...current, shippingAddressLine: event.target.value }))} />
                    </label>
                    <label className={styles.fullSpan}>
                      Ghi chú nội bộ
                      <textarea value={serviceOrderForm.note} onChange={(event) => setServiceOrderForm((current) => ({ ...current, note: event.target.value }))} />
                    </label>
                    <div className={styles.formActions}>
                      <button type="button" onClick={submitOnlineOrderUpdate} disabled={loading}>Lưu thông tin đơn</button>
                    </div>
                  </div>
                  <div className={styles.inlineActions}>
                    {selectedOnlineOrder.status === "PENDING_CONFIRMATION" ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CONFIRMED")} disabled={loading}>Xác nhận đơn</button> : null}
                    {selectedOnlineOrder.status === "CONFIRMED" ? <button type="button" onClick={() => requestWarehouseForOnlineOrder(selectedOnlineOrder.id)} disabled={loading}>Chuyển sang kho</button> : null}
                    {selectedOnlineOrder.status === "READY_TO_SHIP" ? <button type="button" onClick={() => createShippingOrder(selectedOnlineOrder.id)} disabled={loading}>Tạo vận đơn GHN</button> : null}
                    {selectedOnlineOrder.status === "SHIPPING" ? <button type="button" onClick={() => simulateShippingDelivered(selectedOnlineOrder)} disabled={loading}>Giả lập đã giao</button> : null}
                    {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING"].includes(selectedOnlineOrder.status) ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CANCELLED")} disabled={loading}>Hủy đơn</button> : null}
                  </div>
                  <div className={styles.orderItemsList}>
                    {(selectedOnlineOrder.items || []).map((item, index) => (
                      <div key={item.id || `${selectedOnlineOrder.id}-${index}`} className={styles.orderItemRow}>
                        <div>
                          <strong>{item.product?.name || "-"}</strong>
                          <span>{item.product?.sku || "-"}</span>
                        </div>
                        <b>{item.quantity} x {money(item.price)} đ</b>
                      </div>
                    ))}
                  </div>
                  <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                      <div>
                        <h2>Lịch sử chăm sóc và giao hàng</h2>
                        <p>Các cập nhật đơn và yêu cầu hậu mãi đã gắn với khách hàng này.</p>
                      </div>
                    </div>
                    <Table
                      rows={selectedOnlineOrderHistory}
                      columns={[
                        { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                        { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                        { key: "status", label: "Trạng thái" },
                        { key: "subject", label: "Nội dung" },
                        { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                      ]}
                      emptyText="Chưa có lịch sử chăm sóc nào cho đơn này."
                    />
                    <Table
                      rows={selectedOnlineOrder.statusHistories || []}
                      columns={[
                        { key: "newStatus", label: "Trạng thái mới" },
                        { key: "oldStatus", label: "Từ trạng thái", render: (row) => row.oldStatus || "Khởi tạo" },
                        { key: "changer", label: "Người cập nhật", render: (row) => row.changer?.fullName || "-" },
                        { key: "changedAt", label: "Thời gian", render: (row) => dateTime(row.changedAt) },
                      ]}
                      emptyText="Chưa có lịch sử trạng thái giao hàng."
                    />
                  </section>
                </>
              ) : (
                <div className={styles.emptyBox}>Chọn một đơn online để xem chi tiết.</div>
              )}
            </section>
          </div>
        </section>
      </section>
    );
  }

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
                  {row.status === "CONFIRMED" ? (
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
