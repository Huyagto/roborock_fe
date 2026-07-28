"use client";

import Link from "next/link";
import Image from "next/image";
import { useCategories } from "@/features/catalog/logic/hooks/useProductData";

import styles from "../../styles/catalog/RobotHutBuiSection.module.css";

const CATEGORY_API_SLUGS = {
  "may-hut-bui-lau-nha": "may-hut-bui",
};

function getCategoryApiSlug(slug) {
  return CATEGORY_API_SLUGS[slug] || slug || "robot-hut-bui";
}

function formatCategoryTitle(slug) {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-label="Trang chủ">
      <path
        d="M17.9362 13.9686V10.4324C17.9362 9.14193 17.9362 8.49621 17.779 7.89907C17.6247 7.31417 17.3603 6.76405 17 6.27812C16.6314 5.78193 16.1276 5.37812 15.12 4.5724L14.76 4.28383C13.0609 2.92479 12.2114 2.24574 11.2695 1.98479C10.4387 1.75499 9.5612 1.75499 8.73045 1.98479C7.78759 2.24574 6.93902 2.92479 5.23997 4.28383L4.87997 4.5724C3.87235 5.37812 3.36854 5.78193 2.99997 6.27717C2.63958 6.76338 2.37518 7.31384 2.22092 7.89907C2.06378 8.49621 2.06378 9.14193 2.06378 10.4324V13.9686C2.06403 15.0208 2.48213 16.0298 3.22615 16.7738C3.97017 17.5179 4.9792 17.936 6.0314 17.9362C6.90759 17.9362 7.61902 17.2257 7.61902 16.3495V13.1743C7.61902 12.5428 7.86987 11.9372 8.31638 11.4907C8.7629 11.0442 9.3685 10.7934 9.99997 10.7934C10.6314 10.7934 11.237 11.0442 11.6836 11.4907C12.1301 11.9372 12.3809 12.5428 12.3809 13.1743V16.3495C12.3809 17.2257 13.0914 17.9362 13.9685 17.9362C15.0207 17.936 16.0298 17.5179 16.7738 16.7738C17.5178 16.0298 17.9359 15.0208 17.9362 13.9686Z"
        stroke="white"
        strokeWidth="1.42857"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BreadcrumbSeparator() {
  return (
    <span className={styles.breadcrumbSeparatorWrapper} aria-hidden="true">
      <span className={styles.breadcrumbSeparator} />
    </span>
  );
}

export default function RobotHutBuiSection({ collection, initialCategories = null } = {}) {
  const routeSlug = collection?.slug || "robot-hut-bui";
  const slug = getCategoryApiSlug(routeSlug);
  const fallbackTitle = formatCategoryTitle(routeSlug);
  const { data: fetchedCategories = [], status } = useCategories({}, { includeCounts: false }, initialCategories);
  const categories = initialCategories || fetchedCategories;
  const category = categories.find((item) => item.slug === slug);
  const image =
    category?.source?.heroImageUrl ||
    category?.source?.imageUrl ||
    "";
  const hero = {
    slug: routeSlug,
    title: category?.title || fallbackTitle,
    breadcrumbLabel: category?.title || fallbackTitle,
    heroImage: image,
    heroAlt: category?.source?.heroAlt || category?.title || fallbackTitle,
  };

  if (status !== "ready") return null;
  if (!image) return null;

  return (
    <section className={styles.section} id={hero.slug}>
      <div className={styles.banner}>
        <div className={styles.bannerMedia}>
          <Image className={styles.bannerImage} src={hero.heroImage} alt={hero.heroAlt} width={1920} height={640} sizes="100vw" priority />
        </div>
        <div className={styles.pageWidth}>
          <div className={styles.bannerContent}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <ol className={styles.breadcrumbList}>
                <li className={styles.breadcrumbItem}>
                  <Link href="/" className={styles.breadcrumbLink} aria-label="Trang chủ">
                    <HomeIcon />
                  </Link>
                </li>
                <li className={styles.breadcrumbItem}>
                  <BreadcrumbSeparator />
                  <a href="#bo-suu-tap" className={styles.breadcrumbLink}>
                    Bộ sưu tập
                  </a>
                </li>
                <li className={styles.breadcrumbItem}>
                  <BreadcrumbSeparator />
                  <span className={styles.breadcrumbCurrent}>{hero.breadcrumbLabel}</span>
                </li>
              </ol>
            </nav>
            <h1 className={styles.collectionTitle}>{hero.title}</h1>
          </div>
        </div>
      </div>
    </section>
  );
}
