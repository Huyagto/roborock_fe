"use client";

import { useRef, useState } from "react";
import {
  PaginationControls,
  useClientPagination,
} from "@/shared/ui/admin/AdminDataTable";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import RejectReasonModal from "@/shared/ui/operations/RejectReasonModal";
import ReceiverAssignmentModal from "@/shared/ui/operations/ReceiverAssignmentModal";
import Modal from "@/shared/ui/overlay/Modal";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import {
  WORKFLOW_ACTIONS,
  workflowContext,
  workflowProduct,
} from "../logic/model/workflowConfig";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import { formatDateTime } from "@/shared/lib/formatters";
import styles from "../styles/WorkflowCenterSection.module.css";
import surfaceStyles from "@/shared/ui/operations/OperationalSurface.module.css";

function PurchaseOrderItems({ order }) {
  return (
    <div className={surfaceStyles.ticketCard}>
      <div className={surfaceStyles.ticketTop}>
        <strong>Mặt hàng trong đơn mua</strong>
      </div>
      {(order.items || []).length ? (
        <div className={surfaceStyles.queueItemList}>
          {order.items.map((item) => {
            const remaining = Math.max(
              0,
              Number(item.orderedQuantity || 0) -
                Number(item.receivedQuantity || 0),
            );
            return (
              <div className={surfaceStyles.queueItemRow} key={item.id}>
                <strong>
                  {item.product?.name || `Sản phẩm #${item.productId}`}
                </strong>
                <span>SKU: {item.product?.sku || "-"}</span>
                <span>
                  Đặt mua: {item.orderedQuantity || 0} · Đã nhận:{" "}
                  {item.receivedQuantity || 0} · Từ chối:{" "}
                  {item.rejectedQuantity || 0} · Còn chờ: {remaining}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={surfaceStyles.emptyBox}>Đơn mua chưa có mặt hàng.</div>
      )}
    </div>
  );
}

function ReceiptSummary({ order }) {
  return (
    <>
      {(order.receipts || [])
        .filter((receipt) => receipt?.id)
        .map((receipt) => (
          <small key={receipt.id} className={styles.receiptLine}>
            {receipt.receiptCode || `GR-${receipt.id}`} ·{" "}
            {getWorkflowStatusLabel(receipt.status)}
            {receipt.assignedWarehouseStaff
              ? ` · ${receipt.assignedWarehouseStaff.fullName}`
              : " · Chưa phân công"}
          </small>
        ))}
    </>
  );
}

function buildReceiptSerialDraft(receipt) {
  return Object.fromEntries((receipt?.items || []).map((item) => {
    const count = Number(item.acceptedQuantity || 0);
    const current = Array.isArray(item.serialNumbers) ? item.serialNumbers.slice(0, count) : [];
    while (current.length < count) current.push("");
    return [Number(item.id), current];
  }));
}

function isReceiptSerialDraftValid(receipt, draft) {
  if (!receipt) return false;
  const all = [];
  const validCounts = (receipt.items || []).every((item) => {
    const values = draft[Number(item.id)] || [];
    all.push(...values.filter(Boolean));
    return values.length === Number(item.acceptedQuantity || 0) && values.every((value) => String(value).trim());
  });
  return validCounts && new Set(all).size === all.length;
}
function ReceiptActions({ order, can, roleName, onAction, onRefresh, busy }) {
  const assignmentRequestRef = useRef(false);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [assigning, setAssigning] = useState(null);
  const [options, setOptions] = useState([]);
  const [staffId, setStaffId] = useState("");
  const [assignmentBusy, setAssignmentBusy] = useState(false);
  const [openedReceipt, setOpenedReceipt] = useState(null);
  const [receiptEvidence, setReceiptEvidence] = useState(null);
  const [evidenceBusy, setEvidenceBusy] = useState(false);
  const [receiptSerials, setReceiptSerials] = useState({});
  const role = String(roleName || "")
    .trim()
    .toUpperCase();
  const receipts = (order.receipts || []).filter((receipt) => receipt?.id);
  const receiptSerialsValid = isReceiptSerialDraftValid(openedReceipt, receiptSerials);
  const info = (receipt) => [
    { label: "Đơn mua nhà cung cấp", value: order.code || `PO #${order.id}` },
    { label: "Trạng thái PO", value: getWorkflowStatusLabel(order.status) },
    {
      label: "Phiếu nhận",
      value: receipt?.receiptCode || `#${receipt?.id || "-"}`,
    },
    { label: "Nhà cung cấp", value: order.supplier?.name },
    { label: "Chi nhánh nhận", value: order.warehouse?.branch?.name },
  ];
  async function rejectReceipt() {
    if (!rejecting?.id) return;
    const result = await onAction(order.id, rejecting.id, "reject", {
      reason: reason.trim(),
    });
    if (!result?.ok) {
      setError(result?.error || "Không thể từ chối phiếu nhận.");
      return;
    }
    setRejecting(null);
  }
  async function runReceiptAction(receipt, action) {
    const requiresEvidence = ["accept", "post"].includes(action);
    const hasSavedEvidence = (receipt.evidence || []).some(
      (item) => item.type === "RECEIPT_PHOTO",
    );
    if (requiresEvidence && !hasSavedEvidence && !receiptEvidence) {
      setError("Vui lòng tải ảnh minh chứng nhận hàng trước khi nhập kho.");
      return;
    }
    setError("");
    setEvidenceBusy(true);
    try {
      if (requiresEvidence && receiptEvidence) {
        const uploaded = await workflowApi.uploadInventoryEvidenceImage(
          receiptEvidence,
        );
        const saved = await workflowApi.addPurchaseOrderReceiptEvidence(
          order.id,
          receipt.id,
          { type: "RECEIPT_PHOTO", url: uploaded.url },
        );
        setOpenedReceipt((current) =>
          current?.id === receipt.id
            ? {
                ...current,
                evidence: [saved, ...(current.evidence || [])],
              }
            : current,
        );
        setReceiptEvidence(null);
      }
      const body = ["accept", "post"].includes(action) ? { items: (receipt.items || []).map((item) => ({ itemId: Number(item.id), serialNumbers: receiptSerials[Number(item.id)] || [] })) } : {};
      const result = await onAction(order.id, receipt.id, action, body);
      if (result?.ok) {
        setOpenedReceipt(null);
        setReceiptEvidence(null);
      } else if (result?.error) {
        setError(result.error);
      }
    } catch (cause) {
      setError(cause.message);
    } finally {
      setEvidenceBusy(false);
    }
  }
  async function openAssignment(receipt) {
    if (!receipt?.id) return;
    setAssigning(receipt);
    setStaffId(String(receipt.assignedWarehouseStaff?.id || ""));
    setError("");
    try {
      setOptions(
        await workflowApi.listReceiptReceiverOptions(order.id, receipt.id),
      );
    } catch (cause) {
      setError(cause.message);
    }
  }
  async function assign() {
    if (!assigning?.id || assignmentRequestRef.current) return;
    assignmentRequestRef.current = true;
    setAssignmentBusy(true);
    setError("");
    try {
      await workflowApi.assignReceiptReceiver(order.id, assigning.id, {
        warehouseStaffId: Number(staffId),
      });
      await onRefresh?.();
      setAssigning(null);
    } catch (cause) {
      setError(cause.message);
    } finally {
      assignmentRequestRef.current = false;
      setAssignmentBusy(false);
    }
  }
  return (
    <>
      {receipts.map((receipt) => (
        <ViewDetailsButton
          key={receipt.id}
          label={`Xem chi tiết phiếu nhận ${receipt.receiptCode || `#${receipt.id}`}`}
          onClick={() => {
            setReceiptEvidence(null);
            setError("");
            setReceiptSerials(buildReceiptSerialDraft(receipt));
            setOpenedReceipt(receipt);
          }}
          disabled={busy}
        />
      ))}
      <Modal
        open={Boolean(openedReceipt)}
        onClose={() => {
          if (!busy && !evidenceBusy) {
            setOpenedReceipt(null);
            setReceiptEvidence(null);
          }
        }}
        closeDisabled={busy || evidenceBusy}
        title={`Chi tiết nhận hàng ${order.code || ""} · ${openedReceipt?.receiptCode || ""}`}
        description="Thông tin đơn mua và phiếu nhận được gộp trong cùng một màn hình."
        className={surfaceStyles.auditLogModal}
        bodyClassName={surfaceStyles.auditLogDetail}
      >
        {openedReceipt ? (
          <div className={surfaceStyles.stack}>
            <div className={surfaceStyles.orderDetailGrid}>
              {info(openedReceipt).map((item) => (
                <div
                  className={surfaceStyles.orderDetailBlock}
                  key={item.label}
                >
                  <span>{item.label}</span>
                  <strong>{item.value || "-"}</strong>
                </div>
              ))}
              <div className={surfaceStyles.orderDetailBlock}>
                <span>Người nhận</span>
                <strong>
                  {openedReceipt.assignedWarehouseStaff?.fullName ||
                    "Chưa phân công"}
                </strong>
              </div>
              <div className={surfaceStyles.orderDetailBlock}>
                <span>Trạng thái phiếu nhận</span>
                <strong>{getWorkflowStatusLabel(openedReceipt.status)}</strong>
              </div>
            </div>
            <PurchaseOrderItems order={order} />
            <div className={surfaceStyles.ticketCard}>
              <div className={surfaceStyles.ticketTop}>
                <strong>Lý do / ghi chú đơn mua</strong>
              </div>
              <p>{order.note || "Không có ghi chú."}</p>
            </div>
            <div className={surfaceStyles.ticketCard}>
              <div className={surfaceStyles.ticketTop}>
                <strong>Ghi chú phiếu nhận</strong>
              </div>
              <p>{openedReceipt.note || "Không có ghi chú."}</p>
            </div>
            <div className={surfaceStyles.ticketCard}>
              <div className={surfaceStyles.ticketTop}>
                <strong>Số lượng trên phiếu nhận hiện tại</strong>
              </div>
              <div className={surfaceStyles.queueItemList}>
                {(openedReceipt.items || []).map((item) => (
                  <div className={surfaceStyles.queueItemRow} key={item.id}>
                    <strong>
                      {item.product?.name || `Sản phẩm #${item.productId}`}
                    </strong>
                    <span>SKU: {item.product?.sku || "-"}</span>
                    <span>
                      Số lượng: {item.quantity || 0} · Chấp nhận:{" "}
                      {item.acceptedQuantity || 0} · Từ chối:{" "}
                      {item.rejectedQuantity || 0}
                    </span>
                    <div className={styles.receiptSerialGrid}>
                      {Array.from({ length: Number(item.acceptedQuantity || 0) }, (_, serialIndex) => (
                        <label key={serialIndex}>
                          Mã máy {serialIndex + 1}
                          <input
                            value={receiptSerials[Number(item.id)]?.[serialIndex] || ""}
                            disabled={busy || evidenceBusy || !["DRAFT", "QC_PENDING"].includes(openedReceipt.status)}
                            onChange={(event) => setReceiptSerials((current) => {
                              const values = [...(current[Number(item.id)] || [])];
                              values[serialIndex] = event.target.value.trim();
                              return { ...current, [Number(item.id)]: values };
                            })}
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <InventoryEvidenceInput
              file={receiptEvidence}
              onFileChange={setReceiptEvidence}
              disabled={busy || evidenceBusy}
              label="Ảnh minh chứng nhận hàng từ nhà cung cấp"
              existingEvidence={openedReceipt.evidence || []}
              allowUpload={
                role === "WAREHOUSE_STAFF" &&
                ["DRAFT", "QC_PENDING"].includes(openedReceipt.status)
              }
            />
            {error ? (
              <p className={surfaceStyles.evidenceErrorText} role="alert">
                {error}
              </p>
            ) : null}
            <div className={surfaceStyles.formActions}>
              <button
                type="button"
                disabled={busy || evidenceBusy}
                onClick={() => {
                  setOpenedReceipt(null);
                  setReceiptEvidence(null);
                }}
              >
                Đóng
              </button>
              {openedReceipt.status === "DRAFT" &&
              role === "WAREHOUSE_STAFF" &&
              can("goods_receipt.post") ? (
                <>
                  <button
                    type="button"
                    disabled={busy || evidenceBusy}
                    onClick={() => {
                      setRejecting(openedReceipt);
                      setOpenedReceipt(null);
                      setReason("");
                      setError("");
                      setReceiptEvidence(null);
                    }}
                  >
                    Từ chối
                  </button>
                  <button
                    type="button"
                    disabled={
                      busy ||
                      evidenceBusy ||
                    !receiptSerialsValid ||
                    (!receiptEvidence &&
                        !(openedReceipt.evidence || []).some(
                          (item) => item.type === "RECEIPT_PHOTO",
                        ))
                    }
                    onClick={() => runReceiptAction(openedReceipt, "accept")}
                  >
                    Xác nhận nhập kho
                  </button>
                </>
              ) : null}
              {openedReceipt.status === "COUNTED" &&
              role === "WAREHOUSE_STAFF" &&
              can("goods_receipt.qc") ? (
                <button
                  type="button"
                  disabled={busy || evidenceBusy}
                  onClick={() => runReceiptAction(openedReceipt, "submitQc")}
                >
                  Gửi QC
                </button>
              ) : null}
              {openedReceipt.status === "QC_PENDING" &&
              role === "WAREHOUSE_STAFF" &&
              can("goods_receipt.post") ? (
                <button
                  type="button"
                  disabled={
                    busy ||
                    evidenceBusy ||
                    !receiptSerialsValid ||
                      (!receiptEvidence &&
                      !(openedReceipt.evidence || []).some(
                        (item) => item.type === "RECEIPT_PHOTO",
                      ))
                  }
                  onClick={() => runReceiptAction(openedReceipt, "post")}
                >
                  Xác nhận nhập kho
                </button>
              ) : null}
              {["DRAFT", "COUNTED"].includes(openedReceipt.status) &&
              role === "STORE_SUPERVISOR" &&
              can("workflow.approve") ? (
                <button
                  type="button"
                  disabled={busy || assignmentBusy}
                  onClick={() => {
                    openAssignment(openedReceipt);
                    setOpenedReceipt(null);
                  }}
                >
                  {openedReceipt.assignedWarehouseStaff
                    ? "Đổi người nhận"
                    : "Phân công nhận hàng"}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>
      <RejectReasonModal
        open={Boolean(rejecting)}
        title={`Từ chối phiếu nhận ${rejecting?.receiptCode || ""}`}
        description="API chỉ được gọi sau khi xác nhận lý do."
        entityInfo={info(rejecting)}
        reason={reason}
        onReasonChange={setReason}
        onCancel={() => !busy && setRejecting(null)}
        onConfirm={rejectReceipt}
        loading={busy}
        error={error}
      />
      <ReceiverAssignmentModal
        open={Boolean(assigning)}
        title={`Phân công ${assigning?.receiptCode || "phiếu nhận"}`}
        entityInfo={info(assigning)}
        options={options}
        selectedId={staffId}
        onSelect={setStaffId}
        onCancel={() => !busy && !assignmentBusy && setAssigning(null)}
        onConfirm={assign}
        loading={busy || assignmentBusy}
        error={error}
      />
    </>
  );
}

export default function WorkflowQueueTable({
  domain,
  rows,
  busy,
  can,
  roleName,
  onOpen,
  onAction,
  onReceiptAction,
  onRefresh,
}) {
  const pagination = useClientPagination(rows);
  const isAfterSales = ["afterSales", "externalRepairs"].includes(domain);
  const normalizedTableRole = String(roleName || "")
    .trim()
    .toUpperCase();
  return (
    <>
      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th>Mã hồ sơ</th>
              {isAfterSales ? (
                <>
                  <th>Sản phẩm</th>
                  <th>Mô tả lỗi</th>
                </>
              ) : (
                <th>Ngữ cảnh</th>
              )}
              <th>Trạng thái</th>
              <th>Cập nhật</th>
              <th className={styles.actionsHead}>Hành động hợp lệ</th>
            </tr>
          </thead>
          <tbody>
            {pagination.pagedItems.map((row) => {
              const normalizedRole = normalizedTableRole;
              const resolutionMatches = (action) =>
                !action.startsWith("approve-") ||
                action === "approve-receipt" ||
                {
                  RETURN: "approve-return",
                  EXCHANGE: "approve-exchange",
                  WARRANTY: "approve-repair",
                }[row.type] === action;
              const detailOnlyActions =
                domain === "afterSales"
                  ? ["create-replacement", "reject"]
                  : domain === "supplierReturns"
                    ? (WORKFLOW_ACTIONS.supplierReturns[row.status] || []).map(([action]) => action)
                    : [];
              const actions = (WORKFLOW_ACTIONS[domain]?.[row.status] || [])
                .filter(
                  ([, , permission, roles]) =>
                    can(permission) &&
                    (!roles?.length || roles.includes(normalizedRole)),
                )
                .filter(
                  ([action]) =>
                    resolutionMatches(action) &&
                    !detailOnlyActions.includes(action),
                )
                .filter(
                  ([action]) =>
                    !(
                      domain === "afterSales" &&
                      row.type === "WARRANTY" &&
                      normalizedRole === "TECHNICAL_STAFF" &&
                      action === "inspect"
                    ),
                );
              const isTechnicalWarranty =
                domain === "afterSales" &&
                row.type === "WARRANTY" &&
                normalizedRole === "TECHNICAL_STAFF";
              const technicalDetailAction = isTechnicalWarranty
                ? [
                    "WAITING_FOR_PRODUCT",
                    "APPROVED_FOR_RECEIPT",
                    "SERIAL_MISMATCH",
                  ].includes(row.status) && can("warranty.inspect")
                  ? "Tiếp nhận sản phẩm"
                  : ["PRODUCT_RECEIVED", "TECH_RECHECK_REQUIRED"].includes(
                        row.status,
                      ) && can("warranty.inspect")
                    ? row.status === "TECH_RECHECK_REQUIRED"
                      ? "Kiểm tra lại theo yêu cầu"
                      : "Bắt đầu kiểm tra"
                    : ["TECH_INSPECTING", "INSPECTING"].includes(row.status) &&
                        can("warranty.inspect")
                      ? "Tiếp tục kiểm tra"
                      : null
                : null;
              const hasReceiptDetail =
                domain === "purchaseOrders" &&
                (row.receipts || []).some((receipt) => receipt?.id);
              const product = workflowProduct(row);
              return (
                <tr key={row.id}>
                  <td>
                    <strong>{row.code || `#${row.id}`}</strong>
                    {row.policySnapshot?.source === "TECHNICAL_WALK_IN" ? (
                      <small className={styles.walkInBadge}>
                        Tiếp nhận tại chi nhánh
                      </small>
                    ) : null}
                    {domain === "purchaseOrders" ? (
                      <ReceiptSummary order={row} />
                    ) : null}
                  </td>
                  {isAfterSales ? (
                    <>
                      <td>
                        <strong>{product.name}</strong>
                        {product.identifier ? (
                          <small className={styles.productIdentifier}>
                            {product.identifier}
                          </small>
                        ) : null}
                      </td>
                      <td>{row.reason || row.note || "—"}</td>
                    </>
                  ) : (
                    <td>{workflowContext(domain, row) || "—"}</td>
                  )}
                  <td>
                    <span className={styles.status}>
                      {getWorkflowStatusLabel(row.status)}
                    </span>
                  </td>
                  <td>
                    {formatDateTime(
                      row.updatedAt || row.createdAt || row.requestedAt,
                    )}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {isTechnicalWarranty ? (
                        technicalDetailAction ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onOpen(row)}
                          >
                            {technicalDetailAction}
                          </button>
                        ) : (
                          <ViewDetailsButton
                            label={`Xem chi tiết hồ sơ ${row.code || `#${row.id}`}`}
                            disabled={busy}
                            onClick={() => onOpen(row)}
                          />
                        )
                      ) : (
                        <>
                          {actions.map(([action, label]) => (
                            <button
                              key={action}
                              type="button"
                              disabled={busy}
                              onClick={() => onAction(row, action)}
                            >
                              {label}
                            </button>
                          ))}
                          {hasReceiptDetail ? (
                            <ReceiptActions
                              order={row}
                              can={can}
                              roleName={roleName}
                              onAction={onReceiptAction}
                              onRefresh={onRefresh}
                              busy={busy}
                            />
                          ) : (
                            <ViewDetailsButton
                              label={`Xem chi tiết hồ sơ ${row.code || `#${row.id}`}`}
                              disabled={busy}
                              onClick={() => onOpen(row)}
                            />
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!rows.length && !busy ? (
              <tr>
                <td colSpan={isAfterSales ? 6 : 5} className={styles.empty}>
                  Không có hồ sơ.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <PaginationControls {...pagination} onPageChange={pagination.setPage} />
    </>
  );
}
