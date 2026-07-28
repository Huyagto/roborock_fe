import styles from "../../../styles/success/success-hero/SuccessHero.module.css";

function CheckIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M27.2446 9.43247L12.2446 24.4325C12.114 24.5636 11.9587 24.6676 11.7878 24.7386C11.6169 24.8095 11.4336 24.8461 11.2485 24.8461C11.0635 24.8461 10.8802 24.8095 10.7093 24.7386C10.5383 24.6676 10.3831 24.5636 10.2524 24.4325L3.68994 17.87C3.55913 17.7392 3.45537 17.5839 3.38457 17.413C3.31378 17.242 3.27734 17.0589 3.27734 16.8739C3.27734 16.6889 3.31378 16.5057 3.38457 16.3348C3.45537 16.1639 3.55913 16.0086 3.68994 15.8778C3.82075 15.747 3.97604 15.6432 4.14695 15.5724C4.31786 15.5016 4.50104 15.4652 4.68603 15.4652C4.87103 15.4652 5.05421 15.5016 5.22512 15.5724C5.39603 15.6432 5.55132 15.747 5.68213 15.8778L11.2497 21.4454L25.2548 7.44262C25.519 7.17844 25.8773 7.03003 26.2509 7.03003C26.6245 7.03003 26.9828 7.17844 27.247 7.44262C27.5112 7.70681 27.6596 8.06511 27.6596 8.43872C27.6596 8.81233 27.5112 9.17063 27.247 9.43481L27.2446 9.43247Z"
        fill="white"
      />
    </svg>
  );
}

export default function SuccessHero({ orderCode, isLoading = false }) {
  return (
    <div className={styles.hero}>
      <div className={styles.checkBadge}>
        <CheckIcon />
      </div>

      <h1 className={styles.heading}>Cảm ơn bạn đã mua hàng!</h1>

      <p className={styles.description}>
        {isLoading
          ? "Đơn hàng của bạn đang được đồng bộ với hệ thống. Thông tin chi tiết sẽ xuất hiện trong giây lát."
          : "Đơn hàng của bạn đã được xác nhận thành công. Chúng tôi đang chuẩn bị những công nghệ tối tân nhất cho ngôi nhà của bạn."}
      </p>

      <div className={styles.orderCodePill}>
        <span className={styles.orderCodeLabel}>Mã đơn hàng:</span>
        <span className={styles.orderCodeValue}>{isLoading ? "Đang tạo mã đơn..." : orderCode}</span>
      </div>
    </div>
  );
}
