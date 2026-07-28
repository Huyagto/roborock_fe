import { ClipboardPlus, Search } from "lucide-react";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";
import {
  getCustomerStatusLabel,
  getServiceTicketStatusLabel,
  ONLINE_ORDER_STATUS_OPTIONS,
} from "@/features/customer-care/logic/model/customerCarePresentation";

export default function CustomerWorkbenchSection({
  canUseServiceViews,
  canUseSupervisorViews,
  customerSearch,
  setCustomerSearch,
  filteredCustomers,
  selectedCustomerId,
  setSelectedCustomerId,
  getCustomerLabel,
  getCustomerContact,
  customers,
  filteredServiceTickets,
  Table,
  dateTime,
  money,
  getTicketTypeLabel,
  getOnlineOrderStatusLabel,
  onlineOrderStatusFilter,
  setOnlineOrderStatusFilter,
  filteredOnlineOrders,
  updateOnlineOrderStatus,
  loading,
  customerForm,
  setCustomerForm,
  startCustomerCreate,
  submitCustomerForm,
}) {
  const [posCustomerView, setPosCustomerView] = useTaskView(["list", "create"], "list");
  if (canUseServiceViews && !canUseSupervisorViews) {
    const selectedCustomer = customers.find((customer) => String(customer.id) === String(selectedCustomerId)) || filteredCustomers[0] || null;
    const customerRelatedTickets = filteredServiceTickets.filter((ticket) => String(ticket.customer?.id || ticket.customerId || "") === String(selectedCustomer?.id || ""));

    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Khách hàng online</h2>
              <p>Xem hồ sơ cơ bản, đơn gần đây và lịch sử CSKH của khách.</p>
            </div>
          </div>
          <div className={styles.posCustomerLayout}>
            <div className={styles.posCustomerList}>
              <div className={styles.posSearchBox}>
                <Search size={17} strokeWidth={2} />
                <input value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="Tìm theo tên, số điện thoại hoặc email" />
              </div>
              <div className={styles.customerCardList}>
                {filteredCustomers.map((customer) => (
                  <button
                    key={customer.id}
                    type="button"
                    className={`${styles.customerCard} ${String(selectedCustomer?.id) === String(customer.id) ? styles.customerCardActive : ""}`}
                    onClick={() => setSelectedCustomerId(String(customer.id))}
                  >
                    <strong>{getCustomerLabel(customer)}</strong>
                    <span>{getCustomerContact(customer)}</span>
                    <small>{customer.orders?.length || 0} đơn gần đây</small>
                  </button>
                ))}
              </div>
            </div>
            <section className={styles.customerFormPanel}>
              {selectedCustomer ? (
                <>
                  <div className={styles.orderDetailGrid}>
                    <div className={styles.orderDetailBlock}>
                      <span>Khách hàng</span>
                      <strong>{getCustomerLabel(selectedCustomer)}</strong>
                      <p>{getCustomerContact(selectedCustomer)}</p>
                    </div>
                    <div className={styles.orderDetailBlock}>
                      <span>Trạng thái</span>
                      <strong>{getCustomerStatusLabel(selectedCustomer.status || "ACTIVE")}</strong>
                      <p>{dateTime(selectedCustomer.createdAt)}</p>
                    </div>
                    <div className={styles.orderDetailBlock}>
                      <span>Phiếu CSKH</span>
                      <strong>{customerRelatedTickets.length}</strong>
                      <p>Gồm hỗ trợ đơn, đổi trả, bảo hành</p>
                    </div>
                  </div>
                  <Table
                    rows={selectedCustomer.orders || []}
                    columns={[
                      { key: "id", label: "Đơn", render: (row) => `#${row.id}` },
                      { key: "status", label: "Trạng thái", render: (row) => getOnlineOrderStatusLabel(row.status) },
                      { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
                      { key: "createdAt", label: "Ngày tạo", render: (row) => dateTime(row.createdAt) },
                    ]}
                    emptyText="Khách chưa có đơn online gần đây."
                  />
                  <Table
                    rows={customerRelatedTickets}
                    columns={[
                      { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
                      { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
                      { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
                      { key: "subject", label: "Tiêu đề" },
                      { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
                    ]}
                    emptyText="Chưa có lịch sử chăm sóc cho khách này."
                  />
                </>
              ) : (
                <div className={styles.emptyBox}>Chọn một khách hàng để xem hồ sơ.</div>
              )}
            </section>
          </div>
        </section>
      </section>
    );
  }

  if (canUseSupervisorViews) {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Toàn bộ đơn online của chi nhánh</h2>
              <p>Xem số đơn theo trạng thái, duyệt hủy đơn vượt quyền nhân viên và theo dõi tiến độ xử lý.</p>
            </div>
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
              { key: "id", label: "Mã", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách hàng", render: (row) => row.customer?.fullName || row.customer?.email || "-" },
              { key: "status", label: "Trạng thái", render: (row) => getOnlineOrderStatusLabel(row.status) },
              { key: "assignedStaff", label: "Phụ trách", render: (row) => row.assignedStaff?.fullName || "-" },
              { key: "totalAmount", label: "Tổng tiền", render: (row) => money(row.totalAmount) },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              {
                key: "actions",
                label: "Thao tác",
                render: (row) => (
                  <div className={styles.inlineActions}>
                    {row.status === "PENDING_CONFIRMATION" ? (
                      <button type="button" onClick={() => updateOnlineOrderStatus(row.id, "CONFIRMED")} disabled={loading}>Xác nhận</button>
                    ) : null}
                    {["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY_TO_SHIP", "SHIPPING"].includes(row.status) ? (
                      <button type="button" onClick={() => updateOnlineOrderStatus(row.id, "CANCELLED")} disabled={loading}>Duyệt hủy</button>
                    ) : null}
                  </div>
                ),
              },
            ]}
            emptyText="Chưa có đơn online trong chi nhánh."
          />
        </section>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={posCustomerView}
        ariaLabel="Chức năng khách hàng tại quầy"
        items={[
          { id: "list", label: `Danh sách khách hàng (${filteredCustomers.length})` },
          { id: "create", label: "Tạo khách hàng" },
        ]}
        onSelect={setPosCustomerView}
      />
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Khách hàng tại quầy</h2>
            <p>Chọn khách cho đơn và tạo nhanh khách hàng POS mới. Nhân viên POS không chỉnh sửa hồ sơ tại đây.</p>
          </div>
        </div>
        <div className={styles.posCustomerLayout}>
          {posCustomerView === "list" ? <div className={styles.posCustomerList}>
            <div className={styles.posSearchBox}>
              <Search size={17} strokeWidth={2} />
              <input
                value={customerSearch}
                onChange={(event) => setCustomerSearch(event.target.value)}
                placeholder="Tìm khách theo tên, số điện thoại hoặc email"
              />
            </div>
            <div className={styles.customerCardList}>
              {filteredCustomers.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  className={`${styles.customerCard} ${String(selectedCustomerId) === String(customer.id) ? styles.customerCardActive : ""}`}
                  onClick={() => setSelectedCustomerId(String(customer.id))}
                >
                  <strong>{getCustomerLabel(customer)}</strong>
                  <span>{getCustomerContact(customer)}</span>
                  <small>{customer.loyaltyTier || getCustomerStatusLabel(customer.status) || "Khách lẻ / walk-in"}</small>
                </button>
              ))}
              {!filteredCustomers.length ? <div className={styles.emptyBox}>Chưa tìm thấy khách hàng phù hợp.</div> : null}
            </div>
          </div> : null}

          {posCustomerView === "create" ? <section className={styles.customerFormPanel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tạo khách hàng POS mới</h2>
                <p>Chỉ dùng để tạo nhanh khách hàng mới cho đơn POS đang thao tác.</p>
              </div>
              <div className={styles.inlineActions}>
                <button type="button" onClick={startCustomerCreate}>
                  <ClipboardPlus size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label>
                Họ tên
                <input value={customerForm.fullName} onChange={(event) => setCustomerForm((current) => ({ ...current, fullName: event.target.value }))} />
              </label>
              <label>
                Số điện thoại
                <input value={customerForm.phone} onChange={(event) => setCustomerForm((current) => ({ ...current, phone: event.target.value }))} />
              </label>
              <label>
                Email
                <input value={customerForm.email} onChange={(event) => setCustomerForm((current) => ({ ...current, email: event.target.value }))} />
              </label>
              <label>
                Hạng khách
                <input value={customerForm.loyaltyTier} onChange={(event) => setCustomerForm((current) => ({ ...current, loyaltyTier: event.target.value }))} placeholder="Member / VIP / Walk-in" />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú
                <textarea value={customerForm.note} onChange={(event) => setCustomerForm((current) => ({ ...current, note: event.target.value }))} />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitCustomerForm} disabled={loading}>
                  Tạo khách hàng
                </button>
              </div>
            </div>
          </section> : null}
        </div>
      </section>
    </section>
  );
}

