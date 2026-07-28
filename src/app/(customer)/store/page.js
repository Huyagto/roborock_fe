import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import { getServerBranches } from "@/features/locations/logic/api/locationsServerGateway";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import StoreIntroSection from "@/features/locations/components/store-intro-section/StoreIntroSection";
import ShowroomGallerySection from "@/features/locations/components/showroom-gallery-section/ShowroomGallerySection";
import StoreLocatorSection from "@/features/locations/components/store-locator-section/StoreLocatorSection";
import StoreSupportSection from "@/features/locations/components/store-support-section/StoreSupportSection";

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
