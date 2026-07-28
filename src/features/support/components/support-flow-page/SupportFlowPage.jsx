"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2, MessageCircleMore, MessageSquareWarning, ShieldCheck } from "lucide-react";
import styles from "../../styles/support-flow-page/SupportFlowPage.module.css";

const CONTENT = {
  complaint: {
    title: "Gửi khiếu nại",
    description: "Phản ánh vấn đề về đơn hàng, thanh toán, giao nhận, chi nhánh hoặc trải nghiệm phục vụ.",
    icon: MessageSquareWarning,
    points: [
      "Không bắt buộc phải có đơn hàng hoặc sản phẩm liên quan.",
      "Customer Service tiếp nhận, phản hồi và theo dõi đến khi xử lý xong.",
      "Nếu vấn đề liên quan lỗi kỹ thuật, trợ lý sẽ hướng bạn sang quy trình bảo hành.",
    ],
    note: "Hãy mô tả thời gian, địa điểm và ảnh hưởng của sự việc. Hình ảnh hoặc video là không bắt buộc.",
  },
  warranty: {
    title: "Yêu cầu kiểm tra và bảo hành",
    description: "Chọn sản phẩm đã mua, kiểm tra thời hạn bảo hành và gửi thông tin lỗi cho bộ phận Technical.",
    icon: ShieldCheck,
    points: [
      "Trợ lý lấy đúng đơn hàng và sản phẩm thuộc tài khoản của bạn.",
      "Thời hạn bảo hành được kiểm tra tự động trước khi tạo yêu cầu.",
      "Technical chỉ kết luận sau khi nhận đúng máy và xác minh mã thiết bị trên phiếu.",
    ],
    note: "Sản phẩm hết bảo hành vẫn có thể được tiếp nhận kiểm tra và gửi nhà cung cấp khi bạn đồng ý.",
  },
};

export default function SupportFlowPage({ flow }) {
  const content = CONTENT[flow] || CONTENT.complaint;
  const Icon = content.icon;

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("roborock-support-flow", { detail: { flow } }));
  }, [flow]);

  return (
    <main className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Điều hướng hỗ trợ">
        <Link href="/support">Hỗ trợ</Link><span aria-hidden="true">/</span><span>{content.title}</span>
      </nav>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <div className={styles.icon}><Icon size={24} aria-hidden="true" /></div>
          <h1>{content.title}</h1>
          <p className={styles.lead}>{content.description}</p>
          <ul className={styles.policyList}>
            {content.points.map((point) => <li key={point}><CheckCircle2 size={18} aria-hidden="true" /><span>{point}</span></li>)}
          </ul>
          <p className={styles.note}>{content.note}</p>
        </div>
        <aside className={styles.assistantPrompt} aria-label="Hướng dẫn sử dụng trợ lý">
          <MessageCircleMore size={22} aria-hidden="true" />
          <div><strong>Trợ lý đã sẵn sàng</strong><p>Khung chat được mở tự động và bắt đầu đúng quy trình {flow === "complaint" ? "khiếu nại" : "bảo hành"}.</p></div>
        </aside>
      </section>
    </main>
  );
}
