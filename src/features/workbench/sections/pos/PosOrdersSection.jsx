import { useMemo, useState } from "react";
import { FileText, Printer, Search } from "lucide-react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

function PosOrderDetailsModal({ order, canUseSupervisorViews, getCustomerContact, getCustomerLabel, getPosOrderStatusLabel, money, dateTime, branches, onAfterSales, onClose }) {
  return (
    <Modal open onClose={onClose} title={`Chi tiết đơn tại quầy #${order.id}`} description="Thông tin chi tiết của đơn bán tại chi nhánh." className={styles.auditLogModal}>
        <div className={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Trạng thái</span>
              <strong>{getPosOrderStatusLabel(order.status)}</strong>
              <p>{order.branch?.name || branches[0]?.name || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thanh toán</span>
              <strong>{order.paymentMethod || "-"}</strong>
              <p>{money(order.totalAmount)} đ</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Nhân viên</span>
              <strong>{order.staff?.fullName || "-"}</strong>
              <p>{order.staff?.email || "-"}</p>
            </div>
          </div>

          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Khách hàng</span>
              <strong>{getCustomerLabel(order.customer)}</strong>
              <p>{getCustomerContact(order.customer)}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thời gian tạo</span>
              <strong>{dateTime(order.createdAt)}</strong>
              <p>Đơn được lập tại quầy</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Cập nhật gần nhất</span>
              <strong>{dateTime(order.updatedAt || order.createdAt)}</strong>
              <p>{order.promoCode ? `Mã giảm giá: ${order.promoCode}` : "Không dùng mã giảm giá"}</p>
            </div>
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

          {!canUseSupervisorViews && order.status === "COMPLETED" ? (
            <div className={styles.formActions}>
              <button type="button" onClick={() => onAfterSales(order)}>Tạo yêu cầu hậu mãi</button>
            </div>
          ) : null}
        </div>
    </Modal>
  );
}

export default function PosOrdersSection({
  canUseSupervisorViews,
  orderSearch,
  setOrderSearch,
  posSaleHistoryRows = [],
  getCustomerLabel,
  getPosOrderStatusLabel,
  money,
  dateTime,
  setSelectedOrderId,
  setSelectedCustomerId,
  setTicketForm,
  setActiveId,
  loadCustomerHistory,
  posOrders = [],
  myPosOrders = [],
  printInvoice,
  exportInvoice,
  cancelPosOrder,
  loading,
  Table,
  PaginationControls,
  selectedBranchOrder,
  getCustomerContact,
  branches = [],
}) {
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(posSaleHistoryRows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return posSaleHistoryRows.slice(start, start + pageSize);
  }, [posSaleHistoryRows, safePage]);

  async function openAfterSalesRequest(order) {
    const customerId = String(order.customer?.id || order.customerId || "");
    if (!customerId) return;
    setSelectedCustomerId(customerId);
    setTicketForm((current) => ({
      ...current,
      customerId,
      posOrderId: String(order.id),
      orderId: "",
      orderItemId: "",
      productId: "",
      reason: "",
    }));
    await loadCustomerHistory(customerId);
    setActiveId("warranty");
  }

  function openOrderDetail(orderId) {
    setSelectedOrderId(String(orderId));
  }

  function closeOrderDetail() {
    setSelectedOrderId("");
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{canUseSupervisorViews ? "Toàn bộ đơn tại quầy của chi nhánh" : "Đơn do tôi tạo"}</h2>
            <p>{canUseSupervisorViews ? "Quản lý toàn bộ đơn POS của chi nhánh, duyệt hủy đơn khi vượt quyền nhân viên và xem chi tiết từng đơn." : "Theo dõi đơn tại quầy, xem chi tiết, in hóa đơn và hủy đơn chưa thanh toán."}</p>
          </div>
        </div>
        <div className={styles.posOrderToolbar}>
          <div className={styles.posSearchBox}>
            <Search size={17} strokeWidth={2} />
            <input
              value={orderSearch}
              onChange={(event) => {
                setOrderSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo mã đơn, khách hàng hoặc SKU"
            />
          </div>
        </div>
        <Table
          rows={pagedRows}
          columns={[
            {
              key: "orderId",
              label: "Mã đơn",
              render: (row) => (
                <div className={styles.tableMainCell}>
                  <strong>#{row.orderId || row.id}</strong>
                  <span>{dateTime(row.createdAt)}</span>
                </div>
              ),
            },
            { key: "customerName", label: "Khách hàng", render: (row) => row.customerName || getCustomerLabel(row.customer) },
            { key: "itemsSummary", label: "Sản phẩm", render: (row) => row.itemsSummary || (row.items || []).slice(0, 2).map((item) => item.product?.name || "-").join(", ") },
            { key: "staff", label: "Nhân viên", render: (row) => row.staff?.fullName || "-" },
            { key: "totalQuantity", label: "SL", render: (row) => row.totalQuantity || (row.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0) },
            { key: "paymentMethod", label: "Thanh toán" },
            { key: "status", label: "Trạng thái", render: (row) => getPosOrderStatusLabel(row.status) },
            { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
            {
              key: "timestamps",
              label: "Thời gian",
              render: (row) => (
                <div className={styles.tableMainCell}>
                  <span>Tạo: {dateTime(row.createdAt)}</span>
                  <span>Cập nhật: {dateTime(row.updatedAt || row.createdAt)}</span>
                </div>
              ),
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" aria-label="In hóa đơn" title="In hóa đơn" onClick={() => printInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><Printer size={14} strokeWidth={2} /></button>
                  <button type="button" aria-label="Xuất hóa đơn" title="Xuất hóa đơn" onClick={() => exportInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><FileText size={14} strokeWidth={2} /></button>
                  {["PENDING_PAYMENT", "PAID"].includes(row.status) ? <button type="button" onClick={() => cancelPosOrder(row.orderId || row.id)} disabled={loading}>Hủy</button> : null}
                  <ViewDetailsButton label={`Xem chi tiết đơn #${row.orderId || row.id}`} onClick={() => openOrderDetail(row.orderId || row.id)} />
                </div>
              ),
            },
          ]}
          emptyText={canUseSupervisorViews ? "Chưa có đơn POS nào trong chi nhánh." : "Chưa có đơn POS nào do bạn tạo."}
        />
        <PaginationControls
          page={safePage}
          totalPages={totalPages}
          totalItems={posSaleHistoryRows.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>

      {selectedBranchOrder ? (
        <PosOrderDetailsModal
          order={selectedBranchOrder}
          canUseSupervisorViews={canUseSupervisorViews}
          getCustomerContact={getCustomerContact}
          getCustomerLabel={getCustomerLabel}
          getPosOrderStatusLabel={getPosOrderStatusLabel}
          money={money}
          dateTime={dateTime}
          branches={branches}
          onAfterSales={openAfterSalesRequest}
          onClose={closeOrderDetail}
        />
      ) : null}
    </section>
  );
}
