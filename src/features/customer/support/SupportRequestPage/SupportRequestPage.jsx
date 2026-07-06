"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";

import styles from "./SupportRequestPage.module.css";

const REQUEST_TYPES = [
  {
    value: "GENERAL",
    label: "Khiếu nại / hỗ trợ chung",
    description: "Service tiếp nhận và phản hồi.",
  },
  {
    value: "ORDER_SUPPORT",
    label: "Vấn đề đơn hàng",
    description: "Service xử lý các vấn đề giao hàng, thanh toán, tiến độ đơn.",
  },
  {
    value: "PRODUCT_FAULT",
    label: "Máy gặp lỗi",
    description:
      "Nếu chọn đúng đơn hàng và sản phẩm đã mua, kỹ thuật sẽ nhận case này.",
  },
  {
    value: "WARRANTY",
    label: "Yêu cầu bảo hành",
    description: "Case có gắn sản phẩm đã mua sẽ chuyển thẳng cho kỹ thuật.",
  },
  {
    value: "FEEDBACK",
    label: "Góp ý dịch vụ",
    description: "Service tiếp nhận góp ý và cải thiện trải nghiệm.",
  },
];

function getInitialType(searchParams) {
  const type = String(searchParams.get("type") || "").toUpperCase();
  return REQUEST_TYPES.some((item) => item.value === type) ? type : "GENERAL";
}

function getProductImage(item) {
  return (
    item?.product?.thumbnail ||
    item?.product?.images?.[0]?.imageUrl ||
    item?.product?.images?.[0]?.url ||
    item?.product?.image ||
    item?.product?.thumbnailUrl ||
    ""
  );
}

function formatOrderLabel(order) {
  const code = order?.code || `#${order?.id}`;
  const date = order?.createdAt
    ? new Date(order.createdAt).toLocaleDateString("vi-VN")
    : "";
  return `${code}${date ? ` • ${date}` : ""}`;
}

function canCreateTechnicalTicket(order) {
  return ["DELIVERED", "COMPLETED", "RECEIVED"].includes(
    String(order?.status || "").toUpperCase(),
  );
}

function getTicketReference(ticket) {
  return (
    ticket?.code ||
    ticket?.ticketCode ||
    ticket?.referenceCode ||
    `#${ticket?.id || "-"}`
  );
}

