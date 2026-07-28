import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  statusLabel,
  typeLabel,
  warrantyLabel,
} from "../../logic/customerSupportLabels";
import { formatSupportDate } from "../../logic/support-page/utils/supportPageUtils";
import styles from "../../styles/support-page/SupportPage.module.css";
import tableStyles from "../../styles/support-page/SupportPageTable.module.css";

export default function SupportTicketTable({
  data,
  isWarranty,
  loading,
  onOpenDetail,
  onPageChange,
  page,
  pageEnd,
  pageStart,
}) {
  return (
    <div className={styles.tablePanel}>
      <div className={styles.tableScroll}>
        <table className={`${styles.requestTable} ${tableStyles.requestTable}`}>
          <thead>
            <tr>
              <th className={tableStyles.codeColumn}>Mã phiếu</th>
              {!isWarranty ? <th className={tableStyles.typeColumn}>Loại hỗ trợ</th> : null}
              <th className={tableStyles.subjectColumn}>Nội dung / Sản phẩm</th>
              <th className={tableStyles.statusColumn}>Trạng thái</th>
              {isWarranty ? <th className={tableStyles.warrantyColumn}>Thời hạn bảo hành</th> : null}
              <th className={tableStyles.dateColumn}>Ngày tạo</th>
              <th className={tableStyles.dateColumn}>Cập nhật</th>
              <th className={tableStyles.actionColumn} aria-label="Thao tác" />
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }, (_, index) => (
                  <tr key={index} className={styles.skeletonRow}>
                    {Array.from(
                      { length: 7 },
                      (__, cell) => (
                        <td key={cell}>
                          <span />
                        </td>
                      ),
                    )}
                  </tr>
                ))
              : null}
            {!loading
              ? data.items?.map((item) => (
                  <tr key={item.reference}>
                    <td>
                      <strong className={`${styles.ticketCode} ${tableStyles.ticketCode}`}>
                        {item.code}
                      </strong>
                    </td>
                    {!isWarranty ? <td>{typeLabel(item.type)}</td> : null}
                    <td>
                      <div className={`${styles.subjectCell} ${tableStyles.compactCell}`}>
                        <strong>{item.subject || item.reason}</strong>
                        <span>
                          {item.product?.name ||
                            item.order?.code ||
                            item.posOrder?.code ||
                            "Không liên kết sản phẩm"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${tableStyles.statusBadge}`}>
                        {statusLabel(item.status)}
                      </span>
                    </td>
                    {isWarranty ? (
                      <td>
                        <div className={`${styles.warrantyCell} ${tableStyles.compactCell}`}>
                          <strong>
                            {warrantyLabel(item.warrantyStatus)}
                          </strong>
                          <span>{formatSupportDate(item.warrantyEndDate)}</span>
                        </div>
                      </td>
                    ) : null}
                    <td>{formatSupportDate(item.createdAt, true)}</td>
                    <td>
                      {formatSupportDate(item.updatedAt || item.createdAt, true)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.detailButton}
                        onClick={() => onOpenDetail(item.reference)}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              : null}
            {!loading && !data.items?.length ? (
              <tr>
                <td colSpan={7}>
                  <div className={styles.tableEmpty}>
                    Không có yêu cầu phù hợp.
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {!loading ? (
        <footer className={styles.tableFooter}>
          <span>
            Hiển thị {pageStart}–{pageEnd} trên{" "}
            {data.pagination?.total || 0} yêu cầu
          </span>
          <nav aria-label="Phân trang yêu cầu">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={17} />
              Trang trước
            </button>
            <b>
              Trang {page}/{data.pagination?.totalPages || 1}
            </b>
            <button
              type="button"
              disabled={page >= (data.pagination?.totalPages || 1)}
              onClick={() => onPageChange(page + 1)}
            >
              Trang sau
              <ChevronRight size={17} />
            </button>
          </nav>
        </footer>
      ) : null}
    </div>
  );
}
