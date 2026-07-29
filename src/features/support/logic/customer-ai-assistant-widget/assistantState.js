import { useSyncExternalStore } from "react";

export const SESSION_STORAGE_KEY = "roborock.customer.chat-widget.session.v3";
export const TYPING_MESSAGE = "Trợ lý Roborock đang trả lời...";

let localSequence = 0;

const INITIAL_ACTIONS = [
  { id: "qa-order", label: "Kiểm tra đơn hàng", value: "Tôi muốn kiểm tra đơn hàng" },
  { id: "qa-warranty", label: "Bảo hành", value: "Tôi muốn hỏi về bảo hành" },
  { id: "qa-fault", label: "Máy gặp lỗi", value: "Máy của tôi đang gặp lỗi" },
  { id: "qa-product", label: "Tư vấn sản phẩm", value: "Tư vấn sản phẩm phù hợp cho tôi" },
];

const INTERNAL_ROUTE_MESSAGE = /^\/[a-z0-9][a-z0-9/_-]*(?:\?[^\s]*)?$/i;
const LEGACY_ROUTE_INTRODUCTION = /bạn đang ở mục\s+\/[\w/-]+|đây là khu vực để gửi khiếu nại|mình có thể hỗ trợ khiếu nại\. bạn cho mình biết ngắn gọn:|sau khi có đủ thông tin, mình sẽ tóm tắt lại để bạn xác nhận trước khi tạo ticket/i;
const REQUIRED_SUPPORT_FLOW_ACTIONS = new Set([
  "warranty-orders",
  "load-orders",
  "reload",
  "login",
  "switch-warranty",
  "continue-complaint",
  "dropoff",
  "pickup",
  "confirm",
  "edit",
  "cancel",
]);

export function isInternalRouteMessage(content) {
  return INTERNAL_ROUTE_MESSAGE.test(String(content || "").trim());
}

export function isDisplayableAssistantMessage(message) {
  const content = String(message?.content || "").trim();
  return Boolean(content) && !isInternalRouteMessage(content) && !LEGACY_ROUTE_INTRODUCTION.test(content);
}

// General FAQ/navigation chips stay hidden. These choices are required to
// continue an active complaint or warranty workflow.
export function isRequiredSupportFlowAction(action) {
  const id = String(action?.id || "").trim();
  return REQUIRED_SUPPORT_FLOW_ACTIONS.has(id) || /^(order|item|device|issue)-\d+$/i.test(id);
}

export function getActionDisplayContent(action) {
  const label = String(action?.label || "").trim();
  return label || String(action?.value || "").trim();
}

function createMessageId(prefix = "msg") {
  localSequence += 1;
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${localSequence}`;
}

export function createMessage(role, content, options = {}) {
  return {
    id: options.id || createMessageId(role),
    role,
    content,
    actions: Array.isArray(options.actions) ? options.actions : [],
    sources: Array.isArray(options.sources) ? options.sources : [],
    pending: Boolean(options.pending),
    actionsDisabled: Boolean(options.actionsDisabled),
    createdAt: options.createdAt || new Date().toISOString(),
  };
}

export function getInitialAssistantMessage(flow = null) {
  if (flow === "complaint") {
    return createMessage("assistant", "Bạn cần hỗ trợ vấn đề gì? Hãy mô tả ngắn gọn; nếu có mã đơn hàng, gửi kèm để mình kiểm tra nhanh hơn.");
  }

  if (flow === "warranty") {
    return createMessage("assistant", "Xin chào, tôi sẽ hỗ trợ bạn tạo yêu cầu kiểm tra và bảo hành sản phẩm. Trước tiên, vui lòng chọn đơn hàng có sản phẩm cần kiểm tra.", {
      actions: [{ id: "warranty-orders", label: "Chọn đơn hàng", value: "Hiển thị các đơn hàng đủ điều kiện bảo hành của tôi" }],
    });
  }
  return createMessage(
    "assistant",
    "Xin chào, mình là Trợ lý Roborock dành cho toàn bộ website. Mình có thể giúp bạn chọn và so sánh sản phẩm, sử dụng tài khoản, giỏ hàng, thanh toán, theo dõi đơn, tìm cửa hàng, xem chính sách hoặc xử lý hỗ trợ sau mua.",
    { actions: INITIAL_ACTIONS },
  );
}

function normalizeStoredMessages(messages) {
  if (!Array.isArray(messages)) return [getInitialAssistantMessage()];

  return messages
    .filter((message) => message && typeof message.role === "string" && isDisplayableAssistantMessage(message))
    .map((message) => ({
      id: message.id || createMessageId(message.role),
      role: message.role,
      content: message.content,
      actions: Array.isArray(message.actions) ? message.actions : [],
      sources: Array.isArray(message.sources) ? message.sources : [],
      pending: Boolean(message.pending),
      actionsDisabled: Boolean(message.actionsDisabled),
      createdAt: message.createdAt || new Date().toISOString(),
    }));
}

export function buildDefaultState(flow = null) {
  return {
    sessionId: null,
    sessionAccessToken: null,
    widgetOpen: false,
    input: "",
    messages: [getInitialAssistantMessage(flow)],
    activeFlow: flow,
    sending: false,
    historyLoaded: false,
  };
}

export function assistantReducer(state, action) {
  switch (action.type) {
    case "restore":
      return { ...state, ...action.payload };
    case "set-field":
      return { ...state, [action.field]: action.value };
    case "append-messages":
      return { ...state, messages: [...state.messages, ...action.messages] };
    case "replace-pending":
      return {
        ...state,
        messages: [...state.messages.filter((message) => !message.pending), ...action.messages],
      };
    case "disable-actions":
      return {
        ...state,
        messages: state.messages.map((message) =>
          message.id === action.messageId ? { ...message, actionsDisabled: true } : message),
      };
    case "start-flow":
      return { ...buildDefaultState(action.flow), widgetOpen: true };
    case "reset":
      return buildDefaultState();
    default:
      return state;
  }
}

export function readPersistedState() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const activeFlow = ["complaint", "warranty"].includes(parsed?.activeFlow) ? parsed.activeFlow : null;
    const messages = normalizeStoredMessages(parsed?.messages);

    return {
      sessionId: parsed?.sessionId || null,
      sessionAccessToken: typeof parsed?.sessionAccessToken === "string" ? parsed.sessionAccessToken : null,
      widgetOpen: Boolean(parsed?.widgetOpen),
      input: typeof parsed?.input === "string" ? parsed.input : "",
      activeFlow,
      messages: messages.length ? messages : [getInitialAssistantMessage(activeFlow)],
    };
  } catch {
    return null;
  }
}

export function mapApiMessage(message) {
  if (!isDisplayableAssistantMessage(message)) return null;
  return createMessage(String(message?.role || "").toLowerCase(), message?.content || "", {
    id: message?.id || createMessageId(String(message?.role || "").toLowerCase()),
    actions: Array.isArray(message?.actions) ? message.actions : [],
    sources: Array.isArray(message?.sources) ? message.sources : [],
    createdAt: message?.createdAt,
  });
}

export function useHydratedFlag() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
