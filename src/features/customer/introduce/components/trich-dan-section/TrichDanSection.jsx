import styles from "../../styles/trich-dan-section/TrichDanSection.module.css";

export default function TrichDanSection() {
  return (
    <section className={styles.section}>
      <div className={styles.testimonialWrapper}>
        <div className={styles.quoteIcon}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M37 42C39.9174 42 42.7153 40.8411 44.7782 38.7782C46.8411 36.7153 48 33.9174 48 31C48 28.0826 46.8411 25.2847 44.7782 23.2218C42.7153 21.1589 39.9174 20 37 20C36.6827 20 36.3724 20.0213 36.0622 20.048C36.6074 15.2363 38.2443 10.6127 40.848 6.52978C40.9422 6.37836 40.9943 6.2045 40.9988 6.0262C41.0033 5.8479 40.9601 5.67163 40.8737 5.51563C40.7872 5.35964 40.6606 5.22959 40.507 5.13893C40.3534 5.04827 40.1784 5.00031 40 5H38C37.8643 4.99994 37.73 5.02749 37.6053 5.08097C37.4806 5.13446 37.3681 5.21276 37.2747 5.31111C32.1324 10.7209 26 19.5689 26 31C26.0035 33.9163 27.1636 36.7121 29.2257 38.7743C31.2879 40.8364 34.0837 41.9965 37 42ZM11 42C13.9174 42 16.7153 40.8411 18.7782 38.7782C20.8411 36.7153 22 33.9174 22 31C22 28.0826 20.8411 25.2847 18.7782 23.2218C16.7153 21.1589 13.9174 20 11 20C10.6827 20 10.3716 20.0213 10.0622 20.048C10.6074 15.2363 12.2443 10.6127 14.848 6.52978C14.9422 6.37836 14.9943 6.2045 14.9988 6.0262C15.0033 5.8479 14.9601 5.67163 14.8737 5.51563C14.7872 5.35964 14.6606 5.22959 14.507 5.13893C14.3534 5.04827 14.1784 5.00031 14 5H12C11.8643 4.99994 11.73 5.02749 11.6053 5.08097C11.4806 5.13446 11.3681 5.21276 11.2747 5.31111C6.13333 10.72 0 19.5689 0 31C0.0035285 33.9163 1.16359 36.7121 3.22572 38.7743C5.28786 40.8364 8.0837 41.9965 11 42Z"
              fill="#343538"
            />
          </svg>
        </div>
        <blockquote className={styles.quoteText}>
          Tôi không có ý định tạo ra thương hiệu robot hút bụi riêng.
          Nhưng khi thấy không có robot hút bụi nào trên thị trường đáp
          ứng được mong muốn của người dùng, tôi cảm thấy cần phải thử
          tạo ra sản phẩm mới. May mắn thay, tôi đã tìm được những
          người có cùng tầm nhìn, và tầm nhìn đó làm nên thương hiệu
          Roborock.
        </blockquote>
        <cite className={styles.attribution}>— Richard Chang, CEO &amp; Founder Roborock</cite>
      </div>
    </section>
  );
}
