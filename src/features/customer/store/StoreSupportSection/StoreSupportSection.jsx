import styles from "./StoreSupportSection.module.css";

export default function StoreSupportSection() {
  return (
    <section className={styles.supportSection}>
      <div className={styles.supportContainer}>
        <div className={styles.supportTable}>
          <div className={styles.tableHeader}>
            <div className={styles.headerCell}>TỔNG ĐÀI HỖ TRỢ</div>
            <div className={styles.headerCell}>LIÊN HỆ TRỰC TUYẾN</div>
            <div className={styles.headerCell}>BỘ SƯU TẬP</div>
          </div>

          <div className={styles.tableBody}>
            <div className={styles.tableRow}>
              <div className={styles.tableCell}>
                <ul className={styles.supportList}>
                  <li>
                    Mua hàng (TP.HCM):{" "}
                    <a href="tel:0973969627" className={styles.phoneLink}>
                      0973.969.627
                    </a>{" "}
                    (9h00 - 21h00)
                  </li>
                  <li>
                    Mua hàng (Hà Nội):{" "}
                    <a href="tel:0767786186" className={styles.phoneLink}>
                      0767.786.186
                    </a>{" "}
                    (9h00 - 21h00)
                  </li>
                  <li>
                    Chăm sóc khách hàng:{" "}
                    <a href="tel:1900633253" className={styles.phoneLink}>
                      1900.633253
                    </a>{" "}
                    (8h00 - 17h30)
                  </li>
                </ul>
                <div className={styles.seeMoreLinks}>
                  <span>Xem thêm:</span>
                  <a href="#" className={styles.internalLink}>
                    Roborock chính thức thâm nhập thị trường cửa hàng trải nghiệm đầu tiên tại Việt Nam
                  </a>
                </div>
              </div>

              <div className={styles.tableCell}>
                <ul className={styles.supportList}>
                  <li>
                    Zalo:{" "}
                    <a
                      href="https://zalo.me"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.externalLink}
                    >
                      Roborock Vietnam
                    </a>
                  </li>
                  <li>
                    Email:{" "}
                    <a
                      href="mailto:cskh@roborock.com.vn"
                      className={styles.externalLink}
                    >
                      cskh@roborock.com.vn
                    </a>
                  </li>
                </ul>
              </div>

              <div className={styles.tableCell}>
                <ul className={styles.supportList}>
                  <li>
                    Sản phẩm:{" "}
                    <a href="#" className={styles.externalLink}>
                      Roborock Products Catalog
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
