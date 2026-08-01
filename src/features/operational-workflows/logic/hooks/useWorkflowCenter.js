"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { WORKFLOW_SOURCES } from "../model/workflowConfig";

export default function useWorkflowCenter(can, initialDomain = "", roleName = "", fixedDomains = [], listView = "queue", sourceParams = {}) {
  const normalizedRole = String(roleName || "").trim().toUpperCase();
  const fixedDomainKeys = fixedDomains.join("|");
  const sourceParamsKey = JSON.stringify(sourceParams);
  const allowedSourceKeys = WORKFLOW_SOURCES
    .filter((source) => (
      (source.permissions || [source.permission]).some((permission) => can(permission))
      && (!fixedDomainKeys || fixedDomainKeys.split("|").includes(source.key))
      && !(source.key === "afterSales" && normalizedRole === "CUSTOMER_SERVICE_STAFF")
    ))
    .map((source) => source.key)
    .join("|");
  const sources = useMemo(() => {
    const allowed = new Set(allowedSourceKeys.split("|").filter(Boolean));
    return WORKFLOW_SOURCES
      .filter((source) => allowed.has(source.key))
      .map((source) => source.key === "afterSales" && normalizedRole === "TECHNICAL_STAFF"
        ? { ...source, label: "Bảo hành" }
        : source);
  }, [allowedSourceKeys, normalizedRole]);
  const [selected, setSelected] = useState(
    sources.some((source) => source.key === initialDomain) ? initialDomain : sources[0]?.key || "",
  );
  const [data, setData] = useState({});
  const [opened, setOpened] = useState(null);
  const [refreshing, setRefreshing] = useState(true);
  const [mutating, setMutating] = useState(false);
  const [openingDetail, setOpeningDetail] = useState(false);
  const [error, setError] = useState("");
  const refreshInFlightRef = useRef(false);
  const active = sources.some((source) => source.key === selected) ? selected : sources[0]?.key || "";

  useEffect(() => {
    if (!initialDomain || !sources.some((source) => source.key === initialDomain)) return;
    const timer = window.setTimeout(() => setSelected(initialDomain), 0);
    return () => window.clearTimeout(timer);
  }, [initialDomain, sources]);

  const refresh = useCallback(async () => {
    if (refreshInFlightRef.current) return;
    refreshInFlightRef.current = true;
    setRefreshing(true); setError("");
    try {
      const query = JSON.parse(sourceParamsKey);
      const results = await Promise.all(sources.map(async (source) => {
        try {
          return [source.key, await source.list(normalizedRole, source.key === "externalRepairs" ? { ...query, view: listView } : query) || []];
        } catch (cause) {
          return [source.key, [], cause];
        }
      }));
      setData(Object.fromEntries(results.map(([key, rows]) => [key, rows])));
      const failure = results.find((result) => result[2]);
      if (failure) setError(failure[2]?.message || "Không tải được một phần dữ liệu.");
    } finally {
      refreshInFlightRef.current = false;
      setRefreshing(false);
    }
  }, [listView, normalizedRole, sourceParamsKey, sources]);

  useEffect(() => { const timer = window.setTimeout(() => void refresh(), 0); return () => window.clearTimeout(timer); }, [refresh]);
  useEffect(() => {
    const refreshFromWorkbench = () => void refresh();
    window.addEventListener("workbench:workflow-refresh", refreshFromWorkbench);
    return () => window.removeEventListener("workbench:workflow-refresh", refreshFromWorkbench);
  }, [refresh]);
  useEffect(() => {
    const refreshFromRealtime = (event) => {
      if (!refreshInFlightRef.current && event.detail?.type === "workflow.changed") void refresh();
    };
    const refreshWhenVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    window.addEventListener("robo:realtime", refreshFromRealtime);
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("robo:realtime", refreshFromRealtime);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [refresh]);
  async function mutate(handler, fallback) { setMutating(true); setError(""); try { await handler(); await refresh(); return { ok: true }; } catch (cause) { const message = cause?.message || fallback; setError(message); return { ok: false, error: message }; } finally { setMutating(false); } }
  async function runAction(row, action) { return mutate(async () => { if (active === "shortages") await workflowApi.updateStockShortage(row.id, action, {}); if (active === "purchaseOrders") await workflowApi.updatePurchaseOrder(row.id, action, {}); if (active === "afterSales") await workflowApi.updateAfterSalesCase(row.id, action, {}); if (active === "supplierReturns") await workflowApi.updateSupplierReturn(row.id, action, {}); }, "Không thể cập nhật hồ sơ."); }
  async function runReceiptAction(orderId, receiptId, action, body = {}) { return mutate(() => workflowApi.updatePurchaseOrderReceipt(orderId, receiptId, action, body), "Không thể cập nhật phiếu nhận."); }
  async function openDetail(row) { setOpeningDetail(true); setError(""); try { const source = sources.find((item) => item.key === active); setOpened({ domain: active, row: source?.detail ? await source.detail(row.id) : row }); } catch (cause) { setError(cause?.message || "Không thể tải chi tiết hồ sơ."); } finally { setOpeningDetail(false); } }
  async function refreshOpened() { await refresh(); if (opened) await openDetail(opened.row); }

  return { sources, active, setSelected, data, rows: data[active] || [], opened, closeDetail: () => setOpened(null), busy: refreshing || mutating || openingDetail, actionBusy: mutating || openingDetail, refreshing, error, refresh, runAction, runReceiptAction, openDetail, refreshOpened };
}
