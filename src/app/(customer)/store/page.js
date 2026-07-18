import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import { getServerBranches } from "@/features/customer/store/api/storeServerApi";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import StoreIntroSection from "@/features/customer/store/store-intro-section/StoreIntroSection";
import ShowroomGallerySection from "@/features/customer/store/showroom-gallery-section/ShowroomGallerySection";
import StoreLocatorSection from "@/features/customer/store/store-locator-section/StoreLocatorSection";
import StoreSupportSection from "@/features/customer/store/store-support-section/StoreSupportSection";

import styles from "./page.module.css";

export const metadata = {
  title: "Cửa hàng trải nghiệm Roborock | RoboPremium",
  description:
    "Khám phá hệ thống 10+ cửa hàng trải nghiệm Roborock uy tín tại Việt Nam. Bảo hành chính hãng, tư vấn tận tâm, giao hàng miễn phí.",
};

export const dynamic = "force-dynamic";

export default async function StorePage() {
  const [layoutData, branches] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerBranches({}, { next: { revalidate: 0 } }),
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
