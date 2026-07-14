import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import { parseShippingAddress } from "@/features/workbench/utils/workbenchShared";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { ONLINE_ORDER_STATUS_OPTIONS } from "./serviceSectionShared";

function SupervisorOrderDetails({ order, getCustomerLabel, getOnlineOrderStatusLabel, money, dateTime, onClose }) {
  const shipping = parseShippingAddress(order.shippingAddress);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.auditLogModalOverlay} onClick={onClose} role="presentation">
      <section
        className={styles.auditLogModal}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="supervisor-online-order-title"
      >
        <div className={styles.panelHeader}>
          <div>
            <h2 id="supervisor-online-order-title">Chi tiết đơn online #{order.id}</h2>
            <p>Thông tin chỉ đọc của đơn thuộc phạm vi chi nhánh.</p>
          </div>
          <button
            type="button"
            className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
            onClick={onClose}
            aria-label="Đóng chi tiết đơn online"
            autoFocus
          >
            ×
          </button>
        </div>

        <div className={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Trạng thái</span>
              <strong>{getOnlineOrderStatusLabel(order.status)}</strong>
              <p>{order.branch?.name || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thanh toán</span>
              <strong>{order.paymentMethod || "-"}</strong>
              <p>{money(order.totalAmount)} đ</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Vận đơn</span>
              <strong>{order.shippingOrderCode || "Chưa tạo vận đơn"}</strong>
              <p>{order.shippingProvider || "-"}</p>
            </div>
          </div>

          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Khách hàng</span>
              <strong>{shipping.name || getCustomerLabel(order.customer)}</strong>
              <p>{shipping.phone || order.customer?.phone || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Email</span>
              <strong>{shipping.email || order.customer?.email || "-"}</strong>
              <p>Tạo lúc {dateTime(order.createdAt)}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Chi nhánh xử lý</span>
              <strong>{order.branch?.name || "Chưa phân chi nhánh"}</strong>
              <p>Cập nhật {dateTime(order.updatedAt || order.createdAt)}</p>
            </div>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Địa chỉ giao hàng</span>
            <p>{shipping.address || "Chưa có địa chỉ giao hàng."}</p>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Ghi chú</span>
            <p>{order.note || "Không có ghi chú."}</p>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Sản phẩm trong đơn</span>
            <div className={styles.orderItemsList}>
              {(order.items || []).map((item, index) => (
                <div key={item.id || `${order.id}-${index}`} className={styles.orderItemRow}>
                  <div>
                    <strong>{item.product?.name || "-"}</strong>
                    <span>{item.product?.sku || "-"}</span>
                  </div>
                  <b>{Number(item.quantity || 0)} × {money(item.price)} đ</b>
                </div>
              ))}
              {!order.items?.length ? <div className={styles.emptyBox}>Đơn chưa có sản phẩm.</div> : null}
            </div>
          </div>

          {order.status === "SHIPPING" && order.trackingUrl ? (
            <a href={order.trackingUrl} target="_blank" rel="noreferrer">Theo dõi vận đơn</a>
          ) : null}
        </div>
      </section>
    </div>
  );
}

function SupervisorOnlineOrdersView({
  onlineOrderSearch,
  setOnlineOrderSearch,
  onlineOrderStatusFilter,
  setOnlineOrderStatusFilter,
  filteredOnlineOrders,
  onlineOrders,
  getCustomerLabel,
  getOnlineOrderStatusLabel,
  money,
  dateTime,
  Table,
}) {
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const selectedOrder = onlineOrders.find((order) => String(order.id) === selectedOrderId) || null;

  return (
    <>
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Danh sách đơn online</h2>
              <p>Theo dõi đơn thuộc phạm vi chi nhánh và mở chi tiết ở chế độ chỉ đọc.</p>
            </div>
          </div>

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
                {ONLINE_ORDER_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{getOnlineOrderStatusLabel(status)}</option>
                ))}
              </select>
            </label>
          </div>

          <Table
            rows={filteredOnlineOrders}
            columns={[
              { key: "id", label: "Mã", render: (order) => `#${order.id}` },
              { key: "customer", label: "Khách hàng", render: (order) => getCustomerLabel(order.customer) },
              { key: "branch", label: "Chi nhánh", render: (order) => order.branch?.name || "-" },
              { key: "status", label: "Trạng thái", render: (order) => getOnlineOrderStatusLabel(order.status) },
              { key: "total", label: "Tổng tiền", render: (order) => `${money(order.totalAmount)} đ` },
              { key: "createdAt", label: "Ngày tạo", render: (order) => dateTime(order.createdAt) },
              {
                key: "actions",
                label: "Thao tác",
                render: (order) => (
                  <div className={styles.inlineActions}>
                    <ViewDetailsButton
                      label={`Xem chi tiết đơn online #${order.id}`}
                      onClick={() => setSelectedOrderId(String(order.id))}
                    />
                  </div>
                ),
              },
            ]}
            emptyText="Chưa có đơn online phù hợp bộ lọc."
          />
        </section>
      </section>

      {selectedOrder ? (
        <SupervisorOrderDetails
          order={selectedOrder}
          getCustomerLabel={getCustomerLabel}
          getOnlineOrderStatusLabel={getOnlineOrderStatusLabel}
          money={money}
          dateTime={dateTime}
          onClose={() => setSelectedOrderId("")}
        />
      ) : null}
    </>
  );
}

