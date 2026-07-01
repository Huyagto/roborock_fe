import styles from "./OrderLocationCards.module.css";

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M8.40197 14.5326C9.64197 13.4619 13.3346 9.99525 13.3346 6.66659C13.3346 5.2521 12.7727 3.89554 11.7725 2.89535C10.7723 1.89516 9.41579 1.33325 8.0013 1.33325C6.58681 1.33325 5.23026 1.89516 4.23007 2.89535C3.22987 3.89554 2.66797 5.2521 2.66797 6.66659C2.66797 9.99525 6.36064 13.4619 7.60064 14.5326C7.71615 14.6194 7.85677 14.6664 8.0013 14.6664C8.14583 14.6664 8.28645 14.6194 8.40197 14.5326Z"
        stroke="#9CA3AF"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 8.6665C9.10457 8.6665 10 7.77107 10 6.6665C10 5.56193 9.10457 4.6665 8 4.6665C6.89543 4.6665 6 5.56193 6 6.6665C6 7.77107 6.89543 8.6665 8 8.6665Z"
        stroke="#9CA3AF"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9.99932 13.9999V10.6666C9.99932 10.4898 9.92908 10.3202 9.80406 10.1952C9.67903 10.0702 9.50946 9.99992 9.33265 9.99992H6.66598C6.48917 9.99992 6.3196 10.0702 6.19458 10.1952C6.06956 10.3202 5.99932 10.4898 5.99932 10.6666V13.9999M11.8487 6.87325C11.7097 6.74021 11.5247 6.66595 11.3323 6.66595C11.1399 6.66595 10.955 6.74021 10.816 6.87325C10.506 7.16893 10.094 7.33389 9.66565 7.33389C9.23726 7.33389 8.82531 7.16893 8.51532 6.87325C8.37637 6.74041 8.19155 6.66627 7.99932 6.66627C7.80709 6.66627 7.62226 6.74041 7.48332 6.87325C7.17329 7.16913 6.7612 7.33421 6.33265 7.33421C5.9041 7.33421 5.49201 7.16913 5.18198 6.87325C5.04301 6.74021 4.85804 6.66595 4.66565 6.66595C4.47326 6.66595 4.28829 6.74021 4.14932 6.87325C3.84988 7.15899 3.45483 7.3231 3.04107 7.33362C2.6273 7.34414 2.22443 7.20033 1.91085 6.93017C1.59728 6.66002 1.39545 6.28285 1.34464 5.87208C1.29383 5.46131 1.39769 5.04633 1.63598 4.70792L3.56198 1.91859C3.68419 1.73826 3.84871 1.59062 4.04117 1.48858C4.23363 1.38654 4.44815 1.33321 4.66598 1.33325H11.3327C11.5498 1.33317 11.7638 1.38615 11.9558 1.48758C12.1479 1.58901 12.3123 1.73582 12.4347 1.91525L14.3647 4.70992C14.603 5.0486 14.7067 5.4639 14.6556 5.87488C14.6045 6.28586 14.4022 6.66308 14.0881 6.93305C13.774 7.20301 13.3707 7.34637 12.9567 7.33519C12.5427 7.32401 12.1477 7.1591 11.8487 6.87259"
        stroke="#9CA3AF"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2.66406 7.2998V12.6665C2.66406 13.0201 2.80454 13.3592 3.05459 13.6093C3.30464 13.8593 3.64377 13.9998 3.9974 13.9998H11.9974C12.351 13.9998 12.6902 13.8593 12.9402 13.6093C13.1903 13.3592 13.3307 13.0201 13.3307 12.6665V7.2998"
        stroke="#9CA3AF"
        strokeWidth="1.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g clipPath="url(#clip0_54_848)">
        <path
          d="M17.9592 8.22656L16.9748 5.76562C16.8913 5.55741 16.7472 5.37907 16.5612 5.2537C16.3751 5.12834 16.1557 5.06173 15.9314 5.0625H13.5V4.5C13.5 4.35082 13.4407 4.20774 13.3352 4.10225C13.2298 3.99676 13.0867 3.9375 12.9375 3.9375H2.25C1.95163 3.9375 1.66548 4.05603 1.4545 4.267C1.24353 4.47798 1.125 4.76413 1.125 5.0625V12.9375C1.125 13.2359 1.24353 13.522 1.4545 13.733C1.66548 13.944 1.95163 14.0625 2.25 14.0625H3.44531C3.56923 14.5465 3.85071 14.9755 4.24536 15.2818C4.64002 15.5881 5.1254 15.7544 5.625 15.7544C6.1246 15.7544 6.60998 15.5881 7.00464 15.2818C7.39929 14.9755 7.68077 14.5465 7.80469 14.0625H11.3203C11.4442 14.5465 11.7257 14.9755 12.1204 15.2818C12.515 15.5881 13.0004 15.7544 13.5 15.7544C13.9996 15.7544 14.485 15.5881 14.8796 15.2818C15.2743 14.9755 15.5558 14.5465 15.6797 14.0625H16.875C17.1734 14.0625 17.4595 13.944 17.6705 13.733C17.8815 13.522 18 13.2359 18 12.9375V8.4375C18.0003 8.3652 17.9864 8.29355 17.9592 8.22656Z"
          fill="#059669"
        />
      </g>
    </svg>
  );
}

export default function OrderLocationCards({ shipping, branch, shippingUnit }) {
  const hasShipping = shipping?.name || shipping?.address;
  const hasBranch = branch?.name || branch?.address;
  const hasShippingUnit = shippingUnit?.name;

  return (
    <div className={styles.locationGrid}>
      <div className={styles.locationCard}>
        <div className={styles.cardLabel}>
          <PinIcon />
          <span>Địa chỉ giao hàng</span>
        </div>

        {hasShipping ? (
          <div className={styles.cardBody}>
            <p className={styles.primaryLine}>{shipping.name || "-"}</p>
            {shipping.address ? <p className={styles.secondaryLine}>{shipping.address}</p> : null}
            {shipping.phone ? <p className={styles.secondaryLine}>{shipping.phone}</p> : null}
          </div>
        ) : (
          <p className={styles.secondaryLine}>Chưa có thông tin địa chỉ giao hàng.</p>
        )}
      </div>

      <div className={styles.locationCard}>
        <div className={styles.cardLabel}>
          <StoreIcon />
          <span>Chi nhánh xử lý</span>
        </div>

        {hasBranch ? (
          <div className={styles.cardBody}>
            <p className={styles.primaryLine}>{branch.name}</p>
            {branch.address ? <p className={styles.secondaryLine}>{branch.address}</p> : null}
            {branch.city ? <p className={styles.secondaryLine}>{branch.city}</p> : null}
            <p className={styles.statusLine}>Đã giữ hàng trong kho</p>
          </div>
        ) : (
          <p className={styles.secondaryLine}>Đang xác định chi nhánh gần bạn nhất.</p>
        )}
      </div>

      <div className={styles.locationCard}>
        <div className={styles.cardLabel}>
          <TruckIcon />
          <span>Đơn vị vận chuyển</span>
        </div>

        {hasShippingUnit ? (
          <div className={styles.cardBody}>
            <p className={styles.primaryLine}>{shippingUnit.name}</p>
            {shippingUnit.status ? <p className={styles.statusLine}>{shippingUnit.status}</p> : null}
            {shippingUnit.weight ? <p className={styles.secondaryLine}>Trọng lượng: {shippingUnit.weight}</p> : null}
          </div>
        ) : (
          <p className={styles.secondaryLine}>Chưa xác định đơn vị vận chuyển.</p>
        )}
      </div>
    </div>
  );
}
