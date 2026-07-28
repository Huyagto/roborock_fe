import { MessageCircleMore } from "lucide-react";
import styles from "../../styles/customer-ai-assistant-widget/CustomerAiAssistantWidget.module.css";

export default function AssistantLauncher({ onOpen }) {
  return (
    <button type="button" className={styles.launcher} onClick={onOpen} aria-label="Mở trợ lý Roborock">
      <span className={styles.launcherIcon}><MessageCircleMore size={18} aria-hidden="true" /></span>
      <span className={styles.launcherText}><strong>Hỗ trợ Roborock</strong></span>
    </button>
  );
}
