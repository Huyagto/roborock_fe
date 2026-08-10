import { formatDateTime, formatNumber } from "@/shared/lib/formatters";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import styles from "../styles/WorkflowCaseDetail.module.css";

const EVENT_LABELS = {
  TECHNICAL_HANDOVER: "Technical bàn giao thiết bị",
  WAREHOUSE_RECEIVED: "Warehouse tiếp nhận thiết bị",
  SENT_TO_EXTERNAL_REPAIR: "Gửi đơn vị sửa chữa",
  RETURNED_FROM_EXTERNAL_REPAIR: "Nhận lại từ đơn vị sửa chữa",
  DELIVERED_TO_CUSTOMER: "Bàn giao cho khách hàng",
  WARRANTY_REPLACED_OUT: "Thu hồi máy cũ",
  WARRANTY_REPLACEMENT_ISSUED: "Xuất máy thay thế",
};

const DUPLICATED_WORKFLOW_EVENTS = new Set(["CASE_CREATED", "STATUS_CHANGED"]);

function eventLabel(eventType) {
  return EVENT_LABELS[eventType] || String(eventType || "Sự kiện sửa chữa").replaceAll("_", " ");
}

export default function DeviceServiceHistory({ productSerial }) {
  const history = (Array.isArray(productSerial?.serviceHistory) ? productSerial.serviceHistory : [])
    .filter((item) => !DUPLICATED_WORKFLOW_EVENTS.has(item.eventType));
  if (!productSerial?.serialNumber) return null;

  return (
    <section className={styles.deviceHistory} aria-labelledby="device-service-history-title">
      <header className={styles.deviceHistoryHeader}>
        <div>
          <h3 id="device-service-history-title">Lịch sử sửa chữa thiết bị</h3>
          <p>Chỉ hiển thị các lần bàn giao, sửa chữa hoặc thay thế thiết bị.</p>
        </div>
        <div className={styles.deviceIdentity}>
          <span>Mã thiết bị</span>
          <strong>{productSerial.serialNumber}</strong>
          <small>{history.length} sự kiện</small>
        </div>
      </header>

      {history.length ? (
        <div className={styles.deviceHistoryList} role="list">
          {history.map((item) => (
            <article className={styles.deviceHistoryRow} key={String(item.id)} role="listitem">
              <time dateTime={item.occurredAt || undefined}>{formatDateTime(item.occurredAt)}</time>
              <div className={styles.deviceEvent}>
                <div className={styles.deviceEventHeading}>
                  <strong>{eventLabel(item.eventType)}</strong>
                  {item.status ? <span>{getWorkflowStatusLabel(item.status)}</span> : null}
                </div>
                <p>{item.description || "Không có ghi chú chi tiết."}</p>
              </div>
              <div className={styles.deviceEventMeta}>
                <span>Đơn vị <strong>{item.serviceProvider || "Nội bộ"}</strong></span>
                {item.performedBy ? <span>Thao tác <strong>#{item.performedBy}</strong></span> : null}
                {item.repairCost != null ? <span>Chi phí <strong>{formatNumber(item.repairCost)} đ</strong></span> : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.deviceHistoryEmpty}>
          Thiết bị chưa có lần sửa chữa hoặc thay thế nào.
        </div>
      )}
    </section>
  );
}