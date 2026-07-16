import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";

export default function AfterSalesIntakeFields({ form, setForm, maxQuantity = 1 }) {
  const needsSerial = form.componentType === "MAIN_DEVICE" && ["WARRANTY", "EXCHANGE"].includes(form.type);

  return (
    <>
      <label>
        Bộ phận sản phẩm
        <select value={form.componentType} onChange={(event) => setForm((current) => ({ ...current, componentType: event.target.value }))}>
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
          onChange={(event) => setForm((current) => ({ ...current, requestedQuantity: event.target.value }))}
        />
      </label>
      {needsSerial ? (
        <label className={styles.fullSpan}>
          Serial thân máy
          <input
            value={form.serialNumber}
            onChange={(event) => setForm((current) => ({ ...current, serialNumber: event.target.value }))}
            placeholder="Nhập serial đã đăng ký trên sản phẩm bán ra"
            required
          />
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
