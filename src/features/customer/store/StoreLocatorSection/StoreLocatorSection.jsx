"use client";

import { useEffect, useMemo, useState } from "react";

import { customerApi } from "@/features/customer/api/customerApi";

import { mapBranchToStore } from "../storeBranchViewModel";
import styles from "./StoreLocatorSection.module.css";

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
    if (initialStores.length) {
      setStores(initialStores);
      setActiveStore((current) => current || initialStores[0] || null);
      return undefined;
    }

    let cancelled = false;

    customerApi
      .listBranches()
      .then((branches) => {
        if (cancelled) return;
        const mapped = branches.map(mapBranchToStore);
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
  }, [initialStores]);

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

  useEffect(() => {
    if (!filteredStores.length) {
      setActiveStore(null);
      return;
    }

    setActiveStore((current) => {
      if (current && filteredStores.some((store) => store.name === current.name)) {
        return current;
      }

      return filteredStores[0];
    });
  }, [filteredStores]);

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
            onChange={(event) => {
              setSearch(event.target.value);
              setSelectedCity("Tất cả");
              setSelectedDistrict("Tất cả");
            }}
          />
          <select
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
