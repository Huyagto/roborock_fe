import styles from "./OrderDetailsCard.module.css";

function formatVnd(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")}đ`;
}

const PAYMENT_METHOD_LABELS = {
  COD: "Thanh toán khi nhận hàng (COD)",
};

export default function OrderDetailsCard({ items, paymentMethod, totalAmount }) {
  const paymentLabel = PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod || "-";

  return (
    <div className={styles.orderDetails}>
      <h2 className={styles.title}>Chi tiết đơn hàng</h2>

      <div className={styles.itemsList}>
        {items.length ? (
          items.map((item) => (
            <div key={item.id} className={styles.item}>
              <div className={styles.itemImageWrapper}>
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={styles.itemImage} src={item.image} alt={item.name} />
                ) : null}
              </div>
              <div className={styles.itemInfo}>
                <h3 className={styles.itemName}>{item.name}</h3>
                <p className={styles.itemMeta}>
                  Số lượng: {String(item.qty).padStart(2, "0")}
                  {item.variant ? ` — ${item.variant}` : ""}
                </p>
              </div>
              <div className={styles.itemPrice}>{formatVnd(item.price)}</div>
            </div>
          ))
        ) : (
          <p className={styles.emptyState}>Không tìm thấy sản phẩm trong đơn hàng.</p>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.paymentInfo}>
          <span className={styles.paymentLabel}>Hình thức thanh toán</span>
          <span className={styles.paymentValue}>{paymentLabel}</span>
        </div>
        <div className={styles.totalInfo}>
          <span className={styles.totalLabel}>Tổng thanh toán</span>
          <span className={styles.totalValue}>{formatVnd(totalAmount)}</span>
        </div>
      </div>
    </div>
  );
}
