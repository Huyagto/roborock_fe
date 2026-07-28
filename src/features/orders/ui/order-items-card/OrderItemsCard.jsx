import { formatVnd, PRODUCT_IMAGE_FALLBACK } from "../../logic/utils/orderStatus";
import styles from "../../styles/order-items-card/OrderItemsCard.module.css";

export default function OrderItemsCard({ items = [] }) {
  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>SẢN PHẨM</span>
          <h2>{items.length} sản phẩm</h2>
        </div>
      </header>

      <div className={styles.list} data-scrollable={items.length > 5}>
        {items.length ? (
          items.map((item) => (
            <article className={styles.item} key={item.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image || PRODUCT_IMAGE_FALLBACK}
                alt={item.name}
                onError={(event) => {
                  event.currentTarget.src = PRODUCT_IMAGE_FALLBACK;
                }}
              />

              <div className={styles.productInfo}>
                <h3>{item.name}</h3>
                <p>{item.sku ? `SKU: ${item.sku}` : "SKU chưa cập nhật"}</p>
              </div>

              <div className={styles.metric}>
                <span>Số lượng</span>
                <strong>{item.quantity}</strong>
              </div>
              <div className={styles.metric}>
                <span>Đơn giá</span>
                <strong>{formatVnd(item.price)}</strong>
              </div>
              <div className={`${styles.metric} ${styles.lineTotal}`}>
                <span>Thành tiền</span>
                <strong>{formatVnd(item.price * item.quantity)}</strong>
              </div>
            </article>
          ))
        ) : (
          <p className={styles.emptyState}>Đơn hàng chưa có thông tin sản phẩm.</p>
        )}
      </div>
    </section>
  );
}
