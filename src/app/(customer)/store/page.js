import {
  getCustomerPublicLayoutData,
  getServerBranches,
} from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import StoreIntroSection from "@/features/customer/store/StoreIntroSection";
import ShowroomGallerySection from "@/features/customer/store/ShowroomGallerySection";
import StoreLocatorSection from "@/features/customer/store/StoreLocatorSection";
import StoreSupportSection from "@/features/customer/store/StoreSupportSection";

import styles from "./page.module.css";

export const metadata = {
  title: "Cá»­a HÃ ng Tráº£i Nghiá»‡m Roborock | RoboPremium",
  description:
    "KhÃ¡m phÃ¡ há»‡ thá»‘ng 10+ cá»­a hÃ ng tráº£i nghiá»‡m Roborock uy tÃ­n táº¡i Viá»‡t Nam. Báº£o hÃ nh chÃ­nh hÃ£ng, tÆ° váº¥n táº­n tÃ¢m, giao hÃ ng miá»…n phÃ­.",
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
