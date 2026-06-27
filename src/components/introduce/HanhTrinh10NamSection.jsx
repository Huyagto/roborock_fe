"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./HanhTrinh10NamSection.module.css";

const MILESTONES = [
  {
    year: "2014",
    title: "Tháng 7 năm 2014",
    description:
      "Beijing Roborock Technology Co., Ltd. (Roborock) được thành lập vào năm 2014. Vào tháng 9 năm 2014, chúng tôi nhận được sự rót vốn từ Xiaomi và trở thành một thành phần của đại gia đình Xiaomi ecological chain.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/5e8012903c0ac17c26cdc43ceafbcde1bc369b63?width=1144",
    titleBold: false,
  },
  {
    year: "2016",
    title: "Tháng 9 năm 2016",
    description:
      "Sản phẩm Mi Home robotic thế hệ đầu tiên được mở bán và trở thành sản phẩm máy hút bụi robot bán chạy nhất Trung Quốc.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/5e8012903c0ac17c26cdc43ceafbcde1bc369b63?width=1144",
    titleBold: true,
  },
  {
    year: "2017",
    title: "Ngày 19 tháng 9 năm 2017",
    description:
      "Vào ngày 19 tháng 9 năm 2017, chúng tôi cho ra đời sản phẩm thứ 2, Máy hút bụi Robot Roborock và mang lại doanh thu 1,6 triệu sau 4 tiếng đồng hồ mở bán.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/5e8012903c0ac17c26cdc43ceafbcde1bc369b63?width=1144",
    titleBold: true,
  },
  {
    year: "2018",
    title: "Năm 2018",
    description:
      "Roborock có mặt tại thị trường nhiều nước lớn châu Âu như Vương Quốc Anh, Đức,...",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/1a5b30783a09f779d752285455729c45a8dc0f1a?width=1144",
    titleBold: true,
  },
  {
    year: "2019",
    title: "Năm 2019",
    description:
      "Roborock được bán tại Mỹ. Bên cạnh đó, công nghệ điều hướng laser khi quét và lau trên sản phẩm S6 của Roborock đoạt giải thiết kế kiệt xuất tại giải IF Design Award 2019 được tổ chức tại Đức.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/1a5b30783a09f779d752285455729c45a8dc0f1a?width=1144",
    titleBold: true,
  },
  {
    year: "2020",
    title: "Ngày 21 tháng 2 năm 2020",
    description: "Roborock phát hành cổ phiếu, mã số trái phiếu 688169.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/1a5b30783a09f779d752285455729c45a8dc0f1a?width=1144",
    titleBold: true,
  },
  {
    year: "2024",
    title: "Năm 2024",
    description:
      "Roborock tiếp tục mở rộng và phát triển mạnh mẽ trên toàn thế giới với hàng loạt sản phẩm đột phá, khẳng định vị thế dẫn đầu trong ngành robot làm sạch thông minh.",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/1a5b30783a09f779d752285455729c45a8dc0f1a?width=1144",
    titleBold: true,
  },
];

export default function HanhTrinh10NamSection() {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((i) => Math.max(0, i - 1));
  const next = () => setCurrent((i) => Math.min(MILESTONES.length - 1, i + 1));

  return (
    <section className={styles.section}>
      <div className={styles.topBar}>
        <h2 className={styles.sectionTitle}>Hành trình 10 năm phát triển</h2>
        <div className={styles.navButtons}>
          <button
            className={styles.navBtn}
            onClick={prev}
            disabled={current === 0}
            aria-label="Trang trước"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.8333 5.5L7.33331 11L12.8333 16.5" stroke="white" strokeWidth="1.375" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            className={styles.navBtn}
            onClick={next}
            disabled={current === MILESTONES.length - 1}
            aria-label="Trang sau"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.16669 5.5L14.6667 11L9.16669 16.5" stroke="white" strokeWidth="1.375" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.sliderOuter}>
        <div
          className={styles.sliderTrack}
          style={{ transform: `translateX(calc(-${current} * 100%))` }}
        >
          {MILESTONES.map((item) => (
            <div key={item.year} className={styles.milestoneCard}>
              <div className={styles.cardImageWrapper}>
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className={styles.cardImage}
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className={styles.cardContent}>
                <span className={styles.cardYear}>{item.year}</span>
                <h3 className={`${styles.cardTitle} ${item.titleBold ? styles.cardTitleBold : ""}`}>
                  {item.title}
                </h3>
                <p className={styles.cardDescription}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.timeline}>
        {MILESTONES.map((item, i) => (
          <button
            key={item.year}
            className={`${styles.timelineYear} ${i === current ? styles.timelineYearActive : ""}`}
            onClick={() => setCurrent(i)}
          >
            {item.year}
          </button>
        ))}
      </div>
    </section>
  );
}