export default function SupportRequestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successTicket, setSuccessTicket] = useState(null);
  const [form, setForm] = useState({
    type: getInitialType(searchParams),
    orderId: searchParams.get("orderId") || "",
    productId: searchParams.get("productId") || "",
    subject: searchParams.get("subject") || "",
    message: "",
  });

  useEffect(() => {
    if (authLoading || isAuthenticated) return;
    router.replace(`/login?redirect=${encodeURIComponent("/support/new")}`);
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    async function loadOrders() {
      setLoadingOrders(true);
      try {
        const data = await customerApi.listOrders({ limit: 20, page: 1 });
        if (!cancelled) setOrders(Array.isArray(data?.items) ? data.items : []);
      } catch {
        if (!cancelled) {
          setOrders([]);
          setError(
            "Không thể tải danh sách đơn hàng lúc này. Bạn vẫn có thể gửi yêu cầu chung.",
          );
        }
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    }

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  const isTechnicalType =
    form.type === "PRODUCT_FAULT" || form.type === "WARRANTY";
  const selectableOrders = useMemo(
    () => (isTechnicalType ? orders.filter(canCreateTechnicalTicket) : orders),
    [isTechnicalType, orders],
  );
  const selectedOrder = useMemo(
    () =>
      selectableOrders.find(
        (order) => String(order.id) === String(form.orderId),
      ) || null,
    [selectableOrders, form.orderId],
  );
  const availableProducts = useMemo(() => {
    if (!selectedOrder?.items?.length) return [];

    return selectedOrder.items.map((item, index) => ({
      id: item?.product?.id || `${selectedOrder.id}-${index}`,
      name: item?.product?.name || "Sản phẩm",
      sku: item?.product?.sku || "",
      quantity: item?.quantity || 0,
      image: getProductImage(item),
    }));
  }, [selectedOrder]);

  useEffect(() => {
    if (!form.orderId) return;
    if (
      selectableOrders.some(
        (order) => String(order.id) === String(form.orderId),
      )
    )
      return;
    setForm((current) => ({ ...current, orderId: "", productId: "" }));
  }, [form.orderId, selectableOrders]);

  function updateField(key, value) {
    setError("");
    setSuccessTicket(null);
    setForm((current) => {
      if (key === "type") {
        const nextIsTechnicalType =
          value === "PRODUCT_FAULT" || value === "WARRANTY";
        return {
          ...current,
          type: value,
          ...(value === "ORDER_SUPPORT" || nextIsTechnicalType
            ? {}
            : { orderId: "", productId: "" }),
        };
      }

      if (key === "orderId") {
        return {
          ...current,
          orderId: value,
          productId: "",
        };
      }

      if (key === "productId") {
        const stillExists = availableProducts.some(
          (product) => String(product.id) === String(value),
        );
        return {
          ...current,
          productId: stillExists ? value : "",
        };
      }

      return { ...current, [key]: value };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccessTicket(null);

    if (!form.subject.trim()) {
      setError("Vui lòng nhập tiêu đề yêu cầu.");
      return;
    }

    if (!form.message.trim()) {
      setError("Vui lòng mô tả chi tiết vấn đề bạn đang gặp.");
      return;
    }

    if (isTechnicalType && !form.orderId) {
      setError(
        "Vui lòng chọn đơn hàng đã mua để kỹ thuật tiếp nhận đúng case.",
      );
      return;
    }

    if (isTechnicalType && !form.productId) {
      setError("Vui lòng chọn đúng sản phẩm đang gặp lỗi hoặc cần bảo hành.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        type: form.type,
        subject: form.subject.trim(),
        message: form.message.trim(),
        ...(form.orderId ? { orderId: Number(form.orderId) } : {}),
        ...(form.productId ? { productId: Number(form.productId) } : {}),
      };

      const created = await customerApi.createTicket(payload);
      setSuccessTicket(created);
      setForm((current) => ({
        ...current,
        subject: "",
        message: "",
        ...(current.type === "ORDER_SUPPORT" ||
        current.type === "PRODUCT_FAULT" ||
        current.type === "WARRANTY"
          ? {}
          : { orderId: "", productId: "" }),
      }));
    } catch (submitError) {
      setError(
        submitError?.message ||
          "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <div>
          <span className={styles.eyebrow}>YÊU CẦU HỖ TRỢ MỚI</span>
          <h1 className={styles.title}>
            Gửi đúng thông tin để đúng bộ phận tiếp nhận.
          </h1>
          <p className={styles.description}>
            Các yêu cầu chung sẽ được service xử lý. Nếu bạn chọn đúng đơn hàng
            và sản phẩm đã mua cho case lỗi máy hoặc bảo hành, hệ thống sẽ
            chuyển trực tiếp cho kỹ thuật.
          </p>
        </div>
        <Link href="/support" className={styles.backLink}>
          Quay lại trung tâm hỗ trợ
        </Link>
      </section>

      <div className={styles.layout}>
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <div className={styles.formSection}>
            <label className={styles.field}>
              <span>Loại yêu cầu</span>
              <select
                value={form.type}
                onChange={(event) => updateField("type", event.target.value)}
              >
                {REQUEST_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <small>
                {
                  REQUEST_TYPES.find((item) => item.value === form.type)
                    ?.description
                }
              </small>
            </label>

            {form.type === "ORDER_SUPPORT" || isTechnicalType ? (
              <label className={styles.field}>
                <span>Đơn hàng liên quan</span>
                <select
                  value={form.orderId}
                  onChange={(event) =>
                    updateField("orderId", event.target.value)
                  }
                  disabled={loadingOrders}
                >
                  <option value="">
                    {loadingOrders ? "Đang tải đơn hàng..." : "Chọn đơn hàng"}
                  </option>
                  {selectableOrders.map((order) => (
                    <option key={order.id} value={order.id}>
                      {formatOrderLabel(order)}
                    </option>
                  ))}
                </select>
                <small>
                  {isTechnicalType
                    ? "Chỉ hiển thị các đơn đã nhận hàng để tạo báo lỗi hoặc yêu cầu bảo hành."
                    : "Chọn đơn hàng giúp đội hỗ trợ tra cứu nhanh hơn."}
                </small>
                {isTechnicalType &&
                !loadingOrders &&
                selectableOrders.length === 0 ? (
                  <small>
                    Bạn chưa có đơn hàng đã giao để tạo báo lỗi/bảo hành.
                  </small>
                ) : null}
              </label>
            ) : null}

            {isTechnicalType ? (
              <label className={styles.field}>
                <span>Sản phẩm cần kiểm tra</span>
                <select
                  value={form.productId}
                  onChange={(event) =>
                    updateField("productId", event.target.value)
                  }
                  disabled={!selectedOrder}
                >
                  <option value="">
                    {selectedOrder
                      ? "Chọn sản phẩm trong đơn"
                      : "Hãy chọn đơn hàng trước"}
                  </option>
                  {availableProducts.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                      {product.sku ? ` • ${product.sku}` : ""}
                    </option>
                  ))}
                </select>
                <small>
                  Kỹ thuật chỉ nhận trực tiếp khi case gắn với sản phẩm bạn đã
                  mua.
                </small>
              </label>
            ) : null}

            <label className={styles.field}>
              <span>Tiêu đề yêu cầu</span>
              <input
                type="text"
                value={form.subject}
                onChange={(event) => updateField("subject", event.target.value)}
                placeholder="Ví dụ: Robot báo lỗi chổi chính không hoạt động"
              />
            </label>

            <label className={`${styles.field} ${styles.fieldLarge}`}>
              <span>Mô tả chi tiết</span>
              <textarea
                value={form.message}
                onChange={(event) => updateField("message", event.target.value)}
                placeholder="Mô tả rõ tình trạng đang gặp, thời điểm phát sinh và cách bạn đã thử xử lý."
              />
            </label>
          </div>

          {error ? <p className={styles.errorText}>{error}</p> : null}
          {successTicket ? (
            <div className={styles.successBox}>
              <strong>Đã gửi yêu cầu thành công.</strong>
              <span>
                Bộ phận phụ trách sẽ tiếp nhận và phản hồi trong thời gian sớm
                nhất.
              </span>
            </div>
          ) : null}

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={submitting}
            >
              {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu"}
            </button>
          </div>
        </form>

        <aside className={styles.sidePanel}>
          <div className={styles.infoCard}>
            <span className={styles.eyebrow}>QUY TẮC PHÂN LUỒNG</span>
            <ul className={styles.ruleList}>
              <li>Khiếu nại, góp ý, hỗ trợ đơn hàng: service tiếp nhận.</li>
              <li>
                Lỗi máy hoặc bảo hành có gắn đúng đơn hàng và sản phẩm: kỹ thuật
                tiếp nhận.
              </li>
              <li>
                Nếu thiếu thông tin mua hàng, service sẽ nhận trước để hướng dẫn
                bổ sung.
              </li>
            </ul>
          </div>

          {selectedOrder ? (
            <div className={styles.infoCard}>
              <span className={styles.eyebrow}>ĐƠN ĐANG CHỌN</span>
              <h2 className={styles.infoTitle}>
                {formatOrderLabel(selectedOrder)}
              </h2>
              <div className={styles.productPreviewList}>
                {availableProducts.map((product) => (
                  <div key={product.id} className={styles.productPreview}>
                    <div className={styles.productThumb}>
                      {product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <span>{product.name.slice(0, 1)}</span>
                      )}
                    </div>
                    <div>
                      <strong>{product.name}</strong>
                      <p>
                        {product.sku || "Chưa có SKU"} • SL {product.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
