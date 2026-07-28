import { BadgePercent, FileText, Printer, ReceiptText, UserCheck } from "lucide-react";
import Image from "next/image";
import {
  money,
  moneyInput,
} from "@/shared/lib/commercePresentation";
import { POS_PROMOTION_PRESETS } from "@/features/pos/logic/model/posModel";
import styles from "@/features/pos/styles/PosWorkbench.module.css";

function CartItems({ items, updateQuantity }) {
  if (!items.length) {
    return <div className={styles.posEmptyCart}><ReceiptText size={22} /><p>Giỏ hàng trống. Chọn một sản phẩm ở cột trái để xem chi tiết rồi thêm vào đơn.</p></div>;
  }
  return items.map((item) => (
    <div key={item.productId} className={styles.cartLine}>
      <div className={styles.cartThumb}>{item.imageSrc ? <Image src={item.imageSrc} alt={item.name} width={64} height={64} sizes="64px" /> : <span>{item.name}</span>}</div>
      <div className={styles.cartInfo}><strong>{item.name}</strong><span>{item.sku}</span><small>{money(item.price)} đ</small></div>
      <div className={styles.cartControls}>
        <div className={styles.cartStepper}><button type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button><strong>{item.quantity}</strong><button type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button></div>
        <button type="button" className={styles.cartRemoveButton} onClick={() => updateQuantity(item.productId, 0)}>Xóa</button>
      </div>
    </div>
  ));
}

export default function PosCartPanel({
  appliedPromotion, applyPromoCode, cashChange, cashReceived, cashShortage, customers,
  exportInvoice, getCustomerContact, getCustomerLabel, lastInvoiceOrderId, loading,
  myPosOrders, posCart, posCartSubtotal, posCartTotal, posSaleForm, printInvoice,
  promoCode, promoDiscount, promoInput, selectedCustomer, selectedCustomerId, selectedOrder,
  setActiveId, setPosSaleForm, setPromoCode, setPromoInput, setSelectedCustomerId,
  submitPosSale, updateCartQuantity, updateCashReceived,
}) {
  const invoice = myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder;
  return (
    <aside className={`${styles.panel} ${styles.posCartPanel}`}>
      <div className={styles.posCartHeader}><span>{posCart.length}</span><h2>GIỎ HÀNG THANH TOÁN</h2></div>
      <div className={styles.checkoutBox}>
        <div className={styles.customerPicker}>
          <div className={styles.customerPickerHeader}><span>KHÁCH HÀNG CỦA ĐƠN</span><button type="button" className={styles.secondaryActionButton} onClick={() => setActiveId("customers")}><UserCheck size={14} /></button></div>
          <select value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)}>{customers.map((customer) => <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>)}</select>
          <small>{selectedCustomer ? getCustomerContact(selectedCustomer) : "Chưa gắn khách hàng cho đơn này."}</small>
        </div>
        <div className={styles.promoBox}>
          <span>MÃ GIẢM GIÁ</span>
          <div className={styles.promoInputRow}><input value={promoInput} onChange={(event) => setPromoInput(event.target.value.toUpperCase())} placeholder="Nhập mã: POS10 / MEMBER5 / SAVE50" /><button type="button" className={styles.secondaryActionButton} onClick={applyPromoCode}><BadgePercent size={14} /></button></div>
          <div className={styles.promoChipRow}>{Object.values(POS_PROMOTION_PRESETS).map((promo) => <button key={promo.code} type="button" className={`${styles.promoChip} ${promoCode === promo.code ? styles.promoChipActive : ""}`} onClick={() => { setPromoInput(promo.code); setPromoCode(promo.code); }}>{promo.code}</button>)}</div>
          {appliedPromotion ? <small>{appliedPromotion.description}</small> : null}
        </div>
      </div>
      <div className={styles.cartList}><CartItems items={posCart} updateQuantity={updateCartQuantity} /></div>
      <div className={styles.checkoutBox}>
        <div className={styles.paymentMethodGroup}>
          <span>HÌNH THỨC KHÁCH CHỌN</span>
          <div>{[["CASH", "Tiền mặt"], ["CARD", "Cà thẻ"], ["BANK_TRANSFER", "MOMO / CK"]].map(([value, label]) => <button key={value} type="button" className={posSaleForm.paymentMethod === value ? styles.paymentMethodActive : ""} onClick={() => setPosSaleForm((current) => ({ ...current, paymentMethod: value }))}>{label}</button>)}</div>
        </div>
        <div className={styles.cashRow}>
          <label>TIỀN KHÁCH ĐƯA<input type="text" inputMode="numeric" autoComplete="off" value={moneyInput(cashReceived)} onChange={(event) => updateCashReceived(event.target.value)} placeholder="0" /></label>
          <div><span>TIỀN THỐI KHÁCH</span><strong>{money(cashChange)} đ</strong>{posSaleForm.paymentMethod === "CASH" && cashShortage > 0 ? <small className={styles.warningText}>Thiếu {money(cashShortage)} đ</small> : null}</div>
        </div>
        <textarea value={posSaleForm.note} onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))} placeholder="Ghi chú hóa đơn, yêu cầu gói hàng, dặn kho chuẩn bị..." />
        <div className={styles.checkoutSummary}><span>Tạm tính hàng:</span><strong>{money(posCartSubtotal)} đ</strong><span>Giảm giá:</span><strong>{money(promoDiscount)} đ</strong><span>Tổng phải thanh toán:</span><b>{money(posCartTotal)} đ</b></div>
        <div className={styles.invoiceActions}>
          {posSaleForm.paymentMethod !== "CASH" ? <button type="button" onClick={() => submitPosSale("pending")} disabled={loading || !posCart.length}>LƯU CHỜ THANH TOÁN</button> : null}
          <button type="button" onClick={() => submitPosSale("paid")} disabled={loading || !posCart.length}>XÁC NHẬN THANH TOÁN</button>
          <button type="button" className={styles.secondaryLargeButton} onClick={() => printInvoice(invoice)} disabled={!invoice}><Printer size={14} /> In hóa đơn</button>
          <button type="button" className={styles.secondaryLargeButton} onClick={() => exportInvoice(invoice)} disabled={!invoice}><FileText size={14} /> Xuất hóa đơn</button>
        </div>
      </div>
    </aside>
  );
}
