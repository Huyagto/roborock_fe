"use client";

import { useState } from "react";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import BranchCard from "./components/BranchCard/BranchCard";
import BranchMapPanel from "./components/BranchMapPanel/BranchMapPanel";
import { BRANCHES } from "./data/branches";
import styles from "./SelectBranchPage.module.css";

export default function SelectBranchPage() {
  const [activeBranch, setActiveBranch] = useState(BRANCHES[0]);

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
            {BRANCHES.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                isActive={activeBranch.id === branch.id}
                onSelect={() => setActiveBranch(branch)}
              />
            ))}
          </aside>

          <BranchMapPanel activeBranch={activeBranch} />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