export default function OnlineOrdersSection({
  canUseServiceViews,
  canUseSupervisorViews,
  canUseOperationsViews,
  canUseBodViews,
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
  requestWarehouseForOnlineOrder,
  Table,
  getTicketTypeLabel,
  onlineOrders,
  getOnlineOrderStatusLabel,
}) {
  const [serviceView, setServiceView] = useTaskView(["list", "details", "history"], "list", "subview");
  const useSupervisorReadOnlyView = canUseSupervisorViews && !canUseOperationsViews && !canUseBodViews;

  if (useSupervisorReadOnlyView) {
    return (
      <SupervisorOnlineOrdersView
        onlineOrderSearch={onlineOrderSearch}
        setOnlineOrderSearch={setOnlineOrderSearch}
        onlineOrderStatusFilter={onlineOrderStatusFilter}
        setOnlineOrderStatusFilter={setOnlineOrderStatusFilter}
        filteredOnlineOrders={filteredOnlineOrders}
        onlineOrders={onlineOrders}
        getCustomerLabel={getCustomerLabel}
        getOnlineOrderStatusLabel={getOnlineOrderStatusLabel}
        money={money}
        dateTime={dateTime}
        Table={Table}
      />
    );
  }

  if (canUseServiceViews) {
    function selectServiceOrder(order) {
      syncServiceOrderForm(order);
      setServiceView("details");
    }

    return (
      <section className={styles.stack}>
        <WorkbenchSubnav
          activeId={serviceView}
          ariaLabel="Chức năng đơn online CSKH"
          items={[
            { id: "list", label: `Danh sách đơn (${filteredOnlineOrders.length})` },
            { id: "details", label: "Xử lý đơn" },
            { id: "history", label: "Lịch sử đơn" },
          ]}
          onSelect={setServiceView}
        />

        {serviceView === "list" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Danh sách đơn online</h2>
              <p>Tìm và chọn đơn cần xử lý. Chi tiết đơn được mở ở chức năng riêng.</p>
            </div>
          </div>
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
                {ONLINE_ORDER_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{getOnlineOrderStatusLabel(status)}</option>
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
                onClick={() => selectServiceOrder(order)}
              >
                <strong>#{order.id} • {getCustomerLabel(order.customer)}</strong>
                <span>{order.branch?.name || "-"} • {getOnlineOrderStatusLabel(order.status)}</span>
                <small>{money(order.totalAmount)} đ • {dateTime(order.createdAt)}</small>
              </button>
            ))}
            {!filteredOnlineOrders.length ? <div className={styles.emptyBox}>Chưa có đơn online phù hợp bộ lọc.</div> : null}
          </div>
        </section> : null}

        {serviceView === "details" ? <section className={styles.panel}>
          {selectedOnlineOrder ? <>
            <div className={styles.panelHeader}>
              <div>
                <h2>Xử lý đơn #{selectedOnlineOrder.id}</h2>
                <p>Khách {getCustomerLabel(selectedOnlineOrder.customer)} • Cập nhật hồ sơ và chuyển bước xử lý.</p>
              </div>
            </div>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}><span>Trạng thái hiện tại</span><strong>{getOnlineOrderStatusLabel(selectedOnlineOrder.status)}</strong><p>{selectedOnlineOrder.branch?.name || "-"}</p></div>
              <div className={styles.orderDetailBlock}><span>Thanh toán</span><strong>{selectedOnlineOrder.paymentMethod || "-"}</strong><p>{money(selectedOnlineOrder.totalAmount)} đ</p></div>
              <div className={styles.orderDetailBlock}>
                <span>Vận đơn</span><strong>{selectedOnlineOrder.shippingOrderCode || "Chưa tạo"}</strong><p>{selectedOnlineOrder.shippingProvider || "-"}</p>
                {selectedOnlineOrder.status === "SHIPPING" && selectedOnlineOrder.trackingUrl ? <a href={selectedOnlineOrder.trackingUrl} target="_blank" rel="noreferrer">Theo dõi vận đơn</a> : null}
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>Tên khách<input value={serviceOrderForm.customerName} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerName: event.target.value }))} /></label>
              <label>Số điện thoại<input value={serviceOrderForm.customerPhone} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerPhone: event.target.value }))} /></label>
              <label>Email<input value={serviceOrderForm.customerEmail} onChange={(event) => setServiceOrderForm((current) => ({ ...current, customerEmail: event.target.value }))} /></label>
              <label>Chi nhánh xử lý<select value={serviceOrderForm.branchId} onChange={(event) => setServiceOrderForm((current) => ({ ...current, branchId: event.target.value }))}>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
              <label className={styles.fullSpan}>Địa chỉ giao hàng<textarea value={serviceOrderForm.shippingAddressLine} onChange={(event) => setServiceOrderForm((current) => ({ ...current, shippingAddressLine: event.target.value }))} /></label>
              <label className={styles.fullSpan}>Ghi chú nội bộ<textarea value={serviceOrderForm.note} onChange={(event) => setServiceOrderForm((current) => ({ ...current, note: event.target.value }))} /></label>
              <div className={styles.formActions}><button type="button" onClick={submitOnlineOrderUpdate} disabled={loading}>Lưu thông tin đơn</button></div>
            </div>
            <div className={styles.inlineActions}>
              {selectedOnlineOrder.status === "PENDING_CONFIRMATION" ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CONFIRMED")} disabled={loading}>Xác nhận đơn</button> : null}
              {selectedOnlineOrder.status === "CONFIRMED" ? <button type="button" onClick={() => requestWarehouseForOnlineOrder(selectedOnlineOrder.id)} disabled={loading}>Chuyển sang kho</button> : null}
              {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING"].includes(selectedOnlineOrder.status) ? <button type="button" onClick={() => updateOnlineOrderStatus(selectedOnlineOrder.id, "CANCELLED")} disabled={loading}>Hủy đơn</button> : null}
            </div>
            <div className={styles.orderItemsList}>{(selectedOnlineOrder.items || []).map((item, index) => <div key={item.id || `${selectedOnlineOrder.id}-${index}`} className={styles.orderItemRow}><div><strong>{item.product?.name || "-"}</strong><span>{item.product?.sku || "-"}</span></div><b>{item.quantity} × {money(item.price)} đ</b></div>)}</div>
          </> : <div className={styles.emptyBox}>Chọn một đơn trong “Danh sách đơn” để xử lý.</div>}
        </section> : null}

        {serviceView === "history" ? <section className={styles.panel}>
          <div className={styles.panelHeader}><div><h2>Lịch sử đơn{selectedOnlineOrder ? ` #${selectedOnlineOrder.id}` : ""}</h2><p>Lịch sử chăm sóc và thay đổi trạng thái của đơn đang chọn.</p></div></div>
          {selectedOnlineOrder ? <>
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
                { key: "newStatus", label: "Trạng thái mới", render: (row) => getOnlineOrderStatusLabel(row.newStatus) },
                { key: "oldStatus", label: "Từ trạng thái", render: (row) => row.oldStatus ? getOnlineOrderStatusLabel(row.oldStatus) : "Khởi tạo" },
                { key: "changer", label: "Người cập nhật", render: (row) => row.changer?.fullName || "-" },
                { key: "changedAt", label: "Thời gian", render: (row) => dateTime(row.changedAt) },
              ]}
              emptyText="Chưa có lịch sử trạng thái giao hàng."
            />
          </> : <div className={styles.emptyBox}>Chọn một đơn trong “Danh sách đơn” để xem lịch sử.</div>}
        </section> : null}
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
            { key: "status", label: "Trạng thái", render: (row) => getOnlineOrderStatusLabel(row.status) },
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

