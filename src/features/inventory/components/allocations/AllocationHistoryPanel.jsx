"use client";
import { useEffect, useState } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { getInventoryAllocationStatusLabel } from "@/shared/lib/operationalStatusLabels";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import { PaginationControls, useClientPagination } from "@/shared/ui/admin/AdminDataTable";
import DataLoadingState from "@/shared/ui/feedback/DataLoadingState";

const eventAt = (item) => item.consumedAt || item.releasedAt || item.confirmedAt || item.cancelledAt;
export default function AllocationHistoryPanel({ dateTime }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const pagination = useClientPagination(rows);
  useEffect(() => { const timer = window.setTimeout(() => { void Promise.all(["CONFIRMED", "CANCELLED", "CONSUMED", "RELEASED"].map((status) => inventoryGateway.listInventoryAllocations({ status }))).then((groups) => setRows(groups.flat().sort((left, right) => new Date(eventAt(right)) - new Date(eventAt(left))))).catch(() => setRows([])).finally(() => setLoading(false)); }, 0); return () => window.clearTimeout(timer); }, []);
  return <section className={styles.panel}><div className={styles.panelHeader}><div><h2>Lịch sử phân bổ đơn khách</h2><p>Phân biệt hàng đang giữ, đã xuất cho đơn, đã hủy đề xuất và đã trả giữ.</p></div></div>{loading ? <DataLoadingState compact rows={4} label="Đang tải lịch sử phân bổ" /> : <><div className={styles.listCards}>{pagination.pagedItems.map((item) => <article key={item.id} className={styles.ticketCard}><div className={styles.ticketTop}><strong>Đơn #{item.orderItem?.order?.id} · {item.product?.name}</strong><span>{getInventoryAllocationStatusLabel(item.status)}</span></div><p>{item.quantity} sản phẩm · {item.warehouse?.branch?.name} · {dateTime(eventAt(item))}</p>{item.releaseReason || item.note ? <p>{item.releaseReason || item.note}</p> : null}</article>)}{!rows.length ? <div className={styles.emptyBox}>Chưa có lịch sử phân bổ.</div> : null}</div><PaginationControls {...pagination} onPageChange={pagination.setPage} /></>}</section>;
}
