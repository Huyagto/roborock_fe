import {
  BadgePercent,
  Bell,
  FileText,
  Package,
  PackageCheck,
  Printer,
  ReceiptText,
  Search,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import {
  POS_PRODUCT_PAGE_SIZE,
  POS_PROMOTION_PRESETS,
  getProductBasePrice,
  getProductSalePrice,
  getPromotionLabel,
  money,
  moneyInput,
} from "@/features/workbench/utils/workbenchShared";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function PosCheckoutSection(props) {
  const [isProductDetailOpen, setIsProductDetailOpen] = useState(false);
  const {
    posInventoryRows,
    filteredPosInventory,
    unreadNotificationsCount,
    posSearch,
    setPosSearch,
    setPosPage,
    posCategory,
    setPosCategory,
    posCategories,
    pagedPosInventory,
    selectedProductId,
    setSelectedProductId,
    addProductToCart,
    loading,
    PaginationControls,
    safePosPage,
    posTotalPages,
    selectedProductRow,
    requestWarehouseForPosProduct,
    posCart,
    setActiveId,
    selectedCustomerId,
    setSelectedCustomerId,
    customers,
    getCustomerLabel,
    selectedCustomer,
    getCustomerContact,
    promoInput,
    setPromoInput,
    applyPromoCode,
    promoCode,
    setPromoCode,
    appliedPromotion,
    updateCartQuantity,
    posSaleForm,
    setPosSaleForm,
    cashReceived,
    updateCashReceived,
    cashChange,
    cashShortage,
    posCartSubtotal,
    promoDiscount,
    posCartTotal,
    submitPosSale,
    myPosOrders,
    lastInvoiceOrderId,
    selectedOrder,
    printInvoice,
    exportInvoice,
  } = props;

  useEffect(() => {
    if (!isProductDetailOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape") setIsProductDetailOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isProductDetailOpen]);

  return (
    <section className={styles.posWorkbench}>
      <section className={styles.posLayout}>
        <section className={`${styles.panel} ${styles.posCatalog}`}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Phần mềm bán hàng (POS)</h2>
              <p>Tìm kiếm sản phẩm, xem chi tiết, kiểm tra tồn kho chi nhánh và tạo đơn bán tại quầy.</p>
            </div>
          </div>

          <div className={styles.posInfoBar}>
            <div className={styles.posInfoChip}><Package size={14} strokeWidth={2} /> Có thể bán: {posInventoryRows.reduce((sum, row) => sum + Number(row.sellableQuantity || 0), 0)}</div>
            <div className={styles.posInfoChip}><ShoppingBag size={14} strokeWidth={2} /> SKU hiển thị: {filteredPosInventory.length}</div>
            <div className={styles.posInfoChip}><Bell size={14} strokeWidth={2} /> Chưa đọc: {unreadNotificationsCount}</div>
          </div>

          <div className={styles.posToolbar}>
            <div className={styles.posSearchBox}>
              <Search size={17} strokeWidth={2} />
              <input
                value={posSearch}
                onChange={(event) => {
                  setPosSearch(event.target.value);
                  setPosPage(1);
                }}
                placeholder="Tìm sản phẩm theo tên, SKU hoặc chương trình khuyến mại"
              />
            </div>
            <div className={styles.posCategoryTabs}>
              <button
                type="button"
                className={posCategory === "all" ? styles.posCategoryActive : ""}
                onClick={() => {
                  setPosCategory("all");
                  setPosPage(1);
                }}
              >
                Tất cả ({posInventoryRows.length})
              </button>
              {posCategories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  className={posCategory === category.name ? styles.posCategoryActive : ""}
                  onClick={() => {
                    setPosCategory(category.name);
                    setPosPage(1);
                  }}
                >
                  {category.name} ({category.count})
                </button>
              ))}
            </div>
          </div>

          <div className={styles.productGrid}>
            {pagedPosInventory.map((row) => {
              const product = row.product;
              const imageSrc = product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url;
              const isOutOfStock = Number(row.sellableQuantity || 0) <= 0;
              const salePrice = getProductSalePrice(product);
              const basePrice = getProductBasePrice(product);
              const promoLabel = getPromotionLabel(product);

              return (
                <article
                  key={row.id}
                  className={`${styles.productTile} ${isOutOfStock ? styles.productTileDisabled : ""} ${String(selectedProductId) === String(row.id) ? styles.productTileSelected : ""}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProductId(String(row.id))}
                >
                  <span className={styles.productMedia}>
                    {imageSrc ? <Image src={imageSrc} alt={product.name} width={180} height={180} sizes="180px" /> : <span className={styles.productImageFallback}>{product.name}</span>}
                    {isOutOfStock ? <em>HẾT HÀNG</em> : null}
                  </span>
                  <span className={styles.productSku}>{product.sku}</span>
                  <strong>{product.name}</strong>
                  {promoLabel ? <span className={styles.productPromoLabel}>{promoLabel}</span> : null}
                  <span className={styles.productFooter}>
                    <b>{money(salePrice)} đ</b>
                    <small>Có thể bán: {row.sellableQuantity}</small>
                  </span>
                  <div className={styles.productMetaRow}>
                    {basePrice > salePrice ? <span className={styles.strikePrice}>{money(basePrice)} đ</span> : <span>{row.warehouses.length} kho</span>}
                    <ViewDetailsButton
                      className={styles.secondaryActionButton}
                      label={`Xem chi tiết sản phẩm ${product.name}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedProductId(String(row.id));
                        setIsProductDetailOpen(true);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className={styles.productRequestButton}
                    onClick={(event) => {
                      event.stopPropagation();
                      addProductToCart(row);
                    }}
                    disabled={loading || isOutOfStock}
                  >
                    Thêm vào đơn
                  </button>
                </article>
              );
            })}
            {!filteredPosInventory.length ? <div className={styles.emptyBox}>Không có sản phẩm phù hợp trong tồn kho chi nhánh.</div> : null}
          </div>

          <PaginationControls
            page={safePosPage}
            totalPages={posTotalPages}
            totalItems={filteredPosInventory.length}
            pageSize={POS_PRODUCT_PAGE_SIZE}
            onPageChange={setPosPage}
          />

          {isProductDetailOpen && selectedProductRow ? (
            <div className={styles.auditLogModalOverlay} onClick={() => setIsProductDetailOpen(false)} role="presentation">
              <section
                className={`${styles.auditLogModal} ${styles.productInspector}`}
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="pos-product-detail-title"
              >
              <div className={styles.panelHeader}>
                <div>
                  <h2 id="pos-product-detail-title">Chi tiết sản phẩm</h2>
                  <p>Giá bán, khuyến mại và tồn kho tại chi nhánh hiện tại.</p>
                </div>
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => requestWarehouseForPosProduct(selectedProductRow)} disabled={loading || Number(selectedProductRow.sellableQuantity || 0) <= 0}>
                    <PackageCheck size={14} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
                    onClick={() => setIsProductDetailOpen(false)}
                    aria-label="Đóng chi tiết sản phẩm"
                    autoFocus
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className={styles.productInspectorGrid}>
                <div className={styles.productInspectorVisual}>
                  {(selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url)
                    ? <Image src={selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url} alt={selectedProductRow.product.name} width={480} height={480} sizes="(max-width: 768px) 100vw, 480px" />
                    : <span>{selectedProductRow.product.name}</span>}
                </div>
                <div className={styles.productInspectorContent}>
                  <strong>{selectedProductRow.product.name}</strong>
                  <span>{selectedProductRow.product.sku}</span>
                  <div className={styles.productInspectorMeta}>
                    <div><span>Giá bán</span><b>{money(getProductSalePrice(selectedProductRow.product))} đ</b></div>
                    <div><span>Giá niêm yết</span><b>{money(getProductBasePrice(selectedProductRow.product))} đ</b></div>
                    <div><span>Tồn vật lý</span><b>{selectedProductRow.availableQuantity}</b></div>
                    <div><span>Đang giữ</span><b>{selectedProductRow.reservedQuantity}</b></div>
                    <div><span>Có thể bán</span><b>{selectedProductRow.sellableQuantity}</b></div>
                    <div><span>Kho đang giữ</span><b>{selectedProductRow.warehouses.join(", ")}</b></div>
                  </div>
                  <p>{getPromotionLabel(selectedProductRow.product) || "Sản phẩm hiện chưa có chương trình khuyến mại riêng trong dữ liệu."}</p>
                  <div className={styles.inlineActions}>
                    <button type="button" onClick={() => addProductToCart(selectedProductRow)} disabled={loading || Number(selectedProductRow.sellableQuantity || 0) <= 0}>
                      <ShoppingBag size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
              </section>
            </div>
          ) : null}
        </section>

        <aside className={`${styles.panel} ${styles.posCartPanel}`}>
          <div className={styles.posCartHeader}>
            <span>{posCart.length}</span>
            <h2>GIỎ HÀNG THANH TOÁN</h2>
          </div>

          <div className={styles.checkoutBox}>
            <div className={styles.customerPicker}>
              <div className={styles.customerPickerHeader}>
                <span>KHÁCH HÀNG CỦA ĐƠN</span>
                <button type="button" className={styles.secondaryActionButton} onClick={() => setActiveId("customers")}>
                  <UserCheck size={14} strokeWidth={2} />
                </button>
              </div>
              <select value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)}>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
                ))}
              </select>
              <small>{selectedCustomer ? getCustomerContact(selectedCustomer) : "Chưa gắn khách hàng cho đơn này."}</small>
            </div>

            <div className={styles.promoBox}>
              <span>MÃ GIẢM GIÁ</span>
              <div className={styles.promoInputRow}>
                <input value={promoInput} onChange={(event) => setPromoInput(event.target.value.toUpperCase())} placeholder="Nhập mã: POS10 / MEMBER5 / SAVE50" />
                <button type="button" className={styles.secondaryActionButton} onClick={applyPromoCode}>
                  <BadgePercent size={14} strokeWidth={2} />
                </button>
              </div>
              <div className={styles.promoChipRow}>
                {Object.values(POS_PROMOTION_PRESETS).map((promo) => (
                  <button key={promo.code} type="button" className={`${styles.promoChip} ${promoCode === promo.code ? styles.promoChipActive : ""}`} onClick={() => { setPromoInput(promo.code); setPromoCode(promo.code); }}>
                    {promo.code}
                  </button>
                ))}
              </div>
              {appliedPromotion ? <small>{appliedPromotion.description}</small> : null}
            </div>
          </div>

          <div className={styles.cartList}>
            {posCart.map((item) => (
              <div key={item.productId} className={styles.cartLine}>
                <div className={styles.cartThumb}>
                  {item.imageSrc ? <Image src={item.imageSrc} alt={item.name} width={64} height={64} sizes="64px" /> : <span>{item.name}</span>}
                </div>
                <div className={styles.cartInfo}>
                  <strong>{item.name}</strong>
                  <span>{item.sku}</span>
                  <small>{money(item.price)} đ</small>
                </div>
                <div className={styles.cartControls}>
                  <div className={styles.cartStepper}>
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}>-</button>
                    <strong>{item.quantity}</strong>
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}>+</button>
                  </div>
                  <button type="button" className={styles.cartRemoveButton} onClick={() => updateCartQuantity(item.productId, 0)}>Xóa</button>
                </div>
              </div>
            ))}
            {!posCart.length ? (
              <div className={styles.posEmptyCart}>
                <ReceiptText size={22} strokeWidth={1.8} />
                <p>Giỏ hàng trống. Chọn một sản phẩm ở cột trái để xem chi tiết rồi thêm vào đơn.</p>
              </div>
            ) : null}
          </div>

          <div className={styles.checkoutBox}>
            <div className={styles.paymentMethodGroup}>
              <span>HÌNH THỨC KHÁCH CHỌN</span>
              <div>
                {[
                  ["CASH", "Tiền mặt"],
                  ["CARD", "Cà thẻ"],
                  ["BANK_TRANSFER", "MOMO / CK"],
                ].map(([value, label]) => (
                  <button key={value} type="button" className={posSaleForm.paymentMethod === value ? styles.paymentMethodActive : ""} onClick={() => setPosSaleForm((current) => ({ ...current, paymentMethod: value }))}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.cashRow}>
              <label>
                TIỀN KHÁCH ĐƯA
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={moneyInput(cashReceived)}
                  onChange={(event) => updateCashReceived(event.target.value)}
                  placeholder="0"
                />
              </label>
              <div>
                <span>TIỀN THỐI KHÁCH</span>
                <strong>{money(cashChange)} đ</strong>
                {posSaleForm.paymentMethod === "CASH" && cashShortage > 0 ? <small className={styles.warningText}>Thiếu {money(cashShortage)} đ</small> : null}
              </div>
            </div>

            <textarea value={posSaleForm.note} onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi chú hóa đơn, yêu cầu gói hàng, dặn kho chuẩn bị..." />

            <div className={styles.checkoutSummary}>
              <span>Tạm tính hàng:</span>
              <strong>{money(posCartSubtotal)} đ</strong>
              <span>Giảm giá:</span>
              <strong>{money(promoDiscount)} đ</strong>
              <span>Tổng phải thanh toán:</span>
              <b>{money(posCartTotal)} đ</b>
            </div>

            <div className={styles.invoiceActions}>
              {posSaleForm.paymentMethod !== "CASH" ? (
                <button type="button" onClick={() => submitPosSale("pending")} disabled={loading || !posCart.length}>LƯU CHỜ THANH TOÁN</button>
              ) : null}
              <button type="button" onClick={() => submitPosSale("paid")} disabled={loading || !posCart.length}>XÁC NHẬN THANH TOÁN</button>
              <button type="button" className={styles.secondaryLargeButton} onClick={() => printInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                <Printer size={14} strokeWidth={2} />
                In hóa đơn
              </button>
              <button type="button" className={styles.secondaryLargeButton} onClick={() => exportInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                <FileText size={14} strokeWidth={2} />
                Xuất hóa đơn
              </button>
            </div>
          </div>
        </aside>
      </section>
    </section>
  );
}
