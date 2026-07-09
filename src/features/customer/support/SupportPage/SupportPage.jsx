"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Headset,
  MessageCircleMore,
  MessageSquareWarning,
  Package,
  Paperclip,
  Play,
  SendHorizonal,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { normalizeWorkbenchData } from "@/features/workbench/utils/workbenchShared";

import styles from "./SupportPage.module.css";

const SUPPORT_CATEGORIES = [
  { key: "GENERAL", icon: Headset, title: "Hỗ trợ chung" },
  { key: "ORDER_SUPPORT", icon: Package, title: "Đơn hàng" },
  { key: "PRODUCT_FAULT", icon: Wrench, title: "Máy gặp lỗi" },
  { key: "WARRANTY", icon: ShieldCheck, title: "Bảo hành" },
];

const QUESTION_FLOWS = {
  GENERAL: [
    {
      key: "issue_summary",
      question: "Bạn cần hỗ trợ điều gì? Hãy mô tả ngắn gọn vấn đề chính.",
      chips: ["Tôi cần tư vấn chính sách bảo hành", "Tôi muốn phản ánh chất lượng dịch vụ", "Tôi cần được hướng dẫn thêm"],
    },
    {
      key: "desired_support",
      question: "Bạn mong muốn bên mình hỗ trợ theo hướng nào?",
      chips: ["Tư vấn và giải đáp", "Kiểm tra lại quy trình", "Gọi lại cho tôi"],
    },
  ],
  ORDER_SUPPORT: [
    {
      key: "order_reference",
      question: "Bạn cho tôi mã đơn hàng hoặc thông tin giúp nhận diện đơn cần hỗ trợ nhé.",
      chips: ["Tôi chưa nhớ mã đơn", "Tôi muốn kiểm tra tiến độ giao hàng", "Tôi muốn hỏi về thanh toán"],
    },
    {
      key: "issue_summary",
      question: "Vấn đề chính của đơn hàng này là gì?",
      chips: ["Chậm giao hàng", "Cần đổi thông tin nhận hàng", "Thắc mắc thanh toán"],
    },
  ],
  PRODUCT_FAULT: [
    {
      key: "order_reference",
      question: "Máy bị lỗi này thuộc đơn hàng nào? Bạn cho tôi mã đơn hoặc thông tin giúp nhận diện đơn nhé.",
      chips: ["Tôi chưa nhớ mã đơn", "Đơn mua gần đây nhất", "Tôi sẽ mô tả thêm để bạn tìm đơn"],
    },
    {
      key: "product_name",
      question: "Trong đơn đó, máy hoặc thiết bị nào đang gặp lỗi?",
      chips: ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"],
    },
    {
      key: "issue_summary",
      question: "Lỗi đang xảy ra là gì? Bạn mô tả giúp tôi dấu hiệu rõ nhất nhé.",
      chips: ["Robot báo lỗi trong ứng dụng", "Dock không sạc", "Máy phát tiếng ồn bất thường"],
    },
    {
      key: "when_started",
      question: "Lỗi này bắt đầu xuất hiện từ khi nào hoặc sau tình huống nào?",
      chips: ["Mới xuất hiện gần đây", "Ngay từ lần dùng gần nhất", "Sau khi vệ sinh hoặc di chuyển máy"],
    },
  ],
  WARRANTY: [
    {
      key: "order_reference",
      question: "Sản phẩm cần bảo hành thuộc đơn hàng nào? Bạn cho tôi mã đơn hoặc thông tin giúp nhận diện đơn nhé.",
      chips: ["Tôi chưa nhớ mã đơn", "Đơn mua gần đây nhất", "Tôi sẽ mô tả thêm để bạn tìm đơn"],
    },
    {
      key: "product_name",
      question: "Trong đơn đó, sản phẩm nào bạn muốn kiểm tra bảo hành?",
      chips: ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"],
    },
    {
      key: "issue_summary",
      question: "Bạn mô tả giúp tôi lỗi hoặc tình trạng cần bảo hành nhé.",
      chips: ["Máy hoạt động bất thường", "Dock không hoạt động", "Sản phẩm có lỗi cần kiểm tra"],
    },
    {
      key: "when_started",
      question: "Tình trạng này xuất hiện từ khi nào?",
      chips: ["Mới xuất hiện gần đây", "Xảy ra liên tục", "Thỉnh thoảng mới gặp"],
    },
  ],
};

