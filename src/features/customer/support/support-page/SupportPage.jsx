"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  // Headphones,
  Search,
  // ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/features/auth/components/AuthContext";
import {
  getTicket,
  listTickets,
} from "@/features/customer/support/api/ticketApi";
import { formatDate as formatSharedDate } from "@/shared/lib/formatters";
import Modal from "@/shared/ui/overlay/Modal";
import {
  statusLabel,
  typeLabel,
  warrantyLabel,
} from "../customerSupportLabels";
import styles from "./SupportPage.module.css";
import tableStyles from "./SupportPageTable.module.css";

const PAGE_SIZE = 10;

function formatDate(value, includeTime = false) {
  return formatSharedDate(
    value,
    includeTime
      ? { dateStyle: "short", timeStyle: "short" }
      : { dateStyle: "short" },
    "—",
  );
}

function DetailModal({ reference, onClose }) {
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
              {formatDate(
                item.order?.deliveredAt || item.posOrder?.completedAt,
              )}
            </p>
            <p>
              <strong>Thời hạn bảo hành</strong>
              {formatDate(item.warrantyStartDate)} –{" "}
              {formatDate(item.warrantyEndDate)}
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
                      {formatDate(event.createdAt, true)}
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

export default function SupportPage({ initialTab = "support" }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [tab, setTab] = useState(initialTab);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    items: [],
    pagination: { total: 0, totalPages: 1 },
    counts: { support: 0, warranty: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState("");

  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      setData(
        await listTickets({
          tab,
          page,
          limit: PAGE_SIZE,
          ...(status ? { status } : {}),
          ...(query ? { search: query } : {}),
        }),
      );
    } catch (cause) {
      setError(cause.message || "Không thể tải danh sách yêu cầu.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, page, query, status, tab]);

  // Synchronize the current table filters with the server-side API.
  useEffect(() => {
    if (authLoading) return undefined;

    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, load]);

  function selectTab(nextTab) {
    setTab(nextTab);
    setStatus("");
    setPage(1);
    window.history.replaceState(null, "", `/support?tab=${nextTab}`);
  }

  const isWarranty = tab === "warranty";
  const pageStart = data.pagination?.total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const pageEnd = Math.min(page * PAGE_SIZE, data.pagination?.total || 0);

  return (
    <main className={styles.page}>
      <section className={styles.headingSection}>
        <div>
          <p>TRUNG TÂM HỖ TRỢ ROBOROCK</p>
          <h1>Yêu cầu của tôi</h1>
          <span>Theo dõi yêu cầu hỗ trợ và hồ sơ bảo hành của bạn.</span>
        </div>
        {/* <div className={styles.headingActions}>
          <Link href="/support/new">
            <Headphones size={18} />
            Gửi yêu cầu hỗ trợ
          </Link>
          <Link href="/support/warranty">
            <ShieldCheck size={18} />
            Tạo yêu cầu bảo hành
          </Link>
        </div> */}
      </section>

      <section className={styles.workspace}>
        <div className={styles.tabs} role="tablist" aria-label="Loại yêu cầu">
          <button
            type="button"
            role="tab"
            aria-selected={!isWarranty}
            className={!isWarranty ? styles.activeTab : ""}
            onClick={() => selectTab("support")}
          >
            Yêu cầu hỗ trợ <span>{data.counts?.support || 0}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isWarranty}
            className={isWarranty ? styles.activeTab : ""}
            onClick={() => selectTab("warranty")}
          >
            Yêu cầu bảo hành <span>{data.counts?.warranty || 0}</span>
          </button>
        </div>

        <div className={styles.toolbar}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setQuery(search.trim());
              setPage(1);
            }}
          >
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm mã phiếu, sản phẩm, nội dung..."
            />
            <button type="submit">Tìm</button>
          </form>
          <select
            aria-label="Lọc trạng thái"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {!isWarranty ? (
              <>
                <option value="OPEN">Mới tiếp nhận</option>
                <option value="SERVICE_REVIEWING">Đang xử lý</option>
                <option value="TECH_REVIEWING">Kỹ thuật đang kiểm tra</option>
                <option value="RESOLVED">Đã xử lý</option>
                <option value="CLOSED">Đã đóng</option>
              </>
            ) : (
              <>
                <option value="ACTIVE">Còn bảo hành</option>
                <option value="EXPIRED">Hết hạn bảo hành</option>
                <option value="TECH_INSPECTING">Kỹ thuật đang kiểm tra</option>
                <option value="COMPLETED">Hoàn tất</option>
                <option value="REJECTED">Đã từ chối</option>
              </>
            )}
          </select>
        </div>

        {!isAuthenticated && !authLoading ? (
          <div className={styles.empty}>
            <p>Đăng nhập để xem yêu cầu của bạn.</p>
            <Link href="/login?redirect=%2Fsupport">Đăng nhập</Link>
          </div>
        ) : null}
        {error ? (
          <div className={styles.errorBox} role="alert">
            {error}
            <button type="button" onClick={load}>
              Thử lại
            </button>
          </div>
        ) : null}

        {isAuthenticated && !error ? (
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
                                <span>{formatDate(item.warrantyEndDate)}</span>
                              </div>
                            </td>
                          ) : null}
                          <td>{formatDate(item.createdAt, true)}</td>
                          <td>
                            {formatDate(item.updatedAt || item.createdAt, true)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={styles.detailButton}
                              onClick={() => setDetail(item.reference)}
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
                    onClick={() => setPage(page - 1)}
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
                    onClick={() => setPage(page + 1)}
                  >
                    Trang sau
                    <ChevronRight size={17} />
                  </button>
                </nav>
              </footer>
            ) : null}
          </div>
        ) : null}
      </section>
      {detail ? (
        <DetailModal reference={detail} onClose={() => setDetail("")} />
      ) : null}
    </main>
  );
}
