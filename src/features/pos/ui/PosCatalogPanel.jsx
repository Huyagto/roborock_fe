import { Bell, Package, PackageCheck, Search, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import Modal from "@/shared/ui/overlay/Modal";
import { money } from "@/shared/lib/commercePresentation";
import { POS_PRODUCT_PAGE_SIZE } from "@/features/pos/logic/model/posConstants";
import {
  getProductBasePrice,
  getProductSalePrice,
  getPromotionLabel,
} from "@/features/pos/logic/model/posModel";
import styles from "@/features/pos/styles/PosWorkbench.module.css";

function ProductDetailModal({ loading, onAdd, onClose, onRequestWarehouse, row }) {
  if (!row) return null;
  const product = row.product;
  const imageSrc = product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url;

  return (
    <Modal open onClose={onClose} title="Chi tiết sản phẩm" description="Giá bán, khuyến mại và tồn kho tại chi nhánh hiện tại." className={`${styles.auditLogModal} ${styles.productInspector}`}>
      <div className={styles.inlineActions}>
        <button type="button" onClick={() => onRequestWarehouse(row)} disabled={loading || Number(row.sellableQuantity || 0) <= 0}>
          <PackageCheck size={14} strokeWidth={2} />
        </button>
      </div>
      <div className={styles.productInspectorGrid}>
        <div className={styles.productInspectorVisual}>
          {imageSrc ? <Image src={imageSrc} alt={product.name} width={480} height={480} sizes="(max-width: 768px) 100vw, 480px" /> : <span>{product.name}</span>}
        </div>
        <div className={styles.productInspectorContent}>
          <strong>{product.name}</strong>
          <span>{product.sku}</span>
          <div className={styles.productInspectorMeta}>
            <div><span>Giá bán</span><b>{money(getProductSalePrice(product))} đ</b></div>
            <div><span>Giá niêm yết</span><b>{money(getProductBasePrice(product))} đ</b></div>
            <div><span>Tồn vật lý</span><b>{row.availableQuantity}</b></div>
            <div><span>Đang giữ</span><b>{row.reservedQuantity}</b></div>
            <div><span>Có thể bán</span><b>{row.sellableQuantity}</b></div>
            <div><span>Kho đang giữ</span><b>{row.warehouses.join(", ")}</b></div>
          </div>
          <p>{getPromotionLabel(product) || "Sản phẩm hiện chưa có chương trình khuyến mại riêng trong dữ liệu."}</p>
          <div className={styles.inlineActions}>
            <button type="button" onClick={() => onAdd(row)} disabled={loading || Number(row.sellableQuantity || 0) <= 0}>
              <ShoppingBag size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function ProductTile({ loading, onAdd, onOpenDetail, onSelect, row, selected }) {
  const product = row.product;
  const imageSrc = product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url;
  const isOutOfStock = Number(row.sellableQuantity || 0) <= 0;
  const salePrice = getProductSalePrice(product);
  const basePrice = getProductBasePrice(product);
  const promoLabel = getPromotionLabel(product);

  return (
    <article
      className={`${styles.productTile} ${isOutOfStock ? styles.productTileDisabled : ""} ${selected ? styles.productTileSelected : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(String(row.id))}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(String(row.id));
        }
      }}
    >
      <span className={styles.productMedia}>
        {imageSrc ? <Image src={imageSrc} alt={product.name} width={180} height={180} sizes="180px" /> : <span className={styles.productImageFallback}>{product.name}</span>}
        {isOutOfStock ? <em>HẾT HÀNG</em> : null}
      </span>
      <span className={styles.productSku}>{product.sku}</span>
      <strong>{product.name}</strong>
      {promoLabel ? <span className={styles.productPromoLabel}>{promoLabel}</span> : null}
      <span className={styles.productFooter}><b>{money(salePrice)} đ</b><small>Có thể bán: {row.sellableQuantity}</small></span>
      <div className={styles.productMetaRow}>
        {basePrice > salePrice ? <span className={styles.strikePrice}>{money(basePrice)} đ</span> : <span>{row.warehouses.length} kho</span>}
        <ViewDetailsButton className={styles.secondaryActionButton} label={`Xem chi tiết sản phẩm ${product.name}`} onClick={(event) => { event.stopPropagation(); onOpenDetail(row); }} />
      </div>
      <button type="button" className={styles.productRequestButton} onClick={(event) => { event.stopPropagation(); onAdd(row); }} disabled={loading || isOutOfStock}>
        Thêm vào đơn
      </button>
    </article>
  );
}

export default function PosCatalogPanel({
  addProductToCart, filteredPosInventory, loading, pagedPosInventory, PaginationControls,
  posCategories, posCategory, posInventoryRows, posSearch, posTotalPages,
  requestWarehouseForPosProduct, safePosPage, selectedProductId,
  setPosCategory, setPosPage, setPosSearch, setSelectedProductId, unreadNotificationsCount,
}) {
  const [detailRow, setDetailRow] = useState(null);

  return (
    <section className={`${styles.panel} ${styles.posCatalog}`}>
      <div className={styles.panelHeader}><div><h2>Phần mềm bán hàng (POS)</h2><p>Tìm kiếm sản phẩm, xem chi tiết, kiểm tra tồn kho chi nhánh và tạo đơn bán tại quầy.</p></div></div>
      <div className={styles.posInfoBar}>
        <div className={styles.posInfoChip}><Package size={14} /> Có thể bán: {posInventoryRows.reduce((sum, row) => sum + Number(row.sellableQuantity || 0), 0)}</div>
        <div className={styles.posInfoChip}><ShoppingBag size={14} /> SKU hiển thị: {filteredPosInventory.length}</div>
        <div className={styles.posInfoChip}><Bell size={14} /> Chưa đọc: {unreadNotificationsCount}</div>
      </div>
      <div className={styles.posToolbar}>
        <div className={styles.posSearchBox}><Search size={17} /><input value={posSearch} onChange={(event) => { setPosSearch(event.target.value); setPosPage(1); }} placeholder="Tìm sản phẩm theo tên, SKU hoặc chương trình khuyến mại" /></div>
        <div className={styles.posCategoryTabs}>
          <button type="button" className={posCategory === "all" ? styles.posCategoryActive : ""} onClick={() => { setPosCategory("all"); setPosPage(1); }}>Tất cả ({posInventoryRows.length})</button>
          {posCategories.map((category) => <button key={category.name} type="button" className={posCategory === category.name ? styles.posCategoryActive : ""} onClick={() => { setPosCategory(category.name); setPosPage(1); }}>{category.name} ({category.count})</button>)}
        </div>
      </div>
      <div className={styles.productGrid}>
        {pagedPosInventory.map((row) => <ProductTile key={row.id} row={row} selected={String(selectedProductId) === String(row.id)} loading={loading} onSelect={setSelectedProductId} onAdd={addProductToCart} onOpenDetail={(nextRow) => { setSelectedProductId(String(nextRow.id)); setDetailRow(nextRow); }} />)}
        {!filteredPosInventory.length ? <div className={styles.emptyBox}>Không có sản phẩm phù hợp trong tồn kho chi nhánh.</div> : null}
      </div>
      <PaginationControls page={safePosPage} totalPages={posTotalPages} totalItems={filteredPosInventory.length} pageSize={POS_PRODUCT_PAGE_SIZE} onPageChange={setPosPage} />
      {detailRow ? <ProductDetailModal row={detailRow} loading={loading} onClose={() => setDetailRow(null)} onAdd={addProductToCart} onRequestWarehouse={requestWarehouseForPosProduct} /> : null}
    </section>
  );
}
