"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  Headset,
  MessageCircleMore,
  Package,
  Paperclip,
  RefreshCw,
  SendHorizonal,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";

import styles from "./CustomerAiAssistantWidget.module.css";

let messageSequence = 0;

const SUPPORT_CATEGORIES = [
  {
    key: "ORDER_SUPPORT",
    icon: Package,
    title: "Kiểm tra đơn hàng",
    greeting:
      "Bạn nhập mã đơn hàng hoặc số điện thoại đặt hàng, mình sẽ hỗ trợ kiểm tra.",
    emptyStatePrompt: "Nhập câu hỏi của bạn...",
    promptChips: [
      "Tôi chưa nhớ mã đơn",
      "Tôi nhớ thời gian mua gần đúng",
      "Tôi nhớ tên sản phẩm trong đơn",
    ],
  },
  {
    key: "WARRANTY",
    icon: ShieldCheck,
    title: "Bảo hành",
    greeting:
      "Bạn cần hỗ trợ bảo hành theo tình trạng nào? Mình sẽ hướng dẫn tiếp theo cho bạn.",
    emptyStatePrompt: "Nhập câu hỏi của bạn...",
    promptChips: [
      "Máy hoạt động bất thường",
      "Dock không hoạt động",
      "Tôi muốn kiểm tra điều kiện bảo hành",
    ],
  },
  {
    key: "PRODUCT_FAULT",
    icon: Wrench,
    title: "Máy gặp lỗi",
    greeting:
      "Máy đang gặp lỗi gì? Bạn mô tả giúp mình dấu hiệu rõ nhất nhé.",
    emptyStatePrompt: "Nhập câu hỏi của bạn...",
    promptChips: [
      "Robot báo lỗi trong ứng dụng",
      "Dock không sạc hoặc không hút bụi",
      "Máy phát tiếng ồn bất thường",
    ],
  },
  {
    key: "GENERAL",
    icon: Headset,
    title: "Tư vấn sản phẩm",
    greeting:
      "Bạn đang quan tâm sản phẩm hoặc cần tư vấn theo nhu cầu nào? Mình có thể gợi ý nhanh cho bạn.",
    emptyStatePrompt: "Nhập câu hỏi của bạn...",
    promptChips: [
      "Tư vấn sản phẩm",
      "Mình cần tư vấn model phù hợp",
      "Giải thích chính sách bảo hành",
    ],
  },
];

const INITIAL_QUICK_ACTIONS = [
  { id: "intent-order", label: "Kiểm tra đơn hàng", value: "Kiểm tra đơn hàng", nextIntent: "ORDER_SUPPORT" },
  { id: "intent-warranty", label: "Bảo hành", value: "Bảo hành", nextIntent: "WARRANTY" },
  { id: "intent-fault", label: "Máy gặp lỗi", value: "Máy gặp lỗi", nextIntent: "PRODUCT_FAULT" },
  { id: "intent-general", label: "Tư vấn sản phẩm", value: "Tư vấn sản phẩm", nextIntent: "GENERAL" },
];

const QUESTION_FLOWS = {
  GENERAL: [
    {
      key: "issue_summary",
      question: "Bạn đang cần mình hỗ trợ điều gì? Mô tả ngắn gọn giúp mình nhé.",
      chips: [
        "Tôi cần tư vấn chính sách bảo hành",
        "Tôi muốn phản ánh chất lượng dịch vụ",
        "Tôi cần được hướng dẫn thêm",
      ],
    },
    {
      key: "desired_support",
      question: "Bạn muốn Roborock hỗ trợ theo hướng nào?",
      chips: ["Tư vấn và giải đáp", "Kiểm tra lại quy trình", "Gọi lại cho tôi"],
    },
  ],
  ORDER_SUPPORT: [
    {
      key: "issue_summary",
      question: "Bạn cần hỗ trợ đơn hàng theo hướng nào?",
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
      chips: ["Tôi chưa nhớ mã đơn", "Tôi nhớ thời gian mua gần đúng", "Tôi nhớ tên sản phẩm"],
    },
  ],
};

