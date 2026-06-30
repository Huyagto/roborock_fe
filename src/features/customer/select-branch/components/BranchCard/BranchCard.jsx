import styles from "./BranchCard.module.css";

const AVAILABILITY_STYLES = {
  available: styles.availabilityAvailable,
  low: styles.availabilityLow,
  instock: styles.availabilityInStock,
};

export default function BranchCard({ branch, isActive, onSelect }) {
  const isDisabled = branch.canSelect === false;

  return (
    <div
      className={`${styles.branchCard} ${isActive ? styles.branchCardActive : ""} ${isDisabled ? styles.branchCardDisabled : ""}`}
      onClick={onSelect}
      aria-disabled={isDisabled}
    >
      <div className={styles.cardHeader}>
        <h3 className={styles.branchName}>{branch.name}</h3>
        {branch.isExpress && (
          <span className={styles.expressBadge}>Nhận trong 2h</span>
        )}
      </div>

      <p className={styles.branchAddress}>{branch.address}</p>

      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Khoảng cách</span>
          <span className={styles.statValue}>{branch.distance}</span>
        </div>
        <div className={styles.statItem}>
          <span className={styles.statLabel}>Tồn kho</span>
          <span
            className={`${styles.statValue} ${AVAILABILITY_STYLES[branch.availabilityType]}`}
          >
            {branch.availability}
          </span>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <p className={styles.shippingText}>
          Vận chuyển:{" "}
          <span
            className={
              branch.shipping === "Miễn phí"
                ? styles.shippingFree
                : styles.shippingPaid
            }
          >
            {branch.shipping}
          </span>
        </p>
        <button
          className={`${styles.selectBtn} ${isActive ? styles.selectBtnActive : ""}`}
          disabled={isDisabled}
          onClick={(event) => {
            event.stopPropagation();
            onSelect();
          }}
        >
          {isDisabled ? "Hết hàng" : "Chọn"}
        </button>
      </div>
    </div>
  );
}
