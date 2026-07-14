import { useEffect, useMemo, useState } from "react";
import styles from "./SourcingDecisionPanel.module.css";

export default function SourcingDecisionPanel({
  review,
  loading,
  onClose,
  onCreateTransfer,
  onSubmitProcurement,
}) {
  const sources = useMemo(
    () => (Array.isArray(review?.snapshot?.eligibleSources) ? review.snapshot.eligibleSources : []),
    [review],
  );
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("");

  useEffect(() => {
    if (!review) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !loading) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, onClose, review]);

  if (!review) return null;

  const selectedId = selectedWarehouseId || String(sources[0]?.warehouseId || "");
  const hasSufficientSource = sources.length > 0;

  return (
    <div
      className={styles.overlay}
      onClick={() => {
        if (!loading) onClose();
      }}
      role="presentation"
    >
      <section
        className={styles.panel}
        aria-labelledby="sourcing-decision-title"
        aria-modal="true"
        role="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <h3 id="sourcing-decision-title">Chọn nguồn cho yêu cầu #{review.request.id}</h3>
            <p>
              {hasSufficientSource
                ? `${sources.length} chi nhánh có thể cấp đủ toàn bộ số lượng.`
                : "Không có chi nhánh nào đủ toàn bộ số lượng yêu cầu."}
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={loading} autoFocus>Đóng</button>
        </header>

        {hasSufficientSource ? (
          <div className={styles.sourceList} role="radiogroup" aria-label="Chi nhánh cấp hàng">
            {sources.map((source) => {
              const id = String(source.warehouseId);
              return (
                <label className={styles.sourceChoice} key={id}>
                  <input
                    type="radio"
                    name="sourceWarehouse"
                    value={id}
                    checked={selectedId === id}
                    onChange={(event) => setSelectedWarehouseId(event.target.value)}
                  />
                  <span>
                    <strong>{source.warehouse?.branch?.name || "Chi nhánh"}</strong>
                    <small>{source.warehouse?.name || `Kho #${source.warehouseId}`}</small>
                  </span>
                  <span className={styles.quantityList}>
                    {(source.items || []).map((item) => (
                      <small key={item.productId}>
                        {item.product?.name || `Sản phẩm #${item.productId}`}: cần {item.requiredQuantity}, khả dụng {item.transferableQuantity}
                      </small>
                    ))}
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className={styles.confirmation}>
            Yêu cầu này đủ điều kiện gửi BOD để nhập hàng từ nhà cung cấp.
          </p>
        )}

        <footer className={styles.actions}>
          {hasSufficientSource ? (
            <button
              type="button"
              className={styles.primary}
              disabled={loading || !selectedId}
              onClick={() => onCreateTransfer(Number(selectedId))}
            >
              {loading ? "Đang tạo…" : "Tạo yêu cầu chuyển kho"}
            </button>
          ) : null}
          <button type="button" className={hasSufficientSource ? "" : styles.primary} disabled={loading} onClick={onSubmitProcurement}>
            {loading ? "Đang gửi…" : "Gửi BOD mua từ nhà cung cấp"}
          </button>
        </footer>
      </section>
    </div>
  );
}
