import Image from "next/image";
import Link from "next/link";
import styles from "./StoreNewsSection.module.css";

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip)">
      <path d="M5.333 0.667V3.406M10.667 0.667V3.406M14.5 6.333H1.5M6.933 14.667H9.067C11.027 14.667 12.007 14.667 12.756 14.285C13.414 13.95 13.95 13.414 14.285 12.756C14.667 12.007 14.667 11.027 14.667 9.067V7.933C14.667 5.973 14.667 4.993 14.285 4.244C13.95 3.586 13.414 3.05 12.756 2.715C12.007 2.333 11.027 2.333 9.067 2.333H6.933C4.973 2.333 3.993 2.333 3.244 2.715C2.586 3.05 2.05 3.586 1.715 4.244C1.333 4.993 1.333 5.973 1.333 7.933V9.067C1.333 11.027 1.333 12.007 1.715 12.756C2.05 13.414 2.586 13.95 3.244 14.285C3.993 14.667 4.973 14.667 6.933 14.667Z" stroke="#343538" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip">
        <rect width="16" height="16" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const articles = [
  {
    title: "Khai trương Roborock Authorized Store Thanh Hóa với nhiều ưu đãi hấp dẫn",
    date: "23/06/2026",
    badge: "Công nghệ",
    badgeColor: "#ea2005",
    excerpt:
      "Ngày 17/06, Roborock Authorized Store Thanh Hóa chính thức đi vào hoạt động tại trung tâm thành phố. Sự kiện đánh dấu bước tiến mới trong chiến lược mở rộng hệ thống cửa hàng của Roborock tại Việt Nam, đồng...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/3165bdc9be05fa5d35e17f1eeb25fac57491b970?width=822",
    href: "#",
  },
  {
    title: "Kinh nghiệm chọn mua robot hút bụi dưới 15 triệu đồng cho gia đình hiện đại",
    date: "20/06/2026",
    badge: "Tư vấn chọn mua",
    badgeColor: "#ea2005",
    excerpt:
      "Nếu muốn mua robot hút bụi lau nhà giá dưới 15 triệu đồng, bạn nên ưu tiên các model có lực hút mạnh, hệ thống chống rối hiệu quả, điều hướng LiDAR và dock sạc đa năng tự động. Đặc...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/538c3f96869bc329b64e39277191531937c406aa?width=822",
    href: "#",
  },
  {
    title: "Robot hút bụi Roborock nào dễ sử dụng cho người lớn tuổi?",
    date: "20/06/2026",
    badge: "Tư vấn chọn mua",
    badgeColor: "#ea2005",
    excerpt:
      "Nếu ưu tiên tiêu chí dễ dùng, ít phải thao tác và hạn chế bảo trì, Roborock Qrevo 2 Pro là lựa chọn phù hợp nhất cho người lớn tuổi. Trong khi đó, Qrevo S Pro phù hợp với người...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/e78ed9c02a4589498e7283741d96066df35fea17?width=822",
    href: "#",
  },
  {
    title: "So sánh Qrevo 2 Pro và Qrevo Curv 2 Pro: Đâu là lựa chọn đáng mua hơn?",
    date: "19/06/2026",
    badge: "Tư vấn chọn mua",
    badgeColor: "#ea2005",
    excerpt:
      "Roborock Qrevo 2 Pro và Qrevo Curv 2 Pro đều là robot hút bụi lau nhà thông minh với lực hút 25.000 Pa và hàng loạt tính năng tự động. Tuy nhiên, nếu ưu tiên hiệu năng trên giá thành,...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/cdf3a36eec653308709fc661b36ade9250f66b10?width=822",
    href: "#",
  },
];

export default function StoreNewsSection() {
  return (
    <section className={styles.newsSection}>
      <div className={styles.newsContainer}>
        <div className={styles.newsHeader}>
          <h2 className={styles.sectionTitle}>Tin Tức</h2>
          <Link href="#" className={styles.viewAllBtn}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16.5 11.0001V1.8334L14.0134 2.93856C13.4529 3.18768 13.1726 3.31224 12.889 3.3434C12.5779 3.37758 12.2633 3.33158 11.9751 3.20977C11.7122 3.0987 11.4794 2.8991 11.0136 2.49991C10.3953 1.96981 10.086 1.70476 9.74378 1.59126C9.36905 1.46698 8.96423 1.46698 8.58951 1.59126C8.24729 1.70476 7.93806 1.96981 7.31961 2.49991C6.85389 2.8991 6.62102 3.0987 6.35819 3.20977C6.06996 3.33158 5.75536 3.37758 5.44433 3.3434C5.1607 3.31224 4.88044 3.18768 4.31991 2.93856L1.83331 1.8334V14.3001C1.83331 16.3536 1.83331 17.3803 2.23295 18.1647C2.58449 18.8546 3.14542 19.4155 3.83535 19.7671C4.61969 20.1667 5.64645 20.1667 7.69998 20.1667H18.3333M16.5 11.0001H17.2333C18.2601 11.0001 18.7735 11.0001 19.1656 11.1999C19.5106 11.3756 19.7911 11.6561 19.9668 12.0011C20.1666 12.3932 20.1666 12.9066 20.1666 13.9334V18.3334C20.1666 19.346 19.3459 20.1667 18.3333 20.1667M16.5 11.0001V18.3334C16.5 19.346 17.3208 20.1667 18.3333 20.1667M6.41665 15.5834H11.9166M6.41665 8.25007H10.0833M6.41665 11.9167H11.9166" stroke="#343538" strokeWidth="1.375" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Xem tất cả
          </Link>
        </div>

        <div className={styles.articlesGrid}>
          {articles.map((article) => (
            <article key={article.title} className={styles.articleCard}>
              <div className={styles.articleMedia}>
                <Image
                  src={article.image}
                  alt={article.title}
                  width={411}
                  height={411}
                  className={styles.articleImage}
                />
                <span
                  className={styles.articleBadge}
                  style={{ background: article.badgeColor }}
                >
                  {article.badge}
                </span>
              </div>

              <div className={styles.articleContent}>
                <div className={styles.articleMeta}>
                  <CalendarIcon />
                  <time className={styles.articleDate}>{article.date}</time>
                </div>

                <h3 className={styles.articleTitle}>{article.title}</h3>
                <p className={styles.articleExcerpt}>{article.excerpt}</p>

                <Link href={article.href} className={styles.readMoreLink}>
                  Đọc thêm
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
