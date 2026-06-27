import styles from "./ReadMoreSection.module.css";

const CONTENT_BY_SLUG = {
  "robot-hut-bui": {
    mainTitle: "Robot hút bụi Roborock – Sạch sâu, tiện lợi, điều khiển thông minh",
    intro:
      "Robot hút bụi Roborock đã ra đời như một giải pháp toàn diện, giúp người dùng giải phóng đôi tay khỏi công việc vệ sinh nhà cửa thường nhật, đồng thời vẫn đảm bảo không gian sống luôn sạch sẽ, tinh tươm, mang lại cảm giác thoải mái và thư giãn cho mọi thành viên trong gia đình. Dưới đây là từ a đến z các thông tin quan trọng xoay quanh robot hút bụi Roborock mà người tiêu dùng cần biết.",
    sectionHeading:
      "Robot hút bụi là gì? Vì sao nên sử dụng robot hút bụi cho gia đình bạn?",
    paragraphs: [
      "Robot hút bụi là thiết bị gia dụng thông minh có khả năng tự động thực hiện các công việc vệ sinh như hút bụi, lau nhà và làm sạch sàn mà không cần sự can thiệp trực tiếp của con người. Thiết bị này thường có thiết kế hình tròn hoặc vuông, nhỏ gọn, có khả năng di chuyển linh hoạt trong không gian sống, dễ dàng len lỏi vào các ngóc ngách mà chổi hoặc máy hút bụi thông thường khó tiếp cận được.",
      "Việc sử dụng robot hút bụi trong gia đình không chỉ đơn thuần là giải pháp để tiết kiệm thời gian và công sức mà còn là cách để nâng cao chất lượng cuộc sống. Bởi robot hút bụi có thể hoạt động độc lập, theo lịch trình cài đặt sẵn, kể cả khi gia chủ không có mặt ở nhà. Điều này đặc biệt hữu ích với những người có công việc bận rộn, thường xuyên phải di chuyển, hoặc các gia đình có người lớn tuổi, người gặp khó khăn trong việc vận động.",
      "Ngoài ra, việc duy trì nền nhà luôn sạch sẽ còn góp phần cải thiện chất lượng không khí trong nhà, giảm dị ứng và bảo vệ sức khỏe cả gia đình.",
    ],
    image: {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/e76bca03f3801a9cd78261526714bbbe54774536?width=1572",
      alt: "Gia đình sử dụng robot hút bụi Roborock trong phòng ngủ",
    },
  },
  "may-hut-bui-lau-nha": {
    mainTitle:
      "Máy hút bụi Roborock – Giải pháp làm sạch thông minh cho ngôi nhà hiện đại",
    intro:
      "Máy hút bụi đã liên tục khẳng định vị thế và trở thành phần không thể thiếu trong cuộc sống của nhiều gia đình. Không chỉ giúp việc dọn dẹp trở nên nhanh chóng, nhẹ nhàng hơn, máy còn bảo vệ sức khỏe và nâng cao chất lượng sống cho mọi thành viên, nhất là người già và trẻ nhỏ. Dưới đây là thông tin chi tiết về món đồ gia dụng hữu ích này.",
    sectionHeading: "Máy hút bụi là gì? Lợi ích của máy hút bụi trong gia đình?",
    paragraphs: [
      "Máy hút bụi là thiết bị gia dụng được thiết kế để loại bỏ bụi bẩn, rác nhỏ và các hạt li ti khỏi sàn nhà, thảm, rèm cửa, sofa và nhiều bề mặt khác. Máy hoạt động dựa trên nguyên lý tạo lực hút nhờ động cơ quay mạnh, kết hợp với bộ lọc và túi chứa bụi hoặc ngăn chứa bụi.",
      "Lợi ích nổi bật của máy hút bụi trong gia đình gồm:",
    ],
    bulletPoints: [
      {
        label: "Tiết kiệm thời gian, công sức:",
        text: " So với việc quét dọn thủ công, máy hút bụi giúp làm sạch nhanh chóng, hiệu quả, đặc biệt ở các vị trí khó tiếp cận.",
      },
      {
        label: "Làm sạch sâu:",
        text: " Nhờ công suất mạnh, máy có thể hút bụi mịn, phấn hoa, lông thú – những tác nhân gây dị ứng thường khó xử lý bằng phương pháp truyền thống.",
      },
      {
        label: "Cải thiện chất lượng không khí:",
        text: " Một số dòng máy cao cấp được trang bị bộ lọc HEPA giúp lọc sạch bụi mịn PM2.5, mang lại bầu không khí trong lành.",
      },
      {
        label: "Đa năng, tiện dụng:",
        text: " Tích hợp nhiều chức năng như hút – lau cùng lúc, hút sàn – hút nội thất – hút ô tô để phục vụ nhiều nhu cầu sử dụng khác nhau.",
      },
    ],
    image: {
      src: "https://api.builder.io/api/v1/image/assets/TEMP/72922842bfaffa0d580b8b6e2e3b27fa8a496876?width=1572",
      alt: "Sử dụng máy hút bụi lau nhà Roborock trong không gian sống hiện đại",
    },
  },
};

const DEFAULT_SLUG = "robot-hut-bui";

export default function ReadMoreSection({ slug } = {}) {
  const content = CONTENT_BY_SLUG[slug] ?? CONTENT_BY_SLUG[DEFAULT_SLUG];

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.contentArea}>
            <h1 className={styles.mainTitle}>{content.mainTitle}</h1>

            <p className={styles.introParagraph}>{content.intro}</p>

            <h2 className={styles.sectionHeading}>{content.sectionHeading}</h2>

            {content.paragraphs.map((text, i) => (
              <p key={i} className={styles.bodyParagraph}>
                {text}
              </p>
            ))}

            {content.bulletPoints && (
              <ul className={styles.bulletList}>
                {content.bulletPoints.map(({ label, text }, i) => (
                  <li key={i} className={styles.bulletItem}>
                    <em>{label}</em>
                    {text}
                  </li>
                ))}
              </ul>
            )}

            <img
              src={content.image.src}
              alt={content.image.alt}
              className={styles.featuredImage}
            />
          </div>

          <a href="#" className={styles.readMoreLink}>
            Xem thêm
          </a>
        </div>
      </div>
    </section>
  );
}
