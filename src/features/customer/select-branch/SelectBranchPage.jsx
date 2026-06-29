"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { customerApi } from "@/features/customer/api/customerApi";
import { CART_STORAGE_KEY } from "@/features/customer/cart/hooks/useCart";
import {
  CHECKOUT_BRANCH_STORAGE_KEY,
  writeJsonStorage,
} from "@/features/customer/checkout/checkoutStorage";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import BranchCard from "./components/BranchCard/BranchCard";
import BranchMapPanel from "./components/BranchMapPanel/BranchMapPanel";
import styles from "./SelectBranchPage.module.css";

function readCartItems() {
  if (typeof window === "undefined") return [];

  try {
    const parsedValue = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(parsedValue) ? parsedValue : [];
  } catch {
    return [];
  }
}

function getBranchAvailability(branch) {
  if (!branch.stockStatus) {
    return {
      label: branch.availability || branch.status || "Đang hoạt động",
      type: "instock",
      canSelect: true,
    };
  }

  if (branch.stockStatus === "IN_STOCK") {
    return {
      label: `Còn hàng (${branch.availableQuantity || 0})`,
      type: "instock",
      canSelect: true,
    };
  }

  if (branch.stockStatus === "LOW_STOCK") {
    return {
      label: `Thiếu hàng (${branch.availableQuantity || 0})`,
      type: "low",
      canSelect: false,
    };
  }

  return {
    label: "Hết hàng",
    type: "low",
    canSelect: false,
  };
}

function mapBranch(branch, index) {
  const availability = getBranchAvailability(branch);

  return {
    id: branch.id,
    name: branch.name || branch.code || "Chi nhánh",
    address: branch.address || branch.fullAddress || "-",
    distance: branch.distance || "-",
    availability: availability.label,
    availabilityType: availability.type,
    canSelect: availability.canSelect,
    shipping: branch.shippingFee ? `${Number(branch.shippingFee).toLocaleString("vi-VN")} đ` : "Miễn phí",
    isExpress: Boolean(branch.isExpress || branch.supportsExpressDelivery),
    hubName: branch.name || branch.code || "Chi nhánh",
    hubDesc: branch.description || branch.address || "",
    mapPinLeft: branch.mapPinLeft || `${22 + (index % 4) * 16}%`,
    mapPinTop: branch.mapPinTop || `${28 + (index % 3) * 16}%`,
  };
}

export default function SelectBranchPage() {
  const router = useRouter();
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;

    async function loadBranches() {
      setStatus("loading");
      try {
        const storedCartItems = readCartItems();
        const data = await customerApi.listBranches({
          items: JSON.stringify(
            storedCartItems.map((item) => ({
              productId: item.id,
              quantity: item.qty || 1,
            }))
          ),
        });
        const nextBranches = data.map(mapBranch);
        const firstAvailableBranch = nextBranches.find((branch) => branch.canSelect) || null;

        if (!cancelled) {
          setCartItems(storedCartItems);
          setBranches(nextBranches);
          setActiveBranch(firstAvailableBranch);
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

  function selectBranch(branch) {
    if (!branch.canSelect) return;
    setActiveBranch(branch);
  }

  function continueToCheckout() {
    if (!activeBranch) return;
    writeJsonStorage(CHECKOUT_BRANCH_STORAGE_KEY, activeBranch);
    router.push("/checkout");
  }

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
            {status === "ready" && !cartItems.length && (
              <p>Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi chọn chi nhánh.</p>
            )}
            {status === "ready" && !branches.length && <p>API chưa trả về chi nhánh để hiển thị.</p>}
            {branches.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                isActive={activeBranch?.id === branch.id}
                onSelect={() => selectBranch(branch)}
              />
            ))}
            <button
              type="button"
              className={styles.continueButton}
              disabled={!activeBranch || !cartItems.length}
              onClick={continueToCheckout}
            >
              Tiếp tục thanh toán
            </button>
          </aside>

          <BranchMapPanel activeBranch={activeBranch} branches={branches} />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
