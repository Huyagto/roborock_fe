import { MessagesSquare, Package, ShieldCheck, Wrench } from "lucide-react";

export const TYPE_META = {
  GENERAL: { icon: MessagesSquare, tone: "neutral", cta: "Gửi hỗ trợ chung" },
  ORDER_SUPPORT: { icon: Package, tone: "neutral", cta: "Gửi yêu cầu đơn hàng" },
  PRODUCT_FAULT: { icon: Wrench, tone: "critical", cta: "Gửi báo lỗi sản phẩm" },
  WARRANTY: { icon: ShieldCheck, tone: "warranty", cta: "Gửi yêu cầu bảo hành" },
  FEEDBACK: { icon: MessagesSquare, tone: "neutral", cta: "Gửi góp ý dịch vụ" },
};
