import { useMemo, useState } from "react";
import { Eye, FileText, Printer, Search } from "lucide-react";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function PosOrdersSection({
  canUseSupervisorViews,
  orderSearch,
  setOrderSearch,
  posOrderRows = [],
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
  const totalPages = Math.max(1, Math.ceil(posOrderRows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return posOrderRows.slice(start, start + pageSize);
  }, [posOrderRows, safePage]);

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
                  <button type="button" aria-label="Xem chi tiết đơn" title="Xem chi tiết" onClick={() => setSelectedOrderId(String(row.orderId || row.id))}><Eye size={14} strokeWidth={2} /></button>
                  <button type="button" aria-label="In hóa đơn" title="In hóa đơn" onClick={() => printInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><Printer size={14} strokeWidth={2} /></button>
                  <button type="button" aria-label="Xuất hóa đơn" title="Xuất hóa đơn" onClick={() => exportInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><FileText size={14} strokeWidth={2} /></button>
                  {["PENDING_PAYMENT", "PAID"].includes(row.status) ? <button type="button" onClick={() => cancelPosOrder(row.orderId || row.id)} disabled={loading}>Hủy</button> : null}
                </div>
              ),
            },
          ]}
          emptyText={canUseSupervisorViews ? "Chưa có đơn POS nào trong chi nhánh." : "Chưa có đơn POS nào do bạn tạo."}
        />
        <PaginationControls
          page={safePage}
          totalPages={totalPages}
          totalItems={posOrderRows.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>

      {selectedBranchOrder ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Chi tiết đơn #{selectedBranchOrder.id}</h2>
              <p>{getCustomerLabel(selectedBranchOrder.customer)} • {getPosOrderStatusLabel(selectedBranchOrder.status)}</p>
            </div>
            <div className={styles.inlineActions}>
              {selectedBranchOrder.status === "COMPLETED" ? (
                <button type="button" onClick={() => openAfterSalesRequest(selectedBranchOrder)}>
                  Tạo yêu cầu hậu mãi
                </button>
              ) : null}
              <button type="button" aria-label="In hóa đơn" title="In hóa đơn" onClick={() => printInvoice(selectedBranchOrder)}><Printer size={14} strokeWidth={2} /></button>
              <button type="button" aria-label="Xuất hóa đơn" title="Xuất hóa đơn" onClick={() => exportInvoice(selectedBranchOrder)}><FileText size={14} strokeWidth={2} /></button>
            </div>
          </div>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Khách hàng</span>
              <strong>{getCustomerLabel(selectedBranchOrder.customer)}</strong>
              <p>{getCustomerContact(selectedBranchOrder.customer)}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thanh toán</span>
              <strong>{selectedBranchOrder.paymentMethod || "-"}</strong>
              <p>{selectedBranchOrder.promoCode ? `Mã giảm giá: ${selectedBranchOrder.promoCode}` : "Không dùng mã giảm giá"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Chi nhánh</span>
              <strong>{selectedBranchOrder.branch?.name || branches[0]?.name || "-"}</strong>
              <p>{dateTime(selectedBranchOrder.createdAt)}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thời gian tạo</span>
              <strong>{dateTime(selectedBranchOrder.createdAt)}</strong>
              <p>Ngày giờ lập đơn tại quầy</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Cập nhật lúc</span>
              <strong>{dateTime(selectedBranchOrder.updatedAt || selectedBranchOrder.createdAt)}</strong>
              <p>Lần thay đổi trạng thái gần nhất</p>
            </div>
          </div>
          <div className={styles.orderItemsList}>
            {(selectedBranchOrder.items || []).map((item, index) => (
              <div key={item.id || `${selectedBranchOrder.id}-${index}`} className={styles.orderItemRow}>
                <div>
                  <strong>{item.product?.name || "-"}</strong>
                  <span>{item.product?.sku || "-"}</span>
                </div>
                <b>{item.quantity} x {money(item.price)} đ</b>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
