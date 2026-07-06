import { Eye, FileText, Printer, Search } from "lucide-react";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function PosOrdersSection({
  canUseSupervisorViews,
  orderSearch,
  setOrderSearch,
  posOrderRows,
  getCustomerLabel,
  getPosOrderStatusLabel,
  money,
  dateTime,
  setSelectedOrderId,
  posOrders,
  myPosOrders,
  printInvoice,
  exportInvoice,
  cancelPosOrder,
  loading,
  Table,
  selectedBranchOrder,
  getCustomerContact,
  branches,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>{canUseSupervisorViews ? "Toàn bộ đơn tại quầy của chi nhánh" : "Đơn do tôi tạo"}</h2>
            <p>{canUseSupervisorViews ? "Quản lý toàn bộ đơn POS của chi nhánh, duyệt hủy đơn khi vượt quyền nhân viên và xem doanh thu theo ca." : "Theo dõi đơn tại quầy, xem chi tiết, in hóa đơn và hủy đơn chưa thanh toán."}</p>
          </div>
        </div>
        <div className={styles.posOrderToolbar}>
          <div className={styles.posSearchBox}>
            <Search size={17} strokeWidth={2} />
            <input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} placeholder="Tìm theo mã đơn, khách hàng hoặc SKU" />
          </div>
        </div>
        <Table
          rows={posOrderRows}
          columns={[
            { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId || row.id}` },
            { key: "customerName", label: "Khách hàng", render: (row) => row.customerName || getCustomerLabel(row.customer) },
            { key: "itemsSummary", label: "Sản phẩm", render: (row) => row.itemsSummary || (row.items || []).slice(0, 2).map((item) => item.product?.name || "-").join(", ") },
            { key: "staff", label: "Nhân viên", render: (row) => row.staff?.fullName || "-" },
            { key: "totalQuantity", label: "SL", render: (row) => row.totalQuantity || (row.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0) },
            { key: "paymentMethod", label: "Thanh toán" },
            { key: "status", label: "Trạng thái", render: (row) => getPosOrderStatusLabel(row.status) },
            { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => setSelectedOrderId(String(row.orderId || row.id))}><Eye size={14} strokeWidth={2} /></button>
                  <button type="button" onClick={() => printInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><Printer size={14} strokeWidth={2} /></button>
                  <button type="button" onClick={() => exportInvoice((canUseSupervisorViews ? posOrders : myPosOrders).find((item) => Number(item.id) === Number(row.orderId || row.id)))}><FileText size={14} strokeWidth={2} /></button>
                  {["PENDING_PAYMENT", "PAID"].includes(row.status) ? <button type="button" onClick={() => cancelPosOrder(row.orderId || row.id)} disabled={loading}>Hủy</button> : null}
                </div>
              ),
            },
          ]}
          emptyText={canUseSupervisorViews ? "Chưa có đơn POS nào trong chi nhánh." : "Chưa có đơn POS nào do bạn tạo."}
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
              <button type="button" onClick={() => printInvoice(selectedBranchOrder)}><Printer size={14} strokeWidth={2} /></button>
              <button type="button" onClick={() => exportInvoice(selectedBranchOrder)}><FileText size={14} strokeWidth={2} /></button>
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

