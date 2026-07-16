"use client";

import dynamic from "next/dynamic";
import CartToastProvider from "@/features/customer/cart/components/CartToastProvider";

const CustomerAiAssistantWidget = dynamic(
  () => import("@/features/customer/support/customer-ai-assistant-widget/CustomerAiAssistantWidget"),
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
