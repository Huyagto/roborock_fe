import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { AdminPanel, AdminPanelHeader, AdminStack } from "@/shared/ui/admin/AdminLayout";

const ROLE_LABELS = {
  SYSTEM_ADMIN: "Quản trị hệ thống",
  BOD: "Ban điều hành",
  PRODUCT_MANAGER: "Quản lý sản phẩm",
  OPERATIONS_MANAGER: "Quản lý vận hành",
  STORE_SUPERVISOR: "Giám sát chi nhánh",
  POS_STAFF: "Nhân viên bán hàng",
  CUSTOMER_SERVICE_STAFF: "Chăm sóc khách hàng",
  TECHNICAL_STAFF: "Kỹ thuật viên",
  WAREHOUSE_STAFF: "Nhân viên kho",
};
const SESSION_STATUS_LABELS = { ACTIVE: "Đang hoạt động", REVOKED: "Đã thu hồi", EXPIRED: "Đã hết hạn" };

function browserLabel(userAgent) {
  const value = String(userAgent || "");
  const browser = value.match(/Edg\/(\d+)/)?.[1]
    ? `Edge ${value.match(/Edg\/(\d+)/)[1]}`
    : value.match(/Chrome\/(\d+)/)?.[1]
      ? `Chrome ${value.match(/Chrome\/(\d+)/)[1]}`
      : "Trình duyệt khác";
  const environment = value.includes("HeadlessChrome") ? "Tự động hóa" : value.includes("Windows") ? "Windows" : "Thiết bị khác";
  return `${browser} · ${environment}`;
}

export default function SystemLogsSection({
  Table, PaginationControls, dateTime,
  loginLogs, loginLogPagination, setLoginLogPage,
  activityLogs, activityLogPagination, setActivityLogPage,
  errorLogs, errorLogPagination, setErrorLogPage,
}) {
  return (
    <AdminStack>
      <AdminPanel>
        <AdminPanelHeader title="Login log" description="Phiên đăng nhập được tổng hợp từ refresh token và trạng thái hiện tại của từng phiên." />
        <Table rows={loginLogs} columns={[
          { key: "createdAt", label: "Đăng nhập lúc", render: (row) => dateTime(row.createdAt) },
          { key: "user", label: "Người dùng", render: (row) => row.user?.email || "-" },
          { key: "role", label: "Vai trò", render: (row) => ROLE_LABELS[row.user?.role?.name] || row.user?.role?.name || "-" },
          { key: "status", label: "Trạng thái phiên", render: (row) => SESSION_STATUS_LABELS[row.status] || row.status }, { key: "ipAddress", label: "IP" },
          { key: "userAgent", label: "Thiết bị", render: (row) => <span className={styles.truncatedCell} title={row.userAgent || ""}>{browserLabel(row.userAgent)}</span> },
        ]} emptyText="Chưa có login log." />
        <PaginationControls page={loginLogPagination.page} totalPages={loginLogPagination.totalPages} totalItems={loginLogPagination.total} pageSize={loginLogPagination.limit} onPageChange={setLoginLogPage} />
      </AdminPanel>
      <AdminPanel>
        <AdminPanelHeader title="Activity log / Audit log" description="Toàn bộ thao tác hệ thống quan trọng được ghi nhận để truy vết." />
        <Table rows={activityLogs} columns={[
          { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
          { key: "module", label: "Module" }, { key: "action", label: "Action" },
          { key: "user", label: "Người thao tác", render: (row) => row.user?.email || "-" },
          { key: "description", label: "Mô tả" },
        ]} emptyText="Chưa có activity log." />
        <PaginationControls page={activityLogPagination.page} totalPages={activityLogPagination.totalPages} totalItems={activityLogPagination.total} pageSize={activityLogPagination.limit} onPageChange={setActivityLogPage} />
      </AdminPanel>
      <AdminPanel>
        <AdminPanelHeader title="Error log" description="Lỗi runtime backend được đọc theo trang để System Admin theo dõi dễ dàng hơn." />
        <Table rows={errorLogs} columns={[
          { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
          { key: "status", label: "HTTP" }, { key: "path", label: "Đường dẫn" },
          { key: "code", label: "Code" }, { key: "message", label: "Thông báo" },
        ]} emptyText="Chưa có error log." />
        <PaginationControls page={errorLogPagination.page} totalPages={errorLogPagination.totalPages} totalItems={errorLogPagination.total} pageSize={errorLogPagination.limit} onPageChange={setErrorLogPage} />
      </AdminPanel>
    </AdminStack>
  );
}
