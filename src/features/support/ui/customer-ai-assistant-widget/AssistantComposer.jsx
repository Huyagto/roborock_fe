import Link from "next/link";
import { SendHorizonal } from "lucide-react";
import styles from "../../styles/customer-ai-assistant-widget/CustomerAiAssistantWidget.module.css";

export default function AssistantComposer({ input, sending, onChange, onKeyDown, onSubmit }) {
  return <form className={styles.composer} onSubmit={onSubmit}>
    <div className={styles.inputShell}>
      <textarea value={input} onChange={(event) => onChange(event.target.value)} onKeyDown={onKeyDown} placeholder="Nhập câu hỏi của bạn..." rows={1} />
      <button type="submit" className={styles.submitButton} disabled={!input.trim() || sending} aria-label="Gửi tin nhắn"><SendHorizonal size={18} aria-hidden="true" /></button>
    </div>
    <div className={styles.footerLinks}>
      <Link href="/support/after-sales" className={styles.textLink}>Theo dõi yêu cầu hậu mãi</Link>
      <Link href="/support/complaint" className={styles.textLink}>Khiếu nại dịch vụ</Link>
    </div>
  </form>;
}
