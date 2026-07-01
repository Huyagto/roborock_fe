import styles from "./CheckoutComponents.module.css";

function StoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M18.125 7.5C18.1252 7.4419 18.1173 7.38405 18.1016 7.32813L16.9805 3.40625C16.9051 3.14603 16.7476 2.91716 16.5315 2.75382C16.3153 2.59049 16.0522 2.50145 15.7812 2.5H4.21875C3.94784 2.50145 3.68467 2.59049 3.46853 2.75382C3.25239 2.91716 3.09488 3.14603 3.01953 3.40625L1.89922 7.32813C1.88319 7.38401 1.87504 7.44186 1.875 7.5V8.75C1.875 9.23514 1.98795 9.71362 2.20491 10.1475C2.42188 10.5815 2.73689 10.9589 3.125 11.25V16.875C3.125 17.0408 3.19085 17.1997 3.30806 17.3169C3.42527 17.4342 3.58424 17.5 3.75 17.5H16.25C16.4158 17.5 16.5747 17.4342 16.6919 17.3169C16.8092 17.1997 16.875 17.0408 16.875 16.875V11.25C17.2631 10.9589 17.5781 10.5815 17.7951 10.1475C18.012 9.71362 18.125 9.23514 18.125 8.75V7.5ZM4.21875 3.75H15.7812L16.6734 6.875H3.32891L4.21875 3.75ZM8.125 8.125H11.875V8.75C11.875 9.24728 11.6775 9.72419 11.3258 10.0758C10.9742 10.4275 10.4973 10.625 10 10.625C9.50272 10.625 9.0258 10.4275 8.67417 10.0758C8.32254 9.72419 8.125 9.24728 8.125 8.75V8.125ZM6.875 8.125V8.75C6.875 9.24728 6.6775 9.72419 6.32587 10.0758C5.97424 10.4275 5.49728 10.625 5 10.625C4.50272 10.625 4.02576 10.4275 3.67413 10.0758C3.3225 9.72419 3.125 9.24728 3.125 8.75V8.125H6.875ZM15.625 16.25H4.375V11.8125C4.58075 11.854 4.79011 11.8749 5 11.875C5.48514 11.875 5.96362 11.762 6.39754 11.5451C6.83147 11.3281 7.20891 11.0131 7.5 10.625C7.79108 11.0131 8.16853 11.3281 8.60246 11.5451C9.03638 11.762 9.51486 11.875 10 11.875C10.4851 11.875 10.9636 11.762 11.3975 11.5451C11.8315 11.3281 12.2089 11.0131 12.5 10.625C12.7911 11.0131 13.1685 11.3281 13.6025 11.5451C14.0364 11.762 14.5149 11.875 15 11.875C15.2099 11.8749 15.4192 11.854 15.625 11.8125V16.25ZM16.0102 10.3281C15.7238 10.4775 15.4044 10.5508 15.0821 10.5409C14.7598 10.531 14.4455 10.4381 14.1695 10.2712C13.8936 10.1043 13.6654 9.86905 13.507 9.5882C13.3485 9.30735 13.2652 8.99038 13.265 8.67578V8.125H16.875V8.75C16.875 9.24728 16.6775 9.72419 16.3259 10.0758C16.2316 10.1671 16.1259 10.2482 16.0102 10.3281Z"
        fill="#4B5563"
      />
    </svg>
  );
}

export default function CheckoutBranchInfo({ branch, loading = false, error = "" }) {
  const hasBranch = branch?.name || branch?.address;

  return (
    <div className={styles.infoCard}>
      <div className={styles.infoCardHeader}>
        <span className={styles.infoCardLabel}>Chi nhánh xử lý tự động</span>
      </div>
      <div className={styles.branchCardBody}>
        <div className={styles.branchIconWrap}>
          <StoreIcon />
        </div>
        <div className={styles.branchDetails}>
          <p className={styles.branchName}>
            {loading ? "Đang xác định chi nhánh gần nhất" : hasBranch ? branch.name : "Chưa xác định được chi nhánh"}
          </p>
          <p className={styles.branchAddress}>
            {loading
              ? "Hệ thống đang chọn chi nhánh phù hợp nhất cho địa chỉ giao hàng của bạn."
              : hasBranch
                ? branch.address
                : error || "Hệ thống sẽ tự động gán chi nhánh gần nhất khi đủ thông tin giao hàng."}{" "}
            {branch?.availability && (
              <span className={styles.branchAvailability}>({branch.availability})</span>
            )}
          </p>
          {!loading && hasBranch ? (
            <p className={styles.branchAddress}>
              Nhân viên service của chi nhánh này sẽ nhận được thông báo ngay sau khi đơn được tạo.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
