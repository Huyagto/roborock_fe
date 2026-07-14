import { useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { getOpsProcurementWaitingLabel, getProcurementStatusLabel } from "../../domain/procurementLabels";
import SourcingDecisionPanel from "../procurement/SourcingDecisionPanel";
import SourcingSnapshotSummary from "../procurement/SourcingSnapshotSummary";
import supplyStyles from "./SupplyWorkspace.module.css";

const ACTIONABLE_STATUSES = new Set(["SUPERVISOR_APPROVED", "OPS_REVIEWING"]);

function requestProducts(row) {
  return (row.items || [])
    .map((item) => item.product?.name || "Sản phẩm")
    .join(", ") || "-";
}

function requestQuantity(row) {
  return (row.items || []).reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );
}

export default function OperationsProcurementSection({
  operationsProcurementRows,
  Table,
  loading,
  updateProcurementStatusAction,
  createProcurementInternalTransferAction,
}) {
  const [showHistory, setShowHistory] = useState(false);
  const [sourcingReview, setSourcingReview] = useState(null);
  const [sourcingLoadingId, setSourcingLoadingId] = useState(null);
  const [sourcingError, setSourcingError] = useState("");
  const actionableRows = operationsProcurementRows.filter((row) => (
    ACTIONABLE_STATUSES.has(String(row.status || "").toUpperCase())
  ));
  const visibleRows = showHistory ? operationsProcurementRows : actionableRows;

  async function openSourcingReview(row) {
    setSourcingError("");
    setSourcingLoadingId(row.id);
    try {
      const snapshot = await workbenchApi.getProcurementRequestSourceOptions(row.id);
      setSourcingReview({ request: row, snapshot });
    } catch (error) {
      setSourcingError(error.message || "Không thể kiểm tra tồn kho giữa các chi nhánh.");
    } finally {
      setSourcingLoadingId(null);
    }
  }

  async function createInternalTransfer(sourceWarehouseId) {
    if (!sourcingReview) return;
    const completed = await createProcurementInternalTransferAction(
      sourcingReview.request.id,
      sourceWarehouseId,
    );
    if (completed) setSourcingReview(null);
  }

  async function submitSupplierProcurement() {
    if (!sourcingReview) return;
    const completed = await updateProcurementStatusAction(
      sourcingReview.request.id,
      "WAITING_BOD_APPROVAL",
      `Đã gửi yêu cầu nhập #${sourcingReview.request.id} lên BOD phê duyệt.`,
      {
        sourcingDecision: "NO_SUFFICIENT_INTERNAL_STOCK",
        shortageRequestIds: sourcingReview.request.shortageRequestIds || [],
      },
    );
    if (completed) setSourcingReview(null);
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu cung ứng từ chi nhánh</h2>
            <p>
              OPS chọn một chi nhánh đủ hàng để điều phối. Chỉ trình BOD khi không có chi nhánh nào đáp ứng đủ yêu cầu.
            </p>
          </div>
          <button type="button" onClick={() => setShowHistory((current) => !current)}>
            {showHistory ? "Chỉ xem cần xử lý" : "Xem lịch sử"}
          </button>
        </div>

        {sourcingError ? <p className={supplyStyles.inlineError} role="alert">{sourcingError}</p> : null}
        <SourcingDecisionPanel
          key={sourcingReview?.request?.id || "no-sourcing-review"}
          review={sourcingReview}
          loading={loading}
          onClose={() => setSourcingReview(null)}
          onCreateTransfer={createInternalTransfer}
          onSubmitProcurement={submitSupplierProcurement}
        />

        <Table
          rows={visibleRows}
          columns={[
            {
              key: "request",
              label: "Yêu cầu",
              render: (row) => (
                <div>
                  <strong>#{row.id}</strong>
                  <br />
                  <small>{row.requester?.fullName || "Nhân viên kho"}</small>
                </div>
              ),
            },
            {
              key: "warehouse",
              label: "Chi nhánh cần hàng",
              render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
            },
            { key: "products", label: "Hàng hóa", render: requestProducts },
            { key: "quantity", label: "Số lượng", render: requestQuantity },
            {
              key: "source",
              label: "Kết quả nguồn",
              render: (row) => <SourcingSnapshotSummary request={row} />,
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => getOpsProcurementWaitingLabel(row.status) || getProcurementStatusLabel(row.status),
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => ACTIONABLE_STATUSES.has(String(row.status || "").toUpperCase()) ? (
                <div className={`${styles.rowActions} ${supplyStyles.procurementActions}`}>
                  <button
                    type="button"
                    onClick={() => openSourcingReview(row)}
                    disabled={loading || sourcingLoadingId === row.id}
                  >
                    {sourcingLoadingId === row.id ? "Đang kiểm tra…" : "Chọn nguồn cung ứng"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)}
                    disabled={loading}
                  >
                    Từ chối
                  </button>
                </div>
              ) : "-",
            },
          ]}
          emptyText={showHistory ? "Chưa có lịch sử yêu cầu cung ứng." : "Không có yêu cầu nào đang chờ OPS xử lý."}
        />
      </section>
    </section>
  );
}
