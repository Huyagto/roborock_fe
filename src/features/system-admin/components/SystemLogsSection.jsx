import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import styles from "@/features/system-admin/styles/SystemAdmin.module.css";
import { AdminPanel, AdminPanelHeader, AdminStack } from "@/shared/ui/admin/AdminLayout";
import {
  getSystemActivityActionLabel,
  getSystemActivityDescriptionLabel,
  getSystemActivityModuleLabel,
  getSystemErrorCodeLabel,
  getSystemErrorMessageLabel,
  getSystemHttpStatusLabel,
} from "@/features/system-admin/logic/model/systemLogLabels";
import logStyles from "../styles/SystemLogsSection.module.css";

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

const SESSION_STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  REVOKED: "Đã thu hồi",
  EXPIRED: "Đã hết hạn",
};

const LOG_TABS = [
  { id: "login", label: "Đăng nhập" },
  { id: "activity", label: "Hoạt động" },
  { id: "errors", label: "Lỗi hệ thống" },
];

function browserLabel(userAgent) {
  const value = String(userAgent || "");
  const browser = value.match(/Edg\/(\d+)/)?.[1]
    ? `Edge ${value.match(/Edg\/(\d+)/)[1]}`
    : value.match(/Chrome\/(\d+)/)?.[1]
      ? `Chrome ${value.match(/Chrome\/(\d+)/)[1]}`
      : "Trình duyệt khác";
  const environment = value.includes("HeadlessChrome")
    ? "Tự động hóa"
    : value.includes("Windows")
      ? "Windows"
      : "Thiết bị khác";
  return `${browser} · ${environment}`;
}

function LogPanel({ title, description, rows, columns, emptyText, loading, pagination, setPage, Table, PaginationControls }) {
  return (
    <AdminPanel>
      <AdminPanelHeader title={title} description={description} />
      <div className={logStyles.logContent}>
        <Table rows={rows} columns={columns} loading={loading} emptyText={emptyText} />
        {!loading ? <PaginationControls page={pagination.page} totalPages={pagination.totalPages} totalItems={pagination.total} pageSize={pagination.limit} onPageChange={setPage} /> : null}
      </div>
    </AdminPanel>
  );
}

export default function SystemLogsSection({
  activeLogType,
  onLogTypeChange,
  loading,
  Table,
  PaginationControls,
  dateTime,
  logDateFrom,
  logDateTo,
  setLogDateFrom,
  setLogDateTo,
  clearLogDates,
  loginLogs,
  loginLogPagination,
  setLoginLogPage,
  activityLogs,
  activityLogPagination,
  setActivityLogPage,
  errorLogs,
  errorLogPagination,
  setErrorLogPage,
}) {
  return (
    <AdminStack>
      <WorkbenchSubnav activeId={activeLogType} ariaLabel="Loại nhật ký hệ thống" items={LOG_TABS} onSelect={onLogTypeChange} />
      <div className={logStyles.dateFilters}>
        <label><span>Từ ngày</span><input type="date" value={logDateFrom} max={logDateTo || undefined} onChange={(event) => setLogDateFrom(event.target.value)} /></label>
        <label><span>Đến ngày</span><input type="date" value={logDateTo} min={logDateFrom || undefined} onChange={(event) => setLogDateTo(event.target.value)} /></label>
        <button type="button" onClick={clearLogDates} disabled={loading || (!logDateFrom && !logDateTo)}>Xóa lọc</button>
      </div>

      {activeLogType === "login" ? (
        <LogPanel
          title="Nhật ký đăng nhập"
          description="Theo dõi thời điểm, thiết bị và trạng thái phiên đăng nhập của người dùng."
          rows={loginLogs}
          columns={[
            { key: "createdAt", label: "Đăng nhập lúc", render: (row) => dateTime(row.createdAt) },
            { key: "user", label: "Người dùng", render: (row) => row.user?.email || "-" },
            { key: "role", label: "Vai trò", render: (row) => ROLE_LABELS[row.user?.role?.name] || row.user?.role?.name || "-" },
            { key: "status", label: "Trạng thái phiên", render: (row) => SESSION_STATUS_LABELS[row.status] || row.status },
            { key: "online", label: "Hoạt động", render: (row) => row.online ? "Đang trực tuyến" : "Ngoại tuyến" },
            { key: "ipAddress", label: "IP" },
            { key: "userAgent", label: "Thiết bị", render: (row) => <span className={styles.truncatedCell} title={row.userAgent || ""}>{browserLabel(row.userAgent)}</span> },
          ]}
          emptyText="Chưa có nhật ký đăng nhập."
          loading={loading}
          pagination={loginLogPagination}
          setPage={setLoginLogPage}
          Table={Table}
          PaginationControls={PaginationControls}
        />
      ) : null}

      {activeLogType === "activity" ? (
        <LogPanel
          title="Nhật ký hoạt động"
          description="Các thao tác quan trọng được ghi nhận để kiểm tra và truy vết thay đổi."
          rows={activityLogs}
          columns={[
            { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
            { key: "module", label: "Chức năng", render: (row) => <span title={row.module || ""}>{getSystemActivityModuleLabel(row.module)}</span> },
            { key: "action", label: "Hành động", render: (row) => <span title={row.action || ""}>{getSystemActivityActionLabel(row.action, row.module)}</span> },
            { key: "user", label: "Người thao tác", render: (row) => row.user?.email || "-" },
            { key: "description", label: "Mô tả", render: (row) => <span title={row.description || ""}>{getSystemActivityDescriptionLabel(row)}</span> },
          ]}
          emptyText="Chưa có nhật ký hoạt động."
          loading={loading}
          pagination={activityLogPagination}
          setPage={setActivityLogPage}
          Table={Table}
          PaginationControls={PaginationControls}
        />
      ) : null}

      {activeLogType === "errors" ? (
        <LogPanel
          title="Nhật ký lỗi"
          description="Theo dõi lỗi hệ thống theo mã HTTP, đường dẫn và mã lỗi để xử lý nhanh hơn."
          rows={errorLogs}
          columns={[
            { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
            { key: "status", label: "Trạng thái HTTP", render: (row) => getSystemHttpStatusLabel(row.status) },
            { key: "path", label: "Đường dẫn" },
            { key: "code", label: "Loại lỗi", render: (row) => <span title={row.code || ""}>{getSystemErrorCodeLabel(row)}</span> },
            { key: "message", label: "Thông báo", render: (row) => <span title={row.message || ""}>{getSystemErrorMessageLabel(row)}</span> },
          ]}
          emptyText="Chưa có nhật ký lỗi."
          loading={loading}
          pagination={errorLogPagination}
          setPage={setErrorLogPage}
          Table={Table}
          PaginationControls={PaginationControls}
        />
      ) : null}
    </AdminStack>
  );
}
