"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { CART_STORAGE_KEY } from "@/features/customer/cart/hooks/useCart";
import {
  CHECKOUT_BRANCH_STORAGE_KEY,
  writeJsonStorage,
} from "@/features/customer/checkout/checkoutStorage";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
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

function normalizeBranchLabel(branch, duplicateCount) {
  const name = branch.name || branch.code || "Chi nhánh";
  if (duplicateCount <= 1) return name;
  return `${name} - Mã ${branch.id}`;
}

function mapBranches(data) {
  const duplicateCounts = new Map();

  data.forEach((branch) => {
    const key = `${branch.name || branch.code || "Chi nhánh"}|${branch.address || branch.fullAddress || ""}`;
    duplicateCounts.set(key, (duplicateCounts.get(key) || 0) + 1);
  });

  return data.map((branch, index) => {
    const availability = getBranchAvailability(branch);
    const duplicateKey = `${branch.name || branch.code || "Chi nhánh"}|${branch.address || branch.fullAddress || ""}`;
    const name = normalizeBranchLabel(branch, duplicateCounts.get(duplicateKey) || 1);

    return {
      id: branch.id,
      name,
      originalName: branch.name || branch.code || "Chi nhánh",
      address: branch.address || branch.fullAddress || "-",
      distance: branch.distance || "-",
      availability: availability.label,
      availabilityType: availability.type,
      canSelect: availability.canSelect,
      shipping: branch.shippingFee ? `${Number(branch.shippingFee).toLocaleString("vi-VN")} đ` : "Miễn phí",
      isExpress: Boolean(branch.isExpress || branch.supportsExpressDelivery),
      hubName: name,
      hubDesc: branch.description || branch.address || "",
      mapPinLeft: branch.mapPinLeft || `${24 + (index % 4) * 16}%`,
      mapPinTop: branch.mapPinTop || `${34 + (index % 3) * 16}%`,
    };
  });
}

export default function SelectBranchPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [status, setStatus] = useState("loading");

  const selectableBranches = useMemo(
    () => branches.filter((branch) => branch.canSelect),
    [branches]
  );

  useEffect(() => {
    if (authLoading) return undefined;
    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent("/select-branch")}`);
      return undefined;
    }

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
        const nextBranches = mapBranches(data);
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
  }, [authLoading, isAuthenticated, router]);

  function selectBranch(branch) {
    if (!branch.canSelect) return;
    setActiveBranch(branch);
  }

  function selectBranchById(branchId) {
    const nextBranch = branches.find((branch) => String(branch.id) === branchId);
    if (nextBranch) selectBranch(nextBranch);
  }

  function continueToCheckout() {
    if (!activeBranch) return;
    writeJsonStorage(CHECKOUT_BRANCH_STORAGE_KEY, activeBranch);
    router.push("/checkout");
  }

  if (authLoading || !isAuthenticated) {
    return (
      <>
        <CustomerNavbar />
        <main className={styles.authRequiredState}>
          <h1>Đăng nhập để tiếp tục thanh toán</h1>
          <p>Giỏ hàng của bạn vẫn được lưu trên thiết bị này.</p>
        </main>
        <CustomerFooter />
      </>
    );
  }

  return (
    <>
      <CustomerNavbar />

      <main className={styles.selectBranchPage}>
        <header className={styles.pageHero}>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <h1 className={styles.pageTitle}>Chọn chi nhánh</h1>
              <p className={styles.pageSubtitle}>
                Chọn chi nhánh xử lý đơn hàng để kiểm tra tồn kho và rút ngắn thời gian giao nhận.
              </p>
            </div>
            <div className={styles.stepIndicator}>
              <span className={styles.stepLabel}>02 - Thông tin giao nhận</span>
            </div>
          </div>
        </header>

        <div className={styles.contentSplit}>
          <aside className={styles.branchList}>
            <div className={styles.branchSelectPanel}>
              <label className={styles.branchSelectLabel} htmlFor="customer-branch-select">
                Chi nhánh xử lý
              </label>
              <select
                id="customer-branch-select"
                className={styles.branchSelect}
                value={activeBranch?.id ? String(activeBranch.id) : ""}
                onChange={(event) => selectBranchById(event.target.value)}
                disabled={status !== "ready" || !selectableBranches.length || !cartItems.length}
              >
                <option value="">Chọn chi nhánh</option>
                {selectableBranches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name} - {branch.availability}
                  </option>
                ))}
              </select>
              {activeBranch && (
                <p className={styles.branchSelectHint}>
                  {activeBranch.address} · {activeBranch.shipping}
                </p>
              )}
            </div>

            {status === "loading" && <p className={styles.stateText}>Đang tải chi nhánh...</p>}
            {status === "error" && <p className={styles.stateText}>Không tải được danh sách chi nhánh.</p>}
            {status === "ready" && !cartItems.length && (
              <p className={styles.stateText}>
                Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi chọn chi nhánh.
              </p>
            )}
            {status === "ready" && Boolean(cartItems.length) && !branches.length && (
              <p className={styles.stateText}>Chưa có chi nhánh phù hợp để hiển thị.</p>
            )}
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
