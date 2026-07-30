"use client";

import { useEffect, useMemo, useReducer, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import { createChatSession, getChatSessionMessages, sendChatMessage } from "./assistantApi";
import { getProductActionHref } from "./assistantActionNavigation";
import { assistantMessageSchema } from "./assistantMessageSchema";
import {
  SESSION_STORAGE_KEY,
  TYPING_MESSAGE,
  assistantReducer,
  buildDefaultState,
  createMessage,
  getActionDisplayContent,
  isInternalRouteMessage,
  isDisplayableAssistantMessage,
  mapApiMessage,
  readPersistedState,
  useHydratedFlag,
} from "./assistantState";

const LOGIN_RESUME_STORAGE_KEY = "roborock.customer.chat-widget.resume-after-login";

function getSupportFlow(pathname) {
  if (pathname === "/support/complaint") return "complaint";
  if (["/support/warranty", "/support/after-sales"].includes(pathname)) return "warranty";
  return null;
}

export default function useCustomerAiAssistantController() {
  const pathname = usePathname();
  const router = useRouter();
  const hasHydrated = useHydratedFlag();
  const initialState = useMemo(() => buildDefaultState(), []);
  const [state, dispatch] = useReducer(assistantReducer, initialState);
  const restoredStateRef = useRef(false);
  const openedFlowPathRef = useRef(null);
  const sendMessageRef = useRef(null);
  const messageListRef = useRef(null);
  const messageEndRef = useRef(null);
  const isAuthRoute = ["/login", "/register", "/forgot-password"].includes(pathname);

  const setField = (field, value) => dispatch({ type: "set-field", field, value });
  const startFlow = (flow) => {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    dispatch({ type: "start-flow", flow });
  };

  useEffect(() => {
    if (!hasHydrated || restoredStateRef.current) return;
    restoredStateRef.current = true;
    const persistedState = readPersistedState();
    if (!persistedState) return;

    const routeFlow = getSupportFlow(pathname);
    if (!isAuthRoute && persistedState.activeFlow && persistedState.activeFlow !== routeFlow) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    const timer = window.setTimeout(() => dispatch({ type: "restore", payload: persistedState }), 0);
    return () => window.clearTimeout(timer);
  }, [hasHydrated, isAuthRoute, pathname]);

  useEffect(() => {
    if (!hasHydrated || isAuthRoute) return;
    const { sessionId, sessionAccessToken, widgetOpen, input, messages, activeFlow } = state;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      sessionId, sessionAccessToken, widgetOpen, input, messages, activeFlow,
    }));
  }, [hasHydrated, isAuthRoute, state]);

  useEffect(() => {
    if (!hasHydrated || !state.sessionId || state.historyLoaded) return;
    let cancelled = false;
    async function loadSessionHistory() {
      try {
        const response = await getChatSessionMessages(state.sessionId, state.sessionAccessToken);
        const messages = Array.isArray(response?.messages)
          ? response.messages.filter(isDisplayableAssistantMessage).map(mapApiMessage).filter(Boolean)
          : [];
        if (!cancelled && messages.length) dispatch({ type: "set-field", field: "messages", value: messages });
      } catch {
        // Persisted messages remain the offline fallback.
      } finally {
        if (!cancelled) dispatch({ type: "set-field", field: "historyLoaded", value: true });
      }
    }
    void loadSessionHistory();
    return () => { cancelled = true; };
  }, [hasHydrated, state.historyLoaded, state.sessionAccessToken, state.sessionId]);

  useEffect(() => {
    if (!state.widgetOpen) return;
    window.requestAnimationFrame(() => {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      if (messageListRef.current) messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    });
  }, [state.messages, state.widgetOpen]);

  useEffect(() => {
    const openSupportFlow = (event) => {
      const flow = event?.detail?.flow;
      if (["complaint", "warranty"].includes(flow)) startFlow(flow);
    };
    window.addEventListener("roborock-support-flow", openSupportFlow);
    return () => window.removeEventListener("roborock-support-flow", openSupportFlow);
  }, []);

  useEffect(() => {
    if (isAuthRoute) return;
    const flow = getSupportFlow(pathname);
    if (!flow) {
      openedFlowPathRef.current = null;
      if (!state.activeFlow) return;
      const timer = window.setTimeout(() => {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        dispatch({ type: "reset" });
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (openedFlowPathRef.current === pathname && state.activeFlow === flow) return;
    if (state.activeFlow === flow && state.sessionId) {
      openedFlowPathRef.current = pathname;
      return;
    }
    openedFlowPathRef.current = pathname;
    const timer = window.setTimeout(() => startFlow(flow), 0);
    return () => window.clearTimeout(timer);
  }, [isAuthRoute, pathname, state.activeFlow, state.sessionId]);

  async function ensureSession() {
    if (state.sessionId) return { id: state.sessionId };
    const conversationType = state.activeFlow === "complaint" ? "COMPLAINT" : state.activeFlow === "warranty" ? "WARRANTY" : "GENERAL";
    const response = await createChatSession({
      locale: "vi-VN",
      conversationType,
      metadata: state.activeFlow ? { supportFlow: state.activeFlow } : null,
    });
    const id = response?.id || response?.data?.id || response?.session?.id;
    const accessToken = response?.sessionAccessToken || response?.data?.sessionAccessToken || null;
    if (!id) throw new Error("Không thể tạo phiên chat mới lúc này.");
    setField("sessionId", id);
    setField("sessionAccessToken", accessToken);
    return { id, accessToken };
  }

  async function sendMessage(content, options = {}) {
    const result = assistantMessageSchema.safeParse({ content });
    if (!result.success || state.sending || isInternalRouteMessage(content)) return;
    const trimmedContent = result.data.content;
    if (options.sourceMessageId) dispatch({ type: "disable-actions", messageId: options.sourceMessageId });
    if (options.displayUserMessage !== false) {
      const displayContent = String(options.displayContent || "").trim() || trimmedContent;
      dispatch({ type: "append-messages", messages: [createMessage("user", displayContent)] });
    }
    setField("input", "");
    setField("sending", true);
    dispatch({ type: "append-messages", messages: [createMessage("assistant", TYPING_MESSAGE, { pending: true })] });
    try {
      const session = await ensureSession();
      const response = await sendChatMessage({
        sessionId: session.id,
        sessionAccessToken: session.accessToken ?? state.sessionAccessToken ?? undefined,
        message: trimmedContent,
        metadata: options.metadata || null,
      });
      const nextSessionId = response?.session?.id || session.id;
      if (nextSessionId && nextSessionId !== state.sessionId) setField("sessionId", nextSessionId);
      const payload = response?.assistantMessage || response?.data?.assistantMessage;
      const message = payload ? mapApiMessage(payload) : createMessage("assistant", "Mình đã nhận câu hỏi nhưng hiện chưa trả lời được đầy đủ. Bạn thử nói rõ thêm nhu cầu hoặc mã đơn/sản phẩm nhé.");
      dispatch({ type: "replace-pending", messages: [message] });
    } catch (error) {
      dispatch({ type: "replace-pending", messages: [createMessage("assistant", error?.message || "Mình đang gặp trục trặc khi xử lý câu hỏi này. Bạn thử gửi lại giúp mình nhé.")] });
    } finally {
      setField("sending", false);
    }
  }

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  });

  useEffect(() => {
    const resumeAfterLogin = () => {
      const raw = window.sessionStorage.getItem(LOGIN_RESUME_STORAGE_KEY);
      if (!raw) return;
      try {
        const message = JSON.parse(raw)?.message?.trim();
        window.sessionStorage.removeItem(LOGIN_RESUME_STORAGE_KEY);
        if (message) void sendMessageRef.current?.(message, { displayUserMessage: false });
      } catch {
        window.sessionStorage.removeItem(LOGIN_RESUME_STORAGE_KEY);
      }
    };
    window.addEventListener("auth:login", resumeAfterLogin);
    return () => window.removeEventListener("auth:login", resumeAfterLogin);
  }, []);

  function handleActionClick(message, action) {
    const productHref = getProductActionHref(action);
    if (productHref) {
      dispatch({ type: "disable-actions", messageId: message.id });
      router.push(productHref);
    } else if (["qa-warranty", "qa-fault"].includes(action.id)) {
      dispatch({ type: "disable-actions", messageId: message.id });
      window.dispatchEvent(new CustomEvent("roborock-support-flow", { detail: { flow: "warranty" } }));
    } else if (action.id === "login") {
      const previousMessage = [...state.messages].reverse().find((item) => item.role === "user" && item.content?.trim())?.content;
      if (previousMessage) window.sessionStorage.setItem(LOGIN_RESUME_STORAGE_KEY, JSON.stringify({ message: previousMessage }));
      dispatch({ type: "disable-actions", messageId: message.id });
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
    } else if (action.id?.startsWith("view-after-sales-")) {
      dispatch({ type: "disable-actions", messageId: message.id });
      router.push(`/support/after-sales?id=${encodeURIComponent(action.id.replace("view-after-sales-", ""))}`);
    } else {
      void sendMessage(action.value, {
        sourceMessageId: message.id,
        displayContent: getActionDisplayContent(action),
      });
    }
  }

  return {
    ...state,
    isAuthRoute,
    messageListRef,
    messageEndRef,
    setInput: (value) => setField("input", value),
    open: () => setField("widgetOpen", true),
    close: () => setField("widgetOpen", false),
    resetConversation: () => {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      dispatch({ type: "reset" });
    },
    handleActionClick,
    handleSubmit: (event) => { event.preventDefault(); void sendMessage(state.input); },
    handleInputKeyDown: (event) => {
      if (event.nativeEvent?.isComposing || event.key !== "Enter" || event.shiftKey) return;
      event.preventDefault();
      if (state.input.trim() && !state.sending) event.currentTarget.form?.requestSubmit();
    },
  };
}
