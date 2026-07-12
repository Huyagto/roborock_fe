import { useSyncExternalStore } from "react";

export const SESSION_STORAGE_KEY = "roborock.customer.chat-widget.session";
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

function getInitialAssistantMessage() {
  return createMessage(
    "assistant",
    "Xin chào, mình là Trợ lý Roborock. Mình có thể hỗ trợ tư vấn sản phẩm, chính sách, đơn hàng, bảo hành, lỗi máy và tạo ticket khi cần.",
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

export function buildDefaultState() {
  return {
    sessionId: null,
    widgetOpen: false,
    input: "",
    messages: [getInitialAssistantMessage()],
  };
}

export function readPersistedState() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return {
      sessionId: parsed?.sessionId || null,
      widgetOpen: Boolean(parsed?.widgetOpen),
      input: typeof parsed?.input === "string" ? parsed.input : "",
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

