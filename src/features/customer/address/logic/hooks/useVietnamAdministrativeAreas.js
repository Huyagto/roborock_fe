"use client";

import { useEffect, useState } from "react";
import {
  listAdministrativeProvinces,
  listAdministrativeWards,
} from "@/features/customer/address/logic/api/addressApi";

const mapProvince = (row) => ({
  code: String(row?.provinceId ?? row?.code ?? ""),
  name: row?.provinceName || row?.name || "",
});

const mapWard = (row) => ({
  code: String(row?.wardCode ?? row?.code ?? ""),
  name: row?.wardName || row?.name || "",
});

export default function useVietnamAdministrativeAreas(provinceCode = "", enabled = true) {
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState({ provinces: true, wards: false });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    listAdministrativeProvinces()
      .then((rows) => {
        if (cancelled) return;
        setProvinces(rows.map(mapProvince).filter((row) => row.code));
        setError("");
      })
      .catch(() => {
        if (!cancelled) setError("Không thể tải danh sách tỉnh/thành phố mới.");
      })
      .finally(() => {
        if (!cancelled) setLoading((current) => ({ ...current, provinces: false }));
      });
    return () => { cancelled = true; };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !provinceCode) {
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setWards([]);
      setLoading((current) => ({ ...current, wards: true }));
      listAdministrativeWards(provinceCode)
      .then((rows) => {
        if (cancelled) return;
        setWards(rows.map(mapWard).filter((row) => row.code));
        setError("");
      })
      .catch(() => {
        if (!cancelled) setError("Không thể tải danh sách phường/xã/đặc khu mới.");
      })
      .finally(() => {
        if (!cancelled) setLoading((current) => ({ ...current, wards: false }));
      });
    }, 0);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [enabled, provinceCode]);

  return { provinces, wards, loading, error };
}
