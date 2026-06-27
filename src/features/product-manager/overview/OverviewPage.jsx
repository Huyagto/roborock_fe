"use client";

import { useState } from "react";

import SideNav from "../layout/SideNav";
import TopNav from "../layout/TopNav";
import GlobalActionBar from "./GlobalActionBar";
import UsageCard from "./UsageCard";
import AlertsCard from "./AlertsCard";
import RecentPreviewsCard from "./RecentPreviewsCard";
import ProjectsSection from "./ProjectsSection";
import styles from "./OverviewPage.module.css";

export default function OverviewPage() {
  const [activeSection, setActiveSection] = useState("Projects");

  return (
    <div className={styles.dashboardLayout}>
      <SideNav activeLabel={activeSection} onSelect={setActiveSection} />

      <div className={styles.mainArea}>
        <TopNav title={activeSection} />

        <div className={styles.dashboardCanvas}>
          <GlobalActionBar />

          <div className={styles.contentGrid}>
            <div className={styles.leftColumn}>
              <UsageCard />
              <AlertsCard />
              <RecentPreviewsCard />
            </div>

            <div className={styles.rightColumn}>
              <ProjectsSection />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
