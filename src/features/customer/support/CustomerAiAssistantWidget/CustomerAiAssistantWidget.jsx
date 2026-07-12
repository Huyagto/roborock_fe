"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  MessageCircleMore,
  RefreshCw,
  SendHorizonal,
} from "lucide-react";

import { customerApi } from "@/features/customer/api/customerApi";
import { assistantMessageSchema } from "@/features/customer/shared/customerUiSchemas";
import { SESSION_STORAGE_KEY, TYPING_MESSAGE, buildDefaultState, createMessage, mapApiMessage, readPersistedState, useHydratedFlag } from "./assistantState";

import styles from "./CustomerAiAssistantWidget.module.css";

export default function CustomerAiAssistantWidget() {
  const pathname = usePathname();
  const hasHydrated = useHydratedFlag();
  const restoredStateRef = useRef(false);
  const messageListRef = useRef(null);
  const messageEndRef = useRef(null);

  const initialState = useMemo(() => buildDefaultState(), []);
  const [sessionId, setSessionId] = useState(initialState.sessionId);
  const [widgetOpen, setWidgetOpen] = useState(initialState.widgetOpen);
  const [input, setInput] = useState(initialState.input);
  const [messages, setMessages] = useState(initialState.messages);
  const [sending, setSending] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);

  const isAuthRoute = pathname === "/login" || pathname === "/register" || pathname === "/forgot-password";

  useEffect(() => {
    if (!hasHydrated || restoredStateRef.current) return;
    restoredStateRef.current = true;

    const persistedState = readPersistedState();
    if (!persistedState) return;

    const timer = window.setTimeout(() => {
      setSessionId(persistedState.sessionId);
      setWidgetOpen(persistedState.widgetOpen);
      setInput(persistedState.input);
      setMessages(persistedState.messages);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [hasHydrated]);

  useEffect(() => {
    if (!hasHydrated || isAuthRoute) return;

    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        sessionId,
        widgetOpen,
        input,
        messages,
      }),
    );
  }, [hasHydrated, input, isAuthRoute, messages, sessionId, widgetOpen]);

  useEffect(() => {
    if (!hasHydrated || !sessionId || historyLoaded) return;

    let cancelled = false;

    async function loadSessionHistory() {
      try {
        const response = await customerApi.getChatSessionMessages(sessionId);
        const fetchedMessages = Array.isArray(response?.messages)
          ? response.messages.map(mapApiMessage)
          : [];

        if (!cancelled && fetchedMessages.length) {
          setMessages(fetchedMessages);
        }
      } catch {
        // Fallback to persisted local messages when history cannot be loaded.
      } finally {
        if (!cancelled) {
          setHistoryLoaded(true);
        }
      }
    }

    void loadSessionHistory();

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, historyLoaded, sessionId]);

  useEffect(() => {
    if (!widgetOpen) return;

    window.requestAnimationFrame(() => {
      messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
      if (messageListRef.current) {
        messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
      }
    });
  }, [messages, widgetOpen]);

  if (isAuthRoute) {
    return null;
  }

  function appendMessages(nextMessages) {
    setMessages((current) => [...current, ...nextMessages]);
  }

  function replacePendingMessages(nextMessages) {
    setMessages((current) => [...current.filter((message) => !message.pending), ...nextMessages]);
  }

  function pushTypingIndicator() {
    appendMessages([
      createMessage("assistant", TYPING_MESSAGE, {
        pending: true,
      }),
    ]);
  }

  function disableMessageActions(messageId) {
    setMessages((current) =>
      current.map((message) =>
        message.id === messageId ? { ...message, actionsDisabled: true } : message,
      ),
    );
  }

  async function ensureSession() {
    if (sessionId) {
      return { id: sessionId };
    }

    const createdSession = await customerApi.createChatSession({ locale: "vi-VN" });
    const nextSessionId = createdSession?.id || createdSession?.data?.id || createdSession?.session?.id;

    if (!nextSessionId) {
      throw new Error("Không thể tạo phiên chat mới lúc này.");
    }

    setSessionId(nextSessionId);
    return { id: nextSessionId };
  }

  async function sendMessage(content, options = {}) {
    const result = assistantMessageSchema.safeParse({ content });
    if (!result.success || sending) return;
    const trimmedContent = result.data.content;

    if (options.sourceMessageId) {
      disableMessageActions(options.sourceMessageId);
    }

    appendMessages([createMessage("user", trimmedContent)]);
    setInput("");
    setSending(true);
    pushTypingIndicator();

    try {
      const activeSession = await ensureSession();
      const response = await customerApi.sendChatMessage({
        sessionId: activeSession.id,
        message: trimmedContent,
        metadata: options.metadata || null,
      });

      const nextSessionId = response?.session?.id || activeSession.id;
      if (nextSessionId && nextSessionId !== sessionId) {
        setSessionId(nextSessionId);
      }

      const assistantPayload = response?.assistantMessage || response?.data?.assistantMessage || null;
      const assistantMessage = assistantPayload
        ? mapApiMessage(assistantPayload)
        : createMessage(
            "assistant",
            "Mình đã nhận câu hỏi nhưng hiện chưa trả lời được đầy đủ. Bạn thử nói rõ thêm nhu cầu hoặc mã đơn/sản phẩm nhé.",
          );

      replacePendingMessages([assistantMessage]);
    } catch (error) {
      replacePendingMessages([
        createMessage(
          "assistant",
          error?.message || "Mình đang gặp trục trặc khi xử lý câu hỏi này. Bạn thử gửi lại giúp mình nhé.",
        ),
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleActionClick(message, action) {
    void sendMessage(action.value, { sourceMessageId: message.id });
  }

  function handleSubmit(event) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleInputKeyDown(event) {
    if (event.nativeEvent?.isComposing) {
      return;
    }

    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();

    if (!input.trim() || sending) {
      return;
    }

    event.currentTarget.form?.requestSubmit();
  }

  function resetConversation() {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setSessionId(null);
    setInput("");
    setSending(false);
    setHistoryLoaded(false);
    setMessages(buildDefaultState().messages);
  }

  return (
    <div className={`${styles.widget} ${widgetOpen ? styles.widgetOpen : styles.widgetClosed}`}>
      {widgetOpen ? (
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.headerTitle}>
              <div className={styles.headerAvatar}>
                <MessageCircleMore size={18} aria-hidden="true" />
              </div>

              <div className={styles.headerMeta}>
                <strong>Trợ lý Roborock</strong>
                <span>Hỗ trợ sản phẩm, đơn hàng, bảo hành và lỗi máy</span>
              </div>
            </div>

            <div className={styles.headerActions}>
              <button
                type="button"
                className={styles.iconButton}
                onClick={resetConversation}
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

          <div ref={messageListRef} className={styles.messages}>
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`${styles.messageRow} ${isUser ? styles.messageRowUser : styles.messageRowAssistant}`}
                >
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

                    {!isUser && message.sources?.length ? (
                      <div className={styles.messageSources}>
                        {message.sources.map((source) =>
                          source.url ? (
                            <a
                              key={source.id}
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className={styles.sourceChip}
                            >
                              {source.title}
                            </a>
                          ) : (
                            <span key={source.id} className={styles.sourceChip}>
                              {source.title}
                            </span>
                          ),
                        )}
                      </div>
                    ) : null}

                    {!isUser && message.actions?.length ? (
                      <div className={styles.messageActions}>
                        {message.actions.map((action) => (
                          <button
                            key={action.id}
                            type="button"
                            className={styles.promptChip}
                            onClick={() => handleActionClick(message, action)}
                            disabled={message.actionsDisabled || sending || message.pending}
                          >
                            {action.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}

            <div ref={messageEndRef} />
          </div>

          <form className={styles.composer} onSubmit={handleSubmit}>
            <div className={styles.inputShell}>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Nhập câu hỏi của bạn..."
                rows={1}
              />

              <button
                type="submit"
                className={styles.submitButton}
                disabled={!input.trim() || sending}
                aria-label="Gửi tin nhắn"
              >
                <SendHorizonal size={18} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.footerLinks}>
              <Link href="/support?tab=history" className={styles.textLink}>
                Lịch sử hỗ trợ
              </Link>
              <Link href="/support/request" className={styles.textLink}>
                Tạo ticket thủ công
              </Link>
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
