"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleX,
  LoaderCircle,
  RotateCcw,
  Save,
  Search,
  Send,
} from "lucide-react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import {
  getStocktakingItemStatusLabel,
  getStocktakingStatusLabel,
} from "@/shared/lib/operationalStatusLabels";
import { PaginationControls } from "@/shared/ui/admin/AdminDataTable";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "./StocktakingDetailModal.module.css";

const PAGE_SIZE = 25;
const CONFIRMED_ITEM_STATUSES = new Set([
  "MATCHED",
  "DISCREPANCY",
  "ADJUSTED",
]);
const WAREHOUSE_FILTERS = [
  ["ALL", "Tất cả"],
  ["UNCHECKED", "Chưa kiểm"],
  ["CHECKED", "Đã kiểm"],
  ["MATCHED", "Khớp tồn"],
  ["DISCREPANCY", "Có chênh lệch"],
  ["RECOUNT_REQUIRED", "Cần đếm lại"],
];
const REVIEW_FILTERS = [
  ["DISCREPANCY", "Tất cả chênh lệch"],
  ["SHORTAGE", "Thiếu"],
  ["EXCESS", "Dư"],
  ["RECOUNT_REQUIRED", "Đếm lại"],
];

function draftFromItem(item) {
  return {
    actualQuantity: item.actualQuantity == null
      ? String(item.systemQuantity)
      : String(item.actualQuantity),
    note: item.note || "",
    confirmed: CONFIRMED_ITEM_STATUSES.has(item.status),
  };
}

function hasItemChanged(item, draft) {
  if (!draft) return false;
  const originalQuantity = item.actualQuantity == null
    ? Number(item.systemQuantity)
    : Number(item.actualQuantity);
  const actualChanged = draft.actualQuantity === ""
    ? item.actualQuantity != null
    : Number(draft.actualQuantity) !== originalQuantity;
  const confirmationChanged = !CONFIRMED_ITEM_STATUSES.has(item.status)
    && Boolean(draft.confirmed);
  return actualChanged
    || draft.note.trim() !== String(item.note || "").trim()
    || confirmationChanged;
}

function filterCount(filter, summary = {}) {
  const counts = {
    ALL: summary.totalItems,
    UNCHECKED: summary.uncheckedItems,
    CHECKED: summary.countedItems,
    MATCHED: summary.matchedItems,
    DISCREPANCY: summary.discrepancyItems,
    SHORTAGE: summary.shortageItems,
    EXCESS: summary.excessItems,
    RECOUNT_REQUIRED: summary.recountItems,
  };
  return Number(counts[filter] || 0);
}

function countResultLabel(item, difference, confirmed) {
  if (!confirmed) {
    return item.status === "RECOUNT_REQUIRED"
      ? "Cần đếm lại"
      : "Chưa kiểm";
  }
  if (difference == null) return "Chưa kiểm";
  if (difference < 0) return `Thiếu ${Math.abs(difference)}`;
  if (difference > 0) return `Dư ${difference}`;
  return "Khớp";
}

function itemPageCacheKey(stocktakingId, page, filter, search) {
  return [stocktakingId, page, filter, search || ""].join("|");
}

function draftsFromItems(items) {
  return Object.fromEntries(
    items.map((item) => [item.id, draftFromItem(item)]),
  );
}

