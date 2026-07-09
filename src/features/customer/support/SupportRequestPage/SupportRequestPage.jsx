"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  MessagesSquare,
  Package,
  ShieldCheck,
  Wrench,
} from "lucide-react";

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
    description: "Service xử lý các vấn đề giao hàng, thanh toán và tiến độ đơn.",
  },
  {
    value: "PRODUCT_FAULT",
    label: "Máy gặp lỗi",
    description: "Nếu gắn đúng đơn hàng và sản phẩm đã mua, kỹ thuật sẽ nhận case này.",
  },
  {
    value: "WARRANTY",
    label: "Yêu cầu bảo hành",
    description: "Case có gắn đúng sản phẩm đã mua sẽ được xử lý theo luồng bảo hành.",
  },
  {
    value: "FEEDBACK",
    label: "Góp ý dịch vụ",
    description: "Service tiếp nhận góp ý và cải thiện trải nghiệm.",
  },
];

const QUICK_PROMPTS = {
  WARRANTY: [
    "Máy đang dùng bình thường nhưng gần đây xuất hiện lỗi mới.",
    "Tôi muốn kiểm tra sản phẩm này còn trong luồng bảo hành không.",
    "Robot hoặc dock có dấu hiệu lỗi và tôi cần kỹ thuật hỗ trợ bảo hành.",
  ],
  PRODUCT_FAULT: [
    "Robot không quay chổi chính hoặc báo lỗi trong ứng dụng.",
    "Dock không sạc hoặc không hút bụi về trạm.",
    "Máy phát tiếng ồn bất thường sau khi sử dụng.",
  ],
  ORDER_SUPPORT: [
    "Tôi muốn kiểm tra tiến độ giao hàng của đơn này.",
    "Tôi cần hỗ trợ về thanh toán hoặc thay đổi thông tin nhận hàng.",
    "Tôi chưa nhận được đơn và muốn được kiểm tra giúp.",
  ],
  GENERAL: [
    "Tôi cần tư vấn thêm về chính sách bảo hành.",
    "Tôi muốn góp ý về trải nghiệm mua hàng.",
    "Tôi chưa chắc nên chọn loại yêu cầu nào.",
  ],
  FEEDBACK: [
    "Tôi muốn góp ý về dịch vụ chăm sóc khách hàng.",
    "Tôi muốn chia sẻ trải nghiệm sau khi sử dụng sản phẩm.",
    "Tôi có đề xuất để cải thiện quy trình bảo hành.",
  ],
};

const TYPE_META = {
  GENERAL: { icon: MessagesSquare, tone: "neutral", cta: "Gửi hỗ trợ chung" },
  ORDER_SUPPORT: { icon: Package, tone: "neutral", cta: "Gửi yêu cầu đơn hàng" },
  PRODUCT_FAULT: { icon: Wrench, tone: "critical", cta: "Gửi báo lỗi sản phẩm" },
  WARRANTY: { icon: ShieldCheck, tone: "warranty", cta: "Gửi yêu cầu bảo hành" },
  FEEDBACK: { icon: MessagesSquare, tone: "neutral", cta: "Gửi góp ý dịch vụ" },
};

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
  const date = order?.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "";
  return `${code}${date ? ` • ${date}` : ""}`;
}

function canCreateTechnicalTicket(order) {
  return ["SHIPPING", "DELIVERED", "COMPLETED", "RECEIVED"].includes(String(order?.status || "").toUpperCase());
}

function getTicketReference(ticket) {
  return ticket?.code || ticket?.ticketCode || ticket?.referenceCode || `#${ticket?.id || "-"}`;
}

function getRequestTypeLabel(type) {
  return REQUEST_TYPES.find((item) => item.value === String(type || "").toUpperCase())?.label || type || "Yêu cầu hỗ trợ";
}

function formatFileSize(size) {
  if (!Number.isFinite(Number(size))) return "";
  const value = Number(size);
  if (value < 1024 * 1024) return `${Math.round(value / 102.4) / 10} KB`;
  return `${Math.round(value / (1024 * 102.4)) / 10} MB`;
}

