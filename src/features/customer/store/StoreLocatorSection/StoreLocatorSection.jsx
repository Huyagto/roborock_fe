"use client";

import { useEffect, useMemo, useState } from "react";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./StoreLocatorSection.module.css";

const allStores = [
  {
    name: "Roborock Flagship Store HCMC",
    address:
      "Lô B5-06, Đ. Nguyễn Hữu Thọ, Khu dân cư Kim Sơn, Phường Tân Hưng, Quận 7",
    hours: "09:00–21:00",
    phone: "0973 969 627",
    city: "TP. Hồ Chí Minh",
    district: "Quận 7",
    mapSrc:
      "https://maps.google.com/maps?q=10.7289%2C106.7212&z=15&output=embed",
  },
  {
    name: "Roborock Flagship Store Hà Nội",
    address: "183-185 Khuất Duy Tiến, Phường Đại Mỗ, TP Hà Nội",
    hours: "09:00–21:00",
    phone: "0767 786 186",
    city: "Hà Nội",
    district: "Nam Từ Liêm",
    mapSrc:
      "https://maps.google.com/maps?q=21.0011%2C105.7830&z=15&output=embed",
  },
  {
    name: "Roborock Authorized Store Nghệ An",
    address: "168 Nguyễn Thị Minh Khai, Phường Thành Vinh",
    hours: "09:00–21:00",
    phone: "0942 511 115",
    city: "Nghệ An",
    district: "TP. Vinh",
    mapSrc:
      "https://maps.google.com/maps?q=18.6796%2C105.6813&z=15&output=embed",
  },
  {
    name: "Roborock Authorized Store Cần Thơ",
    address: "Số 221 đường 3/02, Phường Tân An",
    hours: "09:00–21:00",
    phone: "0927 412 345",
    city: "Cần Thơ",
    district: "Ninh Kiều",
    mapSrc:
      "https://maps.google.com/maps?q=10.0341%2C105.7877&z=15&output=embed",
  },
  {
    name: "Roborock Authorized Store Đắk Lắk",
    address: "Phú - Phường Buôn Ma Thuột - Tỉnh Đăk Lăk",
    hours: "09:00–21:00",
    phone: "0964 642 842",
    city: "Đắk Lắk",
    district: "TP. Buôn Ma Thuột",
    mapSrc:
      "https://maps.google.com/maps?q=12.6853%2C108.0539&z=15&output=embed",
  },
  {
    name: "Roborock Authorized Store Hải Phòng",
    address: "Đằng - Phường Thủy Nguyên - TP. Hải Phòng",
    hours: "09:00–22:00",
    phone: "0896 008 960",
    city: "Hải Phòng",
    district: "Thủy Nguyên",
    mapSrc:
      "https://maps.google.com/maps?q=20.8735%2C106.6773&z=15&output=embed",
  },
  {
    name: "Roborock Authorized Store Thanh Hóa",
    address: "Trãi - P.Hạc Thành - TP.Thanh Hóa",
    hours: "8h00 - 21h00 (Thứ 2 - Chủ Nhật)",
    phone: "0866 585 365",
    city: "Thanh Hóa",
    district: "TP. Thanh Hóa",
    mapSrc:
      "https://maps.google.com/maps?q=19.8074%2C105.7764&z=15&output=embed",
  },
];

