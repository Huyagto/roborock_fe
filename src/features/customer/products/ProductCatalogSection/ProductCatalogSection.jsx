import styles from "./ProductCatalogSection.module.css";

const SUBCOLLECTIONS = [
  { label: "Tất cả Robot hút bụi", count: 38, active: true },
  { label: "Saros Series", count: 6 },
  { label: "Qrevo Series", count: 16 },
  { label: "Q Series", count: 11 },
  { label: "S8 Series", count: 4 },
  { label: "Phụ kiện", count: 7 },
];

const VACUUM_SUBCOLLECTIONS = [
  { label: "Tất cả Máy hút bụi lau nhà", count: 12, active: true },
  { label: "F25 Series", count: 5 },
  { label: "Flexi Series", count: 3 },
  { label: "Dyad Series", count: 2 },
  { label: "H Series", count: 2 },
  { label: "Phụ kiện", count: 4 },
];

const PRODUCTS = [
  {
    name: "Roborock Saros 20 (Cấp xả nước tự động)",
    vendor: "Roborock Vietnam",
    price: "32.990.000₫",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/a0ef3de3a369b2726ad900f91835d8d2cfde130c?width=832",
    swatches: ["#000"],
  },
  {
    name: "Roborock Qrevo 2 Pro",
    vendor: "Roborock Vietnam",
    price: "17.990.000₫",
    badge: "New Arrival",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/381f440aad0963bd58edc87f65d9b4038c055846?width=832",
    swatches: ["#000"],
  },
  {
    name: "Roborock Q7 Pro Max+",
    vendor: "Roborock Vietnam",
    price: "7.990.000₫",
    badge: "Pro",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/caab7dd0b04564be05d418848ce20c61eb35c8fe?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock Q7 Pro Max",
    vendor: "Roborock Vietnam",
    price: "5.990.000₫",
    badge: "Pro",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/3888073476082b378493538c0bbc342a3d868bc9?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock Qrevo Edge 2",
    vendor: "Roborock Vietnam",
    price: "24.990.000₫",
    badge: "Best Seller",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock Qrevo S Pro",
    vendor: "Roborock Vietnam",
    price: "13.990.000₫",
    badge: "New Arrival",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/21aece0866d66cbaab9386daf1b6ffbf16e101e1?width=720",
    swatches: ["#000", "#FFF"],
  },
  {
    name: "Roborock Saros 20 Sonic",
    vendor: "Roborock Vietnam",
    price: "35.990.000₫",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/d2e03f3c7acfff215900dacb8f12b647d766d045?width=720",
    swatches: ["#000", "#FFF"],
  },
  {
    name: "Roborock Saros 20",
    vendor: "Roborock Vietnam",
    price: "32.990.000₫",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/9e5b3a8401ab1561c21acce4a3f77b261966ff51?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock Qrevo Curv 2 Flow",
    vendor: "Roborock Vietnam",
    price: "21.990.000₫",
    badge: "Best Seller",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=720",
    swatches: ["#FFF"],
  },
  {
    name: "Roborock Qrevo Curv 2 Pro",
    vendor: "Roborock Vietnam",
    price: "29.990.000₫",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/486a1bd468ddb200e8e2d3399bd63f512ca90bbc?width=832",
    swatches: ["#FFF"],
  },
  {
    name: "Roborock Qrevo C Pro",
    vendor: "Roborock Vietnam",
    price: "18.990.000₫",
    badge: "Best Seller",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/38bc89aedf36807163c57b14356ecb10a4dfb550?width=832",
    swatches: ["#000", "#FFF"],
  },
  {
    name: "Roborock Qrevo EdgeT",
    vendor: "Roborock Vietnam",
    price: "24.990.000₫",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/21aece0866d66cbaab9386daf1b6ffbf16e101e1?width=720",
    swatches: ["#FFF"],
  },
];

const VACUUM_PRODUCTS = [
  {
    name: "Roborock F25 ACE Combo",
    vendor: "Roborock Vietnam",
    price: "17.990.000đ",
    badge: "New Arrival",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/3888073476082b378493538c0bbc342a3d868bc9?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock F25 ACE",
    vendor: "Roborock Vietnam",
    price: "13.990.000đ",
    badge: "Flagship",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=720",
    swatches: ["#000", "#FFF"],
  },
  {
    name: "Roborock F25 RT",
    vendor: "Roborock Vietnam",
    price: "9.990.000đ",
    badge: "Pro",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/d2e03f3c7acfff215900dacb8f12b647d766d045?width=720",
    swatches: ["#000"],
  },
  {
    name: "Roborock Dyad Pro Combo",
    vendor: "Roborock Vietnam",
    price: "12.990.000đ",
    badge: "Best Seller",
    image: "https://api.builder.io/api/v1/image/assets/TEMP/9e5b3a8401ab1561c21acce4a3f77b261966ff51?width=720",
    swatches: ["#000"],
  },
];

const CATALOG_BY_SLUG = {
  "robot-hut-bui": {
    subcollections: SUBCOLLECTIONS,
    products: PRODUCTS,
  },
  "may-hut-bui-lau-nha": {
    subcollections: VACUUM_SUBCOLLECTIONS,
    products: VACUUM_PRODUCTS,
  },
};

