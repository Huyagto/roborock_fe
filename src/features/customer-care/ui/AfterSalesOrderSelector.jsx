import Image from "next/image";

import { formatNumber } from "@/shared/lib/formatters";
import styles from "@/features/customer-care/styles/CustomerCare.module.css";

export function SelectedOrderSummary({ order, dateTime, money }) {
  if (!order) return null;
  const values = [
    ["Mã đơn", `#${order.id}`],
    ["Trạng thái", order.status || "-"],
    ["Ngày mua", dateTime(order.createdAt)],
    ["Chi nhánh", order.branch?.name || "-"],
    ["Tổng tiền", money ? money(order.totalAmount) : formatNumber(order.totalAmount)],
  ];
  return (
    <div className={`${styles.fullSpan} ${styles.posTicketOrderCard}`}>
      {values.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </div>
  );
}

function OrderItems({ order, radioName, selectedItemId, onSelectItem, money }) {
  if (!order?.items?.length) return null;
  return (
    <div className={`${styles.fullSpan} ${styles.posTicketItemList}`}>
      {order.items.map((item) => {
        const product = item.product || {};
        const imageUrl = product.thumbnail || product.images?.[0]?.imageUrl || "";
        return (
          <label key={item.id} className={styles.posTicketProductRow}>
            <input type="radio" name={radioName} checked={String(selectedItemId) === String(item.id)} onChange={() => onSelectItem(item)} />
            <span className={styles.posTicketProductMedia}>
              {imageUrl ? <Image src={imageUrl} alt={product.name || ""} width={56} height={56} unoptimized /> : <em>Không có ảnh</em>}
            </span>
            <span><strong>{product.name || "-"}</strong><small>{product.sku || "-"}</small></span>
            <span>SL: {item.quantity}</span>
            <span>{money ? money(item.price) : formatNumber(item.price)}</span>
          </label>
        );
      })}
    </div>
  );
}

export default function AfterSalesOrderSelector({
  lookup, onLookupChange, lookupLabel, lookupPlaceholder, selectLabel, emptyOption,
  orders, selectedOrderId, selectedOrder, disabled, onSelectOrder, children,
  dateTime, money, radioName, selectedItemId, onSelectItem, emptyText,
}) {
  return (
    <>
      <div className={`${styles.fullSpan} ${styles.ticketCompactRow}`}>
        <label>{lookupLabel}<input value={lookup} onChange={(event) => onLookupChange(event.target.value)} placeholder={lookupPlaceholder} /></label>
        <label>
          {selectLabel}
          <select value={selectedOrderId || ""} disabled={disabled} onChange={(event) => onSelectOrder(event.target.value)}>
            <option value="">{emptyOption}</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                #{order.id} - {dateTime(order.createdAt)} - {money ? money(order.totalAmount) : formatNumber(order.totalAmount)}
              </option>
            ))}
          </select>
        </label>
        {children}
      </div>
      <SelectedOrderSummary order={selectedOrder} dateTime={dateTime} money={money} />
      <OrderItems order={selectedOrder} radioName={radioName} selectedItemId={selectedItemId} onSelectItem={onSelectItem} money={money} />
      {lookup.trim() && !orders.length ? <div className={styles.emptyBox}>{emptyText}</div> : null}
    </>
  );
}
