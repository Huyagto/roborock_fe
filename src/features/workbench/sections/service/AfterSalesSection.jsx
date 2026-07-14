import { useMemo, useState } from "react";
import Image from "next/image";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import useTaskView from "@/features/workbench/hooks/useTaskView";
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
}) {
  const [warrantyView, setWarrantyView] = useTaskView(["intake", "tracking"], "intake");
  const [supervisorView, setSupervisorView] = useTaskView(["approvals", "faulty"], "approvals");
  const [orderLookup, setOrderLookup] = useState("");
  const normalizedOrderLookup = orderLookup.trim().toLowerCase();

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
                <h2>Tạo yêu cầu đổi trả / bảo hành</h2>
                <p>Gắn trực tiếp yêu cầu hậu mãi vào đơn online đang phụ trách.</p>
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
                  Tìm đơn theo mã
                  <input
                    value={orderLookup}
                    onChange={(event) => setOrderLookup(event.target.value)}
                    placeholder="Nhập mã đơn hoặc tên khách hàng"
                  />
                </label>
                <label>
                  Chọn đơn online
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
                    <option value="">Chọn đơn online</option>
                    {filteredCustomerOnlineOrderOptions.map((order) => (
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
              <AfterSalesIntakeFields
                form={ticketForm}
                setForm={setTicketForm}
                maxQuantity={selectedOnlineTicketOrder?.items?.find((item) => String(item.id) === String(ticketForm.orderItemId))?.quantity || 1}
              />
              <label className={styles.fullSpan}>
                Lý do
                <textarea value={ticketForm.reason} onChange={(event) => setTicketForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Mô tả tình trạng đơn, sản phẩm hoặc yêu cầu của khách" />
              </label>
              <label className={styles.fullSpan}>
                Ghi chú thêm
                <textarea value={ticketForm.note} onChange={(event) => setTicketForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ví dụ: khách muốn gọi lại trước 17h, đổi model tương đương..." />
              </label>
              <div className={styles.formActions}>
                <button type="button" onClick={submitCustomerTicket} disabled={loading}>Tạo yêu cầu</button>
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
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Lịch sử chăm sóc khách hàng</h2>
              <p>Theo dõi các phiếu hỗ trợ, đổi trả và bảo hành phát sinh từ đơn online.</p>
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
          <Table
            rows={filteredServiceTickets}
            columns={[
              { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách hàng", render: (row) => getCustomerLabel(row.customer) },
              { key: "order", label: "Đơn online", render: (row) => row.order?.id ? `#${row.order.id}` : "-" },
              { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
              { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
              { key: "subject", label: "Tiêu đề", render: renderTicketSubject },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
            ]}
            emptyText="Chưa có phiếu CSKH nào."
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
          ariaLabel="Chức năng hậu mãi chi nhánh"
          items={[
            { id: "approvals", label: `Duyệt hậu mãi (${returnWarrantyRows.length})` },
            { id: "faulty", label: `Kho hàng lỗi (${faultyProducts.length})` },
          ]}
          onSelect={setSupervisorView}
        />

        {supervisorView === "approvals" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Duyệt đổi trả / bảo hành cấp chi nhánh</h2>
              <p>Xử lý các ticket hậu mãi, quyết định escalate kỹ thuật hoặc đóng case tại chi nhánh.</p>
            </div>
          </div>
          <Table
            rows={returnWarrantyRows}
            columns={[
              { key: "id", label: "Phiếu", render: (row) => `#${row.id}` },
              { key: "customer", label: "Khách", render: (row) => getCustomerLabel(row.customer) },
              { key: "type", label: "Loại", render: (row) => getTicketTypeLabel(row.type) },
              { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
              { key: "subject", label: "Tiêu đề", render: renderTicketSubject },
              { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
              {
                key: "actions",
                label: "Thao tác",
                render: (row) => (
                  <div className={styles.inlineActions}>
                    {["OPEN", "SERVICE_REVIEWING", "WAITING_CUSTOMER", "TECH_REVIEWING", "ESCALATED_TO_TECH"].includes(row.status) ? (
                      <button type="button" onClick={() => updateCustomerTicketStatusAction(row.id, "RESOLVED", `Đã duyệt xử lý ticket #${row.id}.`)} disabled={loading}>
                        Duyệt
                      </button>
                    ) : null}
                    {["OPEN", "SERVICE_REVIEWING", "WAITING_CUSTOMER", "TECH_REVIEWING", "ESCALATED_TO_TECH"].includes(row.status) ? (
                      <button type="button" onClick={() => updateCustomerTicketStatusAction(row.id, "CANCELLED", `Đã từ chối ticket #${row.id}.`)} disabled={loading}>
                        Từ chối
                      </button>
                    ) : null}
                  </div>
                ),
              },
            ]}
            emptyText="Chưa có ticket đổi trả / bảo hành cần supervisor duyệt."
          />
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
      </section>
    );
  }

  return null;
}

