import { useEffect, useState } from "react";

import { getTicket } from "../../logic/api/supportGateway";
import {
  statusLabel,
  typeLabel,
  warrantyLabel,
} from "../../logic/customerSupportLabels";
import Modal from "@/shared/ui/overlay/Modal";
import { formatSupportDate } from "../../logic/support-page/utils/supportPageUtils";
import styles from "../../styles/support-page/SupportPage.module.css";

export default function SupportTicketDetailModal({ reference, onClose }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getTicket(reference)
      .then((data) => active && setItem(data))
      .catch(
        (cause) =>
          active && setError(cause.message || "Không thể tải chi tiết."),
      );
    return () => {
      active = false;
    };
  }, [reference]);

  return (
    <Modal
      open
      onClose={onClose}
      title={item?.subject || item?.reason || "Chi tiết yêu cầu"}
      className={styles.modal}
    >
      {!item && !error ? (
        <div className={styles.modalLoading}>Đang tải chi tiết...</div>
      ) : null}
      {error ? <div className={styles.errorBox}>{error}</div> : null}
      {item ? (
        <>
          <header className={styles.modalHeader}>
            <span>{item.code}</span>
            <h3>{item.subject || item.reason}</h3>
            <div className={styles.badges}>
              <b>{typeLabel(item.type)}</b>
              <b>{statusLabel(item.status)}</b>
              {item.warrantyStatus ? (
                <b>{warrantyLabel(item.warrantyStatus)}</b>
              ) : null}
            </div>
          </header>
          <div className={styles.detailGrid}>
            <p>
              <strong>Sản phẩm</strong>
              {item.product?.name || "—"}
              <small>{item.product?.sku}</small>
            </p>
            <p>
              <strong>Chi nhánh</strong>
              {item.branch?.name || "—"}
            </p>
            <p>
              <strong>Mã đơn</strong>
              {item.order?.code || item.posOrder?.code || "—"}
            </p>
            <p>
              <strong>Mã thiết bị</strong>
              {item.actualSerialNumber ||
                item.serialNumber ||
                item.faultyProduct?.serialNumber ||
                "—"}
            </p>
            <p>
              <strong>Ngày giao</strong>
              {formatSupportDate(
                item.order?.deliveredAt || item.posOrder?.completedAt,
              )}
            </p>
            <p>
              <strong>Thời hạn bảo hành</strong>
              {formatSupportDate(item.warrantyStartDate)} –{" "}
              {formatSupportDate(item.warrantyEndDate)}
            </p>
            <p>
              <strong>Nhân viên dịch vụ</strong>
              {item.assignedService?.fullName || "Chưa phân công"}
            </p>
            <p>
              <strong>Kỹ thuật viên</strong>
              {item.assignedTech?.fullName || "Chưa phân công"}
            </p>
          </div>
          <div className={styles.detailText}>
            <strong>Nội dung yêu cầu</strong>
            <p>{item.message || item.reason}</p>
            {item.resolution || item.resolutionNote ? (
              <>
                <strong>Kết quả xử lý</strong>
                <p>{item.resolution || item.resolutionNote}</p>
              </>
            ) : null}
          </div>
          {item.evidence?.length || item.attachments?.length ? (
            <div className={styles.evidence}>
              <strong>Minh chứng</strong>
              <div>
                {[...(item.evidence || []), ...(item.attachments || [])].map(
                  (file) => (
                    <a
                      key={`${file.id}-${file.url || file.publicPath}`}
                      href={file.url || file.cloudinaryUrl || file.publicPath}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Xem tệp #{file.id}
                    </a>
                  ),
                )}
              </div>
            </div>
          ) : null}
          <div className={styles.timeline}>
            <h3>Tiến trình xử lý</h3>
            {(item.timeline || []).length ? (
              item.timeline.map((event) => (
                <div key={event.id}>
                  <i />
                  <p>
                    <strong>{statusLabel(event.toStatus)}</strong>
                    <span>
                      {formatSupportDate(event.createdAt, true)}
                      {event.actor?.fullName
                        ? ` · ${event.actor.fullName}`
                        : ""}
                    </span>
                    {event.note ? <small>{event.note}</small> : null}
                  </p>
                </div>
              ))
            ) : (
              <p>Chưa có cập nhật trạng thái.</p>
            )}
          </div>
        </>
      ) : null}
    </Modal>
  );
}
