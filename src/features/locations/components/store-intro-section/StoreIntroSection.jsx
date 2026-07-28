import Image from "next/image";
import styles from "../../styles/store-intro-section/StoreIntroSection.module.css";

const features = [
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/12ecad30e62bdf9a3ded2913bdf5f4cba75ef66b?width=80",
    title: "Cửa hàng chính hãng",
    desc: "Không gian trải nghiệm các công nghệ hiện đại và mua sắm chính hãng.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/c38bf351bf6d09780b132aa59ed3f8ba5d24ddb5?width=80",
    title: "Trung tâm bảo hành",
    desc: "Bảo hành chính hãng từ Roborock với quy trình rõ ràng và minh bạch.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/812712fb1d23e991589ef5e2b6e0a2ee50e41c08?width=80",
    title: "Giao hàng miễn phí",
    desc: "Hỗ trợ giao hàng tận nơi và miễn phí trong phạm vi bán kính lên đến 20km.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/d3497026c4cd1dfdd2faaa4dd7f47daab71f4785?width=80",
    title: "Thanh toán tiện lợi",
    desc: "Đa dạng hình thức thanh toán: tiền mặt, thẻ ngân hàng, ví điện tử… an toàn, tiện lợi.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/05aa7352bbedd4ea582f44bee1923a27e18af10c?width=80",
    title: "Tư vấn tận tâm",
    desc: "Đội ngũ tư vấn chuyên nghiệp, sẵn sàng giải đáp mọi nhu cầu mua sắm của bạn.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/df8f33cb0bbe6259964ea2b61bef971a52dd1868?width=80",
    title: "Sản phẩm đa dạng",
    desc: "Danh mục sản phẩm phong phú, phù hợp mọi nhu cầu và ngân sách người dùng.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/272c040040438ca5ad61d92f8d28e7e284cdaf8e?width=80",
    title: "Chính sách trả góp",
    desc: "Mua sắm dễ dàng hơn với các chính sách trả góp từ các đơn vị tài chính hàng đầu.",
  },
  {
    icon: "https://api.builder.io/api/v1/image/assets/TEMP/78b6c1619fa6fbeeceb67e82e942f7fa73eff516?width=80",
    title: "Chính sách đổi trả/bảo hành",
    desc: "Đổi trả linh hoạt, bảo hành minh bạch, luôn đặt quyền lợi khách hàng lên hàng đầu.",
    link: { label: "Xem thêm", href: "#" },
  },
];

export default function StoreIntroSection() {
  return (
    <section className={styles.introSection}>
      <div className={styles.introCard}>
        <h2 className={styles.sectionTitle}>Cửa Hàng Trải Nghiệm Roborock</h2>

        <div className={styles.introBody}>
          <div className={styles.storeImageWrapper}>
            <Image
              src="https://api.builder.io/api/v1/image/assets/TEMP/f20b434981359af19453a1c2f2df4649d724257c?width=867"
              alt="Roborock Flagship Store"
              width={433}
              height={433}
              className={styles.storeImage}
            />
          </div>

          <div className={styles.introContent}>
            <p className={styles.introDesc}>
              Chuỗi 10+ cửa hàng trải nghiệm Roborock uy tín tại Việt Nam,
              cùng hệ thống bảo hành chính hãng trên toàn quốc. Chúng tôi cam
              kết mang đến sản phẩm chất lượng, dịch vụ tận tâm và trải nghiệm
              mua sắm hàng đầu cho Quý Khách.
            </p>

            <div className={styles.featuresGrid}>
              {features.map((feature) => (
                <div key={feature.title} className={styles.featureItem}>
                  <Image
                    src={feature.icon}
                    alt={feature.title}
                    width={40}
                    height={40}
                    className={styles.featureIcon}
                  />
                  <div className={styles.featureText}>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                    <p className={styles.featureDesc}>{feature.desc}</p>
                    {feature.link && (
                      <a href={feature.link.href} className={styles.featureLink}>
                        {feature.link.label}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
