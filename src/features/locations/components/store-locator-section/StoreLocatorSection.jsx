"use client";

import { useEffect, useMemo, useState } from "react";

import { listBranches } from "@/features/locations/logic/api/locationsGateway";

import { mapBranchToStore } from "../../logic/storeBranchViewModel";
import styles from "../../styles/store-locator-section/StoreLocatorSection.module.css";

function getInitialStores(initialBranches = []) {
  return Array.isArray(initialBranches) ? initialBranches.map(mapBranchToStore) : [];
}

export default function StoreLocatorSection({ initialBranches = [] }) {
  const initialStores = useMemo(() => getInitialStores(initialBranches), [initialBranches]);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("Tất cả");
  const [selectedDistrict, setSelectedDistrict] = useState("Tất cả");
  const [activeStore, setActiveStore] = useState(initialStores[0] || null);
  const [stores, setStores] = useState(initialStores);

  useEffect(() => {
    let cancelled = false;

    listBranches()
      .then((branches) => {
        if (cancelled) return;
        const mapped = branches.map(mapBranchToStore);
        setStores(mapped);
      })
      .catch((error) => {
        console.error("Failed to load customer branches", error);
        if (!cancelled) {
          setStores([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(
    () => ["Tất cả", ...new Set(stores.map((store) => store.city).filter(Boolean))],
    [stores],
  );

  const districts = useMemo(() => {
    const filtered = selectedCity === "Tất cả"
      ? stores
      : stores.filter((store) => store.city === selectedCity);

    return ["Tất cả", ...new Set(filtered.map((store) => store.district).filter(Boolean))];
  }, [selectedCity, stores]);

  const filteredStores = useMemo(() => {
    return stores.filter((store) => {
      const normalizedSearch = search.trim().toLowerCase();
      const matchesSearch = !normalizedSearch
        || store.name.toLowerCase().includes(normalizedSearch)
        || store.address.toLowerCase().includes(normalizedSearch);
      const matchesCity = selectedCity === "Tất cả" || store.city === selectedCity;
      const matchesDistrict = selectedDistrict === "Tất cả" || store.district === selectedDistrict;

      return matchesSearch && matchesCity && matchesDistrict;
    });
  }, [search, selectedCity, selectedDistrict, stores]);

  const effectiveActiveStore = activeStore && filteredStores.some((store) => store.name === activeStore.name)
    ? activeStore
    : filteredStores[0] || null;

  if (!effectiveActiveStore) return null;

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
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedCity("Tất cả");
              setSelectedDistrict("Tất cả");
            }}
          />
          <select
            aria-label="Lọc theo tỉnh hoặc thành phố"
            className={styles.filterSelect}
            value={selectedCity}
            onChange={(event) => {
              setSelectedCity(event.target.value);
              setSelectedDistrict("Tất cả");
            }}
          >
            {cities.map((city) => (
              <option key={city} value={city}>
                {city === "Tất cả" ? "Chọn tỉnh/thành phố" : city}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc theo quận hoặc huyện"
            className={styles.filterSelect}
            value={selectedDistrict}
            onChange={(event) => setSelectedDistrict(event.target.value)}
          >
            {districts.map((district) => (
              <option key={district} value={district}>
                {district === "Tất cả" ? "Chọn quận/huyện" : district}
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
                key={`${store.name}-${store.address}`}
                className={`${styles.storeItem} ${effectiveActiveStore.name === store.name ? styles.storeItemActive : ""}`}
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
              src={effectiveActiveStore.mapSrc}
              title={`Bản đồ ${effectiveActiveStore.name}`}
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
