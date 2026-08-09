import { useEffect } from "react";
import {
  CheckCircle2,
  ExternalLink,
  PackageCheck,
  Save,
  Search,
  XCircle,
} from "lucide-react";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import {
  PaginationControls,
  useClientPagination,
} from "@/shared/ui/admin/AdminDataTable";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";
import {
  getOnlineOrderPaymentLabel,
  getOnlineOrderPricing,
  ONLINE_ORDER_STATUS_OPTIONS,
} from "@/features/customer-care/logic/model/customerCarePresentation";
import SupervisorOnlineOrdersView from "@/features/customer-care/ui/SupervisorOnlineOrdersView";
import CodOrderWorkflowActions from "@/features/customer-care/ui/CodOrderWorkflowActions";
import { getOrderPaymentSummary } from "@/features/orders/logic/utils/orderPayment";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";

export default function OnlineOrdersSection({
  canUseServiceViews,
  canUseSupervisorViews,
  canUseWarehouseViews,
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
  const [serviceView, setServiceView] = useTaskView(
    ["list", "details", "history"],
    "list",
    "subview",
  );
  const onlineOrderPagination = useClientPagination(filteredOnlineOrders, 8);
  const { setPage: setOnlineOrderPage } = onlineOrderPagination;
  const useSupervisorReadOnlyView =
    canUseSupervisorViews && !canUseOperationsViews && !canUseBodViews;
  const selectedOrderPricing = getOnlineOrderPricing(selectedOnlineOrder);
  const selectedOrderPayment = getOrderPaymentSummary(selectedOnlineOrder);

  useEffect(() => {
    setOnlineOrderPage(1);
  }, [onlineOrderSearch, onlineOrderStatusFilter, setOnlineOrderPage]);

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
        loading={loading}
        updateOnlineOrderStatus={updateOnlineOrderStatus}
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
            {
              id: "list",
              label: `Danh sách đơn (${filteredOnlineOrders.length})`,
            },
            { id: "details", label: "Xử lý đơn" },
            { id: "history", label: "Lịch sử đơn" },
          ]}
          onSelect={setServiceView}
        />

        {serviceView === "list" ? (
          <section className={styles.panel}>
            <div className={styles.onlineOrderToolbar}>
              <div className={styles.posSearchBox}>
                <Search size={17} strokeWidth={2} />
                <input
                  value={onlineOrderSearch}
                  onChange={(event) => setOnlineOrderSearch(event.target.value)}
                  placeholder="Tìm theo mã đơn, khách hàng, số điện thoại, SKU hoặc địa chỉ"
                />
              </div>
              <label className={styles.onlineOrderStatusFilter}>
                <select
                  aria-label="Lọc theo trạng thái đơn"
                  value={onlineOrderStatusFilter}
                  onChange={(event) =>
                    setOnlineOrderStatusFilter(event.target.value)
                  }
                >
                  <option value="">Tất cả trạng thái</option>
                  {ONLINE_ORDER_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {getOnlineOrderStatusLabel(status)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={styles.onlineOrderList}>
              {onlineOrderPagination.pagedItems.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  className={`${styles.onlineOrderCard} ${String(selectedOnlineOrderId) === String(order.id) ? styles.customerCardActive : ""}`}
                  onClick={() => selectServiceOrder(order)}
                >
                  <strong>
                    #{order.id} • {getCustomerLabel(order.customer)}
                  </strong>
                  <span>
                    {order.branch?.name || "-"} •{" "}
                    {getOnlineOrderStatusLabel(order.status)}
                  </span>
                  <small>
                    {money(getOnlineOrderPricing(order).total)} đ
                    {getOnlineOrderPaymentLabel(order)
                      ? ` • ${order.paymentMethod}: ${getOnlineOrderPaymentLabel(order)}`
                      : ""}
                    {` • ${dateTime(order.createdAt)}`}
                  </small>
                </button>
              ))}
              {!filteredOnlineOrders.length ? (
                <div className={styles.emptyBox}>
                  Chưa có đơn online phù hợp bộ lọc.
                </div>
              ) : null}
            </div>
            <PaginationControls
              {...onlineOrderPagination}
              onPageChange={setOnlineOrderPage}
            />
          </section>
        ) : null}

        {serviceView === "details" ? (
          <section className={styles.panel}>
            {selectedOnlineOrder ? (
              <div className={styles.orderDetailShell}>
                <header className={styles.orderDetailHeader}>
                  <div>
                    <span className={styles.orderDetailEyebrow}>
                      Đơn hàng online
                    </span>
                    <h2>Đơn #{selectedOnlineOrder.id}</h2>
                    <p>
                      {getCustomerLabel(selectedOnlineOrder.customer)} ·{" "}
                      {dateTime(selectedOnlineOrder.createdAt)}
                    </p>
                  </div>
                  <span className={styles.orderStatusBadge}>
                    {getOnlineOrderStatusLabel(selectedOnlineOrder.status)}
                  </span>
                </header>
                <div className={styles.orderCommerceLayout}>
                  <section
                    className={styles.orderProductsSection}
                    aria-label="Chi tiết sản phẩm trong đơn hàng"
                  >
                    <div className={styles.orderProductsHeader}>
                      <div>
                        <h3>Sản phẩm trong đơn</h3>
                        <p>{selectedOnlineOrder.items?.length || 0} mặt hàng</p>
                      </div>
                    </div>
                    <div
                      className={styles.orderProductTableHeader}
                      aria-hidden="true"
                    >
                      <span>Sản phẩm</span>
                      <span>Số lượng</span>
                      <span>Đơn giá</span>
                      <span>Thành tiền</span>
                    </div>
                    <div className={styles.orderProductsList}>
                      {(selectedOnlineOrder.items || []).map((item, index) => {
                        const quantity = Number(item.quantity || 0);
                        const price = Number(item.price || 0);
                        return (
                          <div
                            key={
                              item.id || `${selectedOnlineOrder.id}-${index}`
                            }
                            className={styles.orderProductRow}
                          >
                            <div className={styles.orderProductIdentity}>
                              <strong>
                                {item.product?.name ||
                                  `Sản phẩm #${item.productId || index + 1}`}
                              </strong>
                              <span>SKU: {item.product?.sku || "-"}</span>
                            </div>
                            <div className={styles.orderProductMetric}>
                              <span>Số lượng</span>
                              <strong>{quantity}</strong>
                            </div>
                            <div className={styles.orderProductMetric}>
                              <span>Đơn giá</span>
                              <strong>{money(price)} đ</strong>
                            </div>
                            <div
                              className={`${styles.orderProductMetric} ${styles.orderProductLineTotal}`}
                            >
                              <span>Thành tiền</span>
                              <strong>{money(price * quantity)} đ</strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                  <aside
                    className={styles.orderPricingPanel}
                    aria-label="Tóm tắt thanh toán"
                  >
                    <div className={styles.orderPricingPanelHeader}>
                      <span>Thanh toán</span>
                      <h3>Tóm tắt đơn hàng</h3>
                    </div>
                    <div className={styles.orderPricingSummary}>
                      <div>
                        <span>Tiền sản phẩm</span>
                        <strong>
                          {money(selectedOrderPricing.subtotal)} đ
                        </strong>
                      </div>
                      <div>
                        <span>VAT</span>
                        <strong>{money(selectedOrderPricing.vat)} đ</strong>
                      </div>
                      <div>
                        <span>Phí vận chuyển</span>
                        <strong>
                          {money(selectedOrderPricing.shippingFee)} đ
                        </strong>
                      </div>
                      <div className={styles.orderPricingTotal}>
                        <span>Tổng thanh toán</span>
                        <strong>{money(selectedOrderPricing.total)} đ</strong>
                      </div>
                    </div>
                    <div className={styles.orderPaymentSettlement}>
                      <div className={styles.orderPaymentMethodLine}>
                        <span>Hình thức</span>
                        <strong>{selectedOrderPayment.paymentMethodLabel}</strong>
                      </div>
                      <div className={styles.orderPaymentAmounts}>
                        <div>
                          <span>
                            {selectedOrderPayment.isCod
                              ? "Khách đã cọc"
                              : "Đã thanh toán"}
                          </span>
                          <strong>
                            {money(
                              selectedOrderPayment.isCod
                                ? selectedOrderPayment.paidDepositAmount
                                : selectedOrderPayment.paidAmount,
                            )} đ
                          </strong>
                        </div>
                        <div className={styles.orderPaymentAmountDue}>
                          <span>
                            {selectedOrderPayment.isCod
                              ? "Cần thu khi giao"
                              : "Còn phải thu"}
                          </span>
                          <strong>
                            {money(selectedOrderPayment.amountOutstanding)} đ
                          </strong>
                        </div>
                      </div>
                      <p className={styles.orderPaymentNote}>
                        {selectedOrderPayment.isCod
                          ? `${selectedOrderPayment.depositStatusLabel} · Cọc qua ${selectedOrderPayment.depositProviderLabel}`
                          : selectedOrderPayment.paymentStatusLabel}
                      </p>
                    </div>
                  </aside>
                </div>
                <div className={styles.orderDetailGrid}>
                  <div className={styles.orderDetailBlock}>
                    <span>Chi nhánh xử lý</span>
                    <strong>{selectedOnlineOrder.branch?.name || "-"}</strong>
                  </div>
                  <div className={styles.orderDetailBlock}>
                    <span>Vận chuyển</span>
                    <strong>
                      {selectedOnlineOrder.shippingOrderCode ||
                        "Chưa tạo vận đơn"}
                    </strong>
                    <p>
                      {selectedOnlineOrder.shippingProvider ||
                        "Chưa có đơn vị vận chuyển"}
                    </p>
                    {selectedOnlineOrder.status === "SHIPPING" &&
                    selectedOnlineOrder.trackingUrl ? (
                      <a
                        href={selectedOnlineOrder.trackingUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={13} /> Theo dõi vận đơn
                      </a>
                    ) : null}
                  </div>
                </div>
                {selectedOnlineOrder.outboundEvidenceUrl ? (
                  <InventoryEvidenceInput
                    allowUpload={false}
                    label="Ảnh minh chứng Warehouse đã xuất hàng"
                    existingEvidence={[
                      selectedOnlineOrder.outboundEvidenceUrl,
                    ]}
                  />
                ) : null}
                <section className={styles.orderCustomerSection}>
                  <header>
                    <h3>Thông tin khách hàng</h3>
                  </header>
                  <div className={`${styles.formGrid} ${styles.orderEditForm}`}>
                    <label>
                      Tên khách
                      <input
                        value={serviceOrderForm.customerName}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            customerName: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Số điện thoại
                      <input
                        value={serviceOrderForm.customerPhone}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            customerPhone: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Email
                      <input
                        value={serviceOrderForm.customerEmail}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            customerEmail: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label>
                      Chi nhánh xử lý
                      <select
                        value={serviceOrderForm.branchId}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            branchId: event.target.value,
                          }))
                        }
                      >
                        {branches.map((branch) => (
                          <option key={branch.id} value={branch.id}>
                            {branch.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={styles.fullSpan}>
                      Địa chỉ giao hàng
                      <textarea
                        value={serviceOrderForm.shippingAddressLine}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            shippingAddressLine: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <label className={styles.fullSpan}>
                      Ghi chú nội bộ
                      <textarea
                        value={serviceOrderForm.note}
                        onChange={(event) =>
                          setServiceOrderForm((current) => ({
                            ...current,
                            note: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <div
                      className={`${styles.formActions} ${styles.orderSaveAction}`}
                    >
                      <button
                        type="button"
                        onClick={submitOnlineOrderUpdate}
                        disabled={loading}
                      >
                        <Save size={14} /> Lưu thông tin
                      </button>
                    </div>
                  </div>
                </section>
                <footer className={styles.orderWorkflowFooter}>
                  <div>
                    <strong>Thao tác đơn hàng</strong>
                    <span>
                      {getOnlineOrderStatusLabel(selectedOnlineOrder.status)}
                    </span>
                  </div>
                  <div className={styles.orderWorkflowButtons}>
                    {selectedOnlineOrder.status !== "SHIPPING" ? (
                      <CodOrderWorkflowActions
                        order={selectedOnlineOrder}
                        mode="service"
                        loading={loading}
                        money={money}
                        onUpdate={updateOnlineOrderStatus}
                      />
                    ) : null}
                    {[
                      "PENDING_CONFIRMATION",
                      "CONFIRMED",
                      "PREPARING",
                      "READY_TO_SHIP",
                      "SHIPPING",
                    ].includes(selectedOnlineOrder.status) ? (
                      <button
                        type="button"
                        className={styles.orderCancelButton}
                        onClick={() =>
                          updateOnlineOrderStatus(
                            selectedOnlineOrder.id,
                            "CANCELLED",
                          )
                        }
                        disabled={loading}
                      >
                        <XCircle size={14} /> Hủy đơn
                      </button>
                    ) : null}
                    {selectedOnlineOrder.status === "PENDING_CONFIRMATION" ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateOnlineOrderStatus(
                            selectedOnlineOrder.id,
                            "CONFIRMED",
                          )
                        }
                        disabled={loading}
                      >
                        <CheckCircle2 size={14} /> Xác nhận đơn
                      </button>
                    ) : null}
                    {selectedOnlineOrder.status === "CONFIRMED" ? (
                      <button
                        type="button"
                        onClick={() =>
                          requestWarehouseForOnlineOrder(selectedOnlineOrder.id)
                        }
                        disabled={loading}
                      >
                        <PackageCheck size={14} /> Chuyển sang kho
                      </button>
                    ) : null}
                  </div>
                </footer>
              </div>
            ) : (
              <div className={styles.emptyBox}>
                Chọn một đơn trong “Danh sách đơn” để xử lý.
              </div>
            )}
          </section>
        ) : null}

        {serviceView === "history" ? (
          <section className={styles.panel}>
            <h2 className={styles.compactPanelTitle}>
              Lịch sử đơn
              {selectedOnlineOrder ? ` #${selectedOnlineOrder.id}` : ""}
            </h2>
            {selectedOnlineOrder ? (
              <>
                <Table
                  rows={selectedOnlineOrderHistory}
                  columns={[
                    {
                      key: "id",
                      label: "Phiếu",
                      render: (row) => `#${row.id}`,
                    },
                    {
                      key: "type",
                      label: "Loại",
                      render: (row) => getTicketTypeLabel(row.type),
                    },
                    { key: "status", label: "Trạng thái" },
                    { key: "subject", label: "Nội dung" },
                    {
                      key: "updatedAt",
                      label: "Cập nhật",
                      render: (row) => dateTime(row.updatedAt || row.createdAt),
                    },
                  ]}
                  emptyText="Chưa có lịch sử chăm sóc nào cho đơn này."
                />
                <Table
                  rows={selectedOnlineOrder.statusHistories || []}
                  columns={[
                    {
                      key: "newStatus",
                      label: "Trạng thái mới",
                      render: (row) => getOnlineOrderStatusLabel(row.newStatus),
                    },
                    {
                      key: "oldStatus",
                      label: "Từ trạng thái",
                      render: (row) =>
                        row.oldStatus
                          ? getOnlineOrderStatusLabel(row.oldStatus)
                          : "Khởi tạo",
                    },
                    {
                      key: "changer",
                      label: "Người cập nhật",
                      render: (row) => row.changer?.fullName || "-",
                    },
                    {
                      key: "changedAt",
                      label: "Thời gian",
                      render: (row) => dateTime(row.changedAt),
                    },
                  ]}
                  emptyText="Chưa có lịch sử trạng thái giao hàng."
                />
              </>
            ) : (
              <div className={styles.emptyBox}>
                Chọn một đơn trong “Danh sách đơn” để xem lịch sử.
              </div>
            )}
          </section>
        ) : null}
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <Table
          rows={onlineOrders}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "customer",
              label: "Khách hàng",
              render: (row) =>
                row.customer?.fullName || row.customer?.email || "-",
            },
            {
              key: "branch",
              label: "Chi nhánh",
              render: (row) => row.branch?.name || "-",
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => getOnlineOrderStatusLabel(row.status),
            },
            {
              key: "totalAmount",
              label: "Tổng tiền",
              render: (row) => money(row.totalAmount),
            },
            {
              key: "payment",
              label: "Thanh toán",
              render: (row) =>
                getOnlineOrderPaymentLabel(row) || row.paymentMethod || "-",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {canUseWarehouseViews ? (
                    <CodOrderWorkflowActions order={row} mode="warehouse" loading={loading} money={money} onUpdate={updateOnlineOrderStatus} />
                  ) : row.status === "CONFIRMED" ? (
                    <button
                      type="button"
                      onClick={() => requestWarehouseForOnlineOrder(row.id)}
                      disabled={loading}
                    >
                      Yêu cầu kho lấy hàng
                    </button>
                  ) : (
                    "-"
                  )}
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
