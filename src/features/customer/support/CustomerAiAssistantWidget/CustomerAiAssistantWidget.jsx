"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  Headset,
  MessageCircleMore,
  Package,
  Paperclip,
  ShieldCheck,
  SendHorizonal,
  Wrench,
} from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";

import styles from "./CustomerAiAssistantWidget.module.css";

const SUPPORT_CATEGORIES = [
  {
    key: "GENERAL",
    icon: Headset,
    title: "Hỗ trợ chung",
    greeting:
      "Mình là trợ lý AI của Roborock. Mình có thể tư vấn sản phẩm, giải thích chính sách, hướng dẫn đơn hàng và khi cần sẽ tạo ticket hỗ trợ cho bạn.",
    emptyStatePrompt: "Hỏi bất kỳ điều gì về sản phẩm, đơn hàng, bảo hành hoặc yêu cầu hỗ trợ...",
    promptChips: [
      "Bạn là ai và hỗ trợ được gì?",
      "Mình cần tư vấn model phù hợp",
      "Mình muốn hiểu chính sách bảo hành",
    ],
  },
  {
    key: "ORDER_SUPPORT",
    icon: Package,
    title: "Đơn hàng",
    greeting: "Bạn mô tả vấn đề đơn hàng, mình sẽ tạo phiếu để Service kiểm tra.",
    emptyStatePrompt: "Mô tả vấn đề đơn hàng, AI sẽ tạo ticket và chuyển Service tiếp nhận.",
    promptChips: [
      "Tôi muốn kiểm tra tiến độ giao hàng",
      "Tôi cần hỗ trợ về thanh toán",
      "Tôi muốn đổi thông tin nhận hàng",
    ],
  },
  {
    key: "PRODUCT_FAULT",
    icon: Wrench,
    title: "Máy gặp lỗi",
    greeting: "Bạn mô tả lỗi máy, có thể đính kèm ảnh/video, mình sẽ tạo ticket báo lỗi.",
    emptyStatePrompt: "Mô tả lỗi máy, AI sẽ hỏi thêm nếu cần rồi tạo ticket báo lỗi thật.",
    promptChips: [
      "Robot báo lỗi trong ứng dụng",
      "Dock không sạc hoặc không hút bụi",
      "Máy phát tiếng ồn bất thường",
    ],
  },
  {
    key: "WARRANTY",
    icon: ShieldCheck,
    title: "Bảo hành",
    greeting:
      "Bạn mô tả tình trạng cần bảo hành, mình sẽ kiểm tra đơn hàng/sản phẩm và tạo phiếu cho Service.",
    emptyStatePrompt: "Mô tả tình trạng cần bảo hành, AI sẽ tạo ticket và chuyển Service tiếp nhận.",
    promptChips: [
      "Tôi muốn tư vấn chính sách bảo hành",
      "Tôi muốn kiểm tra sản phẩm còn bảo hành không",
      "Sản phẩm có lỗi và cần hỗ trợ bảo hành",
    ],
  },
];

const QUESTION_FLOWS = {
  GENERAL: [
    {
      key: "issue_summary",
      question: "Bạn cần hỗ trợ điều gì? Hãy mô tả ngắn gọn vấn đề chính.",
      chips: [
        "Tôi cần tư vấn chính sách bảo hành",
        "Tôi muốn phản ánh chất lượng dịch vụ",
        "Tôi cần được hướng dẫn thêm",
      ],
    },
    {
      key: "desired_support",
      question: "Bạn mong muốn bên mình hỗ trợ theo hướng nào?",
      chips: ["Tư vấn và giải đáp", "Kiểm tra lại quy trình", "Gọi lại cho tôi"],
    },
  ],
  ORDER_SUPPORT: [
    {
      key: "issue_summary",
      question: "Bạn đang cần hỗ trợ đơn hàng theo hướng nào?",
      chips: [
        "Tôi muốn kiểm tra tiến độ giao hàng",
        "Tôi cần hỗ trợ về thanh toán",
        "Tôi muốn đổi thông tin nhận hàng",
      ],
    },
    {
      key: "order_reference",
      question:
        "Nếu nhớ, bạn gửi giúp mình mã đơn, thời gian mua hoặc tên sản phẩm để mình tra nhanh hơn nhé.",
      chips: [
        "Tôi chưa nhớ mã đơn",
        "Tôi nhớ thời gian mua gần đúng",
        "Tôi nhớ tên sản phẩm trong đơn",
      ],
    },
  ],
  PRODUCT_FAULT: [
    {
      key: "issue_summary",
      question: "Máy đang gặp lỗi gì? Bạn mô tả giúp mình dấu hiệu rõ nhất nhé.",
      chips: [
        "Robot báo lỗi trong ứng dụng",
        "Dock không sạc hoặc không hút bụi",
        "Máy phát tiếng ồn bất thường",
      ],
    },
    {
      key: "order_reference",
      question:
        "Nếu nhớ, bạn gửi thêm mã đơn, thời gian mua hoặc model máy để mình kiểm tra đúng thiết bị nhé.",
      chips: ["Tôi chưa nhớ mã đơn", "Tôi nhớ thời gian mua gần đúng", "Tôi nhớ tên model"],
    },
  ],
  WARRANTY: [
    {
      key: "issue_summary",
      question: "Bạn đang cần hỗ trợ bảo hành cho tình trạng nào của sản phẩm?",
      chips: [
        "Máy hoạt động bất thường",
        "Dock không hoạt động",
        "Tôi muốn kiểm tra điều kiện bảo hành",
      ],
    },
    {
      key: "order_reference",
      question:
        "Nếu nhớ, bạn gửi thêm mã đơn, thời gian mua hoặc tên sản phẩm để mình tra nhanh hơn nhé.",
      chips: [
        "Tôi chưa nhớ mã đơn",
        "Tôi nhớ thời gian mua gần đúng",
        "Tôi nhớ tên sản phẩm",
      ],
    },
  ],
};

