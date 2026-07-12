import {
  getCustomerPublicLayoutData,
  getServerBranches,
} from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import StoreIntroSection from "@/features/customer/store/StoreIntroSection/StoreIntroSection";
import ShowroomGallerySection from "@/features/customer/store/ShowroomGallerySection/ShowroomGallerySection";
import StoreLocatorSection from "@/features/customer/store/StoreLocatorSection/StoreLocatorSection";
import StoreSupportSection from "@/features/customer/store/StoreSupportSection/StoreSupportSection";

import styles from "./page.module.css";

export const metadata = {
  title: "Cửa hàng trải nghiệm Roborock | RoboPremium",
  description:
    "Khám phá hệ thống 10+ cửa hàng trải nghiệm Roborock uy tín tại Việt Nam. Bảo hành chính hãng, tư vấn tận tâm, giao hàng miễn phí.",
};

export default async function StorePage() {
  const [layoutData, branches] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerBranches(),
  ]);

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <main className={styles.storePage}>
        <StoreIntroSection />
        <ShowroomGallerySection initialBranches={branches} />
        <StoreLocatorSection initialBranches={branches} />
        <StoreSupportSection />
      </main>
    </CustomerPublicPageShell>
  );
}