export default function StoreLocatorSection() {
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("Tất cả");
  const [selectedDistrict, setSelectedDistrict] = useState("Tất cả");
  const [activeStore, setActiveStore] = useState(null);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    let cancelled = false;

    customerApi
      .listBranches()
      .then((branches) => {
        if (cancelled) return;
        const mapped = branches.map((branch) => ({
          name: branch.name || branch.title || "Roborock Store",
          address: branch.address || branch.fullAddress || "",
          hours: branch.openingHours || branch.hours || "",
          phone: branch.phone || branch.hotline || "",
          city: branch.city || branch.province || "",
          district: branch.district || branch.ward || "",
          mapSrc:
            branch.mapEmbedUrl ||
            branch.mapUrl ||
            (branch.latitude && branch.longitude
              ? `https://maps.google.com/maps?q=${branch.latitude}%2C${branch.longitude}&z=15&output=embed`
              : "https://maps.google.com/maps?q=Vietnam&z=5&output=embed"),
        }));
        setStores(mapped);
        setActiveStore(mapped[0] || null);
      })
      .catch((error) => {
        console.error("Failed to load customer branches", error);
        if (!cancelled) {
          setStores([]);
          setActiveStore(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(() => ["Tất cả", ...new Set(stores.map((s) => s.city).filter(Boolean))], [stores]);

  const districts = useMemo(() => {
    const filtered =
      selectedCity === "Tất cả"
        ? stores
        : stores.filter((s) => s.city === selectedCity);
    return ["Tất cả", ...new Set(filtered.map((s) => s.district))];
  }, [selectedCity, stores]);

  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const matchesSearch =
        search === "" ||
        store.name.toLowerCase().includes(search.toLowerCase()) ||
        store.address.toLowerCase().includes(search.toLowerCase());
      const matchesCity =
        selectedCity === "Tất cả" || store.city === selectedCity;
      const matchesDistrict =
        selectedDistrict === "Tất cả" || store.district === selectedDistrict;
      return matchesSearch && matchesCity && matchesDistrict;
    });
  }, [search, selectedCity, selectedDistrict, stores]);

  if (!activeStore) return null;

  return (
    <section className={styles.locatorSection}>
      <div className={styles.locatorContainer}>
        <h2 className={styles.sectionTitle}>Vui lòng chọn hệ thống cửa hàng</h2>

        <div className={styles.filterRow}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Tìm kiếm cửa hàng..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedCity("Tất cả");
              setSelectedDistrict("Tất cả");
            }}
          />
          <select
            className={styles.filterSelect}
            value={selectedCity}
            onChange={(e) => {
              setSelectedCity(e.target.value);
              setSelectedDistrict("Tất cả");
            }}
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "Tất cả" ? "Chọn tỉnh/thành phố" : c}
              </option>
            ))}
          </select>
          <select
            className={styles.filterSelect}
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
          >
            {districts.map((d) => (
              <option key={d} value={d}>
                {d === "Tất cả" ? "Chọn quận/huyện" : d}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.locatorBody}>
          <div className={styles.storeList}>
            <p className={styles.storeCount}>
              Có {filteredStores.length} cửa hàng gần vị trí hiện tại của bạn
            </p>
            {filteredStores.map((store) => (
              <div
                key={store.name}
                className={`${styles.storeItem} ${activeStore.name === store.name ? styles.storeItemActive : ""}`}
                onClick={() => setActiveStore(store)}
              >
                <p className={styles.storeName}>{store.name}</p>
                <div className={styles.storeAddress}>
                  <span className={styles.storeIcon}>📍</span>
                  <span>{store.address}</span>
                </div>
                <div className={styles.storeRow}>
                  <span className={styles.storeIcon}>🕒</span>
                  <span>{store.hours}</span>
                </div>
                <div className={styles.storeRow}>
                  <span className={styles.storeIcon}>☎</span>
                  <span>{store.phone}</span>
                </div>
                <div className={styles.storeActions}>
                  <a href={`tel:${store.phone}`} className={styles.actionLink}>
                    Gọi điện
                  </a>
                  <span className={styles.divider}>|</span>
                  <a
                    href="https://zalo.me"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.actionLink}
                  >
                    Chat Zalo
                  </a>
                  <span className={styles.divider}>|</span>
                  <a
                    href={store.mapSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.actionLink}
                  >
                    Xem bản đồ
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.mapWrapper}>
            <iframe
              src={activeStore.mapSrc}
              title={`Bản đồ ${activeStore.name}`}
              className={styles.mapFrame}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className={styles.mapAttribution}>
              <a
                href="https://www.openstreetmap.org"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.leafletLink}
              >
                Leaflet
              </a>
              <span className={styles.osmText}>| © OpenStreetMap</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
