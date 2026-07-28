"use client";

import { useEffect, useRef, useState } from "react";
import styles from "../../styles/order-filter-bar/OrderFilterBar.module.css";

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M16.1479 15.3521L12.6273 11.8322C13.6477 10.6072 14.1566 9.03589 14.048 7.44524C13.9394 5.85459 13.2217 4.36705 12.0443 3.29205C10.8668 2.21705 9.32029 1.63737 7.72635 1.6736C6.13241 1.70982 4.6138 2.35916 3.48642 3.48654C2.35904 4.61392 1.7097 6.13253 1.67348 7.72647C1.63725 9.32041 2.21693 10.867 3.29193 12.0444C4.36692 13.2218 5.85447 13.9395 7.44512 14.0481C9.03577 14.1567 10.6071 13.6479 11.8321 12.6275L15.3519 16.148C15.4042 16.2003 15.4663 16.2417 15.5345 16.27C15.6028 16.2983 15.676 16.3129 15.7499 16.3129C15.8238 16.3129 15.897 16.2983 15.9653 16.27C16.0336 16.2417 16.0956 16.2003 16.1479 16.148C16.2001 16.0957 16.2416 16.0337 16.2699 15.9654C16.2982 15.8971 16.3127 15.8239 16.3127 15.75C16.3127 15.6761 16.2982 15.6029 16.2699 15.5347C16.2416 15.4664 16.2001 15.4043 16.1479 15.3521ZM2.81242 7.87504C2.81242 6.87377 3.10933 5.89499 3.6656 5.06246C4.22188 4.22994 5.01253 3.58107 5.93758 3.1979C6.86263 2.81473 7.88053 2.71448 8.86256 2.90981C9.84459 3.10515 10.7466 3.58731 11.4546 4.29531C12.1626 5.00331 12.6448 5.90536 12.8401 6.88739C13.0355 7.86942 12.9352 8.88732 12.5521 9.81237C12.1689 10.7374 11.52 11.5281 10.6875 12.0844C9.85497 12.6406 8.87618 12.9375 7.87492 12.9375C6.53271 12.9361 5.24591 12.4022 4.29683 11.4531C3.34775 10.504 2.81391 9.21724 2.81242 7.87504Z"
        fill="#A1A1AA"
      />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M14.625 2.25H12.9375V1.6875C12.9375 1.53832 12.8782 1.39524 12.7727 1.28975C12.6673 1.18426 12.5242 1.125 12.375 1.125C12.2258 1.125 12.0827 1.18426 11.9773 1.28975C11.8718 1.39524 11.8125 1.53832 11.8125 1.6875V2.25H6.1875V1.6875C6.1875 1.53832 6.12824 1.39524 6.02275 1.28975C5.91726 1.18426 5.77418 1.125 5.625 1.125C5.47582 1.125 5.33274 1.18426 5.22725 1.28975C5.12176 1.39524 5.0625 1.53832 5.0625 1.6875V2.25H3.375C3.07663 2.25 2.79048 2.36853 2.5795 2.5795C2.36853 2.79048 2.25 3.07663 2.25 3.375V14.625C2.25 14.9234 2.36853 15.2095 2.5795 15.4205C2.79048 15.6315 3.07663 15.75 3.375 15.75H14.625C14.9234 15.75 15.2095 15.6315 15.4205 15.4205C15.6315 15.2095 15.75 14.9234 15.75 14.625V3.375C15.75 3.07663 15.6315 2.79048 15.4205 2.5795C15.2095 2.36853 14.9234 2.25 14.625 2.25ZM5.0625 3.375V3.9375C5.0625 4.08668 5.12176 4.22976 5.22725 4.33525C5.33274 4.44074 5.47582 4.5 5.625 4.5C5.77418 4.5 5.91726 4.44074 6.02275 4.33525C6.12824 4.22976 6.1875 4.08668 6.1875 3.9375V3.375H11.8125V3.9375C11.8125 4.08668 11.8718 4.22976 11.9773 4.33525C12.0827 4.44074 12.2258 4.5 12.375 4.5C12.5242 4.5 12.6673 4.44074 12.7727 4.33525C12.8782 4.22976 12.9375 4.08668 12.9375 3.9375V3.375H14.625V5.625H3.375V3.375H5.0625ZM14.625 14.625H3.375V6.75H14.625V14.625Z"
        fill="#3F3F46"
      />
    </svg>
  );
}

export default function OrderFilterBar({ search, onSearchChange, dateRange, onDateRangeChange }) {
  const [dateOpen, setDateOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!dateOpen) return undefined;

    function handleClickOutside(event) {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setDateOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dateOpen]);

  const hasDateRange = Boolean(dateRange.from || dateRange.to);

  return (
    <div className={styles.controlsRight}>
      <div className={styles.searchWrapper}>
        <span className={styles.searchIcon}>
          <SearchIcon />
        </span>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Tìm mã đơn hàng"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className={styles.dateWrapper} ref={popoverRef}>
        <button
          type="button"
          className={`${styles.filterDateBtn} ${hasDateRange ? styles.filterDateBtnActive : ""}`}
          onClick={() => setDateOpen((open) => !open)}
        >
          <CalendarIcon />
          <span>Lọc theo ngày</span>
        </button>

        {dateOpen ? (
          <div className={styles.datePopover}>
            <label className={styles.dateField}>
              <span>Từ ngày</span>
              <input
                type="date"
                value={dateRange.from}
                onChange={(event) => onDateRangeChange({ ...dateRange, from: event.target.value })}
              />
            </label>
            <label className={styles.dateField}>
              <span>Đến ngày</span>
              <input
                type="date"
                value={dateRange.to}
                onChange={(event) => onDateRangeChange({ ...dateRange, to: event.target.value })}
              />
            </label>
            <button
              type="button"
              className={styles.clearDateBtn}
              onClick={() => {
                onDateRangeChange({ from: "", to: "" });
                setDateOpen(false);
              }}
            >
              Xóa lọc
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
