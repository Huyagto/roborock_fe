"use client";

import { hasPermission } from "@/shared/lib/access";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

function StatTile({ label, value }) {
  return (
    <div className={styles.metricCard}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function ContentOverviewSection({ setActiveSection, user }) {
  const cards = [
    { key: "products", label: "Sản phẩm", text: "Quản lý tên, mô tả, giá, trạng thái và bộ ảnh sản phẩm.", show: hasPermission(user, "product.read") },
    { key: "hiddenProducts", label: "Sản phẩm ẩn", text: "Khôi phục, xóa mềm và theo dõi cảnh báo tới hạn xóa.", show: hasPermission(user, "product.read") },
    { key: "categories", label: "Danh mục", text: "Cập nhật hero, thứ tự và thông tin collection hiển thị.", show: hasPermission(user, "category.read") },
    { key: "sections", label: "Nội dung trang", text: "Chọn trực tiếp khu vực trên trang khách hàng để sửa nội dung, ảnh và video.", show: hasPermission(user, "page_section.read") },
  ];

  return (
    <section className={styles.page}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Content cho Product Manager</h2>
            <p>Quản lý nội dung hiển thị website client trong workbench chung.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <StatTile label="Phân hệ mở" value={cards.filter((item) => item.show).length} />
          <StatTile label="Scope" value="Client CMS" />
          <StatTile label="Role" value={user?.role || "PM"} />
        </div>
      </section>

      <div className={styles.hubActionGrid}>
        {cards.filter((item) => item.show).map((item) => (
          <button key={item.key} type="button" className={styles.hubActionCard} onClick={() => setActiveSection(item.key)}>
            <strong>{item.label}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
