"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { getStocktakingStatusLabel } from "@/shared/lib/operationalStatusLabels";
import useTaskView from "@/shared/hooks/useTaskView";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import StocktakingDetailModal from "./StocktakingDetailModal";

export default function StocktakingSection({
  canCreateStocktake,
  canEditStocktake,
  canApproveStocktaking,
  stocktakingForm,
  setStocktakingForm,
  warehouses,
  submitStocktaking,
  loading,
  stocktakings,
  setStocktakings,
  setError,
  setMessage,
  Table,
  dateTime,
}) {
  const [view, setView] = useTaskView([
    "list",
    ...(canCreateStocktake ? ["create"] : []),
  ]);
  const [selectedId, setSelectedId] = useState(null);

  async function createAndOpen() {
    const created = await submitStocktaking();
    if (!created) return;
    setView("list");
    setSelectedId(created.id);
  }

  function updateStocktaking(nextStocktaking) {
    setStocktakings((current) => current.map((item) => (
      Number(item.id) === Number(nextStocktaking.id)
        ? nextStocktaking
        : item
    )));
  }

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng kiểm kê"
        items={[
          { id: "list", label: `Danh sách kiểm kê (${stocktakings.length})` },
          ...(canCreateStocktake
            ? [{ id: "create", label: "Tạo phiếu kiểm kê" }]
            : []),
        ]}
        onSelect={setView}
      />

      {canCreateStocktake && view === "create" ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo phiếu kiểm kê kho</h2>
              <p>Phiếu mới tự động bao gồm toàn bộ sản phẩm đang có trong kho đã chọn.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho kiểm kê
              <select
                value={stocktakingForm.warehouseId}
                onChange={(event) => setStocktakingForm((current) => ({
                  ...current,
                  warehouseId: event.target.value,
                }))}
              >
                <option value="">Chọn kho</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.branch.name} / {warehouse.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.fullSpan}>
              Ghi chú chung
              <textarea
                value={stocktakingForm.note}
                maxLength="500"
                placeholder="Nội dung cần lưu ý cho đợt kiểm kê"
                onChange={(event) => setStocktakingForm((current) => ({
                  ...current,
                  note: event.target.value,
                }))}
              />
            </label>
            <div className={styles.formActions}>
              <button
                type="button"
                onClick={createAndOpen}
                disabled={loading || !stocktakingForm.warehouseId}
              >
                <ClipboardList aria-hidden="true" />
                {loading ? "Đang tạo..." : "Tạo và bắt đầu kiểm kê"}
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {view === "list" ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Kiểm kê kho</h2>
              <p>Theo dõi tiến độ, tiếp tục phiếu đang đếm và xem lịch sử kiểm kê.</p>
            </div>
          </div>
          <Table
            rows={stocktakings}
            columns={[
              {
                key: "code",
                label: "Mã phiếu",
                render: (row) => row.code || `KK-${String(row.id).padStart(6, "0")}`,
              },
              {
                key: "warehouse",
                label: "Kho",
                render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}`,
              },
              {
                key: "status",
                label: "Trạng thái",
                render: (row) => getStocktakingStatusLabel(row.status),
              },
              {
                key: "progress",
                label: "Tiến độ",
                render: (row) => `${row.summary?.countedItems || 0}/${row.summary?.totalItems || 0} (${row.summary?.progressPercent || 0}%)`,
              },
              {
                key: "difference",
                label: "Chênh lệch",
                render: (row) => row.summary?.discrepancyItems || 0,
              },
              {
                key: "createdAt",
                label: "Tạo lúc",
                render: (row) => dateTime(row.createdAt),
              },
              {
                key: "actions",
                label: "Chi tiết",
                render: (row) => (
                  <ViewDetailsButton
                    label={`Xem ${row.code || `phiếu kiểm kê #${row.id}`}`}
                    onClick={() => setSelectedId(row.id)}
                    disabled={loading}
                  />
                ),
              },
            ]}
          />
        </section>
      ) : null}

      {selectedId ? (
        <StocktakingDetailModal
          stocktakingId={selectedId}
          canEdit={canEditStocktake}
          canReview={canApproveStocktaking}
          dateTime={dateTime}
          onClose={() => setSelectedId(null)}
          onStocktakingChange={updateStocktaking}
          setError={setError}
          setMessage={setMessage}
        />
      ) : null}
    </section>
  );
}
