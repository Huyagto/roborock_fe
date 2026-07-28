"use client";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import CatalogProductCard from "../../ui/catalog/CatalogProductCard";
import CatalogFilterDrawer from "../../ui/catalog/CatalogFilterDrawer";
import useProductCatalog from "../../logic/catalog/useProductCatalog";
import { SORT_OPTIONS } from "../../logic/catalog/catalogViewModel";
import styles from "../../styles/catalog/ProductCatalogSection.module.css";

function FilterIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2.25 4.5H15.75M4.5 9H13.5M6.75 13.5H11.25" stroke="#343538" strokeWidth="1.5" strokeLinecap="round" /><circle cx="6" cy="4.5" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" /><circle cx="12" cy="9" r="1.5" fill="white" stroke="#343538" strokeWidth="1.5" /></svg>;
}

function ChevronIcon({ open = false }) {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none" }}><path d="M2 4L6 8L10 4" stroke="#343538" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function CloseIcon() {
  return <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M5.5 5.5L16.5 16.5M16.5 5.5L5.5 16.5" stroke="#343538" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

export default function ProductCatalogSection(props = {}) {
  const catalog = useProductCatalog(props);
  const displayQuery = catalog.trimmedQuery || props.searchQuery;

  return (
    <>
      {catalog.isNavigating ? <AppRouteLoading variant="customer" fullscreen /> : null}
      <CatalogFilterDrawer {...catalog} ChevronIcon={ChevronIcon} CloseIcon={CloseIcon} />
      <section className={styles.catalogSection} data-product-catalog>
        <div className={styles.collectionWrapper}>
          <div className={styles.topbarContainer} data-product-catalog-bar>
            <div className={styles.topbarDivider} />
            <div className={styles.topbar}>
              <button className={styles.filterButton} type="button" onClick={() => catalog.setFilterOpen(true)}><FilterIcon /><span className={styles.filterButtonLabel}>Hiện bộ lọc</span></button>
              <nav className={styles.subcollectionNav} aria-label="Dòng sản phẩm">
                <ul className={styles.subcollectionList}>
                  {catalog.subcollections.map((sub, index) => (
                    <li key={sub.key} className={styles.subcollectionItem}>
                      {index > 0 ? <span className={styles.subcollectionDivider} aria-hidden="true" /> : null}
                      <button type="button" className={`${styles.subcollectionLink}${catalog.selectedGroup === sub.key ? ` ${styles.subcollectionLinkActive}` : ""}`} onClick={() => { catalog.setSelectedGroup(sub.key); catalog.setPageSelection({ signature: catalog.querySignature, page: 1 }); }}>
                        {sub.label}<sup className={styles.subcollectionCount}>{sub.count}</sup>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className={styles.sortWrapper}><span className={styles.sortLabel}>Sắp xếp theo:</span><button className={styles.sortButton} type="button" onClick={() => catalog.setFilterOpen(true)}>{SORT_OPTIONS.find((option) => option.value === catalog.sortValue)?.label || "Bán chạy nhất"}<ChevronIcon /></button></div>
            </div>
          </div>

          {catalog.trimmedQuery ? <div className={styles.searchSummary}><p className={styles.searchEyebrow}>Kết quả tìm kiếm</p><h2 className={styles.searchTitle}>{`${catalog.totalProducts} sản phẩm phù hợp với "${displayQuery}"`}</h2></div> : null}
          {catalog.loading ? <div className={styles.noResults}><h3>Đang tải sản phẩm</h3><p>Danh sách đang được lấy từ API.</p></div> : null}
          {catalog.error ? <div className={styles.noResults}><h3>Không tải được sản phẩm</h3><p>Vui lòng kiểm tra API sản phẩm.</p></div> : null}
          {!catalog.loading && !catalog.error && !catalog.filteredProducts.length ? <div className={styles.noResults}><h3>Chưa có sản phẩm phù hợp</h3><p>Hãy thử nới bộ lọc, chọn nhóm khác hoặc điều chỉnh khoảng giá.</p></div> : null}

          {catalog.paginatedProducts.length ? (
            <div className={styles.productGrid} id="product-grid" aria-label="Danh sách sản phẩm">
              {catalog.paginatedProducts.map((product) => {
                const cartId = String(product.id || product.slug || product.name);
                return <CatalogProductCard key={cartId} product={product} isRecentlyAdded={catalog.recentlyAddedId === cartId} onAddToCart={catalog.addProductToCart} onOpen={catalog.openProduct} />;
              })}
            </div>
          ) : null}

          {catalog.totalPages > 1 ? (
            <nav className={styles.pagination} aria-label="Phân trang">
              <ul className={styles.pageList}>
                {catalog.pageNumbers.map((pageNumber) => <li key={pageNumber}><a href="#product-grid" className={`${styles.pageLink}${pageNumber === catalog.currentPage ? ` ${styles.pageLinkActive}` : ""}`} aria-current={pageNumber === catalog.currentPage ? "page" : undefined} onClick={(event) => { event.preventDefault(); catalog.changePage(pageNumber); }}>{pageNumber}</a></li>)}
                {catalog.currentPage < catalog.totalPages ? <li><a href="#product-grid" className={styles.pageNext} onClick={(event) => { event.preventDefault(); catalog.changePage(catalog.currentPage + 1); }}>Trang sau →</a></li> : null}
              </ul>
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}