const INITIAL_ASSISTANT_MESSAGE = "Xin chào, tôi là trợ lý bảo hành. Bạn đang cần hỗ trợ gì hôm nay?";
const ASSISTANT_PROCESSING_MESSAGE = "Tôi đang xem thông tin bạn vừa gửi, bạn chờ tôi một chút nhé.";

function formatRelativeTime(value) {
  if (!value) return "Vừa tạo";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.round(diff / 60000));
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return date.toLocaleDateString("vi-VN");
}

function getTicketTypeLabel(type) {
  switch (String(type || "").toUpperCase()) {
    case "ORDER_SUPPORT":
      return "Hỗ trợ đơn hàng";
    case "PRODUCT_FAULT":
      return "Báo lỗi sản phẩm";
    case "WARRANTY":
      return "Yêu cầu bảo hành";
    case "FEEDBACK":
      return "Góp ý dịch vụ";
    default:
      return "Hỗ trợ chung";
  }
}

function getTicketStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "ESCALATED_TO_TECH":
      return "Đã chuyển kỹ thuật";
    case "TECH_REVIEWING":
      return "Kỹ thuật đang xử lý";
    case "SERVICE_REVIEWING":
      return "Service đang xử lý";
    case "WAITING_CUSTOMER":
      return "Đang chờ phản hồi";
    case "RESOLVED":
      return "Đã xử lý";
    case "CLOSED":
      return "Đã đóng";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return "Mới tiếp nhận";
  }
}

function getStatusTone(status) {
  switch (String(status || "").toUpperCase()) {
    case "ESCALATED_TO_TECH":
    case "TECH_REVIEWING":
      return "tech";
    case "RESOLVED":
    case "CLOSED":
      return "done";
    default:
      return "processing";
  }
}

function buildRepeatRequestHref(ticket) {
  const params = new URLSearchParams();
  if (ticket?.type) params.set("type", String(ticket.type).toUpperCase());
  if (ticket?.order?.id) params.set("orderId", String(ticket.order.id));
  if (ticket?.product?.id) params.set("productId", String(ticket.product.id));
  if (ticket?.subject) params.set("subject", String(ticket.subject));
  return `/support/new?${params.toString()}`;
}

function getAttachmentSummary(attachments = []) {
  if (!attachments.length) return "";
  const imageCount = attachments.filter((item) => item.mediaType === "IMAGE").length;
  const videoCount = attachments.filter((item) => item.mediaType === "VIDEO").length;
  const parts = [];
  if (imageCount) parts.push(`${imageCount} ảnh`);
  if (videoCount) parts.push(`${videoCount} video`);
  return parts.join(" • ");
}

function formatFileSize(size) {
  if (!Number.isFinite(Number(size))) return "";
  const value = Number(size);
  if (value < 1024 * 1024) return `${Math.round(value / 102.4) / 10} KB`;
  return `${Math.round(value / (1024 * 102.4)) / 10} MB`;
}

function buildAttachmentPreview(file) {
  return {
    id: `${file.name}-${file.size}-${file.lastModified}`,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
  };
}

function buildConversationTranscript({ type, flow, answers }) {
  const orderedKeys = [
    ...flow.map((step) => step.key),
    ...Object.keys(answers).filter((key) => !flow.some((step) => step.key === key)),
  ];

  const lines = orderedKeys
    .map((key) => {
      const entry = answers[key];
      if (!entry?.answer) return null;
      return `${entry.question} ${entry.answer}`;
    })
    .filter(Boolean);

  return `${getTicketTypeLabel(type)}:\n${lines.join("\n")}`;
}

