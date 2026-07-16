import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

export default function TransferMovementTimeline({ movements = [], dateTime }) {
  if (!movements.length) return <div className={styles.emptyBox}>Chưa có movement vật lý.</div>;
  return <div className={styles.queueItemList}>{movements.map((movement) => <article key={movement.id} className={styles.queueItemRow}><strong>{movement.type === "DISPATCH" ? "Xuất kho" : "Nhận kho"} · {dateTime(movement.createdAt)}</strong><span>Người thao tác #{movement.actorId}</span>{(movement.items || []).map((item) => <span key={item.id}>{item.product?.name}: {item.quantity} · hỏng {item.damagedQuantity || 0} · thiếu {item.missingQuantity || 0}</span>)}{movement.note ? <span>{movement.note}</span> : null}</article>)}</div>;
}
