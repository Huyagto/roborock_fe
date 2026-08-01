"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import CartToastProvider from "@/features/cart/components/CartToastProvider";

const CustomerAiAssistantWidget = dynamic(
  () => import("@/features/support/ui/customer-ai-assistant-widget/CustomerAiAssistantWidget"),
  { ssr: false },
);

export default function CustomerClientWidgets({ children }) {
  const [widgetsReady, setWidgetsReady] = useState(false);

  useEffect(() => {
    const showWidgets = () => setWidgetsReady(true);
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(showWidgets, { timeout: 3000 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timerId = window.setTimeout(showWidgets, 1500);
    return () => window.clearTimeout(timerId);
  }, []);

  return (
    <CartToastProvider>
      {children}
      {widgetsReady ? <CustomerAiAssistantWidget /> : null}
    </CartToastProvider>
  );
}
