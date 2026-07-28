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
    return createMessage("assistant", "Xin chào, tôi sẽ hỗ trợ ghi nhận phản ánh hoặc khiếu nại của bạn. Bạn đang gặp vấn đề nào?", {
      actions: [
        { id: "complaint-delivery", label: "Giao hàng", value: "Tôi muốn khiếu nại về giao hàng" },
        { id: "complaint-payment", label: "Thanh toán/hoàn tiền", value: "Tôi muốn khiếu nại về thanh toán hoặc hoàn tiền" },
        { id: "complaint-service", label: "Trải nghiệm phục vụ", value: "Tôi muốn phản ánh về trải nghiệm phục vụ" },
        { id: "complaint-other", label: "Vấn đề khác", value: "Tôi có một khiếu nại khác" },
      ],
    });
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
    .filter((message) => message && typeof message.content === "string" && typeof message.role === "string")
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
    return {
      sessionId: parsed?.sessionId || null,
      sessionAccessToken: typeof parsed?.sessionAccessToken === "string" ? parsed.sessionAccessToken : null,
      widgetOpen: Boolean(parsed?.widgetOpen),
      input: typeof parsed?.input === "string" ? parsed.input : "",
      activeFlow: ["complaint", "warranty"].includes(parsed?.activeFlow) ? parsed.activeFlow : null,
      messages:
        Array.isArray(parsed?.messages) && parsed.messages.length
          ? normalizeStoredMessages(parsed.messages)
          : [getInitialAssistantMessage()],
    };
  } catch {
    return null;
  }
}

export function mapApiMessage(message) {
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
