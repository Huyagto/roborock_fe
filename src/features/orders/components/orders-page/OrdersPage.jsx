"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/ui/AuthContext";
import { listOrders } from "@/features/orders/logic/api/ordersGateway";

import OrderCard from "../../ui/order-card/OrderCard";
import OrderFilterBar from "../../ui/order-filter-bar/OrderFilterBar";
import OrderStatusTabs from "../../ui/order-status-tabs/OrderStatusTabs";
import { mapOrderToCard } from "../../logic/utils/orderStatus";
import styles from "../../styles/orders-page/OrdersPage.module.css";

const PAGE_SIZE = 12;

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [activeTab, setActiveTabState] = useState("all");
  const [search, setSearchState] = useState("");
  const [dateRange, setDateRangeState] = useState({ from: "", to: "" });
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const setActiveTab = useCallback((tab) => {
    setLoading(true);
    setActiveTabState(tab);
    setPage(1);
  }, []);

  const setSearch = useCallback((value) => {
    setLoading(true);
    setSearchState(value);
    setPage(1);
  }, []);

  const setDateRange = useCallback((value) => {
    setLoading(true);
    setDateRangeState(value);
    setPage(1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (authLoading) return;

      if (!isAuthenticated) {
        setOrders([]);
        setTotal(0);
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const { items, total: totalCount } = await listOrders({
          limit: PAGE_SIZE,
          page,
          status: activeTab === "all" ? undefined : activeTab,
          search: search || undefined,
          dateFrom: dateRange.from || undefined,
          dateTo: dateRange.to || undefined,
        });

        if (cancelled) return;

        setOrders(items);
        setTotal(totalCount);
      } catch (err) {
        if (cancelled) return;

        if (err?.code === "UNAUTHENTICATED" || err?.status === 401) {
          setOrders([]);
          setTotal(0);
          setError("");
          return;
        }

        setError(err?.message || "Không thể tải danh sách đơn hàng.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, activeTab, search, dateRange.from, dateRange.to, page]);

  const cards = useMemo(() => orders.map(mapOrderToCard), [orders]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const visibleCount = cards.length ? Math.min(total, (page - 1) * PAGE_SIZE + cards.length) : 0;
  const visibleStart = cards.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  const handleViewDetail = useCallback(
    (order) => {
      router.push(`/orders/${order.id}`);
    },
    [router],
  );

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.heading}>Đơn hàng của tôi</h1>

        <div className={styles.controls}>
          <OrderStatusTabs active={activeTab} onChange={setActiveTab} />
          <OrderFilterBar
            search={search}
            onSearchChange={setSearch}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </div>

        {authLoading ? (
          <div className={styles.emptyState}>
            <p>Đang kiểm tra phiên đăng nhập của bạn...</p>
          </div>
        ) : !isAuthenticated ? (
          <div className={styles.emptyState}>
            <p>Đăng nhập để xem lịch sử đơn hàng của bạn.</p>
            <button
              type="button"
              className={styles.loginBtn}
              onClick={() => router.push("/login")}
            >
              Đăng nhập
            </button>
          </div>
        ) : (
          <>
            {error ? <p className={styles.errorText}>{error}</p> : null}

            <div className={styles.orderList}>
              {!loading && cards.map((order) => (
                <OrderCard key={order.id} order={order} onViewDetail={handleViewDetail} />
              ))}

              {!loading && !cards.length ? (
                <div className={styles.emptyState}>
                  <p>Không tìm thấy đơn hàng nào phù hợp.</p>
                </div>
              ) : null}

              {loading ? (
                <div className={styles.emptyState}>Đang tải đơn hàng...</div>
              ) : null}
            </div>

            {!loading && cards.length ? (
              <div className={styles.loadMoreArea}>
                <div className={styles.pagination}>
                  <p className={styles.paginationText}>
                    Hiển thị {visibleStart}-{visibleCount} trên tổng {total} đơn hàng
                  </p>
                  <div className={styles.paginationControls}>
                    <button
                      type="button"
                      className={styles.loadMoreBtn}
                      onClick={() => setPage((current) => current - 1)}
                      disabled={!canGoPrev || loading}
                    >
                      Trang trước
                    </button>
                    <span className={styles.pageIndicator}>
                      Trang {page}/{totalPages}
                    </span>
                    <button
                      type="button"
                      className={styles.loadMoreBtn}
                      onClick={() => setPage((current) => current + 1)}
                      disabled={!canGoNext || loading}
                    >
                      Trang sau
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