const SEARCH_CATALOG = {
  subcollections: [
    { label: "T\u1ea5t c\u1ea3 k\u1ebft qu\u1ea3", count: PRODUCTS.length + VACUUM_PRODUCTS.length, active: true },
    { label: "Robot h\u00fat b\u1ee5i", count: PRODUCTS.length },
    { label: "M\u00e1y h\u00fat b\u1ee5i lau nh\u00e0", count: VACUUM_PRODUCTS.length },
  ],
  products: [...PRODUCTS, ...VACUUM_PRODUCTS],
};

function normalizeSearchText(value) {
  return value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function FilterIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1.5 15H4M4 15C4 16.6569 5.34315 18 7 18C8.65685 18 10 16.6569 10 15C10 13.3431 8.65685 12 7 12C5.34315 12 4 13.3431 4 15ZM18 7H20.5M18 7C18 8.65685 16.6569 10 15 10C13.3431 10 12 8.65685 12 7C12 5.34315 13.3431 4 15 4C16.6569 4 18 5.34315 18 7ZM13 15H20.5M1.5 7H9"
        stroke="#343538"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 4L6 8L10 4" stroke="#343538" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProductCatalogSection({ categorySlug, productSlug, searchQuery = "" } = {}) {
  const activeSlug = productSlug || categorySlug || "robot-hut-bui";
  const normalizedQuery = normalizeSearchText(searchQuery.trim());
  const baseCatalog = normalizedQuery ? SEARCH_CATALOG : CATALOG_BY_SLUG[activeSlug] || CATALOG_BY_SLUG["robot-hut-bui"];
  const filteredProducts = normalizedQuery
    ? baseCatalog.products.filter((product) =>
        normalizeSearchText(`${product.name} ${product.vendor} ${product.badge ?? ""}`).includes(normalizedQuery)
      )
    : baseCatalog.products;
  const catalog = {
    ...baseCatalog,
    products: filteredProducts,
  };

  return (
    <section className={styles.catalogSection} data-product-catalog>
      <div className={styles.collectionWrapper}>
        {/* Topbar */}
        <div className={styles.topbarContainer} data-product-catalog-bar>
          <div className={styles.topbarDivider} />
          <div className={styles.topbar}>
            <button className={styles.filterButton} type="button">
              <FilterIcon />
              <span className={styles.filterButtonLabel}>Hiện bộ lọc</span>
            </button>

            <nav className={styles.subcollectionNav} aria-label="Dòng sản phẩm">
              <ul className={styles.subcollectionList}>
                {catalog.subcollections.map((sub, i) => (
                  <li key={sub.label} className={styles.subcollectionItem}>
                    {i > 0 && <span className={styles.subcollectionDivider} aria-hidden="true" />}
                    <a
                      href="#product-grid"
                      className={`${styles.subcollectionLink}${sub.active ? ` ${styles.subcollectionLinkActive}` : ""}`}
                    >
                      {sub.label}
                      <sup className={styles.subcollectionCount}>{sub.count}</sup>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.sortWrapper}>
              <span className={styles.sortLabel}>Sắp xếp theo:</span>
              <button className={styles.sortButton} type="button">
                Bán chạy nhất
                <ChevronIcon />
              </button>
            </div>
          </div>
        </div>

        {normalizedQuery && (
          <div className={styles.searchSummary}>
            <p className={styles.searchEyebrow}>{"K\u1ebft qu\u1ea3 t\u00ecm ki\u1ebfm"}</p>
            <h2 className={styles.searchTitle}>
              {`${catalog.products.length} s\u1ea3n ph\u1ea9m ph\u00f9 h\u1ee3p v\u1edbi "${searchQuery.trim()}"`}
            </h2>
          </div>
        )}

        {/* Product grid */}
        <div className={styles.productGrid} id="product-grid" aria-label="Danh sách sản phẩm">
          {catalog.products.map((product) => (
            <article key={product.name} className={styles.productCard}>
              <div className={styles.cardMedia}>
                <div className={styles.cardImageWrapper}>
                  <img
                    className={styles.cardImage}
                    src={product.image}
                    alt={product.name}
                  />
                </div>
                {product.badge && (
                  <span className={styles.cardBadge}>{product.badge}</span>
                )}
              </div>

              <div className={styles.cardContent}>
                <div className={styles.cardTop}>
                  <p className={styles.cardVendor}>{product.vendor}</p>
                </div>
                <div className={styles.cardDetails}>
                  <h3 className={styles.cardName}>{product.name}</h3>
                  <span className={styles.cardPrice}>{product.price}</span>
                </div>
                <div className={styles.cardBottom}>
                  <ul className={styles.swatchList} aria-label="Màu sắc">
                    {product.swatches.map((color, idx) => (
                      <li key={color + idx} className={styles.swatchItem}>
                        <span
                          className={`${styles.swatch}${idx === 0 ? ` ${styles.swatchSelected}` : ""}`}
                          style={{ background: color }}
                          aria-label={color === "#000" ? "Đen" : "Trắng"}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination */}
        <nav className={styles.pagination} aria-label="Phân trang">
          <ul className={styles.pageList}>
            {[1, 2, 3, 4].map((page) => (
              <li key={page}>
                <a
                  href="#product-grid"
                  className={`${styles.pageLink}${page === 1 ? ` ${styles.pageLinkActive}` : ""}`}
                  aria-current={page === 1 ? "page" : undefined}
                >
                  {page}
                </a>
              </li>
            ))}
            <li>
              <a href="#product-grid" className={styles.pageNext}>
                Trang sau →
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </section>
  );
}
