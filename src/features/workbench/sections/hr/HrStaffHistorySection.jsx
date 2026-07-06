import styles from "../../views/RoleWorkbenchPage.module.css";

export default function HrStaffHistorySection({
  staffChangeHistory,
  staffChangePagination,
  setStaffChangePage,
  Table,
  PaginationControls,
  dateTime,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử thay đổi nhân sự</h2>
            <p>Theo dõi thao tác tạo user, cập nhật hồ sơ, gán role, gán chi nhánh và thay đổi liên quan nhân sự.</p>
          </div>
        </div>
        <Table
          rows={staffChangeHistory}
          columns={[
            { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
            { key: "action", label: "Hành động" },
            { key: "module", label: "Phân hệ" },
            { key: "user", label: "Người thao tác", render: (row) => row.user?.fullName || row.user?.email || "-" },
            { key: "description", label: "Nội dung", render: (row) => row.description || "-" },
          ]}
          emptyText="Chưa có lịch sử thay đổi nhân sự."
        />
        <PaginationControls
          page={staffChangePagination.page}
          totalPages={staffChangePagination.totalPages}
          totalItems={staffChangePagination.total}
          pageSize={staffChangePagination.limit}
          onPageChange={setStaffChangePage}
        />
      </section>
    </section>
  );
}

