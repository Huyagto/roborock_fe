import styles from "../styles/CheckoutComponents.module.css";

function CashIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M2.5 5.625C2.5 4.58947 3.33947 3.75 4.375 3.75H15.625C16.6605 3.75 17.5 4.58947 17.5 5.625V14.375C17.5 15.4105 16.6605 16.25 15.625 16.25H4.375C3.33947 16.25 2.5 15.4105 2.5 14.375V5.625ZM4.375 5C4.02982 5 3.75 5.27982 3.75 5.625V6.25H16.25V5.625C16.25 5.27982 15.9702 5 15.625 5H4.375ZM16.25 8.75H3.75V14.375C3.75 14.7202 4.02982 15 4.375 15H15.625C15.9702 15 16.25 14.7202 16.25 14.375V8.75ZM5.625 12.5C5.625 12.1548 5.90482 11.875 6.25 11.875H10C10.3452 11.875 10.625 12.1548 10.625 12.5C10.625 12.8452 10.3452 13.125 10 13.125H6.25C5.90482 13.125 5.625 12.8452 5.625 12.5Z"
        fill="#0A0A0A"
      />
    </svg>
  );
}

const PAYMENT_OPTIONS = [
  {
    id: "COD",
    label: "Thanh toán khi nhận hàng (COD)",
    icon: <CashIcon />,
    badge: "Đang hỗ trợ",
  },
  {
    id: "ZALOPAY",
    label: "ZaloPay",
    icon: <span aria-hidden="true">ZP</span>,
    badge: "Sandbox",
  },
  {
    id: "VNPAY",
    label: "VNPAY",
    icon: <span aria-hidden="true">VN</span>,
    badge: "Sandbox",
  },
];

export default function CheckoutPaymentMethods({ selected, onSelect, codDepositProvider, onDepositProviderChange }) {
  return (
    <section className={styles.paymentSection}>
      <h3 className={styles.paymentSectionLabel}>Phương thức thanh toán</h3>
      <div className={styles.paymentOptions}>
        {PAYMENT_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <label
              key={option.id}
              className={`${styles.paymentOption} ${isSelected ? styles.paymentOptionSelected : ""}`}
            >
              <input
                type="radio"
                name="payment-method"
                value={option.id}
                checked={isSelected}
                onChange={() => onSelect(option.id)}
                className={styles.paymentRadioInput}
              />
              <span
                className={`${styles.paymentRadio} ${isSelected ? styles.paymentRadioActive : ""}`}
              >
                {isSelected && <span className={styles.paymentRadioDot} />}
              </span>
              <span className={styles.paymentOptionIcon}>{option.icon}</span>
              <span className={styles.paymentOptionLabel}>{option.label}</span>
              {option.badge && <span className={styles.paymentBadge}>{option.badge}</span>}
            </label>
          );
        })}
      </div>
      {selected === "COD" ? (
        <fieldset className={styles.depositProvider}>
          <legend>Thanh toán tiền cọc qua</legend>
          <p>Đơn chỉ được xác nhận sau khi tiền cọc thanh toán thành công.</p>
          <div>
            {[{ id: "VNPAY", label: "VNPAY" }, { id: "ZALOPAY", label: "ZaloPay" }].map((provider) => (
              <label key={provider.id}>
                <input type="radio" name="cod-deposit-provider" value={provider.id} checked={codDepositProvider === provider.id} onChange={() => onDepositProviderChange(provider.id)} />
                <span>{provider.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </section>
  );
}
