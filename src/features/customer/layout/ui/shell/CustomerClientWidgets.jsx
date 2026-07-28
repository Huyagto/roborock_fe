"use client";

import dynamic from "next/dynamic";
import CartToastProvider from "@/features/cart/components/CartToastProvider";

const CustomerAiAssistantWidget = dynamic(
  () => import("@/features/support/ui/customer-ai-assistant-widget/CustomerAiAssistantWidget"),
  { ssr: false },
);

export default function CustomerClientWidgets({ children }) {
  return (
    <CartToastProvider>
      {children}
      <CustomerAiAssistantWidget />
    </CartToastProvider>
  );
}
