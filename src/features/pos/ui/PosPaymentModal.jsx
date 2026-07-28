import {
  Banknote,
  CreditCard,
  Landmark,
} from "lucide-react";
import { useId } from "react";
import Modal from "@/shared/ui/overlay/Modal";
import { money } from "@/shared/lib/commercePresentation";
import styles from "@/features/pos/styles/PosWorkbench.module.css";

const PAYMENT_METHODS = [
  { value: "CASH", label: "Tiền mặt", Icon: Banknote },
  { value: "CARD", label: "Thẻ", Icon: CreditCard },
  { value: "BANK_TRANSFER", label: "Chuyển khoản", Icon: Landmark },
];

function PaymentMethodSelector({ value, onChange }) {
  const labelId = useId();

  return (
    <div className={styles.paymentMethodGroup}>
      <span id={labelId}>Phương thức thanh toán</span>
      <div role="group" aria-labelledby={labelId}>
        {PAYMENT_METHODS.map(({ value: method, label, Icon }) => (
          <button
            key={method}
            type="button"
            aria-pressed={value === method}
            className={value === method ? styles.paymentMethodActive : ""}
            onClick={() => onChange(method)}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function PosPaymentModal({
  cartQuantity,
  loading,
  onClose,
  onConfirm,
  open,
  posCartTotal,
  posSaleForm,
  setPosSaleForm,
}) {
  const selectedPaymentMethod = PAYMENT_METHODS.find((item) => item.value === posSaleForm.paymentMethod);
  const SelectedPaymentIcon = selectedPaymentMethod?.Icon;
  const isCash = posSaleForm.paymentMethod === "CASH";

  const handleConfirm = async () => {
    const completed = await onConfirm();
    if (completed) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      closeDisabled={loading}
      title="Thanh toán tại quầy"
      description={`${cartQuantity} sản phẩm`}
      className={styles.posPaymentModal}
      bodyClassName={styles.paymentModalBody}
      footer={(
        <div className={styles.paymentModalActions}>
          <button type="button" className={styles.paymentCancelButton} onClick={onClose} disabled={loading}>
            Quay lại giỏ
          </button>
          <button type="button" className={styles.paymentConfirmButton} onClick={handleConfirm} disabled={loading}>
            {loading
              ? "Đang xử lý..."
              : isCash
                ? "Xác nhận đã nhận tiền"
                : `Xác nhận ${selectedPaymentMethod?.label?.toLowerCase()}`}
          </button>
        </div>
      )}
    >
      <PaymentMethodSelector
        value={posSaleForm.paymentMethod}
        onChange={(paymentMethod) => setPosSaleForm((current) => ({ ...current, paymentMethod }))}
      />

      {isCash ? (
        <div className={styles.paymentConfirmation} role="status" aria-live="polite">
          <Banknote size={20} aria-hidden="true" />
          <div>
            <span>Cần thu tiền mặt</span>
            <strong>{money(posCartTotal)} đ</strong>
            <p>Nhận đủ số tiền trên rồi bấm xác nhận.</p>
          </div>
        </div>
      ) : (
        <div className={styles.nonCashNotice}>
          {SelectedPaymentIcon ? <SelectedPaymentIcon size={20} aria-hidden="true" /> : null}
          <div>
            <span>Xác nhận {selectedPaymentMethod?.label?.toLowerCase()}</span>
            <strong>{money(posCartTotal)} đ</strong>
            <p>Đơn được ghi nhận đã thanh toán ngay sau khi xác nhận.</p>
          </div>
        </div>
      )}

      <label className={styles.noteField} htmlFor="pos-order-note">
        <span>Ghi chú đơn hàng <small>(không bắt buộc)</small></span>
        <textarea
          id="pos-order-note"
          value={posSaleForm.note}
          onChange={(event) => setPosSaleForm((current) => ({ ...current, note: event.target.value }))}
          placeholder="Yêu cầu đóng gói hoặc ghi chú cho kho..."
          maxLength={500}
        />
      </label>
    </Modal>
  );
}