export default function StocktakingDetailModal({
  stocktakingId,
  canEdit = false,
  canReview = false,
  dateTime,
  onClose,
  onStocktakingChange,
  setError,
  setMessage,
}) {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState(canEdit ? "ALL" : "DISCREPANCY");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [drafts, setDrafts] = useState({});
  const [reviewDraft, setReviewDraft] = useState(null);
  const [showCancellation, setShowCancellation] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [localError, setLocalError] = useState("");
  const loadRequestId = useRef(0);
  const pageCache = useRef(new Map());
  const prefetchingPages = useRef(new Set());
  const cacheVersion = useRef(0);

  const items = useMemo(() => data?.items || [], [data]);
  const stocktaking = data?.stocktaking || null;
  const summary = stocktaking?.summary || {};
  const pagination = data?.pagination || {
    page,
    pageSize: PAGE_SIZE,
    totalItems: 0,
    totalPages: 1,
  };
  const dirtyItems = useMemo(
    () => items.filter((item) => hasItemChanged(item, drafts[item.id])),
    [drafts, items],
  );
  const hasDirtyItems = dirtyItems.length > 0;
  const filterOptions = canEdit ? WAREHOUSE_FILTERS : REVIEW_FILTERS;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadItems = useCallback(async () => {
    const requestId = loadRequestId.current + 1;
    loadRequestId.current = requestId;
    const cacheKey = itemPageCacheKey(
      stocktakingId,
      page,
      filter,
      debouncedSearch,
    );
    const cached = pageCache.current.get(cacheKey);
    if (cached) {
      setData(cached);
      setDrafts(draftsFromItems(cached.items));
      setFetching(false);
      setLocalError("");
      return;
    }
    setFetching(true);
    setLocalError("");
    try {
      const result = await inventoryGateway.listStocktakingItems(
        stocktakingId,
        {
          page,
          pageSize: PAGE_SIZE,
          search: debouncedSearch || undefined,
          filter,
        },
      );
      if (requestId !== loadRequestId.current) return;
      if (page > result.pagination.totalPages) {
        setPage(result.pagination.totalPages);
        return;
      }
      pageCache.current.set(cacheKey, result);
      setData(result);
      setDrafts(draftsFromItems(result.items));

      const nextPage = Number(result.pagination.page) + 1;
      if (nextPage <= Number(result.pagination.totalPages)) {
        const nextKey = itemPageCacheKey(
          stocktakingId,
          nextPage,
          filter,
          debouncedSearch,
        );
        if (
          !pageCache.current.has(nextKey)
          && !prefetchingPages.current.has(nextKey)
        ) {
          const prefetchVersion = cacheVersion.current;
          prefetchingPages.current.add(nextKey);
          inventoryGateway.listStocktakingItems(stocktakingId, {
            page: nextPage,
            pageSize: PAGE_SIZE,
            search: debouncedSearch || undefined,
            filter,
          }).then((nextResult) => {
            if (prefetchVersion === cacheVersion.current) {
              pageCache.current.set(nextKey, nextResult);
            }
          }).catch(() => {
            // The normal page request will surface an error if prefetch fails.
          }).finally(() => {
            prefetchingPages.current.delete(nextKey);
          });
        }
      }
    } catch (cause) {
      if (requestId !== loadRequestId.current) return;
      setLocalError(cause.message || "Không thể tải chi tiết kiểm kê.");
    } finally {
      if (requestId === loadRequestId.current) setFetching(false);
    }
  }, [debouncedSearch, filter, page, stocktakingId]);

  useEffect(() => {
    const timer = window.setTimeout(loadItems, 0);
    return () => {
      window.clearTimeout(timer);
      loadRequestId.current += 1;
    };
  }, [loadItems]);

  const updateParent = useCallback((nextStocktaking) => {
    if (nextStocktaking) onStocktakingChange?.(nextStocktaking);
  }, [onStocktakingChange]);

  function refreshPageCache(nextStocktaking) {
    cacheVersion.current += 1;
    prefetchingPages.current.clear();
    const currentKey = itemPageCacheKey(
      stocktakingId,
      page,
      filter,
      debouncedSearch,
    );
    for (const [key, cached] of pageCache.current.entries()) {
      if (key === currentKey) {
        pageCache.current.delete(key);
      } else {
        pageCache.current.set(key, {
          ...cached,
          stocktaking: nextStocktaking,
        });
      }
    }
  }

  function clearPageCache() {
    cacheVersion.current += 1;
    pageCache.current.clear();
    prefetchingPages.current.clear();
  }

  function blockIfDirty() {
    if (!hasDirtyItems) return false;
    setLocalError("Hãy lưu các dòng đã thay đổi trước khi chuyển trang hoặc bộ lọc.");
    return true;
  }

  function showPage(nextPage, nextFilter = filter) {
    const cached = pageCache.current.get(itemPageCacheKey(
      stocktakingId,
      nextPage,
      nextFilter,
      debouncedSearch,
    ));
    if (cached) {
      setData(cached);
      setDrafts(draftsFromItems(cached.items));
      setFetching(false);
    } else {
      setFetching(true);
    }
    setPage(nextPage);
  }

  async function changeFilter(nextFilter) {
    if (fetching || busy) return;
    setFetching(true);
    if (hasDirtyItems) {
      const saved = await saveDrafts({ reload: false, announce: false });
      if (!saved) {
        setFetching(false);
        return;
      }
    }
    setReviewDraft(null);
    setFilter(nextFilter);
    showPage(1, nextFilter);
  }

  async function changePage(nextPage) {
    if (fetching || busy) return;
    setFetching(true);
    if (hasDirtyItems) {
      const saved = await saveDrafts({ reload: false, announce: false });
      if (!saved) {
        setFetching(false);
        return;
      }
    }
    setReviewDraft(null);
    showPage(nextPage);
  }

  function updateDraft(itemId, field, value) {
    setDrafts((current) => ({
      ...current,
      [itemId]: {
        ...current[itemId],
        [field]: value,
        ...(field === "confirmed" ? {} : { confirmed: true }),
      },
    }));
    setLocalError("");
  }

  function isEditableItem(item) {
    if (!canEdit || !stocktaking) return false;
    if (stocktaking.status === "COUNTING") {
      return ["UNCHECKED", "MATCHED", "DISCREPANCY"].includes(item.status);
    }
    return stocktaking.status === "RECOUNT_REQUIRED"
      && item.status === "RECOUNT_REQUIRED";
  }

  function confirmVisibleItems() {
    setDrafts((current) => {
      const next = { ...current };
      for (const item of items) {
        if (
          isEditableItem(item)
          && !CONFIRMED_ITEM_STATUSES.has(item.status)
        ) {
          next[item.id] = {
            ...(next[item.id] || draftFromItem(item)),
            confirmed: true,
          };
        }
      }
      return next;
    });
    setLocalError("");
  }

  async function saveDrafts({ reload = true, announce = true } = {}) {
    if (!dirtyItems.length) return true;
    if (dirtyItems.some((item) => drafts[item.id]?.actualQuantity === "")) {
      setLocalError("Số lượng thực tế không được để trống ở dòng đã thay đổi.");
      return false;
    }
    setBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    try {
      const result = await inventoryGateway.saveStocktakingItems(
        stocktakingId,
        {
          items: dirtyItems.map((item) => ({
            itemId: item.id,
            actualQuantity: Number(drafts[item.id].actualQuantity),
            note: drafts[item.id].note.trim() || undefined,
            version: item.version,
          })),
        },
      );
      updateParent(result.stocktaking);
      if (announce) {
        setMessage?.(`Đã lưu ${dirtyItems.length} mặt hàng kiểm kê.`);
      }
      refreshPageCache(result.stocktaking);
      if (reload) await loadItems();
      return true;
    } catch (cause) {
      const message = cause.message || "Không thể lưu kết quả kiểm kê.";
      setLocalError(message);
      setError?.(message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submitForReview() {
    if (blockIfDirty()) return;
    setBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    try {
      const updated = await inventoryGateway.updateStocktakingStatus(
        stocktakingId,
        { status: "SUBMITTED" },
      );
      updateParent(updated);
      setMessage?.(
        updated.status === "POSTED"
          ? "Phiếu đã hoàn tất vì toàn bộ số lượng đều khớp."
          : "Đã gửi các chênh lệch để xét duyệt.",
      );
      clearPageCache();
      await loadItems();
    } catch (cause) {
      const message = cause.message || "Không thể gửi phiếu kiểm kê.";
      setLocalError(message);
      setError?.(message);
    } finally {
      setBusy(false);
    }
  }

  async function reviewItem(item, decision) {
    const note = reviewDraft?.itemId === item.id
      ? reviewDraft.note.trim()
      : "";
    if (note.length < 3) {
      setLocalError("Vui lòng nhập ghi chú xử lý ít nhất 3 ký tự.");
      return;
    }
    setBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    try {
      const result = await inventoryGateway.reviewStocktakingDiscrepancy(
        stocktakingId,
        { itemId: item.id, decision, note, version: item.version },
      );
      updateParent(result.stocktaking);
      setReviewDraft(null);
      if (result.inventoryChanged) {
        setMessage?.("Tồn kho đã thay đổi; hệ thống đã yêu cầu Warehouse đếm lại.");
      } else if (decision === "RECOUNT") {
        setMessage?.("Đã yêu cầu Warehouse kiểm đếm lại mặt hàng.");
      } else if (result.completed) {
        setMessage?.("Đã xử lý toàn bộ chênh lệch và cập nhật tồn kho.");
      } else {
        setMessage?.("Đã xác nhận chênh lệch và ghi nhận điều chỉnh tồn kho.");
      }
      clearPageCache();
      await loadItems();
    } catch (cause) {
      const message = cause.message || "Không thể xử lý chênh lệch.";
      setLocalError(message);
      setError?.(message);
    } finally {
      setBusy(false);
    }
  }

  function openCancellation() {
    if (blockIfDirty()) return;
    setCancellationReason("");
    setShowCancellation(true);
    setLocalError("");
  }

  async function cancelTicket() {
    const reason = cancellationReason.trim();
    if (reason.length < 3) {
      setLocalError("Vui lòng nhập lý do hủy phiếu ít nhất 3 ký tự.");
      return;
    }
    setBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    try {
      const updated = await inventoryGateway.updateStocktakingStatus(
        stocktakingId,
        { status: "REJECTED", note: reason },
      );
      updateParent(updated);
      setMessage?.(`${updated.code || `Phiếu #${stocktakingId}`} đã được hủy. Dữ liệu chi tiết vẫn được lưu trong lịch sử.`);
      onClose?.();
    } catch (cause) {
      const message = cause.message || "Không thể hủy phiếu kiểm kê.";
      setLocalError(message);
      setError?.(message);
    } finally {
      setBusy(false);
    }
  }

  function closeModal() {
    if (hasDirtyItems && !window.confirm("Các thay đổi chưa lưu sẽ bị mất. Đóng chi tiết?")) {
      return;
    }
    onClose?.();
  }

  const editableTicket = canEdit
    && ["COUNTING", "RECOUNT_REQUIRED"].includes(stocktaking?.status);
  const cancellableTicket = canEdit
    && ["DRAFT", "COUNTING", "RECOUNT_REQUIRED"].includes(stocktaking?.status);
  const reviewableTicket = canReview
    && ["SUBMITTED", "STORE_REVIEWING"].includes(stocktaking?.status);
  const incompleteItems = Number(summary.uncheckedItems || 0)
    + Number(summary.recountItems || 0);
  const canSubmit = editableTicket && incompleteItems === 0;
  const unconfirmedVisibleItems = editableTicket
    ? items.filter((item) => (
      isEditableItem(item)
      && !CONFIRMED_ITEM_STATUSES.has(item.status)
      && !drafts[item.id]?.confirmed
    ))
    : [];
  const noDiscrepancyForReview = canReview
    && !canEdit
    && !debouncedSearch
    && Number(summary.discrepancyItems || 0) === 0;

  const footer = (
    <>
      <span className={styles.footerStatus}>
        {hasDirtyItems ? `${dirtyItems.length} dòng chưa lưu` : "Dữ liệu đã lưu"}
      </span>
      <button
        type="button"
        className={styles.secondaryButton}
        onClick={closeModal}
        disabled={busy}
      >
        Đóng
      </button>
      {cancellableTicket ? (
        <button
          type="button"
          className={styles.dangerButton}
          onClick={openCancellation}
          disabled={busy || showCancellation}
        >
          <CircleX aria-hidden="true" />
          Hủy phiếu
        </button>
      ) : null}
      {editableTicket ? (
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => saveDrafts()}
          disabled={busy || !hasDirtyItems}
        >
          {busy && hasDirtyItems
            ? <LoaderCircle aria-hidden="true" className={styles.spin} />
            : <Save aria-hidden="true" />}
          Lưu thay đổi
        </button>
      ) : null}
      {editableTicket ? (
        <button
          type="button"
          className={styles.primaryButton}
          onClick={submitForReview}
          disabled={busy || hasDirtyItems || !canSubmit}
          title={!canSubmit && incompleteItems > 0
            ? `Còn ${incompleteItems} mặt hàng cần kiểm đếm`
            : "Gửi kết quả kiểm kê"}
        >
          <Send aria-hidden="true" />
          Gửi kiểm kê
        </button>
      ) : null}
    </>
  );

  return (
    <Modal
      open
      onClose={closeModal}
      closeDisabled={busy}
      closeOnBackdrop={false}
      title={stocktaking?.code || `Chi tiết kiểm kê #${stocktakingId}`}
      description="Đối chiếu tồn hệ thống và số lượng thực tế theo từng mặt hàng."
      className={styles.modal}
      bodyClassName={styles.modalBody}
      footer={footer}
    >
      {stocktaking ? (
        <section className={styles.summaryBand}>
          <div className={styles.metadata}>
            <span>
              <small>Kho</small>
              <strong>{stocktaking.warehouse?.branch?.name} / {stocktaking.warehouse?.name}</strong>
            </span>
            <span>
              <small>Trạng thái</small>
              <strong>{getStocktakingStatusLabel(stocktaking.status)}</strong>
            </span>
            <span>
              <small>Người kiểm kê</small>
              <strong>{stocktaking.creator?.fullName || stocktaking.creator?.email || "-"}</strong>
            </span>
            <span>
              <small>Tạo lúc</small>
              <strong>{dateTime ? dateTime(stocktaking.createdAt) : "-"}</strong>
            </span>
          </div>
          <div className={styles.metrics}>
            <span><small>Tổng mặt hàng</small><strong>{summary.totalItems || 0}</strong></span>
            {canReview && !canEdit ? (
              <>
                <span><small>Khớp</small><strong>{summary.matchedItems || 0}</strong></span>
                <span><small>Thiếu</small><strong>{summary.shortageItems || 0}</strong></span>
                <span><small>Dư</small><strong>{summary.excessItems || 0}</strong></span>
                <span><small>Chờ xử lý</small><strong>{summary.pendingReviewItems || 0}</strong></span>
              </>
            ) : (
              <>
                <span><small>Đã kiểm</small><strong>{summary.countedItems || 0}</strong></span>
                <span><small>Khớp</small><strong>{summary.matchedItems || 0}</strong></span>
                <span><small>Chênh lệch</small><strong>{summary.discrepancyItems || 0}</strong></span>
                <span><small>Chờ xử lý</small><strong>{summary.pendingReviewItems || 0}</strong></span>
              </>
            )}
          </div>
          <div className={styles.progressRow}>
            <span>Tiến độ kiểm đếm</span>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={summary.progressPercent || 0}
            >
              <span style={{ width: `${summary.progressPercent || 0}%` }} />
            </div>
            <strong>{summary.progressPercent || 0}%</strong>
          </div>
          {stocktaking.note ? (
            <p className={styles.ticketNote}><strong>Ghi chú:</strong> {stocktaking.note}</p>
          ) : null}
        </section>
      ) : null}

      {showCancellation && cancellableTicket ? (
        <section className={styles.cancelPanel}>
          <label htmlFor="stocktaking-cancellation-reason">
            <span>Lý do hủy phiếu</span>
            <textarea
              id="stocktaking-cancellation-reason"
              value={cancellationReason}
              maxLength="500"
              autoFocus
              placeholder="Ví dụ: Phiếu demo cũ hoặc tạo nhầm kho"
              onChange={(event) => setCancellationReason(event.target.value)}
              disabled={busy}
            />
          </label>
          <div className={styles.cancelActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setShowCancellation(false)}
              disabled={busy}
            >
              Giữ phiếu
            </button>
            <button
              type="button"
              className={styles.dangerButton}
              onClick={cancelTicket}
              disabled={busy || cancellationReason.trim().length < 3}
            >
              {busy
                ? <LoaderCircle aria-hidden="true" className={styles.spin} />
                : <CircleX aria-hidden="true" />}
              Xác nhận hủy
            </button>
          </div>
        </section>
      ) : null}

      <section className={styles.toolbar}>
        <label className={styles.searchField}>
          <Search aria-hidden="true" />
          <span className={styles.srOnly}>Tìm sản phẩm hoặc SKU</span>
          <input
            type="search"
            value={search}
            placeholder="Tìm tên sản phẩm hoặc SKU"
            onChange={(event) => setSearch(event.target.value)}
            disabled={hasDirtyItems}
          />
        </label>
        {editableTicket ? (
          <button
            type="button"
            className={styles.confirmPageButton}
            onClick={confirmVisibleItems}
            disabled={busy || fetching || unconfirmedVisibleItems.length === 0}
          >
            <CheckCircle2 aria-hidden="true" />
            Xác nhận trang ({unconfirmedVisibleItems.length})
          </button>
        ) : null}
        <span className={styles.resultCount}>{pagination.totalItems} mặt hàng</span>
      </section>

      <nav className={styles.filters} aria-label="Lọc mặt hàng kiểm kê">
        {filterOptions.map(([value, label]) => {
          const count = filterCount(value, summary);
          return (
            <button
              key={value}
              type="button"
              className={filter === value ? styles.activeFilter : ""}
              onClick={() => changeFilter(value)}
              disabled={busy || fetching}
            >
              {label} <span>{count}</span>
            </button>
          );
        })}
      </nav>

      {localError ? <p className={styles.error} role="alert">{localError}</p> : null}

      {fetching && !data ? (
        <div className={styles.loadingState}>
          <LoaderCircle aria-hidden="true" className={styles.spin} />
          Đang tải mặt hàng kiểm kê...
        </div>
      ) : null}

      {!fetching && data && !items.length ? (
        <div className={styles.emptyState}>
          {noDiscrepancyForReview ? (
            <div className={styles.noDiscrepancy}>
              <CheckCircle2 aria-hidden="true" />
              <strong>Không có chênh lệch</strong>
              <span>Tất cả mặt hàng trong phiếu kiểm kê đều khớp với tồn hệ thống.</span>
            </div>
          ) : "Không có mặt hàng phù hợp bộ lọc."}
        </div>
      ) : null}

      {data && items.length ? (
        <div className={styles.tableWrap} aria-busy={fetching}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>SKU</th>
                <th>Tồn hệ thống</th>
                <th>Thực tế</th>
                <th>Chênh lệch</th>
                <th>Ghi chú kiểm đếm</th>
                <th>Trạng thái</th>
                {reviewableTicket ? <th>Thao tác</th> : null}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const draft = drafts[item.id] || draftFromItem(item);
                const actual = draft.actualQuantity === ""
                  ? null
                  : Number(draft.actualQuantity);
                const difference = actual == null
                  ? null
                  : actual - Number(item.systemQuantity);
                const editable = isEditableItem(item);
                const confirmed = CONFIRMED_ITEM_STATUSES.has(item.status)
                  || Boolean(draft.confirmed);
                const reviewing = reviewDraft?.itemId === item.id;
                return (
                  <Fragment key={item.id}>
                    <tr className={hasItemChanged(item, draft) ? styles.dirtyRow : ""}>
                      <td data-label="Sản phẩm"><strong>{item.product?.name || "-"}</strong></td>
                      <td data-label="SKU"><span className={styles.sku}>{item.product?.sku || "-"}</span></td>
                      <td data-label="Tồn hệ thống">{item.systemQuantity}</td>
                      <td data-label="Thực tế">
                        {editable ? (
                          <input
                            className={styles.quantityInput}
                            type="number"
                            min="0"
                            inputMode="numeric"
                            value={draft.actualQuantity}
                            aria-label={`Số lượng thực tế của ${item.product?.name}`}
                            onChange={(event) => updateDraft(
                              item.id,
                              "actualQuantity",
                              event.target.value,
                            )}
                          />
                        ) : (
                          item.actualQuantity
                          ?? (item.status === "MATCHED"
                            ? item.systemQuantity
                            : "Chưa nhập")
                        )}
                      </td>
                      <td data-label="Chênh lệch">
                        <strong className={difference > 0
                          ? styles.excess
                          : difference < 0
                            ? styles.shortage
                            : styles.matched}
                        >
                          {difference == null ? "-" : difference > 0 ? `+${difference}` : difference}
                        </strong>
                      </td>
                      <td data-label="Ghi chú kiểm đếm">
                        {editable ? (
                          <input
                            className={styles.noteInput}
                            type="text"
                            maxLength="500"
                            value={draft.note}
                            placeholder="Ghi chú nếu cần"
                            aria-label={`Ghi chú kiểm đếm ${item.product?.name}`}
                            onChange={(event) => updateDraft(item.id, "note", event.target.value)}
                          />
                        ) : (
                          <>
                            <span>{item.note || "-"}</span>
                            {item.counter ? (
                              <small className={styles.counter}>
                                Kiểm bởi: {item.counter.fullName || item.counter.email || `#${item.counter.id}`}
                              </small>
                            ) : null}
                          </>
                        )}
                        {item.reviewNote ? (
                          <div className={styles.reviewerNote}>
                            <strong>Ghi chú Supervisor</strong>
                            <span>{item.reviewNote}</span>
                            <small>
                              Xử lý bởi: {item.reviewer?.fullName
                                || item.reviewer?.email
                                || "Người duyệt"}
                            </small>
                          </div>
                        ) : null}
                      </td>
                      <td data-label="Trạng thái">
                        <div className={styles.statusStack}>
                          {editable && !CONFIRMED_ITEM_STATUSES.has(item.status) ? (
                            <label className={styles.countConfirmation}>
                              <input
                                type="checkbox"
                                checked={confirmed}
                                disabled={busy || confirmed}
                                onChange={() => updateDraft(item.id, "confirmed", true)}
                              />
                              <span>{confirmed ? "Đã kiểm" : "Xác nhận đã kiểm"}</span>
                            </label>
                          ) : null}
                          <span className={`${styles.status} ${styles[`status${item.status}`] || ""}`}>
                            {canReview && !canEdit
                              ? getStocktakingItemStatusLabel(item.status)
                              : countResultLabel(item, difference, confirmed)}
                          </span>
                        </div>
                      </td>
                      {reviewableTicket ? (
                        <td data-label="Thao tác">
                          {item.status === "DISCREPANCY" ? (
                            <button
                              type="button"
                              className={styles.compactButton}
                              onClick={() => setReviewDraft({ itemId: item.id, note: "" })}
                              disabled={busy}
                            >
                              Xử lý
                            </button>
                          ) : "-"}
                        </td>
                      ) : null}
                    </tr>
                    {reviewing ? (
                      <tr className={styles.reviewRow}>
                        <td colSpan={reviewableTicket ? 8 : 7}>
                          <label>
                            Ghi chú xử lý
                            <textarea
                              value={reviewDraft.note}
                              maxLength="500"
                              placeholder="Nêu lý do xác nhận hoặc yêu cầu đếm lại"
                              onChange={(event) => setReviewDraft({
                                itemId: item.id,
                                note: event.target.value,
                              })}
                            />
                          </label>
                          <div className={styles.reviewActions}>
                            <button
                              type="button"
                              className={styles.recountButton}
                              onClick={() => reviewItem(item, "RECOUNT")}
                              disabled={busy || reviewDraft.note.trim().length < 3}
                            >
                              <RotateCcw aria-hidden="true" />
                              Yêu cầu đếm lại
                            </button>
                            <button
                              type="button"
                              className={styles.confirmButton}
                              onClick={() => reviewItem(item, "CONFIRM")}
                              disabled={busy || reviewDraft.note.trim().length < 3}
                            >
                              <CheckCircle2 aria-hidden="true" />
                              Xác nhận chênh lệch
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {fetching ? <div className={styles.refreshing}>Đang cập nhật...</div> : null}
        </div>
      ) : null}

      {data ? (
        <PaginationControls
          page={page}
          pageSize={pagination.pageSize}
          totalItems={pagination.totalItems}
          totalPages={pagination.totalPages}
          onPageChange={changePage}
        />
      ) : null}
    </Modal>
  );
}
