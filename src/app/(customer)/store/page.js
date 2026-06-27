import CustomerNavbar from "@/components/layout/CustomerNavbar";
import CustomerFooter from "@/components/layout/CustomerFooter";
import StoreIntroSection from "@/components/store/StoreIntroSection";
import ShowroomGallerySection from "@/components/store/ShowroomGallerySection";
import StoreLocatorSection from "@/components/store/StoreLocatorSection";
import StoreSupportSection from "@/components/store/StoreSupportSection";
import StoreNewsSection from "@/components/store/StoreNewsSection";

export const metadata = {
  title: "Cửa Hàng Trải Nghiệm Roborock | RoboPremium",
  description:
    "Khám phá hệ thống 10+ cửa hàng trải nghiệm Roborock uy tín tại Việt Nam. Bảo hành chính hãng, tư vấn tận tâm, giao hàng miễn phí.",
};

export default function StorePage() {
  return (
    <>
      <CustomerNavbar />
      <main>
        <StoreIntroSection />
        <ShowroomGallerySection />
        <StoreLocatorSection />
        <StoreSupportSection />
        <StoreNewsSection />
      </main>
      <CustomerFooter />
    </>
  );
}
