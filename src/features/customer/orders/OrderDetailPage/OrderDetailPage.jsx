"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { customerApi } from "@/features/customer/api/customerApi";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import OrderItemsCard from "../components/OrderItemsCard/OrderItemsCard";
import OrderLocationCards from "../components/OrderLocationCards/OrderLocationCards";
import OrderPaymentSidebar from "../components/OrderPaymentSidebar/OrderPaymentSidebar";
import OrderTrackingMap from "../components/OrderTrackingMap/OrderTrackingMap";
import OrderTrackingSidebar from "../components/OrderTrackingSidebar/OrderTrackingSidebar";
import { formatOrderDate, getStatusBadgeColor, getStatusMeta, getTrackingSubtitle } from "../utils/orderStatus";
import styles from "./OrderDetailPage.module.css";

function mapOrderItems(order) {
  if (!Array.isArray(order?.items)) return [];

  return order.items.map((item, index) => ({
    id: item.id || `${order.id}-${index}`,
    name: item.product?.name || item.name || "-",
    variant: item.variant || item.product?.variant || "",
    qty: item.quantity || item.qty || 0,
    price: item.price,
    image: item.product?.image || item.product?.thumbnailUrl || item.image || "",
    serial: item.serial || item.serialNumber || "",
    warranty: item.warranty || item.warrantyLabel || "",
  }));
}

function getShippingInfo(order) {
  const shipping = order?.shipping || order?.shippingInfo || {};

  return {
    name: shipping.name || order?.customerName || order?.recipientName || "",
    address: shipping.address || order?.address || "",
    phone: shipping.phone || order?.customerPhone || "",
  };
}

function getShippingUnit(order) {
  const provider = order?.shippingProvider || order?.shippingUnit || {};

  return {
    name: provider.name || "",
    status: provider.status || "",
    weight: provider.weight || order?.weight || "",
  };
}

export default function OrderDetailPage({ orderId }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!orderId) return undefined;

    let cancelled = false;

    async function loadOrder() {
      setStatus("loading");
      try {
        const data = await customerApi.getOnlineOrder(orderId);
        if (!cancelled) {
          setOrder(data);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const meta = getStatusMeta(order?.status);
  const badgeColor = getStatusBadgeColor(order?.status);
  const orderCode = order?.code || orderId;
  const items = mapOrderItems(order);

  return (
    <>
      <CustomerNavbar />

      <main className={styles.page}>
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label="breadcrumb">
            <button type="button" className={styles.breadcrumbLink} onClick={() => router.push("/orders")}>
              Lịch sử đơn hàng
            </button>
            <span className={styles.breadcrumbSeparator}>›</span>
            <span className={styles.breadcrumbCurrent}>#{orderCode}</span>
          </nav>

          <div className={styles.header}>
            <div className={styles.headerInfo}>
              <h1 className={styles.title}>Đơn hàng #{orderCode}</h1>
              <div className={styles.headerMeta}>
                <span
                  className={styles.badge}
                  style={{ background: badgeColor.background, color: badgeColor.color }}
                >
                  {meta.label}
                </span>
                <span className={styles.placedAt}>Đặt lúc {formatOrderDate(order?.createdAt)}</span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.trackBtn}
                onClick={() => document.getElementById("order-progress")?.scrollIntoView({ behavior: "smooth" })}
              >
                Theo dõi vận đơn
              </button>
              <button
                type="button"
                className={styles.supportBtn}
                onClick={() => document.getElementById("order-support")?.scrollIntoView({ behavior: "smooth" })}
              >
                Liên hệ hỗ trợ
              </button>
            </div>
          </div>

          {status === "error" ? (
            <p className={styles.errorText}>
              Không thể tải chi tiết đơn hàng. Vui lòng thử lại hoặc liên hệ hỗ trợ.
            </p>
          ) : null}

          <div id="order-progress" className={styles.trackingSection}>
            <div className={styles.trackingHeaderText}>
              <h2 className={styles.trackingTitle}>Theo dõi kiện hàng</h2>
              <p className={styles.trackingSubtitle}>{getTrackingSubtitle(order?.status)}</p>
            </div>

            <div className={styles.trackingGrid}>
              <OrderTrackingMap status={order?.status} eta={order?.eta} driver={order?.driver} />

              <div id="order-support">
                <OrderTrackingSidebar
                  order={order}
                  status={order?.status}
                  createdAt={order?.createdAt}
                  onContactSupport={() =>
                    document.getElementById("order-support")?.scrollIntoView({ behavior: "smooth" })
                  }
                />
              </div>
            </div>
          </div>

          <div className={styles.contentGrid}>
            <div className={styles.mainColumn}>
              <OrderItemsCard items={items} />
              <OrderLocationCards
                shipping={getShippingInfo(order)}
                branch={order?.branch}
                shippingUnit={getShippingUnit(order)}
              />
            </div>

            <OrderPaymentSidebar
              items={items}
              paymentMethod={order?.paymentMethod}
              totalAmount={order?.totalAmount}
            />
          </div>
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