function buildAttachmentPreview(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
  };
}

export default function SupportRequestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState([
    {
      role: "assistant",
      content:
        "Mô tả vấn đề của bạn như đang chat với nhân viên. Tôi sẽ phân tích, đối chiếu đơn hàng đã mua và tạo ticket thật ngay cho bạn nếu đã đủ thông tin.",
    },
  ]);
  const [assistantSuggestion, setAssistantSuggestion] = useState(null);
  const [error, setError] = useState("");
  const [successTicket, setSuccessTicket] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const selectedFilesRef = useRef([]);
  const [form, setForm] = useState({
    type: getInitialType(searchParams),
    orderId: searchParams.get("orderId") || "",
    productId: searchParams.get("productId") || "",
    subject: searchParams.get("subject") || "",
    message: "",
  });

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  useEffect(() => () => {
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  }, []);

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
        const data = await customerApi.listOrders({ limit: 50, page: 1 });
        if (!cancelled) {
          setOrders(Array.isArray(data?.items) ? data.items : []);
        }
      } catch {
        if (!cancelled) {
          setOrders([]);
          setError("Không thể tải danh sách đơn hàng lúc này. Bạn vẫn có thể gửi yêu cầu chung.");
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

  const isTechnicalType = form.type === "PRODUCT_FAULT" || form.type === "WARRANTY";
  const currentTypeMeta = TYPE_META[form.type] || TYPE_META.GENERAL;
  const CurrentTypeIcon = currentTypeMeta.icon;

  const selectableOrders = useMemo(
    () => (isTechnicalType ? orders.filter(canCreateTechnicalTicket) : orders),
    [isTechnicalType, orders],
  );

  const selectedOrder = useMemo(
    () => selectableOrders.find((order) => String(order.id) === String(form.orderId)) || null,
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

  const steps = useMemo(
    () => [
      {
        key: "type",
        title: "Chọn nhu cầu",
        done: Boolean(form.type),
        description: "Bảo hành, lỗi máy, đơn hàng hoặc hỗ trợ chung.",
      },
      {
        key: "context",
        title: isTechnicalType ? "Chọn đơn và sản phẩm" : "Bổ sung ngữ cảnh",
        done: isTechnicalType ? Boolean(form.orderId && form.productId) : Boolean(form.orderId || form.message.trim()),
        description: isTechnicalType ? "Gắn đúng đơn hàng để chuyển thẳng kỹ thuật." : "Có thể chọn đơn hàng để tra cứu nhanh hơn.",
      },
      {
        key: "describe",
        title: "Mô tả vấn đề",
        done: Boolean(form.message.trim()),
        description: "Nói theo cách tự nhiên như đang nhắn cho nhân viên.",
      },
      {
        key: "confirm",
        title: "Xác nhận gửi",
        done: Boolean(form.subject.trim() && form.message.trim()),
        description: "Kiểm tra phiếu nháp và gửi đúng bộ phận.",
      },
    ],
    [form.message, form.orderId, form.productId, form.subject, form.type, isTechnicalType],
  );

  const recommendedSubject = useMemo(() => {
    if (selectedOrder && availableProducts.length && form.productId) {
      const selectedProduct = availableProducts.find((product) => String(product.id) === String(form.productId));
      if (form.type === "WARRANTY" && selectedProduct) return `Yêu cầu bảo hành ${selectedProduct.name}`;
      if (form.type === "PRODUCT_FAULT" && selectedProduct) return `Báo lỗi ${selectedProduct.name}`;
    }

    if (form.type === "ORDER_SUPPORT" && selectedOrder) {
      return `Hỗ trợ đơn hàng ${selectedOrder.code || `#${selectedOrder.id}`}`;
    }

    return "";
  }, [availableProducts, form.productId, form.type, selectedOrder]);

  const promptSuggestions = QUICK_PROMPTS[form.type] || QUICK_PROMPTS.GENERAL;
  const canUploadEvidence = form.type === "PRODUCT_FAULT" || form.type === "WARRANTY";

  function updateField(key, value) {
    setError("");
    setSuccessTicket(null);

    setForm((current) => {
      if (key === "type") {
        const nextIsTechnicalType = value === "PRODUCT_FAULT" || value === "WARRANTY";

        return {
          ...current,
          type: value,
          ...(value === "ORDER_SUPPORT" || nextIsTechnicalType ? {} : { orderId: "", productId: "" }),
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
        const stillExists = availableProducts.some((product) => String(product.id) === String(value));
        return {
          ...current,
          productId: stillExists ? value : "",
        };
      }

      return { ...current, [key]: value };
    });
  }

  function applyAssistantSuggestion(suggestion) {
    if (!suggestion?.suggestedTicket) return;

    const draft = suggestion.suggestedTicket;
    setForm((current) => ({
      ...current,
      type: draft.type || current.type,
      orderId: draft.orderId ? String(draft.orderId) : current.orderId,
      productId: draft.productId ? String(draft.productId) : current.productId,
      subject: draft.subject || current.subject,
      message: draft.message || current.message,
    }));
  }

  function applyPromptSuggestion(prompt) {
    setAssistantInput(prompt);
    setForm((current) => ({
      ...current,
      message: current.message.trim() ? current.message : prompt,
      subject: current.subject.trim() ? current.subject : recommendedSubject,
    }));
  }

  function handleFileChange(event) {
    const incomingFiles = Array.from(event.target.files || []);
    if (!incomingFiles.length) return;

    const remainingSlots = Math.max(0, 5 - selectedFiles.length);
    const acceptedFiles = incomingFiles
      .filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"))
      .slice(0, remainingSlots);

    if (!acceptedFiles.length) return;

    setSelectedFiles((current) => [...current, ...acceptedFiles.map(buildAttachmentPreview)]);
    event.target.value = "";
  }

  function removeSelectedFile(fileId) {
    setSelectedFiles((current) =>
      current.filter((item) => {
        if (item.id === fileId && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
        return item.id !== fileId;
      }),
    );
  }

  async function handleAssistantSubmit(event) {
    event.preventDefault();
    const message = assistantInput.trim();
    if (!message) return;

    setAssistantMessages((current) => [...current, { role: "user", content: message }]);
    setAssistantInput("");
    setAssistantLoading(true);
    setError("");
    setSuccessTicket(null);

    try {
      const result = await customerApi.createTicketWithAssistant({ message });
      setAssistantSuggestion(result);
      applyAssistantSuggestion(result);
      const createdTicket = result?.createdTicket || null;
      if (createdTicket?.id && selectedFilesRef.current.length) {
        try {
          await customerApi.uploadTicketAttachments(
            createdTicket.id,
            selectedFilesRef.current.map((item) => item.file),
          );
        } catch (uploadError) {
          setError(uploadError?.message || "Ticket đã tạo nhưng chưa thể tải lên file đính kèm.");
        }
      }
      if (createdTicket) {
        setSuccessTicket(createdTicket);
      }
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            result?.reply ||
            `Tôi đã tạo ticket thành công cho bạn. Mã phiếu: ${getTicketReference(createdTicket)}. Service sẽ tiếp nhận trước và chuyển kỹ thuật nếu cần.`,
        },
      ]);
      if (selectedFilesRef.current.length) {
        selectedFilesRef.current.forEach((item) => {
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        });
        setSelectedFiles([]);
      }
    } catch (assistantError) {
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            assistantError?.message ||
            "Tôi chưa thể tạo ticket bằng AI lúc này. Bạn vẫn có thể điền phiếu thủ công bên dưới như bình thường.",
        },
      ]);
    } finally {
      setAssistantLoading(false);
    }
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
      setError("Vui lòng chọn đơn hàng đã mua để hệ thống chuyển đúng case.");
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
      if (selectedFiles.length) {
        await customerApi.uploadTicketAttachments(
          created.id,
          selectedFiles.map((item) => item.file),
        );
      }
      setSuccessTicket(created);
      setAssistantSuggestion(null);
      selectedFiles.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      setSelectedFiles([]);
      setForm((current) => ({
        ...current,
        subject: "",
        message: "",
        ...(current.type === "ORDER_SUPPORT" || current.type === "PRODUCT_FAULT" || current.type === "WARRANTY"
          ? {}
          : { orderId: "", productId: "" }),
      }));
    } catch (submitError) {
      setError(submitError?.message || "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.header}>
        <div>
          <span className={styles.eyebrow}>YÊU CẦU BẢO HÀNH MỚI</span>
          <h1 className={styles.title}>Chatbox sẽ tạo ticket hỗ trợ tự động ngay khi đã hiểu đúng vấn đề của bạn.</h1>
          <p className={styles.description}>
            Bạn chỉ cần mô tả tình trạng như đang nhắn tin. Hệ thống sẽ tự đối chiếu đơn hàng, nhận diện
            sản phẩm liên quan và tạo ticket thật để service tiếp nhận trước.
          </p>
        </div>
        <Link href="/support" className={styles.backLink}>
          Quay lại trung tâm hỗ trợ
        </Link>
      </section>

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <section className={styles.formCard}>
            <div className={styles.stepHeader}>
              <div>
                <span className={styles.eyebrow}>LUỒNG XỬ LÝ</span>
                <h2 className={styles.sectionTitle}>Bạn đang ở bước nào?</h2>
              </div>
              <div className={`${styles.typeBadge} ${styles[`typeBadge_${currentTypeMeta.tone}`]}`}>
                <CurrentTypeIcon size={16} aria-hidden="true" />
                <span>{getRequestTypeLabel(form.type)}</span>
              </div>
            </div>
            <div className={styles.stepsGrid}>
              {steps.map((step, index) => (
                <div key={step.key} className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    {step.done ? <CheckCircle2 size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}
                    <span>Bước {index + 1}</span>
                  </div>
                  <strong>{step.title}</strong>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.formCard}>
            <div className={styles.assistantHeader}>
              <div>
                <span className={styles.eyebrow}>TRỢ LÝ HỖ TRỢ</span>
                <h2 className={styles.sectionTitle}>Nói theo cách tự nhiên, chatbox sẽ tạo phiếu hỗ trợ tự động</h2>
              </div>
              <p className={styles.assistantHint}>Ví dụ: Robot Qrevo Curv trong đơn tuần trước bị lỗi dock không sạc.</p>
            </div>

            <div className={styles.quickTypeRow}>
              {REQUEST_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  className={`${styles.quickTypeButton} ${form.type === type.value ? styles.quickTypeButtonActive : ""}`}
                  onClick={() => updateField("type", type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className={styles.assistantMessages}>
              {assistantMessages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`${styles.assistantBubble} ${message.role === "user" ? styles.userBubble : styles.systemBubble}`}
                >
                  {message.content}
                </div>
              ))}
            </div>

            <form className={styles.assistantComposer} onSubmit={handleAssistantSubmit}>
              <div className={styles.promptList}>
                {promptSuggestions.map((prompt) => (
                  <button key={prompt} type="button" className={styles.promptChip} onClick={() => applyPromptSuggestion(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
              <textarea
                value={assistantInput}
                onChange={(event) => setAssistantInput(event.target.value)}
                placeholder="Mô tả sự cố, đơn hàng, sản phẩm hoặc điều bạn đang cần hỗ trợ..."
              />
              <button type="submit" className={styles.assistantButton} disabled={assistantLoading}>
                {assistantLoading ? "AI đang tạo phiếu..." : "Nhờ AI tạo phiếu"}
              </button>
            </form>

            {assistantSuggestion ? (
              <div className={styles.assistantDraft}>
                <strong>AI đã chuẩn bị dữ liệu để tạo ticket</strong>
                <p>
                  Loại: {getRequestTypeLabel(assistantSuggestion.suggestedTicket?.type || assistantSuggestion.createdTicket?.type)} • Bộ phận tiếp nhận đầu tiên: Service • Độ tin cậy:{" "}
                  {Math.round(Number((assistantSuggestion.analysis?.confidence ?? assistantSuggestion.confidence) || 0) * 100)}%
                </p>
                {assistantSuggestion.verification?.matchedOrder ? (
                  <p>
                    Đơn gợi ý: {assistantSuggestion.verification.matchedOrder.code}
                    {assistantSuggestion.verification?.matchedProduct?.name
                      ? ` • ${assistantSuggestion.verification.matchedProduct.name}`
                      : ""}
                  </p>
                ) : null}
                {assistantSuggestion.verification?.aiSuggestedDepartment === "TECHNICAL_STAFF" ? (
                  <p>AI gợi ý: service tiếp nhận trước, sau đó có thể chuyển kỹ thuật nếu cần.</p>
                ) : null}
              </div>
            ) : null}
          </section>

          <form className={styles.formCard} onSubmit={handleSubmit}>
            <div className={styles.formSection}>
              <label className={styles.field}>
                <span>Loại yêu cầu</span>
                <select value={form.type} onChange={(event) => updateField("type", event.target.value)}>
                  {REQUEST_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <small>{REQUEST_TYPES.find((item) => item.value === form.type)?.description}</small>
              </label>

              {form.type === "ORDER_SUPPORT" || isTechnicalType ? (
                <label className={styles.field}>
                  <span>Đơn hàng liên quan</span>
                  <select value={form.orderId} onChange={(event) => updateField("orderId", event.target.value)} disabled={loadingOrders}>
                    <option value="">{loadingOrders ? "Đang tải đơn hàng..." : "Chọn đơn hàng"}</option>
                    {selectableOrders.map((order) => (
                      <option key={order.id} value={order.id}>
                        {formatOrderLabel(order)}
                      </option>
                    ))}
                  </select>
                  <small>
                    {isTechnicalType
                      ? "Chỉ hiển thị các đơn đã nhận hàng để tạo báo lỗi hoặc yêu cầu bảo hành."
                      : "Chọn đơn hàng giúp service tra cứu nhanh hơn."}
                  </small>
                  {isTechnicalType ? <small>Chỉ các đơn đã vận chuyển hoặc đã giao mới được áp dụng cho case máy lỗi hoặc bảo hành.</small> : null}
                  {isTechnicalType && !loadingOrders && selectableOrders.length === 0 ? (
                    <small>Bạn chưa có đơn hàng đã giao để tạo báo lỗi hoặc bảo hành.</small>
                  ) : null}
                </label>
              ) : null}

              {isTechnicalType ? (
                <label className={styles.field}>
                  <span>Sản phẩm cần kiểm tra</span>
                  <select value={form.productId} onChange={(event) => updateField("productId", event.target.value)} disabled={!selectedOrder}>
                    <option value="">{selectedOrder ? "Chọn sản phẩm trong đơn" : "Hãy chọn đơn hàng trước"}</option>
                    {availableProducts.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                        {product.sku ? ` • ${product.sku}` : ""}
                      </option>
                    ))}
                  </select>
                  <small>Kỹ thuật chỉ nhận trực tiếp khi case gắn với đúng sản phẩm bạn đã mua.</small>
                </label>
              ) : null}

              <label className={styles.field}>
                <span>Tiêu đề yêu cầu</span>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder={recommendedSubject || "Ví dụ: Robot báo lỗi chổi chính không hoạt động"}
                />
                {recommendedSubject && !form.subject.trim() ? (
                  <small>
                    Gợi ý nhanh:{" "}
                    <button type="button" className={styles.inlineAction} onClick={() => updateField("subject", recommendedSubject)}>
                      dùng tiêu đề {recommendedSubject}
                    </button>
                  </small>
                ) : null}
              </label>

              <label className={`${styles.field} ${styles.fieldLarge}`}>
                <span>Mô tả chi tiết</span>
                <textarea
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder="Mô tả rõ tình trạng đang gặp, thời điểm phát sinh và cách bạn đã thử xử lý."
                />
              </label>

              {canUploadEvidence ? (
                <div className={`${styles.field} ${styles.fieldLarge}`}>
                  <span>Ảnh hoặc video mô tả lỗi</span>
                  <label className={styles.uploadBox}>
                    <input type="file" accept="image/*,video/*" multiple onChange={handleFileChange} />
                    <strong>Tải lên tối đa 5 file</strong>
                    <p>Ảnh hoặc video giúp kỹ thuật xác định nhanh tình trạng máy. Bạn có thể gửi ảnh lỗi, clip tiếng ồn, dock không sạc hoặc mã lỗi trên ứng dụng.</p>
                    <small>Hỗ trợ ảnh và video. Mỗi file sẽ được tải lên ngay sau khi tạo phiếu thành công.</small>
                  </label>

                  {selectedFiles.length ? (
                    <div className={styles.fileGrid}>
                      {selectedFiles.map((item) => (
                        <article key={item.id} className={styles.fileCard}>
                          <div className={styles.filePreview}>
                            {item.previewUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.previewUrl} alt={item.name} />
                            ) : (
                              <div className={styles.videoPlaceholder}>
                                <span>VIDEO</span>
                              </div>
                            )}
                          </div>
                          <div className={styles.fileMeta}>
                            <strong>{item.name}</strong>
                            <p>
                              {item.type.startsWith("video/") ? "Video" : "Ảnh"} • {formatFileSize(item.size)}
                            </p>
                          </div>
                          <button type="button" className={styles.fileRemove} onClick={() => removeSelectedFile(item.id)}>
                            Bỏ file
                          </button>
                        </article>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {error ? <p className={styles.errorText}>{error}</p> : null}
            {successTicket ? (
              <div className={styles.successBox}>
                <strong>Đã gửi yêu cầu thành công.</strong>
                <span>Mã phiếu tham chiếu: {getTicketReference(successTicket)}. Service sẽ tiếp nhận trước và phản hồi sớm nhất.</span>
              </div>
            ) : null}

            <div className={styles.formActions}>
              <div className={styles.submitHint}>
                <strong>Phiếu sẽ được gửi tới</strong>
                <span>{isTechnicalType && form.orderId && form.productId ? "Kỹ thuật / bảo hành" : "Service tiếp nhận ban đầu"}</span>
              </div>
              <button type="submit" className={styles.submitButton} disabled={submitting}>
                {submitting ? "Đang gửi yêu cầu..." : currentTypeMeta.cta}
              </button>
            </div>
          </form>
        </div>

        <aside className={styles.sidePanel}>
          <div className={styles.infoCard}>
            <span className={styles.eyebrow}>QUY TẮC PHÂN LUỒNG</span>
            <ul className={styles.ruleList}>
              <li>Khiếu nại, góp ý, hỗ trợ đơn hàng: service tiếp nhận.</li>
              <li>Lỗi máy hoặc bảo hành có gắn đúng đơn hàng và sản phẩm: chuyển theo luồng kỹ thuật hoặc bảo hành.</li>
              <li>Nếu thiếu thông tin mua hàng, service sẽ nhận trước để hướng dẫn bổ sung.</li>
            </ul>
          </div>

          <div className={styles.infoCard}>
            <span className={styles.eyebrow}>CHATBOX SẼ HỎI GÌ?</span>
            <div className={styles.sideChecklist}>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Bạn đang cần bảo hành, báo lỗi hay hỗ trợ đơn hàng?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Đơn hàng nào liên quan đến sự cố này?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Sản phẩm nào cần được kỹ thuật kiểm tra?</span>
              </div>
              <div>
                <ChevronRight size={16} aria-hidden="true" />
                <span>Lỗi xuất hiện khi nào và bạn đã thử xử lý ra sao?</span>
              </div>
            </div>
          </div>

          {selectedOrder ? (
            <div className={styles.infoCard}>
              <span className={styles.eyebrow}>ĐƠN ĐANG CHỌN</span>
              <h2 className={styles.infoTitle}>{formatOrderLabel(selectedOrder)}</h2>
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
