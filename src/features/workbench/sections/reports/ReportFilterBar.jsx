import { CalendarDays } from "lucide-react";
import { GROUP_BY_OPTIONS, RANGE_OPTIONS } from "./revenue/revenue.utils";
import styles from "./ReportCenter.module.css";

export default function ReportFilterBar({ groupBy, range, onGroupByChange, onRangeChange }) {
  return (
    <div className={styles.filterBar} aria-label="Bộ lọc báo cáo">
      <div className={styles.filterIntro}>
        <CalendarDays size={17} aria-hidden="true" />
        <span>Phạm vi báo cáo</span>
      </div>
      <label className={styles.filterField}>
        <span>Khoảng thời gian</span>
        <select value={range} onChange={(event) => onRangeChange(event.target.value)}>
          {RANGE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label className={styles.filterField}>
        <span>Thống kê theo</span>
        <select value={groupBy} onChange={(event) => onGroupByChange(event.target.value)}>
          {GROUP_BY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  );
}
