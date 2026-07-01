import { formatVnd } from "../../utils/orderStatus";
import styles from "./OrderItemsCard.module.css";

function TagIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M3.5 1.5H2C1.72386 1.5 1.5 1.72386 1.5 2V3.5C1.5 3.77614 1.72386 4 2 4H3.5C3.77614 4 4 3.77614 4 3.5V2C4 1.72386 3.77614 1.5 3.5 1.5Z"
        stroke="#6B7280"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 1.5H8.5C8.22386 1.5 8 1.72386 8 2V3.5C8 3.77614 8.22386 4 8.5 4H10C10.2761 4 10.5 3.77614 10.5 3.5V2C10.5 1.72386 10.2761 1.5 10 1.5Z"
        stroke="#6B7280"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 8H2C1.72386 8 1.5 8.22386 1.5 8.5V10C1.5 10.2761 1.72386 10.5 2 10.5H3.5C3.77614 10.5 4 10.2761 4 10V8.5C4 8.22386 3.77614 8 3.5 8Z"
        stroke="#6B7280"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 8H9C8.73478 8 8.48043 8.10536 8.29289 8.29289C8.10536 8.48043 8 8.73478 8 9V10.5M10.5 10.5V10.505M6 3.5V5C6 5.26522 5.89464 5.51957 5.70711 5.70711C5.51957 5.89464 5.26522 6 5 6H3.5M1.5 6H1.505M6 1.5H6.005M6 8V8.005M8 6H8.5M10.5 6V6.005M6 10.5V10"
        stroke="#6B7280"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 6.49998C10 8.99998 8.25 10.25 6.17 10.975C6.06108 11.0119 5.94277 11.0101 5.835 10.97C3.75 10.25 2 8.99998 2 6.49998V2.99998C2 2.86737 2.05268 2.7402 2.14645 2.64643C2.24021 2.55266 2.36739 2.49998 2.5 2.49998C3.5 2.49998 4.75 1.89998 5.62 1.13998C5.72593 1.04948 5.86068 0.999756 6 0.999756C6.13932 0.999756 6.27407 1.04948 6.38 1.13998C7.255 1.90498 8.5 2.49998 9.5 2.49998C9.63261 2.49998 9.75979 2.55266 9.85355 2.64643C9.94732 2.7402 10 2.86737 10 2.99998V6.49998Z"
        stroke="#6B7280"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4.5 6L5.5 7L7.5 5" stroke="#6B7280" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function OrderItemsCard({ items }) {
  return (
    <div className={styles.itemsCard}>
      <div className={styles.header}>
        <h3 className={styles.title}>Sản phẩm trong đơn ({items.length})</h3>
      </div>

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
                <div className={styles.itemTopRow}>
                  <h4 className={styles.itemName}>{item.name}</h4>
                  <span className={styles.itemPrice}>{formatVnd(item.price)}</span>
                </div>

                {item.serial ? (
                  <div className={styles.itemMetaRow}>
                    <TagIcon />
                    <span>Số serial: {item.serial}</span>
                  </div>
                ) : null}

                {item.warranty ? (
                  <div className={styles.itemMetaRow}>
                    <ShieldIcon />
                    <span>Bảo hành: {item.warranty}</span>
                  </div>
                ) : null}

                {item.variant ? <p className={styles.itemVariant}>{item.variant}</p> : null}

                <p className={styles.itemQty}>Số lượng: {item.qty}</p>
              </div>
            </div>
          ))
        ) : (
          <p className={styles.emptyState}>Không tìm thấy sản phẩm trong đơn hàng.</p>
        )}
      </div>
    </div>
  );
}
