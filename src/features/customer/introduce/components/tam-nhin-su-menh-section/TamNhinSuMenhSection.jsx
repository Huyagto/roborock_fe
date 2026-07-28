import styles from "../../styles/tam-nhin-su-menh-section/TamNhinSuMenhSection.module.css";

export default function TamNhinSuMenhSection() {
  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <h2 className={styles.sectionTitle}>Tầm nhìn</h2>
        <div className={styles.textBlock}>
          <p className={styles.quote}>
            &ldquo;Cải thiện chất lượng cuộc sống bằng những sản phẩm khác biệt&rdquo;
          </p>
          <p className={styles.description}>
            Chúng tôi trao cho mọi người quyền có cuộc sống tốt hơn bằng cách tạo ra các sản phẩm
            thể hiện sự đổi mới và xuất sắc về mặt kỹ thuật.
          </p>
        </div>

        <h2 className={styles.sectionTitle}>Sứ mệnh</h2>
        <div className={styles.textBlock}>
          <p className={styles.quote}>
            &ldquo;Trở thành công ty sáng tạo nhất thế giới&rdquo;
          </p>
          <p className={styles.description}>
            Chúng tôi muốn được biết đến là công ty công nghệ giúp cải thiện cuộc sống hàng ngày
            của mọi người thông qua sự đổi mới, kỹ thuật cao và thiết kế vượt trội.
          </p>
        </div>
      </div>
    </section>
  );
}
