import { useEffect, useRef, useState } from "react";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import ReceiverAssignmentModal from "@/shared/ui/operations/ReceiverAssignmentModal";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import { transfersGateway } from "@/features/transfers/logic/api/transfersGateway";
import { getTransferStatusLabel } from "@/shared/lib/operationalStatusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const PENDING_STATUSES = new Set(["WAITING_SOURCE_SUPERVISOR", "PENDING"]);
const ASSIGNMENT_STATUSES = new Set(["IN_TRANSIT", "DESTINATION_RECEIVING"]);

function normalizeStatus(status) {
  return String(status || "").toUpperCase();
}

function isReceivingBranchTransfer(row, currentBranchId) {
  const receivingBranchId = row?.toWarehouse?.branch?.id || row?.toWarehouse?.branchId;
  return Boolean(currentBranchId)
    && String(receivingBranchId || "") === String(currentBranchId);
}

function approvalTargetStatus(status) {
  return normalizeStatus(status) === "PENDING"
    ? "APPROVED"
    : "WAITING_SOURCE_WAREHOUSE";
}

function displayQuantity(value) {
  return value === null || value === undefined ? "-" : Number(value);
}

function TransferDetailModal({
  open,
  transfer,
  transferId,
  loading,
  detailLoading,
  detailError,
  actionError,
  nestedModalOpen,
  normalizeVietnameseText,
  onRetry,
  onApprove,
  onReject,
  onClose,
}) {
  const status = normalizeStatus(transfer?.status);
  const pending = PENDING_STATUSES.has(status);
  const items = Array.isArray(transfer?.items) ? transfer.items : [];
  const normalizedNote = typeof normalizeVietnameseText === "function"
    ? normalizeVietnameseText(transfer?.note)
    : transfer?.note;

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeDisabled={loading || nestedModalOpen}
      title={`Chi tiết transfer #${transfer?.id || transferId || ""}`}
      description={transfer
        ? `${transfer.fromWarehouse?.branch?.name || "-"} → ${transfer.toWarehouse?.branch?.name || "-"}`
        : "Kiểm tra đầy đủ thông tin trước khi xử lý yêu cầu điều chuyển."}
      className={`${styles.auditLogModal} ${styles.skuDetailModal}`}
      bodyClassName={`${styles.auditLogDetail} ${styles.skuDetailModalBody}`}
    >
      <div className={styles.stack}>
        {detailLoading ? (
          <div className={styles.emptyBox} role="status" aria-live="polite">
            Đang tải chi tiết transfer...
          </div>
        ) : null}

        {detailError ? (
          <div className={styles.errorBox} role="alert">
            <p>{detailError}</p>
            <div className={styles.formActions}>
              <button type="button" onClick={onRetry} disabled={detailLoading || loading}>
                Thử tải lại
              </button>
            </div>
          </div>
        ) : null}

        {transfer ? (
          <>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Mã transfer</span>
                <strong>#{transfer.id}</strong>
                <p>{getTransferStatusLabel(transfer.status)}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Trạng thái</span>
                <strong>{getTransferStatusLabel(transfer.status)}</strong>
                <p>Tạo lúc {formatDateTime(transfer.createdAt)}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Chi nhánh gửi</span>
                <strong>{transfer.fromWarehouse?.branch?.name || "-"}</strong>
                <p>{transfer.fromWarehouse?.name || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Chi nhánh nhận</span>
                <strong>{transfer.toWarehouse?.branch?.name || "-"}</strong>
                <p>{transfer.toWarehouse?.name || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người tạo yêu cầu</span>
                <strong>{transfer.requester?.fullName || "-"}</strong>
                <p>{transfer.requester?.email || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người phê duyệt</span>
                <strong>{transfer.approver?.fullName || "Chưa phê duyệt"}</strong>
                <p>{transfer.approvedAt ? formatDateTime(transfer.approvedAt) : "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người nhận được phân công</span>
                <strong>{transfer.receiver?.fullName || "Chưa phân công"}</strong>
                <p>{transfer.assignedAt ? formatDateTime(transfer.assignedAt) : "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Supervisor phân công</span>
                <strong>{transfer.assignedBySupervisor?.fullName || "Chưa phân công"}</strong>
                <p>{transfer.assignedAt ? `Phân công lúc ${formatDateTime(transfer.assignedAt)}` : "-"}</p>
              </div>
            </div>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách sản phẩm</h2>
                  <p>{items.length} mặt hàng trong yêu cầu điều chuyển.</p>
                </div>
              </div>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>SKU</th>
                      <th>Yêu cầu</th>
                      <th>Đã duyệt</th>
                      <th>Đã xuất</th>
                      <th>Thực nhận</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id || `${item.product?.id || "item"}-${index}`}>
                        <td>{item.product?.name || `Sản phẩm ${index + 1}`}</td>
                        <td>{item.product?.sku || "-"}</td>
                        <td>{displayQuantity(item.quantity)}</td>
                        <td>{displayQuantity(item.approvedQuantity)}</td>
                        <td>{displayQuantity(item.dispatchedQuantity)}</td>
                        <td>{displayQuantity(item.receivedQuantity)}</td>
                      </tr>
                    ))}
                    {!items.length ? (
                      <tr>
                        <td colSpan={6}>Transfer chưa có sản phẩm.</td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </section>

            <div className={styles.auditLogDetailBlock}>
              <span>Ghi chú transfer</span>
              <p>{normalizedNote || "Không có ghi chú."}</p>
            </div>

            {transfer.rejectionReason ? (
              <div className={styles.auditLogDetailBlock}>
                <span>Lý do từ chối</span>
                <p>{transfer.rejectionReason}</p>
              </div>
            ) : null}

            {actionError ? <div className={styles.errorBox} role="alert">{actionError}</div> : null}
          </>
        ) : null}

        {!transfer && !detailLoading && !detailError ? (
          <div className={styles.emptyBox}>Không có dữ liệu chi tiết transfer.</div>
        ) : null}

        <div className={styles.formActions}>
          <button type="button" onClick={onClose} disabled={loading || nestedModalOpen}>
            Đóng
          </button>
          {transfer && pending ? (
            <>
              <button
                type="button"
                onClick={onReject}
                disabled={loading || detailLoading || Boolean(detailError)}
              >
                Từ chối
              </button>
              <button
                type="button"
                onClick={onApprove}
                disabled={loading || detailLoading || Boolean(detailError)}
              >
                {loading ? "Đang phê duyệt..." : "Phê duyệt"}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

export default function SupervisorBranchTransfersSection({
  supervisorTransferRows = [],
  currentWorkbenchBranchId,
  loading,
  updateTransferStatus,
  assignTransferReceiverAction,
  normalizeVietnameseText,
  Table,
}) {
  const [selectedId, setSelectedId] = useState("");
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailActionError, setDetailActionError] = useState("");
  const [detailReloadToken, setDetailReloadToken] = useState(0);
  const [detailActionLoading, setDetailActionLoading] = useState(false);
  const detailActionRequestRef = useRef(false);
  const [rejecting, setRejecting] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [assigning, setAssigning] = useState(null);
  const [receiverOptions, setReceiverOptions] = useState([]);
  const [receiverId, setReceiverId] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const rows = supervisorTransferRows.filter((row) => {
    const status = normalizeStatus(row.status);
    return PENDING_STATUSES.has(status)
      || ASSIGNMENT_STATUSES.has(status)
      || status === "DISCREPANCY_REPORTED";
  });
  const actionLoading = loading || detailActionLoading;

  useEffect(() => {
    if (!selectedId) return undefined;

    let ignored = false;

    transfersGateway.getById(selectedId)
      .then((detail) => {
        if (!ignored) setSelectedTransfer(detail);
      })
      .catch((error) => {
        if (!ignored) {
          setDetailError(error?.message || "Không thể tải chi tiết transfer.");
        }
      })
      .finally(() => {
        if (!ignored) setDetailLoading(false);
      });

    return () => {
      ignored = true;
    };
  }, [detailReloadToken, selectedId]);

  function openDetails(row) {
    setDetailLoading(true);
    setSelectedTransfer(null);
    setSelectedId(String(row.id));
    setDetailError("");
    setDetailActionError("");
  }

  function retryDetails() {
    if (!selectedId || detailLoading) return;
    setDetailLoading(true);
    setDetailError("");
    setDetailReloadToken((current) => current + 1);
  }

  function closeDetails() {
    if (actionLoading || rejecting) return;
    setSelectedId("");
    setDetailLoading(false);
    setSelectedTransfer(null);
    setDetailError("");
    setDetailActionError("");
  }

  async function approveSelected() {
    if (!selectedTransfer || actionLoading || detailActionRequestRef.current) return;
    const status = normalizeStatus(selectedTransfer.status);
    if (!PENDING_STATUSES.has(status)) return;

    detailActionRequestRef.current = true;
    setDetailActionLoading(true);
    setDetailActionError("");
    try {
      const result = await updateTransferStatus(
        selectedTransfer.id,
        approvalTargetStatus(status),
      );
      if (!result || result.error) {
        setDetailActionError(result?.error || "Không thể phê duyệt yêu cầu điều chuyển.");
        return;
      }
      setSelectedId("");
      setSelectedTransfer(null);
    } catch (error) {
      setDetailActionError(error?.message || "Không thể phê duyệt yêu cầu điều chuyển.");
    } finally {
      detailActionRequestRef.current = false;
      setDetailActionLoading(false);
    }
  }

  function openReject() {
    if (!selectedTransfer || actionLoading) return;
    setRejecting(selectedTransfer);
    setRejectionReason("");
    setRejectError("");
  }

  async function confirmReject() {
    if (!rejecting || !rejectionReason.trim() || actionLoading || detailActionRequestRef.current) return;

    detailActionRequestRef.current = true;
    setDetailActionLoading(true);
    setRejectError("");
    try {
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
      setSelectedId("");
      setSelectedTransfer(null);
    } catch (error) {
      setRejectError(error?.message || "Không thể từ chối yêu cầu.");
    } finally {
      detailActionRequestRef.current = false;
      setDetailActionLoading(false);
    }
  }

  async function openAssignment(row) {
    if (!isReceivingBranchTransfer(row, currentWorkbenchBranchId)) return;
    setAssigning(row);
    setReceiverId(String(row.receiver?.id || ""));
    setReceiverOptions([]);
    setAssignmentError("");
    try {
      setReceiverOptions(
        await transfersGateway.listReceiverOptions(row.id),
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
                  <ViewDetailsButton
                    label={`Xem chi tiết transfer #${row.id}`}
                    onClick={() => openDetails(row)}
                    disabled={actionLoading && String(row.id) === selectedId}
                  />
                  {ASSIGNMENT_STATUSES.has(normalizeStatus(row.status))
                    && isReceivingBranchTransfer(row, currentWorkbenchBranchId) ? (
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

      <TransferDetailModal
        open={Boolean(selectedId)}
        transfer={selectedTransfer}
        transferId={selectedId}
        loading={actionLoading}
        detailLoading={detailLoading}
        detailError={detailError}
        actionError={detailActionError}
        nestedModalOpen={Boolean(rejecting)}
        normalizeVietnameseText={normalizeVietnameseText}
        onRetry={retryDetails}
        onApprove={approveSelected}
        onReject={openReject}
        onClose={closeDetails}
      />

      <RejectReasonModal
        open={Boolean(rejecting)}
        title={`Từ chối transfer #${rejecting?.id || ""}`}
        description="Yêu cầu chỉ bị từ chối sau khi xác nhận lý do."
        entityInfo={entityInfo(rejecting)}
        reason={rejectionReason}
        onReasonChange={setRejectionReason}
        onCancel={() => !actionLoading && setRejecting(null)}
        onConfirm={confirmReject}
        loading={actionLoading}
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
