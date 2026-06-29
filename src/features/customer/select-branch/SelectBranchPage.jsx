"use client";

import { useEffect, useState } from "react";
import { customerApi } from "@/features/customer/api/customerApi";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import BranchCard from "./components/BranchCard/BranchCard";
import BranchMapPanel from "./components/BranchMapPanel/BranchMapPanel";
import styles from "./SelectBranchPage.module.css";

function mapBranch(branch, index) {
  return {
    id: branch.id,
    name: branch.name || branch.code || "Chi nhánh",
    address: branch.address || branch.fullAddress || "-",
    distance: branch.distance || "-",
    availability: branch.availability || branch.status || "Đang hoạt động",
    availabilityType: "instock",
    shipping: branch.shippingFee ? `${Number(branch.shippingFee).toLocaleString("vi-VN")} đ` : "Miễn phí",
    isExpress: Boolean(branch.isExpress || branch.supportsExpressDelivery),
    hubName: branch.name || branch.code || "Chi nhánh",
    hubDesc: branch.description || branch.address || "",
    mapPinLeft: branch.mapPinLeft || `${22 + (index % 4) * 16}%`,
    mapPinTop: branch.mapPinTop || `${28 + (index % 3) * 16}%`,
  };
}

export default function SelectBranchPage() {
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;

    async function loadBranches() {
      setStatus("loading");
      try {
        const data = await customerApi.listBranches();
        const nextBranches = data.map(mapBranch);

        if (!cancelled) {
          setBranches(nextBranches);
          setActiveBranch(nextBranches[0] || null);
          setStatus("ready");
        }
      } catch (error) {
        console.error("Failed to load customer branches", error);
        if (!cancelled) setStatus("error");
      }
    }

    loadBranches();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <CustomerNavbar />

      <main className={styles.selectBranchPage}>
        {/* Page hero */}
        <header className={styles.pageHero}>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <h1 className={styles.pageTitle}>Select Branch</h1>
              <p className={styles.pageSubtitle}>
                Choose your preferred location for pickup or local delivery to
                ensure the fastest processing of your order.
              </p>
            </div>
            <div className={styles.stepIndicator}>
              <span className={styles.stepLabel}>02 — Logistics Details</span>
            </div>
          </div>
        </header>

        {/* Content split: branch list + map */}
        <div className={styles.contentSplit}>
          <aside className={styles.branchList}>
            {status === "loading" && <p>Đang tải chi nhánh...</p>}
            {status === "error" && <p>Không tải được danh sách chi nhánh.</p>}
            {status === "ready" && !branches.length && <p>API chưa trả về chi nhánh để hiển thị.</p>}
            {branches.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                isActive={activeBranch?.id === branch.id}
                onSelect={() => setActiveBranch(branch)}
              />
            ))}
          </aside>

          <BranchMapPanel activeBranch={activeBranch} branches={branches} />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
