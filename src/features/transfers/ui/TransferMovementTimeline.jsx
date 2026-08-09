import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

export default function TransferMovementTimeline({ movements = [], dateTime }) {
  if (!movements.length) return <div className={styles.emptyBox}>Chưa có movement vật lý.</div>;
  return (
    <div className={styles.listCards}>
      {movements.map((movement) => (
        <article key={movement.id} className={styles.ticketCard}>
          <div className={styles.ticketTop}>
            <strong>
              {movement.type === "DISPATCH" ? "Xuất kho" : "Nhận kho"} ·{" "}
              {dateTime(movement.createdAt)}
            </strong>
            <span>Người thao tác #{movement.actorId}</span>
          </div>
          <div className={styles.queueItemList}>
            {(movement.items || []).map((item) => (
              <div className={styles.queueItemRow} key={item.id}>
                <strong>{item.product?.name || "Sản phẩm"}</strong>
                <span>Số lượng: {item.quantity}</span>
                <span>
                  Hỏng: {item.damagedQuantity || 0} · Thiếu:{" "}
                  {item.missingQuantity || 0}
                </span>
              </div>
            ))}
          </div>
          {movement.note ? <p>{movement.note}</p> : null}
          {movement.evidenceUrl ? (
            <InventoryEvidenceInput
              allowUpload={false}
              label={
                movement.type === "DISPATCH"
                  ? "Ảnh minh chứng xuất kho"
                  : "Ảnh minh chứng nhận kho"
              }
              existingEvidence={[movement.evidenceUrl]}
            />
          ) : null}
        </article>
      ))}
    </div>
  );
}
