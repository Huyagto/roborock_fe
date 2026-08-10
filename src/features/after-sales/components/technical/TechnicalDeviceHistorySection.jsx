"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Mail,
  PackageSearch,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  ShieldOff,
  UserRound,
  Wrench,
} from "lucide-react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { afterSalesGateway } from "@/features/after-sales/logic/api/afterSalesGateway";
import DeviceServiceHistory from "@/features/operational-workflows/ui/DeviceServiceHistory";
import { formatDateTime } from "@/shared/lib/formatters";
import { getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import styles from "../../styles/technical/TechnicalDeviceHistorySection.module.css";

function flattenCustomerDevices(orders, recordedDevices) {
  const devices = [];
  const seen = new Set();
  for (const order of orders) {
    for (const item of order.items || []) {
      for (const unit of item.deviceUnits || []) {
        const serialNumber = String(unit.deviceCode || "").trim();
        if (!serialNumber || seen.has(serialNumber)) continue;
        seen.add(serialNumber);
        devices.push({
          serialNumber,
          unitIndex: unit.unitIndex,
          product: item.product,
          coverage: item.coverage?.mainDevice,
          order: {
            id: order.id,
            code: order.code,
            sourceType: order.sourceType,
            completedAt: order.completedAt,
            branch: order.branch,
          },
        });
      }
    }
  }
  for (const recorded of recordedDevices || []) {
    const existing = devices.find((item) => item.serialNumber === recorded.serialNumber);
    if (existing) {
      existing.product = recorded.product || existing.product;
      existing.coverage = recorded.coverage || existing.coverage;
      existing.order = recorded.order || existing.order;
      existing.recorded = true;
      continue;
    }
    devices.push({
      serialNumber: recorded.serialNumber,
      product: recorded.product,
      coverage: recorded.coverage,
      order: recorded.order || {
        id: null,
        code: "Không có đơn nguồn",
        sourceType: "HISTORY",
        completedAt: recorded.latestCase?.requestedAt || null,
        branch: null,
      },
      recorded: true,
    });
  }
  return devices;
}

function coverageMeta(coverage) {
  if (coverage?.status === "ACTIVE") {
    return { label: "Còn bảo hành", className: styles.coverageActive, Icon: ShieldCheck };
  }
  if (coverage?.status === "EXPIRED") {
    return { label: "Hết bảo hành", className: styles.coverageExpired, Icon: ShieldOff };
  }
  return { label: "Chưa xác định", className: styles.coverageUnknown, Icon: ShieldOff };
}

function sourceLabel(sourceType) {
  if (sourceType === "ONLINE") return "Đơn online";
  if (sourceType === "POS") return "Đơn tại cửa hàng";
  return "Hồ sơ thiết bị";
}

export default function TechnicalDeviceHistorySection({ setMessage, setError }) {
  const [query, setQuery] = useState("");
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [recordedDevices, setRecordedDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [deviceHistory, setDeviceHistory] = useState(null);
  const [detailTab, setDetailTab] = useState("warranty");
  const [busy, setBusy] = useState(false);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const devices = useMemo(() => flattenCustomerDevices(orders, recordedDevices), [orders, recordedDevices]);

  async function searchCustomer(event) {
    event.preventDefault();
    const email = query.trim();
    if (!email) return;
    setBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    setCustomer(null);
    setOrders([]);
    setRecordedDevices([]);
    setSelectedDevice(null);
    setDeviceHistory(null);
    try {
      const found = await workflowApi.lookupWalkInCustomer(email);
      const [customerOrders, customerDevices] = await Promise.all([
        workflowApi.listWalkInCustomerOrders(found.id),
        workflowApi.listTechnicalCustomerDevices(found.id),
      ]);
      setCustomer(found);
      setOrders(customerOrders || []);
      setRecordedDevices(customerDevices || []);
      setMessage?.(`Đã tải lịch sử thiết bị của ${found.fullName}.`);
    } catch (cause) {
      const message = cause.message || "Không thể tải lịch sử thiết bị của khách hàng.";
      setLocalError(setError ? "" : message);
      setError?.(message);
    } finally {
      setBusy(false);
    }
  }

  async function openDevice(device) {
    setSelectedDevice(device);
    setDeviceHistory(null);
    setDetailTab("warranty");
    setHistoryBusy(true);
    setLocalError("");
    setError?.("");
    setMessage?.("");
    try {
      setDeviceHistory(await afterSalesGateway.getDeviceHistory(device.serialNumber));
    } catch (cause) {
      if (cause?.status === 404 || cause?.code === "DEVICE_HISTORY_NOT_FOUND") {
        setDeviceHistory({
          serialNumber: device.serialNumber,
          product: device.product,
          serviceCases: [],
          serviceHistory: [],
        });
      } else {
        const message = cause.message || "Không thể tải lịch sử của thiết bị.";
        setLocalError(setError ? "" : message);
        setError?.(message);
      }
    } finally {
      setHistoryBusy(false);
    }
  }

  function reset() {
    setQuery("");
    setCustomer(null);
    setOrders([]);
    setRecordedDevices([]);
    setSelectedDevice(null);
    setDeviceHistory(null);
    setDetailTab("warranty");
    setLocalError("");
    setError?.("");
    setMessage?.("");
  }

  const selectedCoverage = selectedDevice ? coverageMeta(selectedDevice.coverage) : null;

  return (
    <section className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>Tra cứu kỹ thuật</span>
          <h2>Lịch sử thiết bị</h2>
        </div>
        {customer ? (
          <button type="button" className={styles.resetButton} onClick={reset} title="Xóa kết quả tra cứu">
            <RotateCcw size={15} />
            Tra cứu mới
          </button>
        ) : null}
      </header>

      <form className={styles.searchBar} onSubmit={searchCustomer}>
        <Search size={18} aria-hidden="true" />
        <label htmlFor="technical-customer-email">Email khách hàng</label>
        <input
          id="technical-customer-email"
          type="email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nhập email tài khoản khách hàng"
        />
        <button type="submit" disabled={busy || !/^\S+@\S+\.\S+$/.test(query.trim())}>
          {busy ? "Đang tìm..." : "Tìm kiếm"}
        </button>
      </form>

      {localError ? <p className={styles.error} role="alert">{localError}</p> : null}

      {!customer && !busy ? (
        <div className={styles.initialState}>
          <span><PackageSearch size={25} /></span>
          <strong>Chưa có dữ liệu tra cứu</strong>
        </div>
      ) : null}

      {customer ? (
        <>
          <section className={styles.customerSummary} aria-label="Khách hàng đã chọn">
            <div className={styles.customerName}>
              <span className={styles.avatar}><UserRound size={18} /></span>
              <div><span>Khách hàng</span><strong>{customer.fullName}</strong></div>
            </div>
            <div className={styles.customerFact}><Mail size={14} /><span>{customer.email}</span></div>
            <div className={styles.customerFact}><Phone size={14} /><span>{customer.phone || "Chưa cập nhật"}</span></div>
            <div className={styles.deviceTotal}><span>Thiết bị</span><strong>{devices.length}</strong></div>
          </section>

          <div className={styles.workspace}>
            <aside className={styles.devicePanel}>
              <header>
                <div><span>Thiết bị sở hữu</span><strong>{devices.length} thiết bị</strong></div>
              </header>
              <div className={styles.deviceList}>
                {devices.map((device) => {
                  const active = selectedDevice?.serialNumber === device.serialNumber;
                  const coverage = coverageMeta(device.coverage);
                  const CoverageIcon = coverage.Icon;
                  return (
                    <button
                      type="button"
                      className={active ? styles.deviceItemActive : styles.deviceItem}
                      key={device.serialNumber}
                      onClick={() => void openDevice(device)}
                      disabled={historyBusy && active}
                    >
                      <span className={styles.productMark}>{String(device.product?.name || "SP").slice(0, 2).toUpperCase()}</span>
                      <span className={styles.deviceCopy}>
                        <strong>{device.product?.name || "Sản phẩm"}</strong>
                        <small>{device.serialNumber}</small>
                        <span className={coverage.className}><CoverageIcon size={12} />{coverage.label}</span>
                      </span>
                      <ChevronRight size={17} className={styles.chevron} />
                    </button>
                  );
                })}
                {!devices.length ? <div className={styles.empty}>Khách hàng chưa có thiết bị.</div> : null}
              </div>
            </aside>

            <main className={styles.detailPanel}>
              {!selectedDevice ? (
                <div className={styles.emptyDetail}>
                  <span><PackageSearch size={25} /></span>
                  <strong>Chọn thiết bị để xem hồ sơ</strong>
                </div>
              ) : historyBusy ? (
                <div className={styles.loadingState}>Đang tải lịch sử thiết bị...</div>
              ) : deviceHistory ? (
                <>
                  <header className={styles.deviceHeader}>
                    <div className={styles.deviceTitle}>
                      <span>Thiết bị đang xem</span>
                      <h3>{deviceHistory.product?.name || selectedDevice.product?.name || "Sản phẩm"}</h3>
                      <strong>{selectedDevice.serialNumber}</strong>
                    </div>
                    <span className={selectedCoverage.className}>
                      <selectedCoverage.Icon size={13} />
                      {selectedCoverage.label}
                    </span>
                  </header>

                  <section className={styles.deviceFacts}>
                    <div><span>SKU</span><strong>{selectedDevice.product?.sku || "-"}</strong></div>
                    <div><span>Nguồn thiết bị</span><strong>{sourceLabel(selectedDevice.order.sourceType)}</strong></div>
                    <div><span>Mã đơn</span><strong>{selectedDevice.order.code}</strong></div>
                    <div><span>Ngày hoàn thành</span><strong><CalendarDays size={13} />{formatDateTime(selectedDevice.order.completedAt)}</strong></div>
                  </section>

                  <div className={styles.detailTabs} role="tablist" aria-label="Loại lịch sử thiết bị">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={detailTab === "warranty"}
                      className={detailTab === "warranty" ? styles.detailTabActive : styles.detailTab}
                      onClick={() => setDetailTab("warranty")}
                    >
                      <ClipboardList size={15} />
                      Hồ sơ bảo hành
                      <span>{deviceHistory.serviceCases?.length || 0}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={detailTab === "repair"}
                      className={detailTab === "repair" ? styles.detailTabActive : styles.detailTab}
                      onClick={() => setDetailTab("repair")}
                    >
                      <Wrench size={15} />
                      Lịch sử sửa chữa
                      <span>{deviceHistory.serviceHistory?.length || 0}</span>
                    </button>
                  </div>

                  {detailTab === "warranty" ? (
                    <section className={styles.caseHistory}>
                      {(deviceHistory.serviceCases || []).map((item) => (
                        <article key={item.id}>
                          <div className={styles.caseMain}>
                            <strong>{item.code}</strong>
                            <p>{item.reason || "Không có mô tả."}</p>
                          </div>
                          <span className={styles.caseStatus}>{getWorkflowStatusLabel(item.status)}</span>
                          <time>{formatDateTime(item.requestedAt)}</time>
                        </article>
                      ))}
                      {!deviceHistory.serviceCases?.length ? <div className={styles.empty}>Thiết bị chưa có hồ sơ bảo hành.</div> : null}
                    </section>
                  ) : (
                    <div className={styles.repairHistory}>
                      <DeviceServiceHistory productSerial={deviceHistory} />
                    </div>
                  )}
                </>
              ) : null}
            </main>
          </div>
        </>
      ) : null}
    </section>
  );
}