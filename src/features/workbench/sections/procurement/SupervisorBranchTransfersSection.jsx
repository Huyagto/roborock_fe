import { useState } from "react";
import RejectReasonModal from "@/features/workbench/components/RejectReasonModal";
import ReceiverAssignmentModal from "@/features/workbench/components/ReceiverAssignmentModal";
import { inventoryApi } from "@/features/workbench/api/inventoryApi";
import { getTransferStatusLabel } from "@/features/workbench/domain/statusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

const PENDING_STATUSES = new Set(["WAITING_SOURCE_SUPERVISOR", "PENDING"]);
const ASSIGNMENT_STATUSES = new Set(["IN_TRANSIT", "DESTINATION_RECEIVING"]);

export default function SupervisorBranchTransfersSection({
  supervisorTransferRows = [],
  loading,
  updateTransferStatus,
  assignTransferReceiverAction,
  normalizeVietnameseText,
  Table,
}) {
  const [selectedId, setSelectedId] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [assigning, setAssigning] = useState(null);
  const [receiverOptions, setReceiverOptions] = useState([]);
  const [receiverId, setReceiverId] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const rows = supervisorTransferRows.filter(
    (row) =>
      PENDING_STATUSES.has(String(row.status).toUpperCase()) ||
      ASSIGNMENT_STATUSES.has(String(row.status).toUpperCase()) ||
      row.status === "DISCREPANCY_REPORTED",
  );
  const selected = rows.find((row) => String(row.id) === selectedId);

  async function confirmReject() {
    if (!rejecting || !rejectionReason.trim() || loading) return;
    setRejectError("");
    const result = await updateTransferStatus(
      rejecting.id,
      "REJECTED",
      undefined,
      rejectionReason.trim(),
    );
    if (!result || result.error) {
      setRejectError(result?.error || "Không thể từ chối yêu cầu.");
      return;
    }
    setRejecting(null);
    setRejectionReason("");
  }

  async function openAssignment(row) {
    setAssigning(row);
    setReceiverId(String(row.receiver?.id || ""));
    setAssignmentError("");
    try {
      setReceiverOptions(
        await inventoryApi.listTransferReceiverOptions(row.id),
      );
    } catch (error) {
      setReceiverOptions([]);
      setAssignmentError(error.message);
    }
  }

  async function confirmAssignment() {
    if (!assigning || !receiverId || loading) return;
    setAssignmentError("");
    try {
      if (typeof assignTransferReceiverAction !== "function")
        throw new Error(
          "Chức năng phân công chưa sẵn sàng. Vui lòng tải lại trang.",
        );
      const result = await assignTransferReceiverAction(
        assigning.id,
        receiverId,
      );
      if (!result || result.error) {
        setAssignmentError(result?.error || "Không thể phân công người nhận.");
        return;
      }
      setAssigning(null);
    } catch (error) {
      setAssignmentError(error?.message || "Không thể phân công người nhận.");
    }
  }

  const entityInfo = (row) => [
    { label: "Mã yêu cầu", value: `#${row?.id || "-"}` },
    { label: "Chi nhánh gửi", value: row?.fromWarehouse?.branch?.name },
    { label: "Chi nhánh nhận", value: row?.toWarehouse?.branch?.name },
    {
      label: "Người tạo",
      value: row?.requester?.fullName || row?.requester?.email,
    },
  ];

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Điều chuyển giữa các chi nhánh</h2>
            <p>
              Duyệt tại chi nhánh gửi; khi hàng tới chi nhánh nhận, Supervisor
              phải phân công một Warehouse Staff cụ thể.
            </p>
          </div>
        </div>
        <Table
          rows={rows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "route",
              label: "Tuyến",
              render: (row) =>
                `${row.fromWarehouse?.branch?.name || "-"} → ${row.toWarehouse?.branch?.name || "-"}`,
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => getTransferStatusLabel(row.status),
            },
            {
              key: "receiver",
              label: "Người nhận",
              render: (row) => row.receiver?.fullName || "Chưa phân công",
            },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(String(row.id))}
                  >
                    Xem chi tiết
                  </button>
                  {PENDING_STATUSES.has(row.status) ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          updateTransferStatus(
                            row.id,
                            "WAITING_SOURCE_WAREHOUSE",
                          )
                        }
                        disabled={loading}
                      >
                        Đồng ý
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejecting(row);
                          setRejectionReason("");
                          setRejectError("");
                        }}
                        disabled={loading}
                      >
                        Từ chối
                      </button>
                    </>
                  ) : null}
                  {ASSIGNMENT_STATUSES.has(row.status) ? (
                    <button
                      type="button"
                      onClick={() => openAssignment(row)}
                      disabled={loading}
                    >
                      {row.receiver ? "Đổi người nhận" : "Phân công nhận hàng"}
                    </button>
                  ) : null}
                </div>
              ),
            },
          ]}
          emptyText="Không có yêu cầu chuyển kho cần xử lý."
        />
      </section>
      {selected ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Chi tiết transfer #{selected.id}</h2>
              <p>{getTransferStatusLabel(selected.status)}</p>
            </div>
            <button type="button" onClick={() => setSelectedId("")}>
              Đóng
            </button>
          </div>
          <div className={styles.orderDetailGrid}>
            {entityInfo(selected).map((item) => (
              <div className={styles.orderDetailBlock} key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value || "-"}</strong>
              </div>
            ))}
            <div className={styles.orderDetailBlock}>
              <span>Người nhận được phân công</span>
              <strong>{selected.receiver?.fullName || "Chưa phân công"}</strong>
              <p>
                {selected.assignedBySupervisor?.fullName
                  ? `Bởi ${selected.assignedBySupervisor.fullName}`
                  : ""}{" "}
                {selected.assignedAt
                  ? `· ${formatDateTime(selected.assignedAt)}`
                  : ""}
              </p>
            </div>
          </div>
          <p>{normalizeVietnameseText(selected.note) || "Không có ghi chú"}</p>
        </section>
      ) : null}
      <RejectReasonModal
        open={Boolean(rejecting)}
        title={`Từ chối transfer #${rejecting?.id || ""}`}
        description="Yêu cầu chỉ bị từ chối sau khi xác nhận lý do."
        entityInfo={entityInfo(rejecting)}
        reason={rejectionReason}
        onReasonChange={setRejectionReason}
        onCancel={() => !loading && setRejecting(null)}
        onConfirm={confirmReject}
        loading={loading}
        error={rejectError}
      />
      <ReceiverAssignmentModal
        open={Boolean(assigning)}
        title={`Phân công nhận transfer #${assigning?.id || ""}`}
        entityInfo={entityInfo(assigning)}
        options={receiverOptions}
        selectedId={receiverId}
        onSelect={setReceiverId}
        onCancel={() => !loading && setAssigning(null)}
        onConfirm={confirmAssignment}
        loading={loading}
        error={assignmentError}
      />
    </section>
  );
}
