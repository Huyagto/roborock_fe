import styles from "./AwardLogosSection.module.css";

const awardLogos = [
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/367bcd424101b3563790e80232ad48175b96bece?width=224",
    alt: "Newsweek Best of CES 2024",
    size: 112,
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/a7353d9c6579cb1e6466d2ed37bb7c1b497931b3?width=200",
    alt: "iF Design Award 2022",
    size: 100,
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/1c447d95e6900b797dbddff01f14d202d43f0091?width=200",
    alt: "TIME Best Inventions 2022",
    size: 100,
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/ee97b9a8286652da457372e957a250a47dffee84?width=200",
    alt: "Trusted Reviews Recommended",
    size: 100,
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/7677061844b8cb71a9c3d63eac5347f392b9e40b?width=200",
    alt: "Red Dot Winner 2022",
    size: 100,
  },
];

export default function AwardLogosSection() {
  return (
    <section className={styles.section}>
      <div className={styles.logoList}>
        <div className={styles.marqueeTrack}>
          {[...awardLogos, ...awardLogos].map((logo, index) => (
            <div key={index} className={styles.logoItem}>
              <img
                src={logo.src}
                alt={logo.alt}
                width={logo.size}
                height={logo.size}
                className={styles.logoImage}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