const ASSISTANT_PROCESSING_MESSAGE =
  "Mình đang xem thông tin bạn vừa gửi, bạn chờ mình một chút nhé.";

const ASSISTANT_SESSION_STORAGE_KEY = "roborock.customer.ai-assistant.session";

function getCategoryByType(type) {
  return (
    SUPPORT_CATEGORIES.find((item) => item.key === String(type || "").toUpperCase()) ||
    SUPPORT_CATEGORIES[0]
  );
}

function getInitialType(searchParams) {
  const type = String(searchParams?.get("type") || "").trim().toUpperCase();
  return SUPPORT_CATEGORIES.some((item) => item.key === type) ? type : "GENERAL";
}

function formatTicketReference(ticket) {
  return ticket?.code || ticket?.ticketCode || ticket?.referenceCode || `#${ticket?.id || "-"}`;
}

function formatFileSize(size) {
  if (!Number.isFinite(Number(size))) return "";

  const value = Number(size);

  if (value < 1024 * 1024) {
    return `${Math.round(value / 102.4) / 10} KB`;
  }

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

function normalizeOrdersResponse(data) {
  if (Array.isArray(data)) return data;

  const candidates = [
    data?.items,
    data?.orders,
    data?.data,
    data?.data?.items,
    data?.data?.orders,
    data?.result?.items,
    data?.result?.orders,
    data?.payload?.items,
    data?.payload?.orders,
  ];

  const matched = candidates.find((value) => Array.isArray(value));
  return matched || [];
}

function getOrdersErrorMessage(error) {
  if (error?.status === 401 || error?.response?.status === 401) {
    return "Bạn cần đăng nhập lại để xem đơn hàng gần đây.";
  }

  if (error?.status === 403 || error?.response?.status === 403) {
    return "Tài khoản hiện tại chưa có quyền xem danh sách đơn hàng.";
  }

  return error?.message || "Không thể tải đơn hàng gần đây lúc này.";
}

function getOrderItems(order) {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.orderItems)) return order.orderItems;
  if (Array.isArray(order?.products)) return order.products;
  return [];
}

function getProductImage(item) {
  return (
    item?.product?.thumbnail ||
    item?.product?.images?.[0]?.imageUrl ||
    item?.product?.images?.[0]?.url ||
    item?.product?.image ||
    item?.product?.thumbnailUrl ||
    item?.thumbnail ||
    item?.images?.[0]?.imageUrl ||
    item?.images?.[0]?.url ||
    item?.image ||
    item?.thumbnailUrl ||
    ""
  );
}

function getPrimaryOrderProduct(order) {
  const firstItem = getOrderItems(order)[0];
  return firstItem?.product || firstItem || null;
}

function formatRecentOrderLabel(order) {
  const code = order?.code || `#${order?.id || "-"}`;
  const date = order?.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "";
  const productName = getPrimaryOrderProduct(order)?.name || "";

  return [code, date, productName].filter(Boolean).join(" • ");
}

function buildOrderSuggestionText(order, type) {
  const code = order?.code || `#${order?.id || "-"}`;
  const date = order?.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "";
  const productName = getPrimaryOrderProduct(order)?.name || "";

  if (type === "ORDER_SUPPORT") {
    return `Tôi cần hỗ trợ cho đơn ${code}${date ? `, mua ngày ${date}` : ""}${
      productName ? `, sản phẩm ${productName}` : ""
    }.`;
  }

  if (type === "PRODUCT_FAULT") {
    return `Máy gặp lỗi thuộc đơn ${code}${date ? `, mua ngày ${date}` : ""}${
      productName ? `, sản phẩm ${productName}` : ""
    }.`;
  }

  if (type === "WARRANTY") {
    return `Tôi muốn kiểm tra bảo hành cho sản phẩm trong đơn ${code}${
      date ? `, mua ngày ${date}` : ""
    }${productName ? `, sản phẩm ${productName}` : ""}.`;
  }

  return `Tôi cần hỗ trợ cho đơn ${code}${productName ? `, sản phẩm ${productName}` : ""}.`;
}

