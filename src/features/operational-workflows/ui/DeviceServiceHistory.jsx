import { formatDateTime } from "@/shared/lib/formatters";

export default function DeviceServiceHistory({ productSerial }) {
  const history = Array.isArray(productSerial?.serviceHistory) ? productSerial.serviceHistory : [];
  if (!productSerial?.serialNumber) return null;

  return (
    <section aria-labelledby="device-service-history-title">
      <h3 id="device-service-history-title">Lịch sử sửa chữa thiết bị</h3>
      <p>Mã serial: <strong>{productSerial.serialNumber}</strong></p>
      {history.length ? (
        <ol>
          {history.map((item) => (
            <li key={String(item.id)}>
              <strong>{item.description || item.eventType}</strong>
              <span> · {item.serviceProvider || "Nội bộ"} · {formatDateTime(item.occurredAt)}</span>
            </li>
          ))}
        </ol>
      ) : <p>Thiết bị chưa có lịch sử sửa chữa trước đó.</p>}
    </section>
  );
}
