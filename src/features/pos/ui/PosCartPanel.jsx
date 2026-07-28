import {
  CreditCard,
  FileText,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  Trash2,
  UserCheck,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import PosPaymentModal from "./PosPaymentModal";
import { money } from "@/shared/lib/commercePresentation";
import styles from "@/features/pos/styles/PosWorkbench.module.css";

function CartItems({ items, updateQuantity }) {
  if (!items.length) {
    return (
      <div className={styles.posEmptyCart}>
        <ReceiptText size={24} aria-hidden="true" />
        <div>
          <strong>Chưa có sản phẩm</strong>
          <p>Chọn sản phẩm ở danh mục bên trái để bắt đầu đơn hàng.</p>
        </div>
      </div>
    );
  }

  return items.map((item) => {
    const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);
    return (
      <article key={item.productId} className={styles.cartLine}>
        <div className={styles.cartThumb}>
          {item.imageSrc ? (
            <Image src={item.imageSrc} alt="" width={56} height={56} sizes="56px" />
          ) : (
            <span>{item.name}</span>
          )}
        </div>
        <div className={styles.cartInfo}>
          <strong title={item.name}>{item.name}</strong>
          <span>{item.sku || "Chưa có SKU"}</span>
          {item.quantity > 1 ? <small>{money(item.price)} đ × {item.quantity}</small> : null}
          <b>{money(lineTotal)} đ</b>
        </div>
        <div className={styles.cartControls}>
          <div className={styles.cartStepper} aria-label={`Số lượng ${item.name}`}>
            <button
              type="button"
              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
              aria-label={`Giảm số lượng ${item.name}`}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <strong aria-live="polite">{item.quantity}</strong>
            <button
              type="button"
              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              disabled={item.sellableQuantity > 0 && item.quantity >= item.sellableQuantity}
              aria-label={`Tăng số lượng ${item.name}`}
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className={styles.cartRemoveButton}
            onClick={() => updateQuantity(item.productId, 0)}
            aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Xóa</span>
          </button>
        </div>
      </article>
    );
  });
}

export default function PosCartPanel({
  customers,
  exportInvoice,
  getCustomerContact,
  getCustomerLabel,
  lastInvoiceOrderId,
  loading,
  myPosOrders,
  posCart,
  posCartTotal,
  posSaleForm,
  printInvoice,
  selectedCustomer,
  selectedCustomerId,
  selectedOrder,
  setActiveId,
  setPosSaleForm,
  setSelectedCustomerId,
  submitPosSale,
  updateCartQuantity,
}) {
  const [paymentOpen, setPaymentOpen] = useState(false);
  const invoice = myPosOrders.find((item) => String(item.id) === String(lastInvoiceOrderId)) || selectedOrder;
  const cartQuantity = posCart.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const cannotCheckout = loading || !posCart.length;

  return (
    <>
      <aside className={`${styles.panel} ${styles.posCartPanel}`} aria-label="Giỏ hàng POS">
        <header className={styles.posCartHeader}>
          <div className={styles.cartHeaderTitle}>
            <span className={styles.cartCount}>{cartQuantity}</span>
            <h2>Giỏ hàng</h2>
          </div>
        </header>

        <section className={styles.customerSection} aria-labelledby="pos-customer-heading">
          <div className={styles.sectionHeading}>
            <h3 id="pos-customer-heading">Khách hàng</h3>
            <button type="button" className={styles.manageCustomerButton} onClick={() => setActiveId("customers")}>
              <UserCheck size={16} aria-hidden="true" />
              Quản lý
            </button>
          </div>
          <label className={styles.visuallyHidden} htmlFor="pos-customer">
            Chọn khách hàng cho đơn
          </label>
          <select
            id="pos-customer"
            className={styles.customerSelect}
            value={selectedCustomerId}
            onChange={(event) => setSelectedCustomerId(event.target.value)}
          >
            <option value="">Khách lẻ / không lưu hồ sơ</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{getCustomerLabel(customer)}</option>
            ))}
          </select>
          {selectedCustomer ? <p className={styles.customerContact}>{getCustomerContact(selectedCustomer)}</p> : null}
        </section>

        <section className={styles.cartSection} aria-labelledby="pos-cart-items-heading">
          <div className={styles.sectionHeading}>
            <div>
              <h3 id="pos-cart-items-heading">Sản phẩm</h3>
              <p>{posCart.length} dòng hàng</p>
            </div>
          </div>
          <div className={styles.cartList}>
            <CartItems items={posCart} updateQuantity={updateCartQuantity} />
          </div>
        </section>

        <footer className={styles.cartCheckoutBar}>
          <button
            type="button"
            className={styles.primaryCheckoutButton}
            onClick={() => setPaymentOpen(true)}
            disabled={cannotCheckout}
          >
            <CreditCard size={18} aria-hidden="true" />
            {loading ? "Đang xử lý..." : `Thanh toán · ${money(posCartTotal)} đ`}
          </button>

          {invoice ? (
            <div className={styles.invoiceSecondaryActions}>
              <button type="button" onClick={() => printInvoice(invoice)}>
                <Printer size={16} aria-hidden="true" />
                In hóa đơn
              </button>
              <button type="button" onClick={() => exportInvoice(invoice)}>
                <FileText size={16} aria-hidden="true" />
                Xuất hóa đơn
              </button>
            </div>
          ) : null}
        </footer>
      </aside>

      <PosPaymentModal
        cartQuantity={cartQuantity}
        loading={loading}
        onClose={() => setPaymentOpen(false)}
        onConfirm={submitPosSale}
        open={paymentOpen}
        posCartTotal={posCartTotal}
        posSaleForm={posSaleForm}
        setPosSaleForm={setPosSaleForm}
      />
    </>
  );
}
