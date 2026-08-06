import { getOnlineOrderStatusLabel } from "@/shared/lib/operationalStatusLabels";
import {
  getOutboundOrderPricing,
  parseOrderShippingAddress,
} from "@/features/inventory/logic/outboundOrderPresentation";
import { getOrderPaymentSummary } from "@/features/orders/logic/utils/orderPayment";
import styles from "@/features/inventory/styles/OutboundQueueSection.module.css";

function DetailValue({ label, value, secondary = "" }) {
  return (
    <div className={styles.detailValue}>
      <span>{label}</span>
      <strong>{value || "-"}</strong>
      {secondary ? <small>{secondary}</small> : null}
    </div>
  );
}

export default function OnlinePickRequestDetails({
  order,
  money,
  dateTime,
  normalizeVietnameseText,
}) {
  const customer = order?.customer || {};
  const customerProfile = customer.profiles?.[0] || {};
  const shipping = parseOrderShippingAddress(order?.shippingAddress);
  const pricing = getOutboundOrderPricing(order);
  const paymentSummary = getOrderPaymentSummary(order);
  const items = Array.isArray(order?.items) ? order.items : [];
  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item?.quantity || 0),
    0,
  );
  const cleanText = (value, fallback = "-") =>
    normalizeVietnameseText?.(value)
    || String(value || "").trim()
    || fallback;
  const formatMoney = (value) => money(value) + " đ";
  const recipientName = shipping.name || customer.fullName || "Khách lẻ";
  const recipientPhone =
    shipping.phone || customer.phone || customerProfile.phone || "-";
  const deliveryAddress =
    shipping.address || customer.address || customerProfile.address || "-";
  const note = cleanText(order.note, "");

  return (
    <div className={styles.detailRoot}>
      <section className={styles.summaryGrid} aria-label="Tổng quan đơn hàng">
        <DetailValue
          label="Mã đơn"
          value={order.code || "#" + order.id}
          secondary={dateTime(order.createdAt)}
        />
        <DetailValue
          label="Trạng thái"
          value={getOnlineOrderStatusLabel(order.status)}
          secondary={totalQuantity + " sản phẩm cần lấy"}
        />
        <DetailValue
          label="Chi nhánh"
          value={cleanText(order.branch?.name, "Chưa gắn chi nhánh")}
        />
        <DetailValue
          label="Tổng thanh toán"
          value={formatMoney(pricing.total)}
          secondary={paymentSummary.paymentMethodLabel}
        />
      </section>

      <section className={styles.recipientSection}>
        <header className={styles.sectionHeader}>
          <h3>Thông tin giao hàng</h3>
        </header>
        <div className={styles.recipientGrid}>
          <DetailValue label="Người nhận" value={cleanText(recipientName)} />
          <DetailValue label="Số điện thoại" value={recipientPhone} />
          <DetailValue
            label="Địa chỉ"
            value={cleanText(deliveryAddress)}
          />
        </div>
      </section>

      <div className={styles.contentGrid}>
        <section className={styles.productsSection}>
          <header className={styles.sectionHeader}>
            <div>
              <h3>Sản phẩm cần lấy</h3>
              <p>{items.length} mặt hàng, tổng số lượng {totalQuantity}.</p>
            </div>
          </header>
          {items.length ? (
            <div className={styles.productTable}>
              <div className={styles.productTableHeader} aria-hidden="true">
                <span>Sản phẩm</span>
                <span>Số lượng</span>
              </div>
              {items.map((item, index) => (
                <div
                  className={styles.productRow}
                  key={item.id || String(order.id) + "-" + index}
                >
                  <div className={styles.productIdentity}>
                    <strong>
                      {cleanText(
                        item.product?.name,
                        "Sản phẩm " + (index + 1),
                      )}
                    </strong>
                    <span>SKU: {item.product?.sku || "-"}</span>
                  </div>
                  <strong className={styles.productQuantity}>
                    {Number(item.quantity || 0)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.emptyText}>
              Đơn này chưa có sản phẩm để xuất kho.
            </p>
          )}
        </section>

        <aside className={styles.sidebar}>
          <section className={styles.sidebarSection}>
            <header className={styles.sectionHeader}>
              <h3>Thanh toán</h3>
            </header>
            <div className={styles.metaRows}>
              <div>
                <span>Hình thức</span>
                <strong>{paymentSummary.paymentMethodLabel}</strong>
              </div>
              <div>
                <span>Trạng thái</span>
                <strong>{paymentSummary.paymentStatusLabel}</strong>
              </div>
              {paymentSummary.isCod ? (
                <>
                  <div>
                    <span>Tổng đơn hàng</span>
                    <strong>{formatMoney(pricing.total)}</strong>
                  </div>
                  <div>
                    <span>Cọc qua</span>
                    <strong>{paymentSummary.depositProviderLabel}</strong>
                  </div>
                  <div className={styles.depositPaid}>
                    <span>Khách đã cọc</span>
                    <strong>{formatMoney(paymentSummary.paidDepositAmount)}</strong>
                  </div>
                  <div className={`${styles.paymentTotal} ${styles.codAmountDue}`}>
                    <span>Còn phải thu khi giao</span>
                    <strong>{formatMoney(paymentSummary.amountOutstanding)}</strong>
                  </div>
                </>
              ) : (
                <div className={styles.paymentTotal}>
                  <span>Tổng đơn hàng</span>
                  <strong>{formatMoney(pricing.total)}</strong>
                </div>
              )}
            </div>
          </section>

          {note ? (
            <section className={styles.sidebarSection}>
              <header className={styles.sectionHeader}>
                <h3>Ghi chú</h3>
              </header>
              <p className={styles.noteText}>{note}</p>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
