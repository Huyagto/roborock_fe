"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import OrderCard from "../components/OrderCard/OrderCard";
import OrderFilterBar from "../components/OrderFilterBar/OrderFilterBar";
import OrderStatusTabs from "../components/OrderStatusTabs/OrderStatusTabs";
import { mapOrderToCard } from "../utils/orderStatus";
import styles from "./OrdersPage.module.css";

const PAGE_SIZE = 3;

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
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const setActiveTab = useCallback((tab) => {
    setActiveTabState(tab);
    setPage(1);
  }, []);

  const setSearch = useCallback((value) => {
    setSearchState(value);
    setPage(1);
  }, []);

  const setDateRange = useCallback((value) => {
    setDateRangeState(value);
    setPage(1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      if (authLoading) {
        return;
      }

      if (!isAuthenticated) {
        setOrders([]);
        setTotal(0);
        setError("");
        setLoading(false);
        setLoadingMore(false);
        return;
      }

      const isFirstPage = page === 1;
      if (isFirstPage) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError("");

      try {
        const { items, total: totalCount } = await customerApi.listOrders({
          limit: PAGE_SIZE,
          page,
          status: activeTab === "all" ? undefined : activeTab,
          search: search || undefined,
          dateFrom: dateRange.from || undefined,
          dateTo: dateRange.to || undefined,
        });

        if (cancelled) return;

        setOrders((current) => (isFirstPage ? items : [...current, ...items]));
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
          setLoadingMore(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, activeTab, search, dateRange.from, dateRange.to, page]);

  const cards = useMemo(() => orders.map(mapOrderToCard), [orders]);
  const hasMore = orders.length < total;

  const handleViewDetail = useCallback(
    (order) => {
      router.push(`/orders/${order.id}`);
    },
    [router],
  );

  return (
    <>
      <CustomerNavbar />

      <main className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.heading}>Your Orders</h1>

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
                {cards.map((order) => (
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

              {cards.length ? (
                <div className={styles.pagination}>
                  <p className={styles.paginationText}>
                    Showing {cards.length} of {total} orders
                  </p>
                  {hasMore ? (
                    <button
                      type="button"
                      className={styles.loadMoreBtn}
                      onClick={() => setPage((current) => current + 1)}
                      disabled={loadingMore}
                    >
                      {loadingMore ? "Đang tải..." : "Tải thêm lịch sử"}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </>
          )}
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
