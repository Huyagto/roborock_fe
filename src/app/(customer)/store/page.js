import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import StoreIntroSection from "@/features/customer/store/StoreIntroSection";
import ShowroomGallerySection from "@/features/customer/store/ShowroomGallerySection";
import StoreLocatorSection from "@/features/customer/store/StoreLocatorSection";
import StoreSupportSection from "@/features/customer/store/StoreSupportSection";

import styles from "./page.module.css";

export const metadata = {
  title: "Cửa Hàng Trải Nghiệm Roborock | RoboPremium",
  description:
    "Khám phá hệ thống 10+ cửa hàng trải nghiệm Roborock uy tín tại Việt Nam. Bảo hành chính hãng, tư vấn tận tâm, giao hàng miễn phí.",
};

export default function StorePage() {
  return (
    <>
      <CustomerNavbar />
      <main className={styles.storePage}>
        <StoreIntroSection />
        <ShowroomGallerySection />
        <StoreLocatorSection />
        <StoreSupportSection />
      </main>
      <CustomerFooter />
    </>
  );
}
