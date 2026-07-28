"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { MessageCircleMore } from "lucide-react";

import { useAuth } from "@/features/auth/ui/AuthContext";
import {
  confirmWarrantyHandover,
  confirmWarrantySupplierReturn,
  listAfterSalesCases,
} from "@/features/support/logic/api/afterSalesApi";
import { listTickets } from "@/features/support/logic/api/supportGateway";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "../../styles/after-sales-request-page/AfterSalesRequestPage.module.css";

const STATUS_LABELS = {
  SUBMITTED: "Đã gửi yêu cầu",
  WAITING_FOR_PRODUCT: "Chờ tiếp nhận sản phẩm",
  SERIAL_MISMATCH: "Cần xác minh lại mã thiết bị",
  PRODUCT_RECEIVED: "Đã tiếp nhận sản phẩm",
  TECH_INSPECTING: "Kỹ thuật đang kiểm tra",
  WAITING_REPLACEMENT_APPROVAL: "Chờ duyệt đổi máy",
  TECH_RECHECK_REQUIRED: "Cần kỹ thuật kiểm tra lại",
  REPLACEMENT_APPROVED: "Đã duyệt đổi máy",
  READY_TO_DELIVER_REPLACEMENT: "Máy thay thế sẵn sàng bàn giao",
  WAITING_CUSTOMER_SUPPLIER_CONFIRMATION: "Chờ xác nhận gửi nhà cung cấp",
  WAITING_SUPPLIER_DISPATCH: "Chờ gửi nhà cung cấp",
  SENT_TO_SUPPLIER: "Đã gửi nhà cung cấp",
  READY_TO_RETURN: "Sẵn sàng trả sản phẩm",
  COMPLETED: "Đã hoàn tất",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

const TYPE_LABELS = {
  WARRANTY: "Bảo hành",
  EXCHANGE: "Đổi sản phẩm",
  RETURN: "Trả hàng",
};

export default function AfterSalesRequestPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [cases, setCases] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const focusedCaseId = Number(searchParams.get("id")) || null;

  async function load() {
    setBusy(true);
    try {
      const [caseData, ticketData] = await Promise.all([listAfterSalesCases(), listTickets({ limit: 50 })]);
      setCases(Array.isArray(caseData) ? caseData : []);
      setTickets(Array.isArray(ticketData?.items) ? ticketData.items : []);
    } catch (nextError) {
      setError(nextError.message || "Không tải được lịch sử hậu mãi.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (authLoading) return undefined;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent("/support/after-sales")}`);
      return undefined;
    }
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!focusedCaseId || busy) return;
    document.getElementById(`after-sales-${focusedCaseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [busy, focusedCaseId]);

  function openWarrantyAssistant() {
    window.dispatchEvent(new CustomEvent("roborock-support-flow", { detail: { flow: "warranty" } }));
  }

  async function confirmSupplierReturn(id, approved) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await confirmWarrantySupplierReturn(id, approved);
      setMessage(approved ? "Đã xác nhận gửi sản phẩm đến nhà cung cấp." : "Sản phẩm sẽ được chuẩn bị để trả lại cho bạn.");
      await load();
    } catch (nextError) {
      setError(nextError.message || "Không thể ghi nhận xác nhận của bạn.");
      setBusy(false);
    }
  }

  async function confirmHandover(id) {
    setBusy(true);
    setError("");
    try {
      await confirmWarrantyHandover(id);
      setMessage("Đã xác nhận nhận sản phẩm và hoàn tất yêu cầu.");
      await load();
    } catch (nextError) {
      setError(nextError.message || "Không thể hoàn tất yêu cầu.");
      setBusy(false);
    }
  }

  const sortedCases = useMemo(
    () => [...cases].sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)),
    [cases],
  );

  if (authLoading || !isAuthenticated) {
    return <main className={styles.page}><p className={styles.hint}>Đang kiểm tra phiên đăng nhập…</p></main>;
  }

  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1>Yêu cầu hậu mãi của tôi</h1>
          <p>Chatbot sẽ hỏi thông tin, tạo hồ sơ và chuyển thẳng đến Technical hoặc Customer Service. Bạn không cần nhập lại biểu mẫu.</p>
          <div className={styles.headerLinks}>
            <Link href="/support/warranty-check">Xem hạn bảo hành từng sản phẩm</Link>
            <Link href="/support/complaint">Gửi khiếu nại</Link>
          </div>
        </div>
        <button type="button" className={styles.assistantButton} onClick={openWarrantyAssistant}>
          <MessageCircleMore size={19} aria-hidden="true" />
          Tạo yêu cầu bằng chatbot
        </button>
      </header>

      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {message ? <p className={styles.success} role="status">{message}</p> : null}

      <section className={styles.history} aria-labelledby="after-sales-history-title">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="after-sales-history-title">Tiến trình xử lý</h2>
            <p>Mọi cập nhật từ Technical, Service, kho và nhà cung cấp được lưu tại đây.</p>
          </div>
          <span>{sortedCases.length} yêu cầu</span>
        </div>

        {busy ? <p className={styles.hint}>Đang tải yêu cầu…</p> : null}

        {!busy && sortedCases.map((item) => (
          <article
            id={`after-sales-${item.id}`}
            key={item.id}
            className={focusedCaseId === item.id ? styles.focusedCase : undefined}
          >
            <div className={styles.caseHeading}>
              <div>
                <strong>{item.code}</strong>
                <span>{TYPE_LABELS[item.type] || item.type}</span>
              </div>
              <time>{formatDateTime(item.requestedAt)}</time>
            </div>
            <p className={styles.caseReason}>{item.reason}</p>
            <div className={styles.caseStatus}>
              <span>Trạng thái</span>
              <strong>{STATUS_LABELS[item.status] || "Đang xử lý"}</strong>
            </div>

            {item.status === "WAITING_CUSTOMER_SUPPLIER_CONFIRMATION" ? (
              <div className={styles.consentActions}>
                <p>Technical đề xuất gửi sản phẩm hết bảo hành đến nhà cung cấp. Sản phẩm vẫn thuộc sở hữu của bạn và có thể phát sinh chi phí ở giai đoạn sau.</p>
                <button type="button" disabled={busy} onClick={() => confirmSupplierReturn(item.id, true)}>Đồng ý gửi nhà cung cấp</button>
                <button type="button" disabled={busy} onClick={() => confirmSupplierReturn(item.id, false)}>Không đồng ý, nhận lại máy</button>
              </div>
            ) : null}

            {["READY_TO_RETURN", "READY_TO_DELIVER_REPLACEMENT"].includes(item.status) ? (
              <div className={styles.consentActions}>
                <p>Sản phẩm đã sẵn sàng bàn giao tại <strong>{item.branch?.name || "chi nhánh tiếp nhận"}</strong>{item.branch?.address ? `, ${item.branch.address}` : ""}. Chỉ xác nhận sau khi bạn đã nhận đúng sản phẩm của mình.</p>
                {item.branch?.phone ? <p>Liên hệ chi nhánh: <a href={`tel:${item.branch.phone}`}>{item.branch.phone}</a>{item.branch.openingHours ? ` · ${item.branch.openingHours}` : ""}</p> : null}
                <button type="button" disabled={busy} onClick={() => confirmHandover(item.id)}>Tôi đã nhận máy</button>
              </div>
            ) : null}
          </article>
        ))}

        {!busy && !sortedCases.length ? (
          <div className={styles.emptyState}>
            <h3>Bạn chưa có yêu cầu hậu mãi</h3>
            <p>Mở chatbot, chọn đơn và sản phẩm, sau đó mô tả vấn đề. Chatbot sẽ gửi hồ sơ đến đúng bộ phận sau khi bạn xác nhận.</p>
            <button type="button" onClick={openWarrantyAssistant}>Bắt đầu với chatbot</button>
          </div>
        ) : null}
      </section>
      <section className={styles.history} aria-labelledby="customer-ticket-history-title">
        <div className={styles.sectionHeader}>
          <div><h2 id="customer-ticket-history-title">Khiếu nại và hỗ trợ đã gửi</h2><p>Theo dõi các ticket khiếu nại, góp ý và hỗ trợ chung của bạn.</p></div>
          <span>{tickets.length} ticket</span>
        </div>
        {tickets.map((ticket) => (
          <article key={ticket.id}>
            <div className={styles.caseHeading}><div><strong>#{ticket.id} · {ticket.subject}</strong><span>{ticket.type}</span></div><time>{formatDateTime(ticket.createdAt)}</time></div>
            <p className={styles.caseReason}>{ticket.message}</p>
            <div className={styles.caseStatus}><span>Trạng thái</span><strong>{ticket.status}</strong></div>
          </article>
        ))}
        {!busy && !tickets.length ? <p className={styles.hint}>Bạn chưa gửi ticket khiếu nại hoặc hỗ trợ nào.</p> : null}
      </section>
    </main>
  );
}