function getFollowUpPrompt(type, analysis) {
  const aiFollowUpQuestion = String(analysis?.followUpQuestion || "").trim();
  const missingFields = Array.isArray(analysis?.missingFields) ? analysis.missingFields : [];

  if (analysis?.needsMoreInfo && aiFollowUpQuestion) {
    let chips = [];

    if (missingFields.includes("ORDER_REFERENCE")) {
      chips = ["Tôi sẽ gửi thêm mã đơn hàng", "Tôi nhớ thời gian mua gần đúng", "Tôi nhớ tên sản phẩm"];
    } else if (missingFields.includes("PRODUCT_NAME")) {
      chips = ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"];
    } else if (missingFields.includes("PURCHASE_TIME")) {
      chips = ["Tôi mua trong tuần này", "Tôi mua trong tháng này", "Tôi sẽ mô tả thêm sản phẩm"];
    } else if (missingFields.includes("ISSUE_DETAILS")) {
      chips = ["Máy báo lỗi trong ứng dụng", "Dock không sạc", "Máy phát tiếng ồn bất thường"];
    }

    return {
      key: `follow_up_${missingFields[0] || "general"}`.toLowerCase(),
      question: aiFollowUpQuestion,
      chips,
    };
  }

  const matchedOrder = analysis?.verification?.matchedOrder || null;
  const matchedProduct = analysis?.verification?.matchedProduct || null;

  if (type === "ORDER_SUPPORT" && !matchedOrder) {
    return {
      key: "follow_up_order_reference",
      question: "Tôi chưa xác định được đúng đơn hàng. Bạn cho tôi thêm một trong các thông tin này nhé: mã đơn, thời gian mua gần đúng, tên sản phẩm trong đơn, hoặc số điện thoại đặt hàng.",
      chips: ["Tôi mua trong tuần này", "Tôi nhớ tên sản phẩm", "Tôi sẽ gửi thêm mã đơn hàng"],
    };
  }

  if ((type === "PRODUCT_FAULT" || type === "WARRANTY") && !matchedOrder) {
    return {
      key: "follow_up_technical_order",
      question: "Tôi chưa ghép được đơn hàng của thiết bị này. Bạn cho tôi thêm mã đơn, thời gian mua gần đúng, hoặc tên sản phẩm/model để tôi tìm đúng đơn trước nhé.",
      chips: ["Tôi mua gần đây", "Tôi nhớ tên model", "Tôi sẽ gửi thêm mã đơn hàng"],
    };
  }

  if ((type === "PRODUCT_FAULT" || type === "WARRANTY") && matchedOrder && !matchedProduct) {
    return {
      key: "follow_up_product_name",
      question: `Tôi đã thấy đơn ${matchedOrder.code || `#${matchedOrder.id}`}, nhưng chưa chắc sản phẩm nào cần hỗ trợ. Bạn cho tôi tên máy, dock hoặc phụ kiện đang gặp vấn đề nhé.`,
      chips: ["Robot hút bụi", "Dock sạc", "Phụ kiện đi kèm"],
    };
  }

  return null;
}

function shouldSuggestAttachment(type, analysis) {
  const missingFields = Array.isArray(analysis?.missingFields) ? analysis.missingFields : [];
  return (type === "PRODUCT_FAULT" || type === "WARRANTY")
    && (
      missingFields.includes("ISSUE_DETAILS")
      || missingFields.includes("PRODUCT_NAME")
      || Boolean(analysis?.verification?.matchedOrder)
    );
}