const ASSISTANT_PROCESSING_MESSAGE = "Trợ lý Roborock đang trả lời...";
const ASSISTANT_SESSION_STORAGE_KEY = "roborock.customer.ai-assistant.session";
const HUMANIZED_RESPONSE_DELAY_MS = 700;

function createMessageId(prefix = "msg") {
  messageSequence += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${messageSequence}`;
}

function createActions(chips = [], nextIntent = null) {
  return chips.map((chip, index) => ({
    id: `${String(nextIntent || chip).toLowerCase().replace(/\s+/g, "-")}-${index}`,
    label: chip,
    value: chip,
    nextIntent,
  }));
}

function createMessage(role, content, options = {}) {
  return {
    id: options.id || createMessageId(role),
    role,
    content,
    actions: options.actions || [],
    actionsDisabled: Boolean(options.actionsDisabled),
    pending: Boolean(options.pending),
  };
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function normalizeStoredMessages(messages) {
  if (!Array.isArray(messages) || !messages.length) {
    return [];
  }

  const seenIds = new Set();

  return messages
    .filter(
      (message) =>
        message &&
        typeof message.content === "string" &&
        typeof message.role === "string",
    )
    .map((message) => {
      const nextId =
        typeof message.id === "string" && message.id.trim() && !seenIds.has(message.id)
          ? message.id
          : createMessageId(message.role || "msg");

      seenIds.add(nextId);

      return {
        ...message,
        id: nextId,
        actions: Array.isArray(message.actions) ? message.actions : [],
        actionsDisabled: Boolean(message.actionsDisabled),
        pending: Boolean(message.pending),
      };
    });
}

function getCategoryByType(type) {
  return (
    SUPPORT_CATEGORIES.find((item) => item.key === String(type || "").toUpperCase()) ||
    SUPPORT_CATEGORIES[SUPPORT_CATEGORIES.length - 1]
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

function getOrderTimestamp(order) {
  const createdAt = order?.createdAt ? new Date(order.createdAt).getTime() : 0;
  return Number.isFinite(createdAt) ? createdAt : 0;
}

function getOrderItems(order) {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.orderItems)) return order.orderItems;
  if (Array.isArray(order?.products)) return order.products;
  return [];
}

function normalizeRecentOrders(data) {
  const source = Array.isArray(data?.items) ? data.items : normalizeOrdersResponse(data);

  return source
    .filter((order) => order && (order.id != null || order.code || getOrderItems(order).length))
    .sort((left, right) => {
      const timeDiff = getOrderTimestamp(right) - getOrderTimestamp(left);
      if (timeDiff !== 0) return timeDiff;
      return Number(right?.id || 0) - Number(left?.id || 0);
    });
}

function getOrdersErrorMessage(error) {
  if (error?.status === 401 || error?.response?.status === 401) {
    return "Bạn cần đăng nhập lại để xem đơn hàng gần đây.";
  }

  if (error?.status === 403 || error?.response?.status === 403) {
    return "Tài khoản hiện tại chưa có quyền xem danh sách đơn hàng.";
  }

  return error?.message || "Chưa thể tải đơn hàng gần đây lúc này.";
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
      chips = [
        "Tôi sẽ gửi thêm mã đơn hàng",
        "Tôi nhớ thời gian mua gần đúng",
        "Tôi nhớ tên sản phẩm",
      ];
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

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function shouldSkipAnalysisStep(type, flow, answers, followUp) {
  if (type === "GENERAL" || followUp) return false;
  if (!Array.isArray(flow) || !flow.length) return false;

  const completedAnswers = Object.values(answers || {}).filter((entry) => entry?.answer).length;
  return completedAnswers >= flow.length;
}

function isOrderLookupMessage(message) {
  const normalizedMessage = normalizeText(message);
  if (!normalizedMessage) return false;

  return (
    /rbv-[a-z0-9-]+/.test(normalizedMessage) ||
    /\d{8,}/.test(normalizedMessage) ||
    /(?:ma don|so dien thoai|ten san pham|ten model|mua gan day|tuan nay|thang nay|don hang)/.test(
      normalizedMessage,
    )
  );
}

function isGeneralTopicSwitchMessage(message) {
  const normalizedMessage = normalizeText(message);
  if (!normalizedMessage) return false;

  return /^(?:ban la ai|ai vay|gioi thieu|ban lam duoc gi|co the lam gi|ho tro duoc gi)\b/.test(
    normalizedMessage,
  );
}

function getInitialAssistantMessage() {
  return createMessage(
    "assistant",
    "Xin chào, mình có thể hỗ trợ bạn kiểm tra đơn hàng, bảo hành, lỗi máy hoặc tư vấn sản phẩm.",
    { actions: INITIAL_QUICK_ACTIONS },
  );
}

function getStepMessage(type, step) {
  if (!step) return null;

  return createMessage("assistant", step.question, {
    actions: createActions(step.chips || []),
  });
}

function getIntentResponse(type) {
  const category = getCategoryByType(type);
  const flow = QUESTION_FLOWS[type] || [];

  if (type === "ORDER_SUPPORT") {
    return {
      stepIndex: 1,
      message: createMessage("assistant", category.greeting, {
        actions: createActions(category.promptChips),
      }),
    };
  }

  if (type === "GENERAL") {
    return {
      stepIndex: -1,
      message: createMessage("assistant", category.greeting, {
        actions: createActions(category.promptChips),
      }),
    };
  }

  const firstStep = flow[0] || null;
  return {
    stepIndex: firstStep ? 0 : -1,
    message: createMessage("assistant", category.greeting, {
      actions: createActions(category.promptChips),
    }),
  };
}

function buildInitialAssistantState(type) {
  return {
    assistantType: type,
    assistantInput: "",
    assistantCreatedTicket: null,
    assistantStepIndex: -1,
    assistantAnswers: {},
    assistantFollowUp: null,
    widgetOpen: false,
    assistantMessages: [getInitialAssistantMessage()],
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
      widgetOpen: typeof parsedValue?.widgetOpen === "boolean" ? parsedValue.widgetOpen : false,
      assistantMessages:
        Array.isArray(parsedValue?.assistantMessages) && parsedValue.assistantMessages.length
          ? normalizeStoredMessages(parsedValue.assistantMessages)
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
  const initialAssistantState = useMemo(
    () => buildInitialAssistantState(initialType),
    [initialType],
  );
  const hasHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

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
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [widgetOpen, setWidgetOpen] = useState(initialAssistantState.widgetOpen);
  const [assistantMessages, setAssistantMessages] = useState(
    initialAssistantState.assistantMessages,
  );

  const assistantMessagesRef = useRef(null);
  const assistantMessagesEndRef = useRef(null);
  const selectedFilesRef = useRef([]);
  const attachmentInputRef = useRef(null);
  const widgetRef = useRef(null);
  const restoredPersistedStateRef = useRef(false);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent("/support")}`;
  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";

  const activeFlow = QUESTION_FLOWS[assistantType] || [];
  const activeStep =
    assistantFollowUp || (assistantStepIndex >= 0 ? activeFlow[assistantStepIndex] : null);
  const hasCreatedTicketInSession = Boolean(assistantCreatedTicket);
  const canAttachEvidence = assistantType === "PRODUCT_FAULT" || assistantType === "WARRANTY";
  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);
  const isWidgetOpen = hasHydrated && widgetOpen;
  const latestUserMessage = (() => {
    for (let index = assistantMessages.length - 1; index >= 0; index -= 1) {
      if (assistantMessages[index]?.role === "user") {
        return String(assistantMessages[index].content || "");
      }
    }
    return "";
  })();
  const shouldShowOrderPicker = (() => {
    if (!isAuthenticated) return false;
    if (!["ORDER_SUPPORT", "WARRANTY", "PRODUCT_FAULT"].includes(assistantType)) return false;
    if (latestUserMessage && !isOrderLookupMessage(latestUserMessage)) return false;

    if (activeStep?.key === "order_reference") {
      return true;
    }

    const followUpKey = String(assistantFollowUp?.key || "").toLowerCase();
    if (followUpKey.includes("order")) {
      return true;
    }

    const orderReferenceAnswer = String(assistantAnswers?.order_reference?.answer || "").toLowerCase();
    return (
      orderReferenceAnswer.includes("chưa nhớ mã đơn") ||
      orderReferenceAnswer.includes("mã đơn") ||
      orderReferenceAnswer.includes("số điện thoại")
    );
  })();

  const latestAssistantMessage = (() => {
    for (let index = assistantMessages.length - 1; index >= 0; index -= 1) {
      if (assistantMessages[index]?.role === "assistant") {
        return assistantMessages[index];
      }
    }

    return null;
  })();
  const hasPendingAssistantMessage = assistantMessages.some((message) => message?.pending);
  const normalizedLatestUserMessage = normalizeText(latestUserMessage);
  const normalizedOrderReferenceAnswer = normalizeText(assistantAnswers?.order_reference?.answer);
  const currentFollowUpKey = String(assistantFollowUp?.key || "").toLowerCase();
  const needsExplicitOrderSelection =
    normalizedLatestUserMessage.includes("chua nho ma don") ||
    normalizedLatestUserMessage.includes("so dien thoai") ||
    normalizedOrderReferenceAnswer.includes("chua nho ma don") ||
    normalizedOrderReferenceAnswer.includes("so dien thoai") ||
    currentFollowUpKey.includes("order");
  const shouldRenderOrderPicker =
    shouldShowOrderPicker && !hasPendingAssistantMessage && needsExplicitOrderSelection;
  const shouldRenderOrderFallbackMessage =
    shouldRenderOrderPicker &&
    !recentOrders.length &&
    !ordersLoading &&
    !ordersError &&
    !assistantFollowUp &&
    !latestAssistantMessage?.actions?.length;

  useEffect(() => {
    if (!hasHydrated) return undefined;
    if (restoredPersistedStateRef.current) return undefined;

    const timer = window.setTimeout(() => {
      const persistedAssistantState = readPersistedAssistantState(initialType);
      if (!persistedAssistantState) {
        restoredPersistedStateRef.current = true;
        return;
      }

      restoredPersistedStateRef.current = true;
      setAssistantType(persistedAssistantState.assistantType);
      setAssistantInput(persistedAssistantState.assistantInput);
      setAssistantCreatedTicket(persistedAssistantState.assistantCreatedTicket);
      setAssistantStepIndex(persistedAssistantState.assistantStepIndex);
      setAssistantAnswers(persistedAssistantState.assistantAnswers);
      setAssistantFollowUp(persistedAssistantState.assistantFollowUp);
      setWidgetOpen(persistedAssistantState.widgetOpen);
      setAssistantMessages(persistedAssistantState.assistantMessages);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hasHydrated, initialType]);

  useEffect(() => {
    if (!hasHydrated) return;

    if (isAuthRoute) {
      clearPersistedAssistantState();
      return;
    }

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
    hasHydrated,
    isAuthRoute,
    widgetOpen,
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
        const normalizedOrders = normalizeRecentOrders(data);
        if (!cancelled) {
          setOrders(normalizedOrders);
        }
      } catch (error) {
        if (!cancelled) {
          setOrders([]);
          setOrdersError(getOrdersErrorMessage(error));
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
  }, [assistantMessages, selectedFiles, widgetOpen]);

  function appendMessages(nextMessages) {
    setAssistantMessages((current) => [...current, ...nextMessages]);
  }

  function disableMessageActions(messageId) {
    setAssistantMessages((current) =>
      current.map((message) =>
        message.id === messageId ? { ...message, actionsDisabled: true } : message,
      ),
    );
  }

  function removeTypingMessage() {
    setAssistantMessages((current) => current.filter((message) => !message.pending));
  }

  function pushTypingMessage() {
    appendMessages([
      createMessage("assistant", ASSISTANT_PROCESSING_MESSAGE, {
        id: createMessageId("typing"),
        pending: true,
      }),
    ]);
  }

  function clearDraftFiles() {
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });

    selectedFilesRef.current = [];
    setSelectedFiles([]);
  }

  function resetAssistantSession(nextType = "GENERAL") {
    clearPersistedAssistantState();
    setAssistantType(nextType);
    setAssistantInput("");
    setAssistantCreatedTicket(null);
    setAssistantStepIndex(-1);
    setAssistantAnswers({});
    setAssistantFollowUp(null);
    clearDraftFiles();
    setAssistantMessages([getInitialAssistantMessage()]);
  }

  async function handleSelectSupportType(type, sourceMessageId = null, userLabel = null) {
    const normalizedType = getCategoryByType(type).key;
    const { stepIndex, message } = getIntentResponse(normalizedType);

    if (sourceMessageId) {
      disableMessageActions(sourceMessageId);
    }

    setWidgetOpen(true);
    setAssistantType(normalizedType);
    setAssistantInput("");
    setAssistantCreatedTicket(null);
    setAssistantAnswers({});
    setAssistantFollowUp(null);
    setAssistantStepIndex(stepIndex);

    appendMessages([createMessage("user", userLabel || getCategoryByType(normalizedType).title)]);
    pushTypingMessage();
    await wait(HUMANIZED_RESPONSE_DELAY_MS);
    removeTypingMessage();
    appendMessages([message]);
  }

  function handleUseRecentOrder(order) {
    if (!order) return;
    void submitUserMessage(buildOrderSuggestionText(order, assistantType));
  }

  async function uploadAttachmentsToCreatedTicket(ticketId, files) {
    if (!ticketId || !files.length) return;

    setAttachmentUploading(true);

    try {
      await customerApi.uploadTicketAttachments(ticketId, files);
      appendMessages([
        createMessage("assistant", "Mình đã nhận thêm ảnh hoặc video và gửi kèm vào yêu cầu hỗ trợ rồi nhé."),
      ]);
    } catch (error) {
      appendMessages([
        createMessage(
          "assistant",
          error?.message || "Mình chưa thể tải lên ảnh hoặc video lúc này. Bạn thử lại giúp mình nhé.",
        ),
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

  async function submitUserMessage(message, options = {}) {
    const trimmedMessage = String(message || "").trim();
    if (!trimmedMessage || assistantLoading || attachmentUploading || hasCreatedTicketInSession) return;

    const shouldExitOrderLookupFlow =
      shouldShowOrderPicker &&
      !isOrderLookupMessage(trimmedMessage) &&
      isGeneralTopicSwitchMessage(trimmedMessage);

    const effectiveAssistantType = shouldExitOrderLookupFlow ? "GENERAL" : assistantType;
    const effectiveAssistantFollowUp = shouldExitOrderLookupFlow ? null : assistantFollowUp;
    const effectiveAssistantAnswers = shouldExitOrderLookupFlow ? {} : assistantAnswers;
    const effectiveActiveFlow = QUESTION_FLOWS[effectiveAssistantType] || [];
    const effectiveActiveStep =
      effectiveAssistantFollowUp ||
      (assistantStepIndex >= 0 ? effectiveActiveFlow[assistantStepIndex] : null);

    const canAnalyzeFreeform =
      effectiveAssistantType === "GENERAL" && !effectiveAssistantFollowUp;

    if (!effectiveAssistantType || (!effectiveActiveStep && !canAnalyzeFreeform)) {
      pushTypingMessage();
      await wait(HUMANIZED_RESPONSE_DELAY_MS);
      removeTypingMessage();
      appendMessages([
        createMessage("assistant", "Bạn chọn giúp mình một nhóm hỗ trợ để mình hỏi đúng thông tin cần thiết nhé."),
      ]);
      return;
    }

    if (options.sourceMessageId) {
      disableMessageActions(options.sourceMessageId);
    }

    const nextAnswers =
      effectiveAssistantType === "GENERAL" && !effectiveAssistantFollowUp
        ? { ...effectiveAssistantAnswers }
        : effectiveActiveStep
          ? {
              ...effectiveAssistantAnswers,
              [effectiveActiveStep.key]: {
                question: effectiveActiveStep.question,
                answer: trimmedMessage,
              },
            }
          : { ...effectiveAssistantAnswers };

    const isFollowUpStep = Boolean(effectiveAssistantFollowUp);
    const nextStepIndex =
      effectiveAssistantType === "GENERAL" && !effectiveAssistantFollowUp
        ? -1
        : effectiveActiveStep
          ? isFollowUpStep
            ? assistantStepIndex
            : assistantStepIndex + 1
          : assistantStepIndex;

    const nextStep =
      effectiveActiveStep && !isFollowUpStep && effectiveAssistantType !== "GENERAL"
        ? effectiveActiveFlow[nextStepIndex] || null
        : null;

    appendMessages([createMessage("user", trimmedMessage)]);
    setAssistantInput("");
    setAssistantAnswers(nextAnswers);

    if (shouldExitOrderLookupFlow) {
      setAssistantType("GENERAL");
      setAssistantStepIndex(-1);
      setAssistantFollowUp(null);
      setAssistantAnswers({});
    } else if (assistantType === "GENERAL" || isFollowUpStep) {
      setAssistantFollowUp(null);
    }

    if (!isAuthenticated) {
      pushTypingMessage();
      await wait(HUMANIZED_RESPONSE_DELAY_MS);
      removeTypingMessage();
      appendMessages([
        createMessage(
          "assistant",
          "Mình đã ghi nhận thông tin ban đầu. Bạn đăng nhập giúp mình để mình tiếp tục hỗ trợ và tạo ticket trực tiếp cho bạn nhé.",
        ),
      ]);
      return;
    }

    if (nextStep) {
      setAssistantStepIndex(nextStepIndex);
      pushTypingMessage();
      await wait(HUMANIZED_RESPONSE_DELAY_MS);
      removeTypingMessage();
      appendMessages([getStepMessage(assistantType, nextStep)]);
      return;
    }

    setAssistantLoading(true);
    pushTypingMessage();

    try {
      const transcript = Object.keys(nextAnswers).length
        ? buildConversationTranscript({
            type: effectiveAssistantType,
            flow: effectiveActiveFlow,
            answers: nextAnswers,
          })
        : `${effectiveAssistantType}:\n${trimmedMessage}`;

      const skipAnalysisStep = shouldSkipAnalysisStep(
        effectiveAssistantType,
        effectiveActiveFlow,
        nextAnswers,
        effectiveAssistantFollowUp,
      );

      if (!skipAnalysisStep) {
        const analysis = await customerApi.analyzeSupportRequest({ message: transcript });
      const followUpPrompt = getFollowUpPrompt(effectiveAssistantType, analysis);
      const suggestAttachment = shouldSuggestAttachment(effectiveAssistantType, analysis);

      removeTypingMessage();

      if (followUpPrompt) {
        const assistantReply = String(analysis?.reply || "").trim();
        const followUpQuestion = String(followUpPrompt.question || "").trim();
        const shouldShowReplyFirst =
          assistantReply &&
          assistantReply !== followUpQuestion &&
          !assistantReply.endsWith(followUpQuestion);

        setAssistantFollowUp(followUpPrompt);
        appendMessages([
          ...(shouldShowReplyFirst ? [createMessage("assistant", assistantReply)] : []),
          createMessage(
            "assistant",
            followUpQuestion || "Mình cần hỏi thêm một chút để tạo ticket đúng cho bạn nhé.",
            {
              actions: createActions(followUpPrompt.chips || []),
            },
          ),
          ...(suggestAttachment
            ? [
                createMessage(
                  "assistant",
                  "Nếu có ảnh hoặc video minh họa, bạn có thể gửi kèm bằng nút đính kèm ở dưới nhé.",
                ),
              ]
            : []),
        ]);
        return;
      }

      if (analysis?.recommendedAction === "RESPOND_ONLY" || !analysis?.shouldCreateTicket) {
        setAssistantStepIndex(-1);
        setAssistantFollowUp(null);
        setAssistantAnswers({});
        setAssistantType("GENERAL");
        appendMessages([
          createMessage(
            "assistant",
            analysis?.reply || "Mình đã phản hồi theo thông tin hiện có cho bạn rồi nhé.",
          ),
        ]);
        return;
      }

      }

      removeTypingMessage();

      const result = await customerApi.createTicketWithAssistant({
        message: transcript,
        type: effectiveAssistantType,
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
      appendMessages([
        createMessage(
          "assistant",
          result?.reply || "Mình đã đủ thông tin và đã tạo yêu cầu hỗ trợ cho bạn rồi nhé.",
        ),
        ...(createdTicket
          ? [
              createMessage(
                "assistant",
                `Đã tạo ticket ${formatTicketReference(
                  createdTicket,
                )}. Bạn có thể theo dõi tiến độ ở lịch sử hỗ trợ.`,
              ),
            ]
          : []),
      ]);
      clearDraftFiles();
    } catch (error) {
      removeTypingMessage();
      appendMessages([
        createMessage(
          "assistant",
          error?.message ||
            "Mình chưa thể tạo ticket lúc này. Bạn thử mô tả ngắn gọn hơn hoặc dùng tạo ticket thủ công giúp mình nhé.",
        ),
      ]);
    } finally {
      setAssistantLoading(false);
    }
  }

  async function handleAssistantSubmit(event) {
    event.preventDefault();
    await submitUserMessage(assistantInput);
  }

  function handleActionClick(message, action) {
    if (action.nextIntent && INITIAL_QUICK_ACTIONS.some((item) => item.nextIntent === action.nextIntent)) {
      void handleSelectSupportType(action.nextIntent, message.id, action.label);
      return;
    }

    void submitUserMessage(action.value, { sourceMessageId: message.id });
  }

  if (isAuthRoute) {
    return null;
  }

  return (
      <div
        ref={widgetRef}
        className={`${styles.widget} ${isWidgetOpen ? styles.widgetOpen : styles.widgetClosed}`}
      >
        {isWidgetOpen ? (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.headerTitle}>
              <div className={styles.headerAvatar}>
                <MessageCircleMore size={18} aria-hidden="true" />
              </div>

              <div className={styles.headerMeta}>
                <strong>Trợ lý Roborock</strong>
                <span>Hỗ trợ đơn hàng, bảo hành và lỗi máy</span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.iconButton}
                onClick={() => resetAssistantSession(assistantType)}
                aria-label="Làm mới cuộc trò chuyện"
              >
                <RefreshCw size={16} aria-hidden="true" />
              </button>

              <button
                type="button"
                className={styles.minimizeButton}
                onClick={() => setWidgetOpen(false)}
                aria-label="Thu gọn trợ lý"
              >
                <ChevronDown size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={assistantMessagesRef} className={styles.messages}>
            {assistantMessages.map((message, index) => {
              const isUser = message.role === "user";
              const rowClass = isUser ? styles.messageRowUser : styles.messageRowAssistant;

              return (
                <div key={`${message.id}-${index}`} className={`${styles.messageRow} ${rowClass}`}>
                  {!isUser ? (
                    <div className={styles.messageAvatar}>
                      <MessageCircleMore size={14} aria-hidden="true" />
                    </div>
                  ) : null}

                  <div className={styles.messageGroup}>
                    <div
                      className={`${styles.messageBubble} ${
                        isUser ? styles.userMessage : styles.systemMessage
                      } ${message.pending ? styles.typingBubble : ""}`}
                    >
                      <div className={styles.messageContent}>{message.content}</div>
                    </div>

                    {!isUser && message.actions?.length && !message.actionsDisabled ? (
                      <div className={styles.messageActions}>
                        {message.actions.map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            className={styles.promptChip}
                            onClick={() => handleActionClick(message, action)}
                            disabled={
                              message.actionsDisabled ||
                              assistantLoading ||
                              attachmentUploading ||
                              hasCreatedTicketInSession
                            }
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    ) : null}

                      {message.id === assistantMessages[assistantMessages.length - 1]?.id &&
                      shouldRenderOrderPicker &&
                      !message.pending &&
                      !isUser &&
                      recentOrders.length &&
                      !message.actions?.length ? (
                      <div className={styles.orderSuggestions}>
                        {recentOrders.map((order) => {
                          const product = getPrimaryOrderProduct(order);
                          const image = getProductImage(getOrderItems(order)[0]);

                          return (
                            <button
                              key={order.id || order.code}
                              type="button"
                              className={styles.recentOrderItem}
                              onClick={() => handleUseRecentOrder(order)}
                              disabled={assistantLoading || attachmentUploading || hasCreatedTicketInSession}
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
                    ) : null}
                  </div>
                </div>
              );
            })}

            {shouldRenderOrderFallbackMessage ? (
                <div className={`${styles.messageRow} ${styles.messageRowAssistant}`}>
                  <div className={styles.messageAvatar}>
                    <MessageCircleMore size={14} aria-hidden="true" />
                  </div>
                <div className={styles.messageGroup}>
                  <div className={`${styles.messageBubble} ${styles.systemMessage}`}>
                    <div className={styles.messageContent}>
                      Bạn nhập mã đơn hàng hoặc số điện thoại đặt hàng, mình sẽ hỗ trợ kiểm tra.
                    </div>
                  </div>
                </div>
                </div>
              ) : null}

            {ordersLoading && shouldRenderOrderPicker ? (
                <div className={`${styles.messageRow} ${styles.messageRowAssistant}`}>
                  <div className={styles.messageAvatar}>
                    <MessageCircleMore size={14} aria-hidden="true" />
                  </div>
                <div className={styles.messageGroup}>
                  <div className={`${styles.messageBubble} ${styles.systemMessage}`}>
                    <div className={styles.messageContent}>Đang tải đơn hàng gần đây...</div>
                  </div>
                </div>
                </div>
              ) : null}

            {ordersError && shouldRenderOrderPicker ? (
                <div className={`${styles.messageRow} ${styles.messageRowAssistant}`}>
                  <div className={styles.messageAvatar}>
                    <MessageCircleMore size={14} aria-hidden="true" />
                  </div>
                <div className={styles.messageGroup}>
                  <div className={`${styles.messageBubble} ${styles.systemMessage}`}>
                    <div className={styles.messageContent}>{ordersError}</div>
                  </div>
                </div>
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

            <div ref={assistantMessagesEndRef} />
          </div>

          {assistantCreatedTicket ? (
            <div className={styles.successPill}>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{formatTicketReference(assistantCreatedTicket)}</span>
            </div>
          ) : null}

          <form className={styles.composer} onSubmit={handleAssistantSubmit}>
            <div className={styles.inputShell}>
              {canAttachEvidence ? (
                <button
                  type="button"
                  className={styles.attachmentButton}
                  onClick={() => attachmentInputRef.current?.click()}
                  disabled={attachmentUploading || assistantLoading}
                  aria-label="Đính kèm ảnh hoặc video"
                >
                  <Paperclip size={16} aria-hidden="true" />
                </button>
              ) : null}

              <textarea
                value={assistantInput}
                onChange={(event) => setAssistantInput(event.target.value)}
                disabled={hasCreatedTicketInSession || assistantLoading}
                placeholder="Nhập câu hỏi của bạn..."
              />

              <button
                type="submit"
                className={styles.submitButton}
                disabled={
                  !assistantInput.trim() || assistantLoading || attachmentUploading || hasCreatedTicketInSession
                }
                aria-label="Gửi câu hỏi"
              >
                <SendHorizonal size={16} aria-hidden="true" />
              </button>
            </div>

            <input
              ref={attachmentInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFileChange}
              className={styles.hiddenAttachmentInput}
            />

            <div className={styles.footerLinks}>
              <Link href="/support" className={styles.textLink}>
                Lịch sử hỗ trợ
              </Link>

              {!hasCreatedTicketInSession ? (
                <Link href={`/support/new?type=${assistantType}`} className={styles.textLink}>
                  Tạo ticket thủ công
                </Link>
              ) : null}
            </div>
          </form>
        </div>
      ) : (
        <button
          type="button"
          className={styles.launcher}
          onClick={() => setWidgetOpen(true)}
          aria-label="Mở trợ lý Roborock"
        >
          <span className={styles.launcherIcon}>
            <MessageCircleMore size={18} aria-hidden="true" />
          </span>

          <span className={styles.launcherText}>
            <strong>Hỗ trợ Roborock</strong>
          </span>
        </button>
      )}
    </div>
  );
}
