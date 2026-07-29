import { ChevronDown, MessageCircleMore, RefreshCw } from "lucide-react";

import AssistantComposer from "./AssistantComposer";
import { isRequiredSupportFlowAction } from "../../logic/customer-ai-assistant-widget/assistantState";
import styles from "../../styles/customer-ai-assistant-widget/CustomerAiAssistantWidget.module.css";

function AssistantMessage({ message, onActionClick }) {
  const isUser = message.role === "user";
  const requiredActions = !isUser && !message.actionsDisabled
    ? message.actions.filter(isRequiredSupportFlowAction)
    : [];

  return (
    <div className={`${styles.messageRow} ${isUser ? styles.messageRowUser : styles.messageRowAssistant}`}>
      {!isUser ? (
        <div className={styles.messageAvatar}>
          <MessageCircleMore size={14} aria-hidden="true" />
        </div>
      ) : null}

      <div className={styles.messageGroup}>
        <div className={`${styles.messageBubble} ${isUser ? styles.userMessage : styles.systemMessage} ${message.pending ? styles.typingBubble : ""}`}>
          <div className={styles.messageContent}>{message.content}</div>
        </div>

        {!isUser && message.sources?.length ? (
          <div className={styles.messageSources}>
            {message.sources.map((source) => source.url ? (
              <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className={styles.sourceChip}>
                {source.title}
              </a>
            ) : (
              <span key={source.id} className={styles.sourceChip}>{source.title}</span>
            ))}
          </div>
        ) : null}

        {requiredActions.length ? (
          <div className={styles.flowActions} aria-label="Lựa chọn để tiếp tục hỗ trợ">
            {requiredActions.map((action) => (
              <button
                key={action.id}
                type="button"
                className={styles.flowAction}
                onClick={() => onActionClick(message, action)}
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : null}

      </div>
    </div>
  );
}

export default function AssistantConversation({ controller }) {
  const {
    input, messages, sending, messageListRef, messageEndRef,
    setInput, close, resetConversation, handleActionClick, handleInputKeyDown, handleSubmit,
  } = controller;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <div className={styles.headerAvatar}><MessageCircleMore size={18} aria-hidden="true" /></div>
          <div className={styles.headerMeta}>
            <strong>Trợ lý Roborock</strong>
            <span>Hỗ trợ sản phẩm, đơn hàng, bảo hành và lỗi máy</span>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={styles.iconButton} onClick={resetConversation} aria-label="Làm mới cuộc trò chuyện">
            <RefreshCw size={16} aria-hidden="true" />
          </button>
          <button type="button" className={styles.minimizeButton} onClick={close} aria-label="Thu gọn trợ lý">
            <ChevronDown size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={messageListRef} className={styles.messages}>
        {messages.map((message) => (
          <AssistantMessage key={message.id} message={message} onActionClick={handleActionClick} />
        ))}
        <div ref={messageEndRef} />
      </div>

      <AssistantComposer input={input} sending={sending} onChange={setInput} onKeyDown={handleInputKeyDown} onSubmit={handleSubmit} />
    </div>
  );
}
