import {
  BadgePercent,
  Bell,
  Eye,
  FileText,
  Package,
  PackageCheck,
  Printer,
  ReceiptText,
  Search,
  ShoppingBag,
  UserCheck,
} from "lucide-react";
import {
  POS_PRODUCT_PAGE_SIZE,
  POS_PROMOTION_PRESETS,
  getProductBasePrice,
  getProductSalePrice,
  getPromotionLabel,
  money,
  moneyInput,
} from "@/features/workbench/utils/workbenchShared";
import styles from "../../views/RoleWorkbenchPage.module.css";

export default function PosCheckoutSection(props) {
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

  return (
    <section className={styles.posWorkbench}>
      <section className={styles.posLayout}>
        <section className={`${styles.panel} ${styles.posCatalog}`}>
          <div className={styles.panelHeader}>
            <div>
              <h2>PhÃ¡ÂºÂ§n mÃ¡Â»Âm bÃƒÂ¡n hÃƒÂ ng (POS)</h2>
              <p>TÃƒÂ¬m kiÃ¡ÂºÂ¿m sÃ¡ÂºÂ£n phÃ¡ÂºÂ©m, xem chi tiÃ¡ÂºÂ¿t, kiÃ¡Â»Æ’m tra tÃ¡Â»â€œn kho chi nhÃƒÂ¡nh vÃƒÂ  tÃ¡ÂºÂ¡o Ã„â€˜Ã†Â¡n bÃƒÂ¡n tÃ¡ÂºÂ¡i quÃ¡ÂºÂ§y.</p>
            </div>
          </div>

          <div className={styles.posInfoBar}>
            <div className={styles.posInfoChip}><Package size={14} strokeWidth={2} /> TÃ¡Â»â€œn chi nhÃƒÂ¡nh: {posInventoryRows.reduce((sum, row) => sum + Number(row.availableQuantity || 0), 0)}</div>
            <div className={styles.posInfoChip}><ShoppingBag size={14} strokeWidth={2} /> SKU hiÃ¡Â»Æ’n thÃ¡Â»â€¹: {filteredPosInventory.length}</div>
            <div className={styles.posInfoChip}><Bell size={14} strokeWidth={2} /> ChÃ†Â°a Ã„â€˜Ã¡Â»Âc: {unreadNotificationsCount}</div>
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
                placeholder="TÃƒÂ¬m sÃ¡ÂºÂ£n phÃ¡ÂºÂ©m theo tÃƒÂªn, SKU hoÃ¡ÂºÂ·c chÃ†Â°Ã†Â¡ng trÃƒÂ¬nh khuyÃ¡ÂºÂ¿n mÃ¡ÂºÂ¡i"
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
                TÃ¡ÂºÂ¥t cÃ¡ÂºÂ£ ({posInventoryRows.length})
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
              const isOutOfStock = Number(row.availableQuantity || 0) <= 0;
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
                    {imageSrc ? <img src={imageSrc} alt={product.name} /> : <span className={styles.productImageFallback}>{product.name}</span>}
                    {isOutOfStock ? <em>HÃ¡ÂºÂ¾T HÃƒâ‚¬NG</em> : null}
                  </span>
                  <span className={styles.productSku}>{product.sku}</span>
                  <strong>{product.name}</strong>
                  {promoLabel ? <span className={styles.productPromoLabel}>{promoLabel}</span> : null}
                  <span className={styles.productFooter}>
                    <b>{money(salePrice)} Ã„â€˜</b>
                    <small>TÃ¡Â»â€™N: {row.availableQuantity}</small>
                  </span>
                  <div className={styles.productMetaRow}>
                    {basePrice > salePrice ? <span className={styles.strikePrice}>{money(basePrice)} Ã„â€˜</span> : <span>{row.warehouses.length} kho</span>}
                    <button type="button" className={styles.secondaryActionButton} onClick={(event) => { event.stopPropagation(); setSelectedProductId(String(row.id)); }}>
                      <Eye size={14} strokeWidth={2} />
                    </button>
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
                    ThÃƒÂªm vÃƒÂ o Ã„â€˜Ã†Â¡n
                  </button>
                </article>
              );
            })}
            {!filteredPosInventory.length ? <div className={styles.emptyBox}>KhÃƒÂ´ng cÃƒÂ³ sÃ¡ÂºÂ£n phÃ¡ÂºÂ©m phÃƒÂ¹ hÃ¡Â»Â£p trong tÃ¡Â»â€œn kho chi nhÃƒÂ¡nh.</div> : null}
          </div>

          <PaginationControls
            page={safePosPage}
            totalPages={posTotalPages}
            totalItems={filteredPosInventory.length}
            pageSize={POS_PRODUCT_PAGE_SIZE}
            onPageChange={setPosPage}
          />

          {selectedProductRow ? (
            <section className={styles.productInspector}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Chi tiÃ¡ÂºÂ¿t sÃ¡ÂºÂ£n phÃ¡ÂºÂ©m</h2>
                  <p>GiÃƒÂ¡ bÃƒÂ¡n, khuyÃ¡ÂºÂ¿n mÃ¡ÂºÂ¡i vÃƒÂ  tÃ¡Â»â€œn kho tÃ¡ÂºÂ¡i chi nhÃƒÂ¡nh hiÃ¡Â»â€¡n tÃ¡ÂºÂ¡i.</p>
                </div>
                <div className={styles.inlineActions}>
                  <button type="button" onClick={() => requestWarehouseForPosProduct(selectedProductRow)} disabled={loading || Number(selectedProductRow.availableQuantity || 0) <= 0}>
                    <PackageCheck size={14} strokeWidth={2} />
                  </button>
                </div>
              </div>
              <div className={styles.productInspectorGrid}>
                <div className={styles.productInspectorVisual}>
                  {(selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url)
                    ? <img src={selectedProductRow.product.thumbnail || selectedProductRow.product.imageUrl || selectedProductRow.product.primaryImageUrl || selectedProductRow.product.images?.[0]?.url} alt={selectedProductRow.product.name} />
                    : <span>{selectedProductRow.product.name}</span>}
                </div>
                <div className={styles.productInspectorContent}>
                  <strong>{selectedProductRow.product.name}</strong>
                  <span>{selectedProductRow.product.sku}</span>
                  <div className={styles.productInspectorMeta}>
                    <div><span>GiÃƒÂ¡ bÃƒÂ¡n</span><b>{money(getProductSalePrice(selectedProductRow.product))} Ã„â€˜</b></div>
                    <div><span>GiÃƒÂ¡ niÃƒÂªm yÃ¡ÂºÂ¿t</span><b>{money(getProductBasePrice(selectedProductRow.product))} Ã„â€˜</b></div>
                    <div><span>TÃ¡Â»â€œn chi nhÃƒÂ¡nh</span><b>{selectedProductRow.availableQuantity}</b></div>
                    <div><span>Kho Ã„â€˜ang giÃ¡Â»Â¯</span><b>{selectedProductRow.warehouses.join(", ")}</b></div>
                  </div>
                  <p>{getPromotionLabel(selectedProductRow.product) || "SÃ¡ÂºÂ£n phÃ¡ÂºÂ©m hiÃ¡Â»â€¡n chÃ†Â°a cÃƒÂ³ chÃ†Â°Ã†Â¡ng trÃƒÂ¬nh khuyÃ¡ÂºÂ¿n mÃ¡ÂºÂ¡i riÃƒÂªng trong dÃ¡Â»Â¯ liÃ¡Â»â€¡u."}</p>
                  <div className={styles.inlineActions}>
                    <button type="button" onClick={() => addProductToCart(selectedProductRow)} disabled={loading || Number(selectedProductRow.availableQuantity || 0) <= 0}>
                      <ShoppingBag size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </section>

        <aside className={`${styles.panel} ${styles.posCartPanel}`}>
          <div className={styles.posCartHeader}>
            <span>{posCart.length}</span>
            <h2>GIÃ¡Â»Å½ HÃƒâ‚¬NG THANH TOÃƒÂN</h2>
          </div>

          <div className={styles.checkoutBox}>
            <div className={styles.customerPicker}>
              <div className={styles.customerPickerHeader}>
                <span>KHÃƒÂCH HÃƒâ‚¬NG CÃ¡Â»Â¦A Ã„ÂÃ†Â N</span>
                <button type="button" className={styles.secondaryActionButton} onClick={() => setActiveId("customers")}>
                  <UserCheck size={14} strokeWidth={2} />
                </button>
              </div>
              <select value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)}>
                <option value="">KhÃƒÂ¡ch lÃ¡ÂºÂ» / vÃƒÂ£ng lai</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
                ))}
              </select>
              <small>{selectedCustomer ? getCustomerContact(selectedCustomer) : "ChÃ†Â°a gÃ¡ÂºÂ¯n khÃƒÂ¡ch hÃƒÂ ng cho Ã„â€˜Ã†Â¡n nÃƒÂ y."}</small>
            </div>

            <div className={styles.promoBox}>
              <span>MÃƒÆ’ GIÃ¡ÂºÂ¢M GIÃƒÂ</span>
              <div className={styles.promoInputRow}>
                <input value={promoInput} onChange={(event) => setPromoInput(event.target.value.toUpperCase())} placeholder="NhÃ¡ÂºÂ­p mÃƒÂ£: POS10 / MEMBER5 / SAVE50" />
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
                  {item.imageSrc ? <img src={item.imageSrc} alt={item.name} /> : <span>{item.name}</span>}
                </div>
                <div className={styles.cartInfo}>
                  <strong>{item.name}</strong>
                  <span>{item.sku}</span>
                  <small>{money(item.price)} Ã„â€˜</small>
                </div>
                <div className={styles.cartControls}>
                  <div className={styles.cartStepper}>
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}>-</button>
                    <strong>{item.quantity}</strong>
                    <button type="button" onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}>+</button>
                  </div>
                  <button type="button" className={styles.cartRemoveButton} onClick={() => updateCartQuantity(item.productId, 0)}>XÃƒÂ³a</button>
                </div>
              </div>
            ))}
            {!posCart.length ? (
              <div className={styles.posEmptyCart}>
                <ReceiptText size={22} strokeWidth={1.8} />
                <p>GiÃ¡Â»Â hÃƒÂ ng trÃ¡Â»â€˜ng. ChÃ¡Â»Ân mÃ¡Â»â„¢t sÃ¡ÂºÂ£n phÃ¡ÂºÂ©m Ã¡Â»Å¸ cÃ¡Â»â„¢t trÃƒÂ¡i Ã„â€˜Ã¡Â»Æ’ xem chi tiÃ¡ÂºÂ¿t rÃ¡Â»â€œi thÃƒÂªm vÃƒÂ o Ã„â€˜Ã†Â¡n.</p>
              </div>
            ) : null}
          </div>

          <div className={styles.checkoutBox}>
            <div className={styles.paymentMethodGroup}>
              <span>HÃƒÅ’NH THÃ¡Â»Â¨C KHÃƒÂCH CHÃ¡Â»Å’N</span>
              <div>
                {[
                  ["CASH", "TiÃ¡Â»Ân mÃ¡ÂºÂ·t"],
                  ["CARD", "CÃƒÂ  thÃ¡ÂºÂ»"],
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
                TIÃ¡Â»â‚¬N KHÃƒÂCH Ã„ÂÃ†Â¯A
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
                <span>TIÃ¡Â»â‚¬N THÃ¡Â»ÂI KHÃƒÂCH</span>
                <strong>{money(cashChange)} Ã„â€˜</strong>
                {posSaleForm.paymentMethod === "CASH" && cashShortage > 0 ? <small className={styles.warningText}>ThiÃ¡ÂºÂ¿u {money(cashShortage)} Ã„â€˜</small> : null}
              </div>
            </div>

            <textarea value={posSaleForm.note} onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi chÃƒÂº hÃƒÂ³a Ã„â€˜Ã†Â¡n, yÃƒÂªu cÃ¡ÂºÂ§u gÃƒÂ³i hÃƒÂ ng, dÃ¡ÂºÂ·n kho chuÃ¡ÂºÂ©n bÃ¡Â»â€¹..." />

            <div className={styles.checkoutSummary}>
              <span>TÃ¡ÂºÂ¡m tÃƒÂ­nh hÃƒÂ ng:</span>
              <strong>{money(posCartSubtotal)} Ã„â€˜</strong>
              <span>GiÃ¡ÂºÂ£m giÃƒÂ¡:</span>
              <strong>{money(promoDiscount)} Ã„â€˜</strong>
              <span>TÃ¡Â»â€¢ng phÃ¡ÂºÂ£i thanh toÃƒÂ¡n:</span>
              <b>{money(posCartTotal)} Ã„â€˜</b>
            </div>

            <div className={styles.invoiceActions}>
              {posSaleForm.paymentMethod !== "CASH" ? (
                <button type="button" onClick={() => submitPosSale("pending")} disabled={loading || !posCart.length}>LUU CHO THANH TOAN</button>
              ) : null}
              <button type="button" onClick={() => submitPosSale("paid")} disabled={loading || !posCart.length}>XAC NHAN THANH TOAN</button>
              <button type="button" className={styles.secondaryLargeButton} onClick={() => printInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                <Printer size={14} strokeWidth={2} />
                In hÃƒÂ³a Ã„â€˜Ã†Â¡n
              </button>
              <button type="button" className={styles.secondaryLargeButton} onClick={() => exportInvoice(myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder)} disabled={!lastInvoiceOrderId && !selectedOrder}>
                <FileText size={14} strokeWidth={2} />
                XuÃ¡ÂºÂ¥t hÃƒÂ³a Ã„â€˜Ã†Â¡n
              </button>
            </div>
          </div>
        </aside>
      </section>
    </section>
  );
}

