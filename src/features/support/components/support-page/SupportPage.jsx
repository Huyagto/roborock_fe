"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";

import { useAuth } from "@/features/auth/ui/AuthContext";
import { listTickets } from "@/features/support/logic/api/supportGateway";
import SupportTicketDetailModal from "../../ui/support-page/SupportTicketDetailModal";
import SupportTicketTable from "../../ui/support-page/SupportTicketTable";
import {
  getSupportPageRange,
  SUPPORT_PAGE_SIZE,
} from "../../logic/support-page/utils/supportPageUtils";
import styles from "../../styles/support-page/SupportPage.module.css";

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
          limit: SUPPORT_PAGE_SIZE,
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
  const { start: pageStart, end: pageEnd } = getSupportPageRange(
    page,
    data.pagination?.total || 0,
  );

  return (
    <main className={styles.page}>
      <section className={styles.headingSection}>
        <div>
          <p>TRUNG TÂM HỖ TRỢ ROBOROCK</p>
          <h1>Yêu cầu của tôi</h1>
          <span>Theo dõi yêu cầu hỗ trợ và hồ sơ bảo hành của bạn.</span>
        </div>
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
          <SupportTicketTable
            data={data}
            isWarranty={isWarranty}
            loading={loading}
            onOpenDetail={setDetail}
            onPageChange={setPage}
            page={page}
            pageEnd={pageEnd}
            pageStart={pageStart}
          />
        ) : null}
      </section>
      {detail ? (
        <SupportTicketDetailModal
          reference={detail}
          onClose={() => setDetail("")}
        />
      ) : null}
    </main>
  );
}