export default function SupportPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assistantType, setAssistantType] = useState("");
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantCreatedTicket, setAssistantCreatedTicket] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(true);
  const [assistantStepIndex, setAssistantStepIndex] = useState(-1);
  const [assistantAnswers, setAssistantAnswers] = useState({});
  const [assistantFollowUp, setAssistantFollowUp] = useState(null);
  const [showPromptChips, setShowPromptChips] = useState(false);
  const [assistantMessages, setAssistantMessages] = useState([
    { role: "assistant", content: INITIAL_ASSISTANT_MESSAGE },
  ]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const assistantMessagesRef = useRef(null);
  const assistantMessagesEndRef = useRef(null);
  const selectedFilesRef = useRef([]);
  const attachmentInputRef = useRef(null);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent("/support")}`;
  const hasCreatedTicketInSession = Boolean(assistantCreatedTicket);
  const activeFlow = QUESTION_FLOWS[assistantType] || [];
  const activeStep = assistantFollowUp || (assistantStepIndex >= 0 ? activeFlow[assistantStepIndex] : null);
  const canAttachEvidence = assistantType === "PRODUCT_FAULT" || assistantType === "WARRANTY";

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setTickets([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadTickets() {
      setLoading(true);
      try {
        const data = await customerApi.listTickets({ limit: 20 });
        if (!cancelled) setTickets(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setTickets([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTickets();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  useEffect(() => () => {
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
  }, []);

  useEffect(() => {
    if (!assistantOpen) return;

    const scrollContainer = assistantMessagesRef.current;
    if (!scrollContainer) return;

    window.requestAnimationFrame(() => {
      assistantMessagesEndRef.current?.scrollIntoView({
        block: "end",
        behavior: "smooth",
      });
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    });
  }, [assistantMessages, assistantOpen, showPromptChips]);

  function resetAssistantSession() {
    setAssistantType("");
    setAssistantInput("");
    setAssistantCreatedTicket(null);
    setAssistantStepIndex(-1);
    setAssistantAnswers({});
    setAssistantFollowUp(null);
    setShowPromptChips(false);
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setSelectedFiles([]);
    setAssistantMessages([{ role: "assistant", content: INITIAL_ASSISTANT_MESSAGE }]);
  }

  function handleSelectSupportType(type) {
    if (hasCreatedTicketInSession) return;
    const flow = QUESTION_FLOWS[type] || [];
    const firstStep = flow[0] || null;
    setAssistantType(type);
    setAssistantInput("");
    setAssistantStepIndex(firstStep ? 0 : -1);
    setAssistantAnswers({});
    setAssistantFollowUp(null);
    setAssistantOpen(true);
    setShowPromptChips(Boolean(firstStep));
    selectedFilesRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setSelectedFiles([]);
    setAssistantMessages([
      { role: "assistant", content: INITIAL_ASSISTANT_MESSAGE },
      { role: "user", content: `Tôi cần ${getTicketTypeLabel(type).toLowerCase()}.` },
      {
        role: "assistant",
        content: firstStep?.question || "Bạn mô tả giúp tôi thêm để tôi tạo ticket phù hợp nhé.",
      },
    ]);
  }

  function handleSelectChip(chip) {
    if (hasCreatedTicketInSession) return;
    setAssistantInput(chip);
    setShowPromptChips(false);
  }

  function handleFileChange(event) {
    const incomingFiles = Array.from(event.target.files || []);
    if (!incomingFiles.length) return;

    const remainingSlots = Math.max(0, 5 - selectedFiles.length);
    const acceptedFiles = incomingFiles
      .filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"))
      .slice(0, remainingSlots);

    if (!acceptedFiles.length) return;

    setSelectedFiles((current) => [...current, ...acceptedFiles.map(buildAttachmentPreview)]);
    event.target.value = "";
  }

  function removeSelectedFile(fileId) {
    setSelectedFiles((current) =>
      current.filter((item) => {
        if (item.id === fileId && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
        return item.id !== fileId;
      }),
    );
  }

  async function handleAssistantSubmit(event) {
    event.preventDefault();
    const message = assistantInput.trim();
    if (!message || hasCreatedTicketInSession) return;

    if (!assistantType || !activeStep) {
      setAssistantMessages((current) => [
        ...current,
        { role: "assistant", content: "Bạn hãy chọn trước một loại hỗ trợ để tôi bắt đầu hỏi đúng thông tin cần thiết." },
      ]);
      return;
    }

    const nextAnswers = {
      ...assistantAnswers,
      [activeStep.key]: {
        question: activeStep.question,
        answer: message,
      },
    };
    const isFollowUpStep = Boolean(assistantFollowUp);
    const nextStepIndex = isFollowUpStep ? assistantStepIndex : assistantStepIndex + 1;
    const nextStep = !isFollowUpStep ? activeFlow[nextStepIndex] || null : null;

    setAssistantMessages((current) => [...current, { role: "user", content: message }]);
    setAssistantInput("");
    setShowPromptChips(false);
    setAssistantAnswers(nextAnswers);
    if (isFollowUpStep) {
      setAssistantFollowUp(null);
    }

    if (!isAuthenticated) {
      setAssistantMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: "Tôi đã ghi nhận thông tin ban đầu. Hãy đăng nhập để tôi có thể tiếp tục hỏi và tạo ticket trực tiếp cho bạn.",
        },
      ]);
      return;
    }

    if (nextStep) {
      setAssistantStepIndex(nextStepIndex);
      setShowPromptChips(true);
      setAssistantMessages((current) => [
        ...current,
        { role: "assistant", content: nextStep.question },
      ]);
      return;
    }

    setAssistantLoading(true);
    setAssistantMessages((current) => [
      ...current,
      { role: "assistant", content: ASSISTANT_PROCESSING_MESSAGE, pending: true },
    ]);
    try {
      const transcript = buildConversationTranscript({
        type: assistantType,
        flow: activeFlow,
        answers: nextAnswers,
      });
      const analysis = await customerApi.analyzeSupportRequest({
        message: transcript,
      });
      const followUpPrompt = getFollowUpPrompt(assistantType, analysis);
      const suggestAttachment = shouldSuggestAttachment(assistantType, analysis);

      if (followUpPrompt) {
        const assistantReply = String(analysis?.reply || "").trim();
        const followUpQuestion = String(followUpPrompt.question || "").trim();
        const shouldShowReplyFirst =
          assistantReply
          && assistantReply !== followUpQuestion
          && !assistantReply.endsWith(followUpQuestion);

        setAssistantFollowUp(followUpPrompt);
        setShowPromptChips(Boolean(followUpPrompt.chips?.length));
        setAssistantMessages((current) => [
          ...current.filter((messageItem) => !messageItem.pending),
          ...(shouldShowReplyFirst
            ? [
                {
                  role: "assistant",
                  content: assistantReply,
                },
              ]
            : []),
          {
            role: "assistant",
            content: followUpQuestion || "Tôi cần hỏi thêm một chút để tạo ticket đúng cho bạn.",
          },
          ...(suggestAttachment
            ? [
                {
                  role: "assistant",
                  content: "Nếu bạn có ảnh hoặc video chứng minh lỗi thì có thể đính kèm ngay bằng nút kẹp giấy. Nếu không có, bạn chỉ cần trả lời bằng chữ cũng được nhé.",
                },
              ]
            : []),
        ]);
        return;
      }

      const result = await customerApi.createTicketWithAssistant({
        message: transcript,
      });
      const createdTicket = result?.createdTicket;
      if (createdTicket?.id && selectedFilesRef.current.length) {
        await customerApi.uploadTicketAttachments(
          createdTicket.id,
          selectedFilesRef.current.map((item) => item.file),
        );
      }
      setAssistantCreatedTicket(createdTicket);
      setAssistantStepIndex(activeFlow.length);
      setAssistantFollowUp(null);
      setTickets((current) => [createdTicket, ...current.filter((ticket) => Number(ticket.id) !== Number(createdTicket.id))]);
      setAssistantMessages((current) => [
        ...current.filter((messageItem) => !messageItem.pending),
        {
          role: "assistant",
          content:
            result?.reply || analysis?.reply ||
            "Cảm ơn bạn, giờ tôi đã đủ thông tin để tạo ticket cho yêu cầu này.",
        },
        {
          role: "assistant",
          content: `Tôi đã tạo ticket ${createdTicket?.code || createdTicket?.ticketCode || `#${createdTicket?.id}`} cho bạn. Nếu cần thêm một yêu cầu khác, hãy bấm “Bắt đầu ticket mới”.`,
        },
      ]);
      selectedFilesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      setSelectedFiles([]);
    } catch (error) {
      setAssistantMessages((current) => [
        ...current.filter((messageItem) => !messageItem.pending),
        {
          role: "assistant",
          content:
            error?.message ||
            "Tôi chưa thể tạo ticket lúc này. Bạn hãy thử trả lời lại ngắn gọn hơn hoặc bắt đầu lại phiên chat.",
        },
      ]);
    } finally {
      setAssistantLoading(false);
    }
  }

  return (
    <main className={styles.supportPage}>
      <section className={styles.historyShell}>
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.eyebrow}>LỊCH SỬ BẢO HÀNH</span>
            <h1 className={styles.pageTitle}>Các ticket bạn đã gửi</h1>
            <p className={styles.pageDescription}>
              Trang này chỉ hiển thị lại những ticket hỗ trợ, bảo hành và báo lỗi bạn đã tạo trước đó.
            </p>
          </div>
        </div>

        <div className={styles.requestList}>
          {authLoading || loading ? (
            [0, 1, 2].map((index) => <div key={index} className={styles.loadingCard} />)
          ) : !isAuthenticated ? (
            <div className={styles.emptyState}>
              <h3>Hãy đăng nhập để xem ticket đã gửi</h3>
              <p>Lịch sử hỗ trợ và bảo hành chỉ hiển thị khi bạn đăng nhập vào tài khoản đã tạo ticket.</p>
              <Link href={loginRedirectHref} className={styles.primaryButton}>
                Đăng nhập
              </Link>
            </div>
          ) : tickets.length ? (
            tickets.map((ticket) => (
              <article key={ticket.id} className={styles.requestCard}>
                <div className={styles.requestMain}>
                  <div className={styles.requestIcon}>
                    {["PRODUCT_FAULT", "WARRANTY"].includes(String(ticket.type || "").toUpperCase()) ? (
                      <Wrench size={18} aria-hidden="true" />
                    ) : (
                      <MessageSquareWarning size={18} aria-hidden="true" />
                    )}
                  </div>
                  <div className={styles.requestBody}>
                    <div className={styles.requestTop}>
                      <h3 className={styles.requestTitle}>{ticket.subject}</h3>
                      <span className={`${styles.statusBadge} ${styles[`statusBadge_${getStatusTone(ticket.status)}`]}`}>
                        {getTicketStatusLabel(ticket.status)}
                      </span>
                    </div>
                    <p className={styles.requestMeta}>
                      {getTicketTypeLabel(ticket.type)} • {formatRelativeTime(ticket.updatedAt || ticket.createdAt)}
                    </p>
                    <p className={styles.requestDescription}>
                      {ticket.product?.name
                        ? `${ticket.product.name}${ticket.order?.code ? ` • Đơn ${ticket.order.code}` : ""}`
                        : normalizeWorkbenchData(ticket.branch?.name) || "Đang chờ nhân sự tiếp nhận"}
                    </p>
                    {ticket.message ? <p className={styles.requestMessage}>{ticket.message}</p> : null}

                    {ticket.attachments?.length ? (
                      <div className={styles.attachmentBlock}>
                        <div className={styles.attachmentHeader}>
                          <strong>Ảnh/video đã gửi</strong>
                          <span>{getAttachmentSummary(ticket.attachments)}</span>
                        </div>
                        <div className={styles.attachmentPreviewList}>
                          {ticket.attachments.slice(0, 4).map((attachment) => (
                            <a
                              key={attachment.id}
                              href={attachment.cloudinaryUrl || attachment.publicPath}
                              target="_blank"
                              rel="noreferrer"
                              className={styles.attachmentPreview}
                            >
                              {attachment.mediaType === "IMAGE" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={attachment.cloudinaryUrl || attachment.publicPath} alt={attachment.fileName} />
                              ) : (
                                <div className={styles.attachmentVideoBadge}>
                                  <Play size={14} aria-hidden="true" />
                                  <span>Video</span>
                                </div>
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div className={styles.requestActions}>
                      {ticket.order?.id ? (
                        <Link href={`/orders/${ticket.order.id}`} className={styles.requestActionLink}>
                          Xem đơn hàng
                        </Link>
                      ) : null}
                      <Link href={buildRepeatRequestHref(ticket)} className={styles.requestActionLink}>
                        Tạo yêu cầu tương tự
                      </Link>
                    </div>
                  </div>
                </div>
                <ChevronRight size={18} className={styles.requestChevron} aria-hidden="true" />
              </article>
            ))
          ) : (
            <div className={styles.emptyState}>
              <h3>Chưa có ticket nào được gửi</h3>
              <p>Bạn có thể tạo ticket mới trực tiếp từ chat widget ở góc phải dưới.</p>
            </div>
          )}
        </div>
      </section>

      <div className={`${styles.chatWidget} ${assistantOpen ? styles.chatWidgetOpen : styles.chatWidgetCollapsed}`}>
        <button
          type="button"
          className={styles.chatWidgetToggle}
          onClick={() => setAssistantOpen((current) => !current)}
        >
          <div className={styles.chatWidgetToggleLeft}>
            <MessageCircleMore size={18} aria-hidden="true" />
            <div>
              <strong>Trợ lý bảo hành</strong>
              <span>{assistantType ? getTicketTypeLabel(assistantType) : "Chọn loại hỗ trợ"}</span>
            </div>
          </div>
          {assistantOpen ? <ChevronDown size={18} aria-hidden="true" /> : <MessageCircleMore size={18} aria-hidden="true" />}
        </button>

        {assistantOpen ? (
          <div className={styles.chatWidgetBody}>
            <div className={styles.chatWidgetActions}>
              <button type="button" className={styles.chatWidgetGhost} onClick={() => setAssistantOpen(false)}>
                <X size={14} aria-hidden="true" />
                <span>Ẩn bớt</span>
              </button>
            </div>

            <div className={styles.typeButtonRow}>
              {SUPPORT_CATEGORIES.map((category) => (
                <button
                  key={category.key}
                  type="button"
                  className={`${styles.typeButton} ${assistantType === category.key ? styles.typeButtonActive : ""}`}
                  onClick={() => handleSelectSupportType(category.key)}
                  disabled={hasCreatedTicketInSession}
                >
                  <category.icon size={16} aria-hidden="true" />
                  <span>{category.title}</span>
                </button>
              ))}
            </div>

            <div ref={assistantMessagesRef} className={styles.assistantMessages}>
              {assistantMessages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`${styles.assistantBubble} ${message.role === "user" ? styles.userBubble : styles.systemBubble}`}
                >
                  {message.content}
                </div>
              ))}
              <div ref={assistantMessagesEndRef} />
            </div>

            {activeStep && showPromptChips ? (
              <div className={styles.promptChipRow}>
                {activeStep.chips.map((chip) => (
                  <button key={chip} type="button" className={styles.promptChip} onClick={() => handleSelectChip(chip)} disabled={hasCreatedTicketInSession}>
                    {chip}
                  </button>
                ))}
              </div>
            ) : null}

            {selectedFiles.length ? (
              <div className={styles.attachmentDraftList}>
                {selectedFiles.map((item) => (
                  <div key={item.id} className={styles.attachmentDraftItem}>
                    <div className={styles.attachmentDraftMeta}>
                      <strong>{item.name}</strong>
                      <span>
                        {item.type.startsWith("video/") ? "Video" : "Ảnh"} • {formatFileSize(item.size)}
                      </span>
                    </div>
                    <button type="button" className={styles.attachmentDraftRemove} onClick={() => removeSelectedFile(item.id)}>
                      Bỏ
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <form className={styles.assistantComposer} onSubmit={handleAssistantSubmit}>
              <textarea
                value={assistantInput}
                onChange={(event) => setAssistantInput(event.target.value)}
                disabled={hasCreatedTicketInSession}
                placeholder={
                  hasCreatedTicketInSession
                    ? "Ticket đã được tạo trong phiên chat này. Hãy bấm “Bắt đầu ticket mới” nếu bạn cần thêm yêu cầu."
                    : activeStep
                      ? "Trả lời câu hỏi hiện tại của AI..."
                      : "Hãy chọn trước một loại hỗ trợ..."
                }
              />
              <input
                ref={attachmentInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileChange}
                className={styles.hiddenAttachmentInput}
              />
              <div className={styles.assistantComposerActions}>
                <div className={styles.assistantComposerPrimaryActions}>
                  {canAttachEvidence ? (
                    <button
                      type="button"
                      className={styles.attachmentInlineButton}
                      onClick={() => attachmentInputRef.current?.click()}
                      disabled={hasCreatedTicketInSession}
                      aria-label="Đính kèm ảnh hoặc video"
                      title="Đính kèm ảnh/video"
                    >
                      <Paperclip size={16} aria-hidden="true" />
                      <span>{selectedFiles.length ? `Đính kèm (${selectedFiles.length})` : "Đính kèm"}</span>
                    </button>
                  ) : null}
                  <button type="submit" className={styles.assistantSubmitButton} disabled={assistantLoading || hasCreatedTicketInSession}>
                    <SendHorizonal size={16} aria-hidden="true" />
                    <span>{assistantLoading ? "Đang gửi..." : activeStep ? "Gửi câu trả lời" : "Bắt đầu chat"}</span>
                  </button>
                </div>
                {isAuthenticated ? (
                  <button type="button" className={styles.assistantContinueLink} onClick={resetAssistantSession}>
                    {assistantCreatedTicket ? "Bắt đầu ticket mới" : "Làm mới chat"}
                  </button>
                ) : (
                  <Link href={loginRedirectHref} className={styles.assistantContinueLink}>
                    Đăng nhập để gửi ticket
                  </Link>
                )}
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </main>
  );
}
