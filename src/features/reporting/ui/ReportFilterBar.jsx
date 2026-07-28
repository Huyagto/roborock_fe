import { CalendarDays } from "lucide-react";
import { GROUP_BY_OPTIONS, RANGE_OPTIONS } from "../logic/revenue/revenue.utils.js";
import styles from "../styles/ReportCenter.module.css";

export default function ReportFilterBar({ branches = [], branchId, groupBy, range, onBranchChange, onGroupByChange, onRangeChange }) {
  const hasBranchFilter = branches.length > 0;
  return (
    <div className={`${styles.filterBar} ${hasBranchFilter ? styles.filterBarWithBranch : ""}`} aria-label="Bộ lọc báo cáo">
      <div className={styles.filterIntro}>
        <CalendarDays size={17} aria-hidden="true" />
        <span>Phạm vi báo cáo</span>
      </div>
      {hasBranchFilter ? <label className={styles.filterField}>
        <span>Chi nhánh</span>
        <select value={branchId} onChange={(event) => onBranchChange(event.target.value)}>
          <option value="">Tất cả chi nhánh</option>
          {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
        </select>
      </label> : null}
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
