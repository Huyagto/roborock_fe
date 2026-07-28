"use client";

import AssistantConversation from "./AssistantConversation";
import AssistantLauncher from "./AssistantLauncher";
import styles from "../../styles/customer-ai-assistant-widget/CustomerAiAssistantWidget.module.css";
import useCustomerAiAssistantController from "../../logic/customer-ai-assistant-widget/useCustomerAiAssistantController";

export default function CustomerAiAssistantWidget() {
  const controller = useCustomerAiAssistantController();
  if (controller.isAuthRoute) return null;

  return (
    <div className={`${styles.widget} ${controller.widgetOpen ? styles.widgetOpen : styles.widgetClosed}`}>
      {controller.widgetOpen
        ? <AssistantConversation controller={controller} />
        : <AssistantLauncher onOpen={controller.open} />}
    </div>
  );
}
