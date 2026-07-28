"use client";

import { useMemo, useState } from "react";
import styles from "../../styles/ReportCenter.module.css";
import { formatCompactCurrency, formatReportCurrency } from "../../logic/revenue/revenue.utils.js";

const SERIES = [
  { key: "posRevenue", label: "POS", color: "#2563eb", type: "bar" },
  { key: "onlineRevenue", label: "Online", color: "#dc2626", type: "bar" },
  { key: "totalRevenue", label: "Tổng doanh thu", color: "#111827", type: "line" },
];

function getNiceAxisMax(maxValue) {
  if (maxValue <= 0) return 1;
  const roughStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return factor * magnitude * 4;
}

export default function RevenueChart({ rows, money }) {
  const [hiddenSeries, setHiddenSeries] = useState([]);
  const chartRows = useMemo(() => [...rows].reverse(), [rows]);

  if (!chartRows.length) {
    return <div className={styles.emptyState}><strong>Chưa có dữ liệu để vẽ biểu đồ</strong><span>Hãy thử chọn khoảng thời gian khác.</span></div>;
  }

  const width = 960;
  const height = 320;
  const padding = { top: 18, right: 24, bottom: 48, left: 78 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const visibleSeries = SERIES.filter((series) => !hiddenSeries.includes(series.key));
  const maxValue = Math.max(1, ...chartRows.flatMap((row) => visibleSeries.map((series) => Number(row[series.key] || 0))));
  const axisMax = getNiceAxisMax(maxValue);
  const bandWidth = plotWidth / chartRows.length;
  const barWidth = Math.max(5, Math.min(24, bandWidth * 0.26));
  const xCenter = (index) => padding.left + bandWidth * index + bandWidth / 2;
  const yAt = (value) => padding.top + plotHeight - (Number(value || 0) / axisMax) * plotHeight;
  const labelInterval = Math.max(1, Math.ceil(chartRows.length / 7));

  function toggleSeries(key) {
    setHiddenSeries((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  return (
    <div className={styles.chartWrap}>
      <div className={styles.legend} aria-label="Chú giải biểu đồ">
        {SERIES.map((series) => {
          const hidden = hiddenSeries.includes(series.key);
          return (
            <button key={series.key} type="button" aria-pressed={!hidden} className={hidden ? styles.legendMuted : styles.legendButton} onClick={() => toggleSeries(series.key)}>
              <i style={{ backgroundColor: series.color }} />{series.label}
            </button>
          );
        })}
      </div>
      <div className={styles.svgScroller}>
        <svg className={styles.chart} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Biểu đồ cột doanh thu POS, Online và đường tổng doanh thu">
          {[0, 1, 2, 3, 4].map((tick) => {
            const value = axisMax - (axisMax / 4) * tick;
            const y = padding.top + (plotHeight / 4) * tick;
            return (
              <g key={tick}>
                <line className={styles.chartGrid} x1={padding.left} x2={width - padding.right} y1={y} y2={y} />
                <text className={styles.chartLabel} x={padding.left - 12} y={y + 4} textAnchor="end">{formatCompactCurrency(value)}</text>
              </g>
            );
          })}

          {chartRows.map((row, index) => (
            index % labelInterval === 0 || index === chartRows.length - 1 ? (
              <text key={row.id || row.periodKey} className={styles.chartLabel} x={xCenter(index)} y={height - 15} textAnchor="middle">{row.periodLabel}</text>
            ) : null
          ))}

          {visibleSeries.filter((series) => series.type === "bar").map((series, seriesIndex) => (
            <g key={series.key}>
              {chartRows.map((row, index) => {
                const y = yAt(row[series.key]);
                const heightValue = Math.max(1, padding.top + plotHeight - y);
                const offset = seriesIndex === 0 ? -barWidth - 2 : 2;
                return (
                  <rect key={row.id || row.periodKey} x={xCenter(index) + offset} y={y} width={barWidth} height={heightValue} rx="3" fill={series.color}>
                    <title>{series.label} · {row.periodLabel}: {formatReportCurrency(row[series.key], money)}</title>
                  </rect>
                );
              })}
            </g>
          ))}

          {visibleSeries.filter((series) => series.type === "line").map((series) => {
            const points = chartRows.map((row, index) => `${xCenter(index)},${yAt(row[series.key])}`).join(" ");
            return (
              <g key={series.key}>
                {chartRows.length > 1 ? <polyline className={styles.chartLine} points={points} stroke={series.color} /> : null}
                {chartRows.map((row, index) => (
                  <circle key={row.id || row.periodKey} className={styles.chartPoint} cx={xCenter(index)} cy={yAt(row[series.key])} r="4" fill={series.color}>
                    <title>{series.label} · {row.periodLabel}: {formatReportCurrency(row[series.key], money)}</title>
                  </circle>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
