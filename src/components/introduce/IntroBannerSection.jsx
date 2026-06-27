import Image from "next/image";
import styles from "./IntroBannerSection.module.css";

export default function IntroBannerSection() {
  return (
    <section className={styles.bannerSection}>
      <Image
        src="https://api.builder.io/api/v1/image/assets/TEMP/0ddf33dac5b763555850d623d51ac2b97a665dae?width=3840"
        alt="Giới Thiệu Roborock"
        fill
        priority
        className={styles.bannerImage}
      />
      <div className={styles.pageWidth}>
        <div className={styles.bannerBox}>
          <h1 className={styles.bannerTitle}>Giới Thiệu</h1>
        </div>
      </div>
    </section>
  );
}
