import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import WorkflowCaseDetail from "@/features/workbench/sections/workflows/WorkflowCaseDetail";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import { getWorkflowStatusLabel } from "@/features/workbench/domain/statusLabels";
import { normalizeWorkbenchData } from "@/features/workbench/utils/workbenchShared";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { filterOrdersByLookup, getServiceTicketStatusLabel, SERVICE_TICKET_STATUS_OPTIONS } from "./serviceSectionShared";
import AfterSalesIntakeFields from "./AfterSalesIntakeFields";

const COMPLETED_ONLINE_ORDER_STATUSES = new Set(["DELIVERED"]);

function getAiConfidenceLabel(ticket) {
  const raw = Number(ticket?.metadata?.aiConfidence);
  if (!Number.isFinite(raw)) return "";
  return `AI confidence: ${Math.round(raw * 100)}%`;
}

function renderTicketSubject(ticket) {
  const badges = [];

  if (String(ticket?.source || "").toUpperCase().startsWith("AI_ASSISTANT")) {
    badges.push("AI tạo");
  }

  const confidenceLabel = getAiConfidenceLabel(ticket);
  if (confidenceLabel) {
    badges.push(confidenceLabel);
  }

  if (ticket?.metadata?.aiSuggestedDepartment === "TECHNICAL_STAFF") {
    badges.push("Gợi ý: chuyển kỹ thuật");
  }

  return (
    <div style={{ display: "grid", gap: 6 }}>
      <span>{ticket?.subject || "-"}</span>
      {badges.length ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {badges.map((badge) => (
            <span
              key={badge}
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 24,
                padding: "0 10px",
                borderRadius: 999,
                background: "#f3f4f6",
                color: "#111827",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {badge}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function AfterSalesSection({
  activeId,
  can,
  canUseServiceViews,
  canUseSupervisorViews,
  ticketForm,
  setTicketForm,
  setSelectedOrderId,
  selectedCustomerId,
  setSelectedCustomerId,
  customers,
  filteredCustomers,
  selectedCustomerHistory,
  loadingCustomerHistory,
  loadCustomerHistory,
  onlineOrders,
  syncServiceOrderForm,
  getCustomerLabel,
  submitCustomerTicket,
  loading,
  returnWarrantyRows,
  Table,
  getTicketTypeLabel,
  dateTime,
  money,
  filteredServiceTickets,
  ticketStatusFilter,
  setTicketStatusFilter,
  updateCustomerTicketStatusAction,
  faultyProducts,
  setMessage,
}) {
  const [warrantyView, setWarrantyView] = useTaskView(["intake", "tracking"], "intake");
  const [supervisorView, setSupervisorView] = useTaskView(["approvals", "externalRepairs", "faulty"], "approvals");
  const [orderLookup, setOrderLookup] = useState("");
  const [selectedComplaintId, setSelectedComplaintId] = useState("");
  const [complaintResolution, setComplaintResolution] = useState("");
  const [warrantyApprovalRows, setWarrantyApprovalRows] = useState([]);
  const [selectedWarrantyApproval, setSelectedWarrantyApproval] = useState(null);
  const [warrantyApprovalsLoading, setWarrantyApprovalsLoading] = useState(false);
  const [warrantyApprovalsError, setWarrantyApprovalsError] = useState("");
  const normalizedOrderLookup = orderLookup.trim().toLowerCase();

  async function loadWarrantyApprovals() {
    setWarrantyApprovalsLoading(true);
    setWarrantyApprovalsError("");
    try {
      const rows = normalizeWorkbenchData(await workbenchApi.listAfterSalesCases() || []);
      setWarrantyApprovalRows(rows.filter((row) => String(row.status || "").toUpperCase() === "WAITING_REPLACEMENT_APPROVAL"));
    } catch (error) {
      setWarrantyApprovalsError(error?.message || "Không thể tải danh sách bảo hành chờ duyệt.");
    } finally {
      setWarrantyApprovalsLoading(false);
    }
  }

  useEffect(() => {
    if (activeId !== "tickets" || !canUseSupervisorViews) return;
    const timer = window.setTimeout(() => void loadWarrantyApprovals(), 0);
    return () => window.clearTimeout(timer);
  }, [activeId, canUseSupervisorViews]);

  useEffect(() => {
    if (!selectedComplaintId) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") setSelectedComplaintId("");
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedComplaintId]);

  const selectedServiceCustomerId = ticketForm.customerId || selectedCustomerId || "";
  const filteredCustomerOnlineOrderOptions = useMemo(() => {
    const scopedOrders = selectedServiceCustomerId
      ? onlineOrders.filter((order) => (
        String(order.customer?.id || order.customerId || "") === String(selectedServiceCustomerId)
        && COMPLETED_ONLINE_ORDER_STATUSES.has(String(order.status || ""))
      ))
      : [];
    return filterOrdersByLookup(scopedOrders, normalizedOrderLookup, getCustomerLabel);
  }, [getCustomerLabel, normalizedOrderLookup, onlineOrders, selectedServiceCustomerId]);

  const selectedOnlineTicketOrder = useMemo(
    () => {
      if (!selectedServiceCustomerId) return null;
      return onlineOrders.find(
        (order) => String(order.id) === String(ticketForm.orderId)
          && String(order.customer?.id || order.customerId || "") === String(selectedServiceCustomerId)
          && COMPLETED_ONLINE_ORDER_STATUSES.has(String(order.status || "")),
      ) || null;
    },
    [onlineOrders, selectedServiceCustomerId, ticketForm.orderId],
  );

  const filteredPosOrderOptions = useMemo(
    () => filterOrdersByLookup(selectedCustomerHistory?.posOrders || [], normalizedOrderLookup, getCustomerLabel),
    [getCustomerLabel, normalizedOrderLookup, selectedCustomerHistory],
  );

  const selectedPosOrder = useMemo(
    () => (selectedCustomerHistory?.posOrders || []).find((order) => String(order.id) === String(ticketForm.posOrderId)) || null,
    [selectedCustomerHistory, ticketForm.posOrderId],
  );

  if (activeId === "warranty") {
    if (canUseServiceViews && !canUseSupervisorViews) {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tạo yêu cầu khiếu nại</h2>
                <p>Ghi nhận mọi phản ánh của khách hàng. Đơn hàng và sản phẩm chỉ cần chọn khi có liên quan.</p>
              </div>
            </div>
            <div className={styles.formGrid}>
              <label className={styles.fullSpan}>
                Khách hàng
                <select value={selectedServiceCustomerId} onChange={(event) => {
                  const nextCustomerId = event.target.value;
                  setSelectedCustomerId?.(nextCustomerId);
                  setTicketForm((current) => ({
                    ...current,
                    customerId: nextCustomerId,
                    orderId: "",
                    orderItemId: "",
                    productId: "",
                    reason: "",
                  }));
                }}>
                  <option value="">Chọn khách hàng</option>
                  {(filteredCustomers || customers || []).map((customer) => (
                    <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
                  ))}
                </select>
              </label>
              <div className={`${styles.fullSpan} ${styles.ticketCompactRow}`}>
                <label>
                  Tìm đơn liên quan (không bắt buộc)
                  <input
                    value={orderLookup}
                    onChange={(event) => setOrderLookup(event.target.value)}
                    placeholder="Nhập mã đơn hoặc tên khách hàng"
                  />
                </label>
                <label>
                  Đơn online liên quan (không bắt buộc)
                  <select value={ticketForm.orderId} disabled={!selectedServiceCustomerId} onChange={(event) => {
                    const nextOrderId = event.target.value;
                    const nextOrder = onlineOrders.find((order) => String(order.id) === String(nextOrderId));
                    setTicketForm((current) => ({
                      ...current,
                      customerId: String(nextOrder?.customer?.id || nextOrder?.customerId || selectedServiceCustomerId || ""),
                      orderId: nextOrderId,
                      orderItemId: "",
                      productId: "",
                    }));
                    if (nextOrder) syncServiceOrderForm(nextOrder);
                  }}>
                    <option value="">Không gắn với đơn hàng</option>
                    {filteredCustomerOnlineOrderOptions.map((order) => (
                      <option key={order.id} value={order.id}>
                        #{order.id} - {dateTime(order.createdAt)} - {money ? money(order.totalAmount) : Number(order.totalAmount || 0).toLocaleString("vi-VN")}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {selectedOnlineTicketOrder ? (
                <div className={`${styles.fullSpan} ${styles.posTicketOrderCard}`}>
                  <div>
                    <span>Mã đơn</span>
                    <strong>#{selectedOnlineTicketOrder.id}</strong>
                  </div>
                  <div>
                    <span>Trạng thái</span>
                    <strong>{selectedOnlineTicketOrder.status || "-"}</strong>
                  </div>
                  <div>
                    <span>Ngày mua</span>
                    <strong>{dateTime(selectedOnlineTicketOrder.createdAt)}</strong>
                  </div>
                  <div>
                    <span>Chi nhánh</span>
                    <strong>{selectedOnlineTicketOrder.branch?.name || "-"}</strong>
                  </div>
                  <div>
                    <span>Tổng tiền</span>
                    <strong>{money ? money(selectedOnlineTicketOrder.totalAmount) : Number(selectedOnlineTicketOrder.totalAmount || 0).toLocaleString("vi-VN")}</strong>
                  </div>
                </div>
              ) : null}
              {selectedOnlineTicketOrder?.items?.length ? (
                <div className={`${styles.fullSpan} ${styles.posTicketItemList}`}>
                  {selectedOnlineTicketOrder.items.map((item) => {
                    const product = item.product || {};
                    const imageUrl = product.thumbnail || product.images?.[0]?.imageUrl || "";
                    const checked = String(ticketForm.orderItemId) === String(item.id);
                    return (
                      <label key={item.id} className={styles.posTicketProductRow}>
                        <input
                          type="radio"
                          name="onlineTicketProduct"
                          checked={checked}
                          onChange={() => setTicketForm((current) => ({
                            ...current,
                            orderItemId: String(item.id),
                            productId: String(item.productId || product.id || ""),
                          }))}
                        />
                        <span className={styles.posTicketProductMedia}>
                          {imageUrl ? <Image src={imageUrl} alt={product.name || ""} width={56} height={56} unoptimized /> : <em>Không có ảnh</em>}
                        </span>
                        <span>
                          <strong>{product.name || "-"}</strong>
                          <small>{product.sku || "-"}</small>
                        </span>
                        <span>SL: {item.quantity}</span>
                        <span>{money ? money(item.price) : Number(item.price || 0).toLocaleString("vi-VN")}</span>
                      </label>
                    );
                  })}
                </div>
              ) : null}
              <label className={styles.fullSpan}>
                Nội dung khiếu nại
                <textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, type: "COMPLAINT", reason: event.target.value }))} placeholder="Mô tả vấn đề khách hàng đang gặp phải và mong muốn được hỗ trợ" />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú thêm
                <textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách muốn được gọi lại trước 17h hoặc cần phản hồi qua email..." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu khiếu nại</button>
              </div>
            </div>
            {selectedServiceCustomerId && normalizedOrderLookup && !filteredCustomerOnlineOrderOptions.length ? <div className={styles.emptyBox}>Không tìm thấy đơn online phù hợp.</div> : null}
          </section>

        </section>
      );
    }

    return (
      <section className={styles.stack}>
        <WorkbenchSubnav
          activeId={warrantyView}
          ariaLabel="Chức năng đổi trả và bảo hành"
          items={[
            { id: "intake", label: "Tiếp nhận yêu cầu" },
            { id: "tracking", label: `Theo dõi yêu cầu (${returnWarrantyRows.length})` },
          ]}
          onSelect={setWarrantyView}
        />

        {warrantyView === "intake" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Đổi trả và bảo hành</h2>
              <p>Tạo yêu cầu sau bán hàng từ các đơn do bạn đã lập tại quầy.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label className={styles.fullSpan}>
              Khách hàng
              <select value={ticketForm.customerId || selectedCustomerId || ""} onChange={async (event) => {
                const nextCustomerId = event.target.value;
                setSelectedCustomerId?.(nextCustomerId);
                setTicketForm((current) => ({
                  ...current,
                  customerId: nextCustomerId,
                  posOrderId: "",
                  orderItemId: "",
                  productId: "",
                  reason: "",
                }));
                await loadCustomerHistory?.(nextCustomerId);
              }}>
                <option value="">Chọn khách hàng</option>
                {(filteredCustomers || customers || []).map((customer) => (
                  <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
                ))}
              </select>
            </label>
            <div className={`${styles.fullSpan} ${styles.ticketCompactRow}`}>
              <label>
                Tìm đơn theo mã
                <input
                  value={orderLookup}
                  onChange={(event) => setOrderLookup(event.target.value)}
                  placeholder="Nhập mã đơn POS hoặc tên khách hàng"
                />
              </label>
              <label>
                Chọn đơn
                <select value={ticketForm.posOrderId || ""} disabled={!ticketForm.customerId || loadingCustomerHistory} onChange={(event) => {
                  const nextOrderId = event.target.value;
                  setTicketForm((current) => ({ ...current, posOrderId: nextOrderId, orderItemId: "", productId: "" }));
                  if (setSelectedOrderId) setSelectedOrderId(String(nextOrderId || ""));
                }}>
                  <option value="">Chọn đơn bán tại quầy</option>
                  {filteredPosOrderOptions.map((order) => (
                    <option key={order.id} value={order.id}>
                      #{order.id} - {dateTime(order.createdAt)} - {money ? money(order.totalAmount) : Number(order.totalAmount || 0).toLocaleString("vi-VN")}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Loại yêu cầu
                <select value={ticketForm.type} onChange={(event) => setTicketForm((current) => ({ ...current, type: event.target.value }))}>
                  <option value="RETURN">Trả hàng / hoàn tiền ngoại lệ</option>
                  <option value="EXCHANGE">Đổi mới trong 15 ngày</option>
                  <option value="WARRANTY">Bảo hành</option>
                </select>
              </label>
            </div>
            {selectedPosOrder ? (
              <div className={`${styles.fullSpan} ${styles.posTicketOrderCard}`}>
                <div>
                  <span>Mã đơn</span>
                  <strong>#{selectedPosOrder.id}</strong>
                </div>
                <div>
                  <span>Trạng thái</span>
                  <strong>{selectedPosOrder.status || "-"}</strong>
                </div>
                <div>
                  <span>Ngày mua</span>
                  <strong>{dateTime(selectedPosOrder.createdAt)}</strong>
                </div>
                <div>
                  <span>Chi nhánh</span>
                  <strong>{selectedPosOrder.branch?.name || "-"}</strong>
                </div>
                <div>
                  <span>Tổng tiền</span>
                  <strong>{money ? money(selectedPosOrder.totalAmount) : Number(selectedPosOrder.totalAmount || 0).toLocaleString("vi-VN")}</strong>
                </div>
              </div>
            ) : null}
            {selectedPosOrder?.items?.length ? (
              <div className={`${styles.fullSpan} ${styles.posTicketItemList}`}>
                {selectedPosOrder.items.map((item) => {
                  const product = item.product || {};
                  const imageUrl = product.thumbnail || product.images?.[0]?.imageUrl || "";
                  const checked = String(ticketForm.orderItemId) === String(item.id);
                  return (
                    <label key={item.id} className={styles.posTicketProductRow}>
                      <input
                        type="radio"
                        name="posTicketProduct"
                        checked={checked}
                        onChange={() => setTicketForm((current) => ({
                          ...current,
                          orderItemId: String(item.id),
                          productId: String(item.productId || product.id || ""),
                        }))}
                      />
                      <span className={styles.posTicketProductMedia}>
                        {imageUrl ? <Image src={imageUrl} alt={product.name || ""} width={56} height={56} unoptimized /> : <em>Không có ảnh</em>}
                      </span>
                      <span>
                        <strong>{product.name || "-"}</strong>
                        <small>{product.sku || "-"}</small>
                      </span>
                      <span>SL: {item.quantity}</span>
                      <span>{money ? money(item.price) : Number(item.price || 0).toLocaleString("vi-VN")}</span>
                    </label>
                  );
                })}
              </div>
            ) : null}
            <AfterSalesIntakeFields
              form={ticketForm}
              setForm={setTicketForm}
              maxQuantity={selectedPosOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId))?.quantity || 1}
            />
            <label className={styles.fullSpan}>
              Lý do
              <textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Mô tả lỗi, tình trạng máy hoặc mong muốn đổi trả của khách" />
            </label>
            <label className={styles.fullSpan}>
              Ghi chú thêm
              <textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách mang đủ phụ kiện, cần gọi lại trước 18h..." />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu</button>
            </div>
          </div>
          {normalizedOrderLookup && !filteredPosOrderOptions.length ? <div className={styles.emptyBox}>Không tìm thấy đơn POS phù hợp.</div> : null}
        </section> : null}

        {warrantyView === "tracking" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Trạng thái yêu cầu</h2>
              <p>Theo dõi tất cả hồ sơ đổi trả và bảo hành bạn đã tiếp nhận.</p>
            </div>
          </div>
          <Table
            rows={returnWarrantyRows}
            columns={[
              { key: "id", label: "Mã", render: (row) => `#${row.id}` },
              { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
              { key: "order", label: "Đơn", render: (row) => `#${row.order?.id || row.posOrder?.id || row.orderId || row.posOrderId || "-"}` },
              { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
              { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
              { key: "reason", label: "Nội dung", render: renderTicketSubject },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
            ]}
            emptyText="Chưa có yêu cầu đổi trả hoặc bảo hành."
          />
        </section> : null}
      </section>
    );
  }

  if (activeId === "tickets" && canUseServiceViews && !canUseSupervisorViews) {
    const selectedComplaint = filteredServiceTickets.find((ticket) => String(ticket.id) === String(selectedComplaintId)) || null;
    const runComplaintAction = async (status, message) => {
      await updateCustomerTicketStatusAction(selectedComplaint.id, status, message, complaintResolution);
      if (["RESOLVED", "CLOSED", "CANCELLED"].includes(status)) setComplaintResolution("");
    };
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Danh sách khiếu nại</h2>
              <p>Theo dõi các khiếu nại khách hàng gửi đến Customer Service.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Trạng thái phiếu
              <select value={ticketStatusFilter} onChange={(event) => setTicketStatusFilter(event.target.value)}>
                <option value="">Tất cả trạng thái</option>
                {SERVICE_TICKET_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{getServiceTicketStatusLabel(status)}</option>
                ))}
              </select>
            </label>
          </div>
          {selectedComplaint ? (
            <div className={styles.auditLogModalOverlay} onClick={() => setSelectedComplaintId("")} role="presentation">
            <section
              className={`${styles.auditLogModal} ${styles.complaintDetail} ${styles.complaintDetailModal}`}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="complaint-detail-title"
            >
              <div className={styles.complaintDetailHeader}>
                <div>
                  <h3 id="complaint-detail-title">Khiếu nại #{selectedComplaint.id}</h3>
                  <span>{getServiceTicketStatusLabel(selectedComplaint.status)}</span>
                </div>
                <button type="button" className={styles.modalCloseButton} onClick={() => setSelectedComplaintId("")} aria-label="Đóng chi tiết khiếu nại" autoFocus>×</button>
              </div>
              <section className={styles.complaintInfoSection}>
                <h4>Thông tin khách hàng</h4>
                <dl className={styles.complaintFacts}>
                  <div><dt>Họ và tên</dt><dd>{selectedComplaint.customer?.fullName || "-"}</dd></div>
                  <div><dt>Số điện thoại</dt><dd>{selectedComplaint.customer?.phone || "-"}</dd></div>
                  <div><dt>Email</dt><dd>{selectedComplaint.customer?.email || "-"}</dd></div>
                  <div><dt>Địa chỉ</dt><dd>{selectedComplaint.customer?.address || "-"}</dd></div>
                </dl>
              </section>
              <section className={styles.complaintInfoSection}>
                <h4>Sản phẩm cần hỗ trợ và tư vấn</h4>
                <dl className={styles.complaintFacts}>
                  <div><dt>Sản phẩm</dt><dd>{selectedComplaint.product?.name || "Không liên kết sản phẩm"}</dd></div>
                  <div><dt>SKU</dt><dd>{selectedComplaint.product?.sku || "-"}</dd></div>
                  <div><dt>Loại yêu cầu</dt><dd>{getTicketTypeLabel(selectedComplaint.type)}</dd></div>
                  <div><dt>Chi nhánh tiếp nhận</dt><dd>{selectedComplaint.branch?.name || "-"}</dd></div>
                </dl>
              </section>
              {selectedComplaint.order || selectedComplaint.posOrder ? (
                <section className={styles.complaintInfoSection}>
                  <h4>Đơn hàng liên quan</h4>
                  <dl className={styles.complaintFacts}>
                    <div><dt>Mã đơn</dt><dd>{selectedComplaint.order?.code || selectedComplaint.posOrder?.code || `#${selectedComplaint.order?.id || selectedComplaint.posOrder?.id}`}</dd></div>
                    <div><dt>Nguồn đơn</dt><dd>{selectedComplaint.order ? "Đơn online" : "Đơn POS"}</dd></div>
                    <div><dt>Trạng thái</dt><dd>{selectedComplaint.order?.status || selectedComplaint.posOrder?.status || "-"}</dd></div>
                    <div><dt>Ngày tạo</dt><dd>{dateTime(selectedComplaint.order?.createdAt || selectedComplaint.posOrder?.createdAt)}</dd></div>
                    <div><dt>Thanh toán</dt><dd>{selectedComplaint.order?.paymentMethod || selectedComplaint.posOrder?.paymentMethod || "-"}</dd></div>
                    {selectedComplaint.order?.shippingAddress ? <div><dt>Địa chỉ giao hàng</dt><dd>{selectedComplaint.order.shippingAddress}</dd></div> : null}
                  </dl>
                </section>
              ) : null}
              <section className={styles.complaintInfoSection}>
                <h4>Nội dung khiếu nại</h4>
                <dl className={styles.complaintFacts}>
                  <div><dt>Tiêu đề</dt><dd>{selectedComplaint.subject || "-"}</dd></div>
                  <div><dt>Tạo lúc</dt><dd>{dateTime(selectedComplaint.createdAt)}</dd></div>
                  <div className={styles.complaintFactFull}><dt>Nội dung</dt><dd>{selectedComplaint.message || "-"}</dd></div>
                  {selectedComplaint.resolution ? <div className={styles.complaintFactFull}><dt>Kết quả xử lý</dt><dd>{selectedComplaint.resolution}</dd></div> : null}
                </dl>
              </section>
              {!['RESOLVED', 'CLOSED', 'CANCELLED'].includes(selectedComplaint.status) ? (
                <label className={styles.complaintResolutionField}>
                  Ghi chú xử lý
                  <textarea value={complaintResolution} onChange={(event) => setComplaintResolution(event.target.value)} placeholder="Ghi lại nội dung trao đổi hoặc kết quả xử lý trước khi hoàn tất" />
                </label>
              ) : null}
              <div className={styles.complaintActions}>
                {selectedComplaint.status === "OPEN" ? <button type="button" onClick={() => runComplaintAction("SERVICE_REVIEWING", `Đã tiếp nhận khiếu nại #${selectedComplaint.id}.`)} disabled={loading}>Tiếp nhận</button> : null}
                {["SERVICE_REVIEWING", "WAITING_CUSTOMER"].includes(selectedComplaint.status) ? <button type="button" onClick={() => runComplaintAction(selectedComplaint.status === "WAITING_CUSTOMER" ? "SERVICE_REVIEWING" : "WAITING_CUSTOMER", selectedComplaint.status === "WAITING_CUSTOMER" ? "Đã tiếp tục xử lý khiếu nại." : "Đã chuyển sang chờ khách hàng phản hồi.")} disabled={loading}>{selectedComplaint.status === "WAITING_CUSTOMER" ? "Tiếp tục xử lý" : "Chờ khách phản hồi"}</button> : null}
                {["SERVICE_REVIEWING", "WAITING_CUSTOMER"].includes(selectedComplaint.status) ? <button type="button" onClick={() => runComplaintAction("RESOLVED", `Đã giải quyết khiếu nại #${selectedComplaint.id}.`)} disabled={loading || !complaintResolution.trim()}>Đánh dấu đã giải quyết</button> : null}
                {selectedComplaint.status === "RESOLVED" ? <button type="button" onClick={() => runComplaintAction("CLOSED", `Đã đóng khiếu nại #${selectedComplaint.id}.`)} disabled={loading}>Đóng khiếu nại</button> : null}
              </div>
            </section>
            </div>
          ) : null}
          <Table
            rows={filteredServiceTickets}
            columns={[
              { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách hàng", render: (row) => getCustomerLabel(row.customer) },
              { key: "email", label: "Email", render: (row) => row.customer?.email || "-" },
              { key: "subject", label: "Tiêu đề", render: renderTicketSubject },
              { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
              { key: "actions", label: "Thao tác", render: (row) => <button className={styles.tableActionButton} type="button" onClick={() => { setSelectedComplaintId(String(row.id)); setComplaintResolution(row.resolution || ""); }}>{["RESOLVED", "CLOSED", "CANCELLED"].includes(row.status) ? "Xem chi tiết" : "Xem & xử lý"}</button> },
            ]}
            emptyText="Chưa có khiếu nại nào."
          />
        </section>
      </section>
    );
  }

  if (activeId === "tickets" && canUseSupervisorViews) {
    return (
      <section className={styles.stack}>
        <WorkbenchSubnav
          activeId={supervisorView}
          ariaLabel="Chức năng bảo hành chi nhánh"
          items={[
            { id: "approvals", label: `Duyệt bảo hành (${warrantyApprovalRows.length})` },
            { id: "externalRepairs", label: "Sửa ngoài bảo hành" },
            { id: "faulty", label: `Kho hàng lỗi (${faultyProducts.length})` },
          ]}
          onSelect={setSupervisorView}
        />

        {supervisorView === "approvals" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Đề xuất đổi máy từ Technical</h2>
              <p>Technical đã kiểm tra và kết luận đủ điều kiện bảo hành. Giám sát chi nhánh xem căn cứ trước khi duyệt đổi máy hoặc yêu cầu kiểm tra lại.</p>
            </div>
          </div>
          <Table
            rows={warrantyApprovalRows}
            columns={[
              { key: "id", label: "Hồ sơ", render: (row) => row.code || `#${row.id}` },
              { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
              { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || row.items?.[0]?.product?.name || "-" },
              { key: "technical", label: "Người đề xuất", render: (row) => row.assignedTech?.fullName || "Technical" },
              { key: "status", label: "Trạng thái", render: (row) => getWorkflowStatusLabel(row.status) },
              { key: "reason", label: "Kết luận kỹ thuật", render: (row) => row.inspectionResult === "WARRANTY_ELIGIBLE" ? "Có lỗi, còn bảo hành — đề xuất đổi máy" : row.inspectionResult || row.reason || "-" },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
              { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
              {
                key: "actions",
                label: "Thao tác",
                render: (row) => <button type="button" className={styles.tableActionButton} onClick={async () => {
                  setWarrantyApprovalsLoading(true);
                  try {
                    setSelectedWarrantyApproval(normalizeWorkbenchData(await workbenchApi.getAfterSalesCase(row.id)));
                  } finally {
                    setWarrantyApprovalsLoading(false);
                  }
                }}>Xem & duyệt</button>,
              },
            ]}
            emptyText="Chưa có yêu cầu bảo hành cần giám sát chi nhánh duyệt."
          />
          {warrantyApprovalsLoading ? <p className={styles.hint}>Đang tải dữ liệu bảo hành…</p> : null}
          {warrantyApprovalsError ? <p className={styles.errorBox}>{warrantyApprovalsError}</p> : null}
        </section> : null}

        {supervisorView === "faulty" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Kho hàng lỗi của chi nhánh</h2>
              <p>Theo dõi sản phẩm lỗi, trạng thái xử lý và đề xuất từ kỹ thuật.</p>
            </div>
          </div>
          <Table
            rows={faultyProducts}
            columns={[
              { key: "id", label: "Case", render: (row) => `#${row.id}` },
              { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
              { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
              { key: "quantity", label: "SL" },
              { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            ]}
            emptyText="Chưa có hàng lỗi trong chi nhánh."
          />
        </section> : null}
        {supervisorView === "externalRepairs" ? <WorkflowDomainSection domain="externalRepairs" title="Duyệt sửa chữa ngoài bảo hành" description="Xem đề nghị của Technical tại đúng chi nhánh, gửi Operations hoặc từ chối có lý do." can={can} roleName="STORE_SUPERVISOR" setMessage={setMessage} /> : null}
        {selectedWarrantyApproval ? (
          <WorkflowCaseDetail
            domain="afterSales"
            row={selectedWarrantyApproval}
            can={can}
            roleName="STORE_SUPERVISOR"
            onClose={() => setSelectedWarrantyApproval(null)}
            onSuccess={setMessage}
            onUpdated={async () => {
              setSelectedWarrantyApproval(null);
              await loadWarrantyApprovals();
            }}
          />
        ) : null}
      </section>
    );
  }

  return null;
}

