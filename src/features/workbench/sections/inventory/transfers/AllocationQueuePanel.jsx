"use client";
import { useEffect, useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import { PaginationControls, useClientPagination } from "@/features/workbench/components/WorkbenchPrimitives";

export default function AllocationQueuePanel({ enabled, refreshKey }) {
  const [rows, setRows] = useState([]); const [error, setError] = useState("");
  const pagination = useClientPagination(rows);
  useEffect(() => { if (!enabled) return; void workbenchApi.listInventoryAllocations().then(setRows).catch((cause) => setError(cause.message)); }, [enabled, refreshKey]);
  if (!enabled || (!rows.length && !error)) return null;
  async function act(id, action) { await workbenchApi.actOnInventoryAllocation(id, { action }); setRows((current) => current.filter((row) => row.id !== id)); }
  return <section className={styles.panel}><div className={styles.panelHeader}><div><h2>Phân bổ hàng cho đơn khách</h2><p>Xác nhận giữ hàng thực tế hoặc hủy đề xuất.</p></div></div>{error ? <div className={styles.emptyBox}>{error}</div> : null}<div className={styles.listCards}>{pagination.pagedItems.map((item) => <article key={item.id} className={styles.ticketCard}><div className={styles.ticketTop}><strong>Đơn #{item.orderItem?.order?.id}</strong><span>{item.quantity} sản phẩm</span></div><p>{item.product?.name} · {item.warehouse?.name}</p><div className={styles.ticketActions}><button type="button" onClick={() => act(item.id, "CONFIRM")}>Xác nhận giữ hàng</button><button type="button" onClick={() => act(item.id, "CANCEL")}>Hủy đề xuất</button></div></article>)}</div><PaginationControls {...pagination} onPageChange={pagination.setPage} /></section>;
}
