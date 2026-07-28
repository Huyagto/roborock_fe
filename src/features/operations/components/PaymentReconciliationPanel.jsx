"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { operationsGateway as operationsApi } from "@/features/operations/logic/api/operationsGateway";
import DataLoadingState from "@/shared/ui/feedback/DataLoadingState";
import {
  formatReconciliationDate,
  getReconciliationStatusLabel,
  getReconciliationTriggerLabel,
  isEmptyReconciliationRun,
} from "../logic/model/paymentReconciliationModel";
import styles from "../styles/PaymentReconciliationPanel.module.css";

function LatestResult({ run }) {
  if (!run) {
    return <div className={styles.emptyState}>Chưa có lần đối soát nào.</div>;
  }

  const hasIssue = run.expired > 0 || run.providerErrors > 0 || run.status === "FAILED";
  const noTransactions = isEmptyReconciliationRun(run);

  return (
    <div className={styles.latestResult}>
      <div className={styles.runHeader}>
        <div>
          <strong>Kết quả gần nhất</strong>
          <p>
            {formatReconciliationDate(run.startedAt)} · {getReconciliationTriggerLabel(run.trigger)}
          </p>
        </div>
        <span className={hasIssue ? styles.statusWarning : styles.statusSuccess}>
          {getReconciliationStatusLabel(run.status)}
        </span>
      </div>

      <dl className={styles.metrics}>
        <div><dt>Đã quét</dt><dd>{run.scanned}</dd></div>
        <div><dt>Khớp</dt><dd>{run.reconciled}</dd></div>
        <div><dt>Hết hạn</dt><dd>{run.expired}</dd></div>
        <div><dt>Lỗi provider</dt><dd>{run.providerErrors}</dd></div>
      </dl>

      {noTransactions ? (
        <p className={styles.resultNote}>Không có giao dịch cần đối soát.</p>
      ) : null}
      {run.errorMessage ? <p className={styles.errorNote}>{run.errorMessage}</p> : null}
    </div>
  );
}

function ReconciliationHistory({ runs }) {
  const [showEmptyRuns, setShowEmptyRuns] = useState(false);
  const hiddenCount = runs.filter(isEmptyReconciliationRun).length;
  const noteworthyRuns = useMemo(
    () => runs.filter((run) => !isEmptyReconciliationRun(run)),
    [runs],
  );
  const visibleRuns = useMemo(
    () => (showEmptyRuns ? runs : noteworthyRuns),
    [noteworthyRuns, runs, showEmptyRuns],
  );

  return (
    <details className={styles.history}>
      <summary>
        <span>Lịch sử cần xem</span>
        <span className={styles.historyCount}>{noteworthyRuns.length}</span>
      </summary>

      <div className={styles.historyBody}>
        {hiddenCount > 0 ? (
          <div className={styles.historyToolbar}>
            <span>
              {showEmptyRuns
                ? `Đang hiển thị ${hiddenCount} lượt tự động không phát sinh.`
                : `${hiddenCount} lượt tự động không phát sinh đã được ẩn.`}
            </span>
            <button type="button" onClick={() => setShowEmptyRuns((current) => !current)}>
              {showEmptyRuns ? "Ẩn lượt bằng 0" : "Hiện tất cả"}
            </button>
          </div>
        ) : null}

        {visibleRuns.length ? (
          <div className={styles.tableWrap}>
            <table>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Cách chạy</th>
                  <th>Kết quả</th>
                  <th>Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {visibleRuns.map((run) => (
                  <tr key={run.id}>
                    <td>{formatReconciliationDate(run.startedAt)}</td>
                    <td>{getReconciliationTriggerLabel(run.trigger)}</td>
                    <td>{getReconciliationStatusLabel(run.status)}</td>
                    <td>
                      Quét {run.scanned} · Khớp {run.reconciled} · Hết hạn {run.expired} · Lỗi {run.providerErrors}
                      {run.errorMessage ? <small>{run.errorMessage}</small> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.emptyHistory}>Không có lượt đối soát nào cần xử lý.</p>
        )}
      </div>
    </details>
  );
}

export default function PaymentReconciliationPanel() {
  const [runs, setRuns] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRuns(await operationsApi.listPaymentReconciliationRuns({ limit: 20 }));
    } catch (cause) {
      setError(cause.message || "Không tải được lịch sử đối soát.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function runReconciliation() {
    setBusy(true);
    setError("");
    try {
      await operationsApi.reconcilePayments({ limit: 100 });
      await load();
    } catch (cause) {
      setError(cause.message || "Không thể chạy đối soát.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="payment-reconciliation-title">
      <header className={styles.header}>
        <div>
          <h2 id="payment-reconciliation-title">Đối soát thanh toán</h2>
          <p>Kiểm tra giao dịch chờ và callback trong môi trường sandbox.</p>
        </div>
        <button type="button" onClick={runReconciliation} disabled={busy}>
          {busy ? "Đang kiểm tra…" : "Chạy đối soát"}
        </button>
      </header>

      {error ? <div className={styles.errorBox} role="alert">{error}</div> : null}
      {loading ? <DataLoadingState compact rows={3} label="Đang tải dữ liệu đối soát" /> : (
        <>
          <LatestResult run={runs[0]} />
          <ReconciliationHistory runs={runs} />
        </>
      )}
    </section>
  );
}
