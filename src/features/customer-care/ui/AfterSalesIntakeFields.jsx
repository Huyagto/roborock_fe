import styles from "@/features/customer-care/styles/CustomerCare.module.css";

export default function AfterSalesIntakeFields({ form, setForm, maxQuantity = 1, deviceUnits = [] }) {
  const needsDeviceCode = form.componentType === "MAIN_DEVICE" && ["WARRANTY", "EXCHANGE"].includes(form.type);

  return (
    <>
      <label>
        Bộ phận sản phẩm
        <select value={form.componentType} onChange={(event) => setForm((current) => ({ ...current, componentType: event.target.value, serialNumber: "" }))}>
          <option value="MAIN_DEVICE">Thân máy</option>
          <option value="BATTERY">Pin</option>
          <option value="ACCESSORY">Phụ kiện</option>
        </select>
      </label>
      <label>
        Số lượng tiếp nhận
        <input
          type="number"
          min="1"
          max={Math.max(1, Number(maxQuantity || 1))}
          value={form.requestedQuantity}
          disabled={form.componentType === "MAIN_DEVICE"}
          onChange={(event) => setForm((current) => ({ ...current, requestedQuantity: event.target.value }))}
        />
      </label>
      {needsDeviceCode ? (
        <label className={styles.fullSpan}>
          Mã thiết bị
          <select
            value={form.serialNumber}
            onChange={(event) => setForm((current) => ({ ...current, serialNumber: event.target.value, requestedQuantity: "1" }))}
            required
          >
            <option value="">Chọn thiết bị cần xử lý</option>
            {deviceUnits.map((unit) => <option key={unit.deviceCode} value={unit.deviceCode}>Thiết bị {unit.unitIndex} · {unit.deviceCode}</option>)}
          </select>
        </label>
      ) : null}
      {form.type === "EXCHANGE" ? (
        <label className={styles.checkboxItem}>
          <input
            type="checkbox"
            checked={form.originalBoxIntact}
            onChange={(event) => setForm((current) => ({ ...current, originalBoxIntact: event.target.checked }))}
          />
          <span>
            <strong>Còn nguyên hộp và phụ kiện</strong>
            <small>Điều kiện bắt buộc khi đề nghị đổi mới trong 15 ngày.</small>
          </span>
        </label>
      ) : null}
    </>
  );
}
