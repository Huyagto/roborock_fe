"use client";

import Link from "next/link";
import { formatDate } from "@/shared/lib/formatters";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { listWarrantyItems } from "@/features/support/logic/api/afterSalesApi";
import styles from "../../styles/warranty-check-page/WarrantyCheckPage.module.css";

const coverageLabels = {
  mainDevice: "Thiết bị chính",
  battery: "Pin",
  accessory: "Phụ kiện",
};

function CoverageCell({ value, label }) {
  const active = value?.status === "ACTIVE";
  const notCovered = value?.status === "NOT_COVERED";
  return (
    <div className={styles.coverage}>
      <strong>{label}</strong>
      <span className={active ? styles.active : styles.expired}>
        {notCovered ? "Không áp dụng" : active ? "Còn hạn" : "Hết hạn"}
      </span>
      <time>{notCovered ? "—" : formatDate(value?.expiresAt)}</time>
    </div>
  );
}

export default function WarrantyCheckPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return undefined;
    if (!isAuthenticated) {
      router.replace(
        `/login?redirect=${encodeURIComponent("/support/warranty-check")}`,
      );
      return undefined;
    }
    let cancelled = false;
    listWarrantyItems()
      .then((data) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch((cause) => {
        if (!cancelled)
          setError(cause.message || "Không thể tải thông tin bảo hành.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, router]);

  const visibleRows = useMemo(
    () =>
      rows.filter((row) => {
        const text =
          `${row.product?.name || ""} ${row.product?.sku || ""} ${row.serialNumber || ""} ${row.orderCode || ""}`.toLowerCase();
        const matchesQuery = text.includes(query.trim().toLowerCase());
        const matchesFilter =
          filter === "ALL" || row.coverage?.mainDevice?.status === filter;
        return matchesQuery && matchesFilter;
      }),
    [filter, query, rows],
  );

  if (authLoading || !isAuthenticated)
    return (
      <main className={styles.page}>
        <p className={styles.loading}>Đang kiểm tra phiên đăng nhập…</p>
      </main>
    );
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Bảo hành của tôi</h1>
          <p>
            Thời hạn được tính từ ngày giao hàng hoặc ngày hoàn tất đơn POS. Mỗi
            thiết bị được hiển thị thành một dòng riêng theo mã hệ thống.
          </p>
        </div>
        <Link className={styles.primaryLink} href="/support/after-sales">
          Tạo yêu cầu hậu mãi
        </Link>
      </header>
      <section className={styles.policy} aria-label="Tóm tắt chính sách">
        <strong>Chính sách đang áp dụng</strong>
        <span>Đổi 1:1: 15 ngày</span>
        <span>Thiết bị chính: theo sản phẩm</span>
        <span>Pin: 12 tháng</span>
        <span>Phụ kiện: 6 tháng</span>
      </section>
      <div className={styles.toolbar}>
        <label>
          Tìm sản phẩm, mã thiết bị hoặc mã đơn
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ví dụ: S8 MaxV, DEV-ONL…"
          />
        </label>
        <label>
          Trạng thái
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="ALL">Tất cả</option>
            <option value="ACTIVE">Còn bảo hành máy chính</option>
            <option value="EXPIRED">Hết bảo hành máy chính</option>
            <option value="NOT_COVERED">Không áp dụng bảo hành</option>
          </select>
        </label>
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <p className={styles.loading} aria-live="polite">
          Đang tải danh sách sản phẩm…
        </p>
      ) : null}
      {!loading && !visibleRows.length ? (
        <section className={styles.empty}>
          <h2>Chưa có sản phẩm phù hợp</h2>
          <p>
            {rows.length
              ? "Thử đổi từ khóa hoặc bộ lọc."
              : "Sản phẩm sẽ xuất hiện sau khi đơn online được giao hoặc đơn POS hoàn tất."}
          </p>
          <Link href="/orders">Xem đơn hàng của tôi</Link>
        </section>
      ) : null}
      {visibleRows.length ? (
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Đơn mua</th>
                <th>Mã thiết bị</th>
                <th>Đổi 1:1</th>
                {Object.entries(coverageLabels).map(([key, label]) => (
                  <th key={key}>{label}</th>
                ))}
                <th>Hồ sơ đang có</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>
                      {row.product?.name || `Sản phẩm #${row.productId}`}
                    </strong>
                    <small>{row.product?.sku || "Chưa có SKU"}</small>
                  </td>
                  <td>
                    <strong>{row.orderCode}</strong>
                    <small>{formatDate(row.purchaseAt)}</small>
                  </td>
                  <td>
                    {row.deviceCode || row.serialNumber || (
                      <span className={styles.muted}>Chưa ghi nhận</span>
                    )}
                  </td>
                  <td>
                    <CoverageCell
                      value={row.coverage?.exchange}
                      label="Đổi mới"
                    />
                  </td>
                  {Object.keys(coverageLabels).map((key) => (
                    <td key={key}>
                      <CoverageCell
                        value={row.coverage?.[key]}
                        label={
                          row.coverage?.[key]?.status === "NOT_COVERED"
                            ? "Không bảo hành"
                            : `${row.coverage?.[key]?.months ?? ""} tháng`
                        }
                      />
                    </td>
                  ))}
                  <td>
                    {row.cases?.length ? (
                      row.cases.map((item) => (
                        <Link
                          className={styles.caseLink}
                          key={item.id}
                          href="/support/after-sales"
                        >
                          {item.code} · {item.status}
                        </Link>
                      ))
                    ) : (
                      <Link
                        className={styles.caseLink}
                        href="/support/after-sales"
                      >
                        Tạo yêu cầu
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </main>
  );
}