function buildConversationTranscript({ type, flow, answers }) {
  const orderedKeys = [
    ...flow.map((step) => step.key),
    ...Object.keys(answers).filter((key) => !flow.some((step) => step.key === key)),
  ];

  const lines = orderedKeys
    .map((key) => {
      const entry = answers[key];
      if (!entry?.answer) return null;

      return `${entry.question} ${entry.answer}`;
    })
    .filter(Boolean);

  return `${type}:\n${lines.join("\n")}`;
}

function getFollowUpPrompt(type, analysis) {
  const aiFollowUpQuestion = String(analysis?.followUpQuestion || "").trim();
  const missingFields = Array.isArray(analysis?.missingFields) ? analysis.missingFields : [];

  if (analysis?.needsMoreInfo && aiFollowUpQuestion) {
    let chips = [];

    if (missingFields.includes("ORDER_REFERENCE")) {
      chips = ["Tôi sẽ gửi thêm mã đơn hàng", "Tôi nhớ thời gian mua gần đúng", "Tôi nhớ tên sản phẩm"];
    } else if (missingFields.includes("PRODUCT_NAME")) {
      chips = ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"];
    } else if (missingFields.includes("PURCHASE_TIME")) {
      chips = ["Tôi mua trong tuần này", "Tôi mua trong tháng này", "Tôi sẽ mô tả thêm sản phẩm"];
    } else if (missingFields.includes("ISSUE_DETAILS")) {
      chips = ["Máy báo lỗi trong ứng dụng", "Dock không sạc", "Máy phát tiếng ồn bất thường"];
    }

    return {
      key: `follow_up_${missingFields[0] || "general"}`.toLowerCase(),
      question: aiFollowUpQuestion,
      chips,
    };
  }

  const matchedOrder = analysis?.verification?.matchedOrder || null;
  const matchedProduct = analysis?.verification?.matchedProduct || null;

  if (type === "ORDER_SUPPORT" && !matchedOrder) {
    return {
      key: "follow_up_order_reference",
      question:
        "Mình chưa xác định được đúng đơn hàng. Bạn gửi thêm giúp mình mã đơn, thời gian mua gần đúng, tên sản phẩm trong đơn hoặc số điện thoại đặt hàng nhé.",
      chips: ["Tôi mua trong tuần này", "Tôi nhớ tên sản phẩm", "Tôi sẽ gửi thêm mã đơn hàng"],
    };
  }

  if ((type === "PRODUCT_FAULT" || type === "WARRANTY") && !matchedOrder) {
    return {
      key: "follow_up_technical_order",
      question:
        "Mình chưa ghép được đơn hàng của thiết bị này. Bạn gửi thêm mã đơn, thời gian mua gần đúng hoặc tên sản phẩm/model để mình tìm đúng đơn trước nhé.",
      chips: ["Tôi mua gần đây", "Tôi nhớ tên model", "Tôi sẽ gửi thêm mã đơn hàng"],
    };
  }

  if ((type === "PRODUCT_FAULT" || type === "WARRANTY") && matchedOrder && !matchedProduct) {
    return {
      key: "follow_up_product_name",
      question: `Mình đã thấy đơn ${
        matchedOrder.code || `#${matchedOrder.id}`
      }, nhưng chưa chắc sản phẩm nào cần hỗ trợ. Bạn cho mình tên máy, dock hoặc phụ kiện đang gặp vấn đề nhé.`,
      chips: ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"],
    };
  }

  return null;
}

function shouldSuggestAttachment(type, analysis) {
  const missingFields = Array.isArray(analysis?.missingFields) ? analysis.missingFields : [];

  return (
    (type === "PRODUCT_FAULT" || type === "WARRANTY") &&
    (missingFields.includes("ISSUE_DETAILS") ||
      missingFields.includes("PRODUCT_NAME") ||
      Boolean(analysis?.verification?.matchedOrder))
  );
}

function buildInitialAssistantState(type) {
  const category = getCategoryByType(type);
  const flow = QUESTION_FLOWS[type] || [];
  const firstStep = type === "GENERAL" ? null : flow[0] || null;

  return {
    assistantType: type,
    assistantInput: "",
    assistantCreatedTicket: null,
    assistantStepIndex: firstStep ? 0 : -1,
    assistantAnswers: {},
    assistantFollowUp: null,
    showPromptChips: Boolean(firstStep),
    widgetOpen: false,
    assistantMessages: [
      { role: "assistant", content: category.greeting },
      ...(firstStep ? [{ role: "assistant", content: firstStep.question }] : []),
    ],
  };
}

function readPersistedAssistantState(fallbackType) {
  if (typeof window === "undefined") return null;

  try {
    const rawValue = window.sessionStorage.getItem(ASSISTANT_SESSION_STORAGE_KEY);
    if (!rawValue) return null;

    const parsedValue = JSON.parse(rawValue);
    const nextType = getCategoryByType(parsedValue?.assistantType).key || fallbackType;
    const defaults = buildInitialAssistantState(nextType);

    return {
      ...defaults,
      assistantType: nextType,
      assistantInput: typeof parsedValue?.assistantInput === "string" ? parsedValue.assistantInput : "",
      assistantCreatedTicket: parsedValue?.assistantCreatedTicket || null,
      assistantStepIndex: Number.isInteger(parsedValue?.assistantStepIndex)
        ? parsedValue.assistantStepIndex
        : defaults.assistantStepIndex,
      assistantAnswers:
        parsedValue?.assistantAnswers && typeof parsedValue.assistantAnswers === "object"
          ? parsedValue.assistantAnswers
          : {},
      assistantFollowUp:
        parsedValue?.assistantFollowUp && typeof parsedValue.assistantFollowUp === "object"
          ? parsedValue.assistantFollowUp
          : null,
      showPromptChips:
        typeof parsedValue?.showPromptChips === "boolean"
          ? parsedValue.showPromptChips
          : defaults.showPromptChips,
      widgetOpen: typeof parsedValue?.widgetOpen === "boolean" ? parsedValue.widgetOpen : false,
      assistantMessages:
        Array.isArray(parsedValue?.assistantMessages) && parsedValue.assistantMessages.length
          ? parsedValue.assistantMessages.filter(
              (message) =>
                message && typeof message.content === "string" && typeof message.role === "string",
            )
          : defaults.assistantMessages,
    };
  } catch {
    return null;
  }
}

function clearPersistedAssistantState() {
  if (typeof window === "undefined") return;

  window.sessionStorage.removeItem(ASSISTANT_SESSION_STORAGE_KEY);
}

export default function CustomerAiAssistantWidget() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const initialType = getInitialType(searchParams);
  const initialAssistantState = buildInitialAssistantState(initialType);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [assistantType, setAssistantType] = useState(initialAssistantState.assistantType);
  const [assistantInput, setAssistantInput] = useState(initialAssistantState.assistantInput);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [attachmentUploading, setAttachmentUploading] = useState(false);
  const [assistantCreatedTicket, setAssistantCreatedTicket] = useState(
    initialAssistantState.assistantCreatedTicket,
  );
  const [assistantStepIndex, setAssistantStepIndex] = useState(
    initialAssistantState.assistantStepIndex,
  );
  const [assistantAnswers, setAssistantAnswers] = useState(initialAssistantState.assistantAnswers);
  const [assistantFollowUp, setAssistantFollowUp] = useState(initialAssistantState.assistantFollowUp);
  const [showPromptChips, setShowPromptChips] = useState(initialAssistantState.showPromptChips);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [widgetOpen, setWidgetOpen] = useState(initialAssistantState.widgetOpen);
  const [assistantMessages, setAssistantMessages] = useState(
    initialAssistantState.assistantMessages,
  );
  const [assistantSessionReady, setAssistantSessionReady] = useState(false);

  const assistantMessagesRef = useRef(null);
  const assistantMessagesEndRef = useRef(null);
  const assistantSessionRestoredRef = useRef(false);
  const selectedFilesRef = useRef([]);
  const attachmentInputRef = useRef(null);
  const widgetRef = useRef(null);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent("/support")}`;
  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";

  const activeFlow = QUESTION_FLOWS[assistantType] || [];
  const activeStep = assistantFollowUp || (assistantStepIndex >= 0 ? activeFlow[assistantStepIndex] : null);
  const activeCategory = getCategoryByType(assistantType);
  const hasCreatedTicketInSession = Boolean(assistantCreatedTicket);
  const canAttachEvidence = assistantType === "PRODUCT_FAULT" || assistantType === "WARRANTY";

  const recentOrders = useMemo(() => orders.slice(0, 4), [orders]);

  const shouldShowRecentOrders = useMemo(
    () => isAuthenticated && ["ORDER_SUPPORT", "PRODUCT_FAULT", "WARRANTY"].includes(assistantType),
    [assistantType, isAuthenticated],
  );

  useEffect(() => {
    if (assistantSessionRestoredRef.current) return;

    const persistedState = readPersistedAssistantState(initialType);
    assistantSessionRestoredRef.current = true;

    if (!persistedState) {
      setAssistantSessionReady(true);
      return;
    }

    setAssistantType(persistedState.assistantType);
    setAssistantInput(persistedState.assistantInput);
    setAssistantCreatedTicket(persistedState.assistantCreatedTicket);
    setAssistantStepIndex(persistedState.assistantStepIndex);
    setAssistantAnswers(persistedState.assistantAnswers);
    setAssistantFollowUp(persistedState.assistantFollowUp);
    setShowPromptChips(persistedState.showPromptChips);
    setWidgetOpen(persistedState.widgetOpen);
    setAssistantMessages(persistedState.assistantMessages);
    setAssistantSessionReady(true);
  }, [initialType]);

  useEffect(() => {
    if (isAuthRoute) {
      setWidgetOpen(false);
      clearPersistedAssistantState();
      return;
    }

    if (!assistantSessionReady) return;

    if (assistantCreatedTicket?.id) {
      clearPersistedAssistantState();
      return;
    }

    if (typeof window === "undefined") return;

    window.sessionStorage.setItem(
      ASSISTANT_SESSION_STORAGE_KEY,
      JSON.stringify({
        assistantType,
        assistantInput,
        assistantCreatedTicket,
        assistantStepIndex,
        assistantAnswers,
        assistantFollowUp,
        showPromptChips,
        widgetOpen,
        assistantMessages,
      }),
    );
  }, [
    assistantAnswers,
    assistantCreatedTicket,
    assistantFollowUp,
    assistantInput,
    assistantMessages,
    assistantStepIndex,
    assistantType,
    assistantSessionReady,
    showPromptChips,
    widgetOpen,
    isAuthRoute,
  ]);

  useEffect(() => {
    if (!widgetOpen || isAuthRoute) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setWidgetOpen(false);
      }
    }

    function handlePointerDown(event) {
      if (!widgetRef.current?.contains(event.target)) {
        setWidgetOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isAuthRoute, widgetOpen]);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function loadOrders() {
      if (!isAuthenticated) {
        if (!cancelled) {
          setOrders([]);
          setOrdersError("");
          setOrdersLoading(false);
        }

        return;
      }

      setOrdersLoading(true);
      setOrdersError("");

      try {
        const data = await customerApi.listOrders({ limit: 8, page: 1 });
        const normalizedOrders = normalizeOrdersResponse(data);

        if (!cancelled) {
          setOrders(normalizedOrders);

          if (process.env.NODE_ENV === "development") {
            console.log("[CustomerAiAssistantWidget] listOrders raw:", data);
            console.log("[CustomerAiAssistantWidget] normalizedOrders:", normalizedOrders);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setOrders([]);
          setOrdersError(getOrdersErrorMessage(error));

          if (process.env.NODE_ENV === "development") {
            console.error("[CustomerAiAssistantWidget] listOrders failed:", error);
          }
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  useEffect(
    () => () => {
      selectedFilesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    },
    [],
  );

  useEffect(() => {
    if (!widgetOpen) return;

    const scrollContainer = assistantMessagesRef.current;
    if (!scrollContainer) return;

    window.requestAnimationFrame(() => {
      assistantMessagesEndRef.current?.scrollIntoView({
        block: "end",
        behavior: "smooth",
      });

      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    });
  }, [assistantMessages, showPromptChips, selectedFiles, widgetOpen]);

  function clearDraftFiles() {
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });

    selectedFilesRef.current = [];
    setSelectedFiles([]);
  }

  function resetAssistantSession(nextType = assistantType) {
    clearPersistedAssistantState();

    const category = getCategoryByType(nextType);
    const flow = QUESTION_FLOWS[nextType] || [];
    const firstStep = nextType === "GENERAL" ? null : flow[0] || null;

    setAssistantType(nextType);
    setAssistantInput("");
    setAssistantCreatedTicket(null);
    setAssistantStepIndex(firstStep ? 0 : -1);
    setAssistantAnswers({});
    setAssistantFollowUp(null);
    setShowPromptChips(Boolean(firstStep));
    clearDraftFiles();
    setAssistantMessages([
      { role: "assistant", content: category.greeting },
      ...(firstStep ? [{ role: "assistant", content: firstStep.question }] : []),
    ]);
  }

  function startAssistantFlow(type) {
    setWidgetOpen(true);
    resetAssistantSession(type);
  }

  function handleSelectSupportType(type) {
    startAssistantFlow(type);
  }

  function handleSelectChip(chip) {
    if (hasCreatedTicketInSession) return;

    setAssistantInput(chip);
    setShowPromptChips(false);
  }

  function handleUseRecentOrder(order) {
    if (!order) return;

    const nextType = !assistantType || assistantType === "GENERAL" ? "ORDER_SUPPORT" : assistantType;

    if (!assistantType || assistantType === "GENERAL") {
      startAssistantFlow(nextType);
    }

    setAssistantInput(buildOrderSuggestionText(order, nextType));
    setShowPromptChips(false);
    setWidgetOpen(true);
  }

  async function uploadAttachmentsToCreatedTicket(ticketId, files) {
    if (!ticketId || !files.length) return;

    setAttachmentUploading(true);

    try {
      await customerApi.uploadTicketAttachments(ticketId, files);

      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "Mình đã nhận thêm ảnh/video và gửi kèm vào ticket vừa tạo rồi nhé.",
        },
      ]);
    } catch (error) {
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: error?.message || "Mình chưa thể tải lên ảnh/video lúc này. Bạn thử lại giúp mình nhé.",
        },
      ]);
    } finally {
      setAttachmentUploading(false);
    }
  }

  async function handleFileChange(event) {
    const incomingFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!incomingFiles.length) return;

    const acceptedFiles = incomingFiles.filter(
      (file) => file.type.startsWith("image/") || file.type.startsWith("video/"),
    );

    if (!acceptedFiles.length) return;

    if (assistantCreatedTicket?.id) {
      await uploadAttachmentsToCreatedTicket(assistantCreatedTicket.id, acceptedFiles.slice(0, 5));
      return;
    }

    const remainingSlots = Math.max(0, 5 - selectedFiles.length);
    const nextFiles = acceptedFiles.slice(0, remainingSlots);

    if (!nextFiles.length) return;

    setSelectedFiles((current) => [...current, ...nextFiles.map(buildAttachmentPreview)]);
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

    if (!message || assistantLoading || attachmentUploading || hasCreatedTicketInSession) return;

    const canAnalyzeFreeform = assistantType === "GENERAL" && !assistantFollowUp;

    if (!assistantType || (!activeStep && !canAnalyzeFreeform)) {
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "Bạn hãy chọn trước một loại hỗ trợ để mình bắt đầu hỏi đúng thông tin cần thiết nhé.",
        },
      ]);

      return;
    }

    const nextAnswers =
      assistantType === "GENERAL" && !assistantFollowUp
        ? { ...assistantAnswers }
        : activeStep
          ? {
              ...assistantAnswers,
              [activeStep.key]: {
                question: activeStep.question,
                answer: message,
              },
            }
          : { ...assistantAnswers };

    const isFollowUpStep = Boolean(assistantFollowUp);

    const nextStepIndex =
      assistantType === "GENERAL" && !assistantFollowUp
        ? -1
        : activeStep
          ? isFollowUpStep
            ? assistantStepIndex
            : assistantStepIndex + 1
          : assistantStepIndex;

    const nextStep =
      activeStep && !isFollowUpStep && assistantType !== "GENERAL"
        ? activeFlow[nextStepIndex] || null
        : null;

    setAssistantMessages((current) => [...current, { role: "user", content: message }]);
    setAssistantInput("");
    setShowPromptChips(false);
    setAssistantAnswers(nextAnswers);

    if (assistantType === "GENERAL" || isFollowUpStep) {
      setAssistantFollowUp(null);
    }

    if (!isAuthenticated) {
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            "Mình đã ghi nhận thông tin ban đầu. Bạn đăng nhập giúp mình để mình tiếp tục hỏi và tạo ticket trực tiếp cho bạn nhé.",
        },
      ]);

      return;
    }

    if (nextStep) {
      setAssistantStepIndex(nextStepIndex);
      setShowPromptChips(Boolean(nextStep.chips?.length));
      setAssistantMessages((current) => [...current, { role: "assistant", content: nextStep.question }]);

      return;
    }

    setAssistantLoading(true);
    setAssistantMessages((current) => [
      ...current,
      { role: "assistant", content: ASSISTANT_PROCESSING_MESSAGE, pending: true },
    ]);

    try {
      const transcript = Object.keys(nextAnswers).length
        ? buildConversationTranscript({
            type: assistantType,
            flow: activeFlow,
            answers: nextAnswers,
          })
        : `${assistantType}:\n${message}`;

      const analysis = await customerApi.analyzeSupportRequest({ message: transcript });
      const followUpPrompt = getFollowUpPrompt(assistantType, analysis);
      const suggestAttachment = shouldSuggestAttachment(assistantType, analysis);

      if (followUpPrompt) {
        const assistantReply = String(analysis?.reply || "").trim();
        const followUpQuestion = String(followUpPrompt.question || "").trim();

        const shouldShowReplyFirst =
          assistantReply &&
          assistantReply !== followUpQuestion &&
          !assistantReply.endsWith(followUpQuestion);

        setAssistantFollowUp(followUpPrompt);
        setShowPromptChips(Boolean(followUpPrompt.chips?.length));
        setAssistantMessages((current) => [
          ...current.filter((item) => !item.pending),
          ...(shouldShowReplyFirst ? [{ role: "assistant", content: assistantReply }] : []),
          {
            role: "assistant",
            content: followUpQuestion || "Mình cần hỏi thêm một chút để tạo ticket đúng cho bạn nhé.",
          },
          ...(suggestAttachment
            ? [
                {
                  role: "assistant",
                  content:
                    "Nếu bạn có ảnh hoặc video chứng minh lỗi thì có thể đính kèm ngay bằng nút kẹp giấy bên dưới. Nếu không có, bạn cứ trả lời bằng chữ cũng được nhé.",
                },
              ]
            : []),
        ]);

        return;
      }

      if (analysis?.recommendedAction === "RESPOND_ONLY" || !analysis?.shouldCreateTicket) {
        setAssistantStepIndex(-1);
        setAssistantFollowUp(null);
        setShowPromptChips(false);
        setAssistantAnswers({});
        setAssistantType("GENERAL");
        setAssistantMessages((current) => [
          ...current.filter((item) => !item.pending),
          {
            role: "assistant",
            content: analysis?.reply || "Mình đã trả lời theo thông tin hiện có cho bạn rồi nhé.",
          },
        ]);

        return;
      }

      const result = await customerApi.createTicketWithAssistant({
        message: transcript,
        type: assistantType,
      });

      const createdTicket = result?.createdTicket || null;

      if (createdTicket?.id && selectedFilesRef.current.length) {
        await customerApi.uploadTicketAttachments(
          createdTicket.id,
          selectedFilesRef.current.map((item) => item.file),
        );
      }

      setAssistantCreatedTicket(createdTicket);
      setAssistantStepIndex(activeFlow.length);
      setAssistantFollowUp(null);
      setAssistantMessages((current) => [
        ...current.filter((item) => !item.pending),
        {
          role: "assistant",
          content: result?.reply || "Mình đã đủ thông tin và đã tạo ticket hỗ trợ cho bạn rồi nhé.",
        },
        ...(createdTicket
          ? [
              {
                role: "assistant",
                content: `Đã tạo ticket ${formatTicketReference(
                  createdTicket,
                )} thành công. Bạn có thể theo dõi chi tiết ở trang hỗ trợ.`,
              },
            ]
          : []),
      ]);

      clearDraftFiles();
    } catch (error) {
      setAssistantMessages((current) => [
        ...current.filter((item) => !item.pending),
        {
          role: "assistant",
          content:
            error?.message ||
            "Mình chưa thể tạo ticket lúc này. Bạn thử trả lời lại ngắn gọn hơn hoặc dùng form thủ công dự phòng nhé.",
        },
      ]);
    } finally {
      setAssistantLoading(false);
    }
  }

  if (isAuthRoute) {
    return null;
  }

  return (
    <div ref={widgetRef} className={`${styles.widget} ${widgetOpen ? styles.widgetOpen : styles.widgetClosed}`}>
      {widgetOpen ? (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.headerTitle}>
              <MessageCircleMore size={18} aria-hidden="true" />
              <div>
                <strong>Trợ lý AI Roborock</strong>
                <span>Trợ lý hỗ trợ toàn website</span>
              </div>
            </div>

            <button
              type="button"
              className={styles.minimizeButton}
              onClick={() => setWidgetOpen(false)}
              aria-label="Thu gọn trợ lý"
            >
              <ChevronDown size={18} aria-hidden="true" />
            </button>
          </div>

          <div className={styles.typeButtonRow}>
            {SUPPORT_CATEGORIES.map((category) => {
              const CategoryIcon = category.icon;

              return (
                <button
                  key={category.key}
                  type="button"
                  className={`${styles.typeButton} ${
                    assistantType === category.key ? styles.typeButtonActive : ""
                  }`}
                  onClick={() => handleSelectSupportType(category.key)}
                >
                  <CategoryIcon size={15} aria-hidden="true" />
                  <span>{category.title}</span>
                </button>
              );
            })}
          </div>

          {shouldShowRecentOrders ? (
            <div className={styles.recentOrdersCard}>
              <div className={styles.recentOrdersHeader}>
                <strong>Đơn hàng gần đây</strong>
                <span>{ordersLoading ? "Đang tải..." : "Chọn nhanh để tra cứu"}</span>
              </div>

              {ordersLoading ? (
                <p className={styles.recentOrderEmpty}>Đang tải đơn hàng gần đây...</p>
              ) : ordersError ? (
                <p className={styles.recentOrderEmpty}>{ordersError}</p>
              ) : recentOrders.length ? (
                <div className={styles.recentOrdersList}>
                  {recentOrders.map((order) => {
                    const product = getPrimaryOrderProduct(order);
                    const image = getProductImage(getOrderItems(order)[0]);

                    return (
                      <button
                        key={order.id || order.code}
                        type="button"
                        className={styles.recentOrderItem}
                        onClick={() => handleUseRecentOrder(order)}
                      >
                        <div className={styles.recentOrderThumb}>
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={image}
                              alt={product?.name || order.code || `Đơn ${order.id}`}
                            />
                          ) : (
                            <Package size={16} aria-hidden="true" />
                          )}
                        </div>

                        <div className={styles.recentOrderBody}>
                          <strong>{order.code || `#${order.id}`}</strong>
                          <span>{formatRecentOrderLabel(order) || "Đơn hàng gần đây"}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className={styles.recentOrderEmpty}>
                  Chưa thấy đơn hàng gần đây. Bạn vẫn có thể mô tả để Service kiểm tra thủ công.
                </p>
              )}
            </div>
          ) : null}

          <div ref={assistantMessagesRef} className={styles.messages}>
            {assistantMessages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`${styles.message} ${
                  message.role === "user" ? styles.userMessage : styles.systemMessage
                }`}
              >
                {message.content}
              </div>
            ))}

            <div ref={assistantMessagesEndRef} />
          </div>

          {activeStep && showPromptChips ? (
            <div className={styles.promptChipRow}>
              {activeStep.chips?.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => handleSelectChip(chip)}
                  disabled={hasCreatedTicketInSession}
                >
                  {chip}
                </button>
              ))}
            </div>
          ) : null}

          {!activeStep && !hasCreatedTicketInSession ? (
            <div className={styles.promptChipRow}>
              {activeCategory.promptChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => setAssistantInput(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
          ) : null}

          {selectedFiles.length ? (
            <div className={styles.attachmentDraftList}>
              {selectedFiles.map((item) => (
                <div key={item.id} className={styles.attachmentDraftItem}>
                  <div className={styles.attachmentDraftMeta}>
                    <strong>{item.name}</strong>
                    <span>
                      {item.type.startsWith("video/") ? "Video" : "Ảnh"} • {formatFileSize(item.size)}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={styles.attachmentDraftRemove}
                    onClick={() => removeSelectedFile(item.id)}
                  >
                    Bỏ
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <form className={styles.composer} onSubmit={handleAssistantSubmit}>
            <textarea
              value={assistantInput}
              onChange={(event) => setAssistantInput(event.target.value)}
              disabled={hasCreatedTicketInSession}
              placeholder={
                hasCreatedTicketInSession
                  ? "Ticket đã được tạo trong phiên này. Bạn có thể gửi thêm ảnh/video hoặc bắt đầu ticket mới."
                  : activeStep
                    ? "Trả lời câu hỏi hiện tại của trợ lý..."
                    : activeCategory.emptyStatePrompt
              }
            />

            <input
              ref={attachmentInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileChange}
              className={styles.hiddenAttachmentInput}
            />

            <div className={styles.composerActions}>
              <div className={styles.primaryActions}>
                {canAttachEvidence ? (
                  <button
                    type="button"
                    className={styles.inlineButton}
                    onClick={() => attachmentInputRef.current?.click()}
                    disabled={attachmentUploading}
                  >
                    <Paperclip size={16} aria-hidden="true" />
                    <span>
                      {hasCreatedTicketInSession
                        ? attachmentUploading
                          ? "Đang gửi ảnh/video..."
                          : "Gửi thêm ảnh/video"
                        : selectedFiles.length
                          ? `Đính kèm (${selectedFiles.length})`
                          : "Đính kèm"}
                    </span>
                  </button>
                ) : null}

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={assistantLoading || attachmentUploading || hasCreatedTicketInSession}
                >
                  <SendHorizonal size={16} aria-hidden="true" />
                  <span>{assistantLoading ? "Đang tạo ticket..." : "Gửi"}</span>
                </button>
              </div>

              {isAuthenticated ? (
                <button
                  type="button"
                  className={styles.inlineButton}
                  onClick={() => resetAssistantSession(assistantType)}
                >
                  {assistantCreatedTicket ? "Ticket mới" : "Làm mới"}
                </button>
              ) : (
                <Link href={loginRedirectHref} className={styles.inlineButton}>
                  Đăng nhập
                </Link>
              )}
            </div>
          </form>

          <div className={styles.footerLinks}>
            <Link href="/support" className={styles.footerLink}>
              Xem lịch sử ticket
            </Link>

            {!hasCreatedTicketInSession ? (
              <Link href={`/support/new?type=${assistantType}`} className={styles.footerLink}>
                Form thủ công
              </Link>
            ) : null}
          </div>

          {assistantCreatedTicket ? (
            <div className={styles.successPill}>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{formatTicketReference(assistantCreatedTicket)}</span>
            </div>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          className={styles.launcher}
          onClick={() => setWidgetOpen(true)}
          aria-label="Mở trợ lý AI Roborock"
        >
          <MessageCircleMore size={18} aria-hidden="true" />

          <div>
            <strong>Trợ lý AI Roborock</strong>
            <span>Hỏi đáp & tạo ticket</span>
          </div>
        </button>
      )}
    </div>
  );
}
