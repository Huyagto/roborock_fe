"use client";

import Image from "next/image";
import { useSection } from "@/features/customer/api/customerData";
import styles from "./KhamPhaRoborockSection.module.css";

export default function KhamPhaRoborockSection() {
  const { data: section, status } = useSection("introduce.kham-pha-roborock");
  const image = section?.imageUrl || section?.desktopImageUrl || section?.heroImageUrl || "";
  const secondaryImage = section?.posterUrl || section?.mobileImageUrl || image;

  if (status === "ready" && (!section || !image)) return null;
  if (!section || !image) return null;

  return (
    <section className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.mediaCol}>
          <div className={styles.imagePrimary}>
            <Image
              src={image}
              alt={section.title || "Roborock"}
              width={594}
              height={594}
              className={styles.imgPrimary}
            />
          </div>
          <div className={styles.imageSecondary}>
            <Image
              src={secondaryImage}
              alt={section.subtitle || section.title || "Roborock"}
              width={365}
              height={365}
              className={styles.imgSecondary}
            />
          </div>
        </div>

        <div className={styles.contentCol}>
          <h2 className={styles.heading}>
            <span className={styles.headingPlain}>Khám phá </span>
            <span className={styles.headingAccent}>
              <svg
                className={styles.accentUnderline}
                width="277"
                height="32"
                viewBox="0 0 277 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <g clipPath="url(#clip0_khampha)">
                  <path
                    d="M4.78967 28.0093C4.78967 28.0093 70.2479 -9.25004 61.0678 9.04694C51.8877 27.3439 49.0458 34.5137 87.8098 13.7044C111.359 1.0628 83.8185 26.6786 125.329 24.0172C151.048 22.3681 197.232 0.294995 272.21 10.7103"
                    stroke="#EA0029"
                    strokeWidth="7.18596"
                    strokeLinecap="round"
                  />
                </g>
                <defs>
                  <clipPath id="clip0_khampha">
                    <rect width="277" height="31.9998" fill="white" />
                  </clipPath>
                </defs>
              </svg>
              Roborock
            </span>
          </h2>

          <div className={styles.body}>
            <p className={styles.paragraph}>
              Thành lập vào tháng 7 năm 2014,{" "}
              <a
                href="https://roborock.com"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.brandLink}
              >
                Roborock
              </a>{" "}
              tập trung vào nghiên cứu, phát triển, sản xuất các sản phẩm robot hút bụi và máy hút
              bụi lau nhà, nhằm nâng cao chất lượng cuộc sống.
            </p>
            <p className={styles.paragraph}>
              Đón đầu xu hướng làm sạch thông minh và hiệu quả, với hơn 15 triệu sản phẩm được bán
              ra trên 170 quốc gia, Roborock hiện đã được Euromonitor chứng nhận là thương hiệu
              robot hút bụi &ldquo;bán chạy nhất trên toàn cầu&rdquo;.
            </p>
            <p className={styles.paragraph}>
              Tại Việt Nam, CÔNG TY TNHH THIẾT BỊ THÔNG MINH O-TECH VIỆT NAM là nhà phân phối độc
              quyền của thương hiệu Roborock.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
