import { SORT_OPTIONS } from "../../logic/catalog/catalogViewModel";
import styles from "../../styles/catalog/ProductCatalogSection.module.css";

export default function CatalogFilterDrawer({ appliedPrice, ChevronIcon, CloseIcon, filteredProducts, filterOpen, inStockOnly, priceRange, querySignature, selectedVariant, setAppliedPrice, setFilterOpen, setInStockOnly, setPageSelection, setPriceRange, setSelectedVariant, setSortValue, sortValue, variantOptions }) {
  return filterOpen ? (
        <div className={styles.filterOverlay} role="presentation" onClick={() => setFilterOpen(false)}>
          <aside
            className={styles.filterDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Bộ lọc sản phẩm"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.filterHeader}>
              <h2 className={styles.filterTitle}>Bộ lọc</h2>
              <button type="button" className={styles.filterCloseButton} aria-label="Đóng bộ lọc" onClick={() => setFilterOpen(false)}>
                <CloseIcon />
              </button>
            </div>

            <div className={styles.filterBody}>
              <section className={styles.filterSection}>
                <label className={styles.filterControlLabel} htmlFor="catalog-sort-select">
                  Sắp xếp theo
                </label>
                <div className={styles.filterSelectWrap}>
                  <select
                    id="catalog-sort-select"
                    className={styles.filterSelect}
                    value={sortValue}
                    onChange={(event) => {
                      setSortValue(event.target.value);
                      setPageSelection({ signature: querySignature, page: 1 });
                    }}
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className={styles.filterSelectIcon}>
                    <ChevronIcon />
                  </span>
                </div>
              </section>

              <section className={styles.filterInlineSection}>
                <span className={styles.filterInlineLabel}>Còn hàng</span>
                <button
                  type="button"
                  className={`${styles.toggleButton}${inStockOnly ? ` ${styles.toggleButtonActive}` : ""}`}
                  aria-label="Chỉ hiển thị sản phẩm còn hàng"
                  aria-pressed={inStockOnly}
                  onClick={() => {
                    setInStockOnly((currentValue) => !currentValue);
                    setPageSelection({ signature: querySignature, page: 1 });
                  }}
                >
                  <span className={styles.toggleThumb} />
                </button>
              </section>

              <section className={styles.filterSection}>
                <div className={styles.filterSectionHeading}>
                  <span>Khoảng giá</span>
                </div>
                <div className={styles.rangeInputs}>
                  <label className={styles.priceInputWrap}>
                    <span>₫</span>
                    <input
                      type="number"
                      value={priceRange.min}
                      min={0}
                      max={priceRange.max}
                      onChange={(event) =>
                        setPriceRange((currentRange) => ({
                          ...currentRange,
                          min: Math.min(Number(event.target.value) || 0, currentRange.max),
                        }))
                      }
                    />
                  </label>
                  <span className={styles.rangeDivider}>đến</span>
                  <label className={styles.priceInputWrap}>
                    <span>₫</span>
                    <input
                      type="number"
                      value={priceRange.max}
                      min={priceRange.min}
                      onChange={(event) =>
                        setPriceRange((currentRange) => ({
                          ...currentRange,
                          max: Math.max(Number(event.target.value) || 0, currentRange.min),
                        }))
                      }
                    />
                  </label>
                </div>
              </section>

              {variantOptions.length ? (
                <section className={styles.filterSection}>
                  <div className={styles.filterSectionHeading}>
                    <span>Phiên bản</span>
                  </div>
                  <div className={styles.chipGroup}>
                    <button
                      type="button"
                      className={`${styles.filterChip}${selectedVariant === "all" ? ` ${styles.filterChipActive}` : ""}`}
                      onClick={() => {
                        setSelectedVariant("all");
                        setPageSelection({ signature: querySignature, page: 1 });
                      }}
                    >
                      Tất cả
                    </button>
                    {variantOptions.map((variant) => (
                      <button
                        key={variant}
                        type="button"
                        className={`${styles.filterChip}${selectedVariant === variant ? ` ${styles.filterChipActive}` : ""}`}
                        onClick={() => {
                          setSelectedVariant(variant);
                          setPageSelection({ signature: querySignature, page: 1 });
                        }}
                      >
                        {variant}
                      </button>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <div className={styles.filterFooter}>
              <button
                type="button"
                className={styles.filterResetButton}
                onClick={() => {
                  setSelectedVariant("all");
                  setSortValue("featured");
                  setInStockOnly(false);
                  setPriceRange(appliedPrice);
                  setPageSelection({ signature: querySignature, page: 1 });
                }}
              >
                Đặt lại
              </button>
              <button
                type="button"
                className={styles.filterApplyButton}
                onClick={() => {
                  setAppliedPrice(priceRange);
                  setPageSelection({ signature: querySignature, page: 1 });
                  setFilterOpen(false);
                }}
              >
                Xem kết quả ({filteredProducts.length})
              </button>
            </div>
          </aside>
        </div>
      ) : null;
}
