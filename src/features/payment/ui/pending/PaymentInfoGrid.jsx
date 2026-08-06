import styles from "../../styles/pending/PaymentInfoGrid.module.css";

function ShieldIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M19.5 3.75H4.5C4.10218 3.75 3.72064 3.90804 3.43934 4.18934C3.15804 4.47064 3 4.85218 3 5.25V10.5C3 15.4425 5.3925 18.4378 7.39969 20.0803C9.56156 21.8484 11.7122 22.4484 11.8059 22.4738C11.9348 22.5088 12.0708 22.5088 12.1997 22.4738C12.2934 22.4484 14.4413 21.8484 16.6059 20.0803C18.6075 18.4378 21 15.4425 21 10.5V5.25C21 4.85218 20.842 4.47064 20.5607 4.18934C20.2794 3.90804 19.8978 3.75 19.5 3.75ZM19.5 10.5C19.5 13.9753 18.2194 16.7962 15.6937 18.8831C14.5943 19.7885 13.344 20.493 12 20.9644C10.6737 20.5011 9.43876 19.8091 8.35125 18.9197C5.79563 16.8291 4.5 13.9969 4.5 10.5V5.25H19.5V10.5Z"
        fill="#008070"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M19.5 15.75C18.075 15.75 16.6969 15.525 15.4125 15.1125C15.0187 14.9812 14.5687 15.0844 14.2969 15.3937L12.4875 17.6719C9.225 16.1156 6.62812 13.5187 5.07187 10.2562L7.35 8.44687C7.65937 8.175 7.7625 7.725 7.63125 7.33125C7.21875 6.04687 6.99375 4.66875 6.99375 3.24375C6.99375 2.83125 6.6625 2.5 6.25 2.5H2.75C2.3375 2.5 2 2.83125 2 3.24375C2 12.8687 9.80625 20.675 19.4312 20.675C19.8437 20.675 20.175 20.3375 20.175 19.925V16.5C20.25 16.0812 19.9125 15.75 19.5 15.75Z"
        fill="#008070"
      />
    </svg>
  );
}

const INFO_CARDS = [
  {
    icon: <ShieldIcon />,
    title: "Bảo hành chính hãng",
    description:
      "Chính sách bảo hành được áp dụng theo sản phẩm và thông tin đơn hàng trong hệ thống.",
  },
  {
    icon: <PhoneIcon />,
    title: "Nhân viên sẽ liên hệ",
    description:
      "Sau khi thanh toán thành công, nhân viên sẽ nhận đơn và liên hệ xác nhận thời gian giao hàng.",
  },
];

export default function PaymentInfoGrid() {
  return (
    <div className={styles.infoGrid}>
      {INFO_CARDS.map((card) => (
        <div key={card.title} className={styles.infoCard}>
          <div className={styles.infoIconWrapper}>{card.icon}</div>
          <div className={styles.infoContent}>
            <h3 className={styles.infoTitle}>{card.title}</h3>
            <p className={styles.infoDescription}>{card.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
