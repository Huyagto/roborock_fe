"use client";

import { useMemo, useState } from "react";
import styles from "./AdminDataTable.module.css";
import { AdminEmptyState } from "./AdminLayout";
import DataLoadingState from "../feedback/DataLoadingState";

export const DEFAULT_LIST_PAGE_SIZE = 12;

export function useClientPagination(items, pageSize = DEFAULT_LIST_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = useMemo(
    () => items.slice((safePage - 1) * pageSize, safePage * pageSize),
    [items, pageSize, safePage],
  );
  return { page: safePage, setPage, totalItems, totalPages, pagedItems, pageSize };
}

export function Table({ columns, rows, loading = false, emptyText = "Chưa có dữ liệu.", pageSize = DEFAULT_LIST_PAGE_SIZE, paginate = true }) {
  const pagination = useClientPagination(rows, pageSize);
  const visibleRows = paginate ? pagination.pagedItems : rows;
  if (loading) return <DataLoadingState compact rows={5} label="Đang tải dữ liệu bảng" />;
  if (!rows.length) return <AdminEmptyState>{emptyText}</AdminEmptyState>;

  return (
    <>
      <div className={styles.tableWrap} tabIndex={0} role="region" aria-label="Bảng dữ liệu, cuộn ngang để xem thêm cột">
        <table className={styles.table}>
          <thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead>
          <tbody>
            {visibleRows.map((row, index) => (
              <tr key={row.id || index}>
                {columns.map((column) => <td key={column.key} data-label={column.label}>{column.render ? column.render(row) : row[column.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paginate ? <PaginationControls {...pagination} onPageChange={pagination.setPage} /> : null}
    </>
  );
}

export function PaginationControls({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalItems <= pageSize) return null;
  const firstItem = (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);

  return (
    <div className={styles.paginationBar}>
      <span>{firstItem}-{lastItem} / {totalItems}</span>
      <div className={styles.paginationActions}>
        <button type="button" onClick={() => onPageChange(1)} disabled={page === 1}>Đầu</button>
        <button type="button" onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page === 1}>Trước</button>
        <strong>{page} / {totalPages}</strong>
        <button type="button" onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page === totalPages}>Sau</button>
        <button type="button" onClick={() => onPageChange(totalPages)} disabled={page === totalPages}>Cuối</button>
      </div>
    </div>
  );
}
