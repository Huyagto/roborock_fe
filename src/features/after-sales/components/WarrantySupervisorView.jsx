import { useEffect, useState } from "react";

import {
  afterSalesGateway,
} from "@/features/after-sales/logic/api/afterSalesGateway";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import {
  normalizeWorkbenchData,
} from "@/shared/lib/normalizeOperationalData";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import useTaskView from "@/shared/hooks/useTaskView";
import WorkflowCaseDetail from "@/features/operational-workflows/ui/WorkflowCaseDetail";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import WarrantyReplacementHistorySection from "@/features/operational-workflows/components/WarrantyReplacementHistorySection";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import viewStyles from "../styles/WarrantySupervisorView.module.css";
import {
  getServiceTicketStatusLabel,
} from "@/features/customer-care/logic/model/customerCarePresentation";

export default function WarrantySupervisorView({ contract }) {
  const { can, setMessage, faultyProducts, Table, getCustomerLabel, dateTime } = contract;
  const [view, setView] = useTaskView(["approvals", "warrantyHistory", "externalRepairs", "faulty"], "approvals");
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadApprovals() {
    setLoading(true);
    setError("");
    try {
      const cases = normalizeWorkbenchData(await afterSalesGateway.listCases() || []);
      setRows(cases.filter((row) => String(row.status || "").toUpperCase() === "WAITING_REPLACEMENT_APPROVAL"));
    } catch (cause) {
      setError(cause?.message || "Không thể tải danh sách bảo hành chờ duyệt.");
    } finally {
      setLoading(false);
    }
  }

  async function openApproval(row) {
    setLoading(true);
    setError("");
    try {
      setSelected(normalizeWorkbenchData(await afterSalesGateway.getCase(row.id)));
    } catch (cause) {
      setError(cause?.message || "Không thể tải chi tiết hồ sơ bảo hành.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const timer = window.setTimeout(() => void loadApprovals(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav activeId={view} ariaLabel="Chức năng bảo hành chi nhánh" items={[
        { id: "approvals", label: `Duyệt bảo hành (${rows.length})` },
        { id: "warrantyHistory", label: "Lịch sử bảo hành" },
        { id: "externalRepairs", label: "Sửa ngoài bảo hành" },
        { id: "faulty", label: `Kho hàng lỗi (${faultyProducts.length})` },
      ]} onSelect={setView} />

      {view === "approvals" ? <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Đề xuất đổi máy từ Technical</h2><p>Kiểm tra kết luận kỹ thuật và quyết định trong đúng phạm vi chi nhánh.</p></div><div className={viewStyles.queueCount}><strong>{rows.length}</strong><span>hồ sơ chờ duyệt</span></div></div>
        <Table rows={rows} columns={[
          { key: "id", label: "Hồ sơ", render: (row) => <div className={viewStyles.primaryCell}><strong>{row.code || `#${row.id}`}</strong><span>{getWorkflowStatusLabel(row.status)}</span></div> },
          { key: "customer", label: "Khách hàng", render: (row) => <div className={viewStyles.primaryCell}><strong>{getCustomerLabel(row.customer)}</strong><span>{row.sourceOrder?.code || (row.orderId ? `Đơn #${row.orderId}` : row.posOrderId ? `POS #${row.posOrderId}` : "Chưa có đơn nguồn")}</span></div> },
          { key: "product", label: "Sản phẩm", render: (row) => <div className={viewStyles.primaryCell}><strong>{row.product?.name || row.items?.[0]?.product?.name || "-"}</strong><span>{row.serialNumber ? `Mã thiết bị: ${row.serialNumber}` : "Chưa có mã thiết bị"}</span></div> },
          { key: "reason", label: "Kết luận Technical", render: (row) => <div className={viewStyles.decisionCell}><strong>{row.inspectionResult === "WARRANTY_ELIGIBLE" ? "Đề xuất đổi máy" : row.inspectionResult || "Chưa có kết luận"}</strong><span>{(row.selectedFaultCodes || []).join(", ") || row.inspectionNote || "Chưa ghi nhận lỗi"}</span><small>{row.assignedTech?.fullName || "Technical phụ trách"}</small></div> },
          { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt || row.createdAt) },
          { key: "actions", label: "Thao tác", render: (row) => <button type="button" className={styles.tableActionButton} disabled={loading} onClick={() => openApproval(row)}>Xem và duyệt</button> },
        ]} emptyText="Chưa có yêu cầu bảo hành cần giám sát chi nhánh duyệt." />
        {loading ? <p className={styles.hint}>Đang tải dữ liệu bảo hành…</p> : null}
        {error ? <p className={styles.errorBox}>{error}</p> : null}
      </section> : null}

      {view === "faulty" ? <section className={styles.panel}>
        <div className={styles.panelHeader}><div><h2>Kho hàng lỗi của chi nhánh</h2><p>Theo dõi sản phẩm lỗi, trạng thái xử lý và đề xuất từ kỹ thuật.</p></div></div>
        <Table rows={faultyProducts} columns={[
          { key: "id", label: "Case", render: (row) => `#${row.id}` },
          { key: "product", label: "Sản phẩm", render: (row) => row.product?.name || "-" },
          { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
          { key: "quantity", label: "SL" },
          { key: "status", label: "Trạng thái", render: (row) => getServiceTicketStatusLabel(row.status) },
          { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
        ]} emptyText="Chưa có hàng lỗi trong chi nhánh." />
      </section> : null}

      {view === "warrantyHistory" ? <WarrantyReplacementHistorySection can={can} roleName="STORE_SUPERVISOR" /> : null}
      {view === "externalRepairs" ? <WorkflowDomainSection domain="externalRepairs" title="Duyệt sửa chữa ngoài bảo hành" description="Xem đề nghị của Technical tại đúng chi nhánh, gửi Operations hoặc từ chối có lý do." can={can} roleName="STORE_SUPERVISOR" setMessage={setMessage} enableHistory /> : null}
      {selected ? <WorkflowCaseDetail domain="afterSales" row={selected} can={can} roleName="STORE_SUPERVISOR" onClose={() => setSelected(null)} onSuccess={setMessage} onUpdated={async () => { setSelected(null); await loadApprovals(); }} /> : null}
    </section>
  );
}
