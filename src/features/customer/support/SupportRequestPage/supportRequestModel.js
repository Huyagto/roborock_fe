import { MessagesSquare, Package, ShieldCheck, Wrench } from "lucide-react";

export const REQUEST_TYPES = [
  {
    value: "GENERAL",
    label: "Khiếu nại / hỗ trợ chung",
    description: "Service tiếp nhận và phản hồi.",
  },
  {
    value: "ORDER_SUPPORT",
    label: "Vấn đề đơn hàng",
    description: "Service xử lý các vấn đề giao hàng, thanh toán và tiến độ đơn.",
  },
  {
    value: "PRODUCT_FAULT",
    label: "Máy gặp lỗi",
    description: "Nếu gắn đúng đơn hàng và sản phẩm đã mua, kỹ thuật sẽ nhận case này.",
  },
  {
    value: "WARRANTY",
    label: "Yêu cầu bảo hành",
    description: "Case có gắn đúng sản phẩm đã mua sẽ được xử lý theo luồng bảo hành.",
  },
  {
    value: "FEEDBACK",
    label: "Góp ý dịch vụ",
    description: "Service tiếp nhận góp ý và cải thiện trải nghiệm.",
  },
];

export const QUICK_PROMPTS = {
  WARRANTY: [
    "Máy đang dùng bình thường nhưng gần đây xuất hiện lỗi mới.",
    "Tôi muốn kiểm tra sản phẩm này còn trong luồng bảo hành không.",
    "Robot hoặc dock có dấu hiệu lỗi và tôi cần kỹ thuật hỗ trợ bảo hành.",
  ],
  PRODUCT_FAULT: [
    "Robot không quay chổi chính hoặc báo lỗi trong ứng dụng.",
    "Dock không sạc hoặc không hút bụi về trạm.",
    "Máy phát tiếng ồn bất thường sau khi sử dụng.",
  ],
  ORDER_SUPPORT: [
    "Tôi muốn kiểm tra tiến độ giao hàng của đơn này.",
    "Tôi cần hỗ trợ về thanh toán hoặc thay đổi thông tin nhận hàng.",
    "Tôi chưa nhận được đơn và muốn được kiểm tra giúp.",
  ],
  GENERAL: [
    "Tôi cần tư vấn thêm về chính sách bảo hành.",
    "Tôi muốn góp ý về trải nghiệm mua hàng.",
    "Tôi chưa chắc nên chọn loại yêu cầu nào.",
  ],
  FEEDBACK: [
    "Tôi muốn góp ý về dịch vụ chăm sóc khách hàng.",
    "Tôi muốn chia sẻ trải nghiệm sau khi sử dụng sản phẩm.",
    "Tôi có đề xuất để cải thiện quy trình bảo hành.",
  ],
};

export const TYPE_META = {
  GENERAL: { icon: MessagesSquare, tone: "neutral", cta: "Gửi hỗ trợ chung" },
  ORDER_SUPPORT: { icon: Package, tone: "neutral", cta: "Gửi yêu cầu đơn hàng" },
  PRODUCT_FAULT: { icon: Wrench, tone: "critical", cta: "Gửi báo lỗi sản phẩm" },
  WARRANTY: { icon: ShieldCheck, tone: "warranty", cta: "Gửi yêu cầu bảo hành" },
  FEEDBACK: { icon: MessagesSquare, tone: "neutral", cta: "Gửi góp ý dịch vụ" },
};

export function getInitialType(searchParams) {
  const type = String(searchParams.get("type") || "").toUpperCase();
  return REQUEST_TYPES.some((item) => item.value === type) ? type : "GENERAL";
}

export function getProductImage(item) {
  return (
    item?.product?.thumbnail ||
    item?.product?.images?.[0]?.imageUrl ||
    item?.product?.images?.[0]?.url ||
    item?.product?.image ||
    item?.product?.thumbnailUrl ||
    ""
  );
}

export function formatOrderLabel(order) {
  const code = order?.code || `#${order?.id}`;
  const date = order?.createdAt ? new Date(order.createdAt).toLocaleDateString("vi-VN") : "";
  return `${code}${date ? ` • ${date}` : ""}`;
}

export function canCreateTechnicalTicket(order) {
  return ["SHIPPING", "DELIVERED", "COMPLETED", "RECEIVED"].includes(String(order?.status || "").toUpperCase());
}

export function getTicketReference(ticket) {
  return ticket?.code || ticket?.ticketCode || ticket?.referenceCode || `#${ticket?.id || "-"}`;
}

export function getRequestTypeLabel(type) {
  return REQUEST_TYPES.find((item) => item.value === String(type || "").toUpperCase())?.label || type || "Yêu cầu hỗ trợ";
}

export function formatFileSize(size) {
  if (!Number.isFinite(Number(size))) return "";
  const value = Number(size);
  if (value < 1024 * 1024) return `${Math.round(value / 102.4) / 10} KB`;
  return `${Math.round(value / (1024 * 102.4)) / 10} MB`;
}

export function buildAttachmentPreview(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
  };
}

