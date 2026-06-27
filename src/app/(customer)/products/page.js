import CustomerNavbar from "@/components/layout/CustomerNavbar";
import CustomerFooter from "@/components/layout/CustomerFooter";
import RobotHutBuiSection from "@/features/products/RobotHutBuiSection";
import ProductCatalogSection from "@/features/products/ProductCatalogSection";
import BrandSlideshow from "@/features/products/BrandSlideshow";
import ReadMoreSection from "@/features/products/ReadMoreSection";

export const metadata = {
  title: "Robot hút bụi Roborock | RoboPremium",
  description:
    "Khám phá danh mục robot hút bụi Roborock, so sánh các dòng Saros, Qrevo và Q Series.",
};

export default async function ProductPage({ searchParams }) {
  const { search = "" } = await searchParams;
  const searchQuery = Array.isArray(search) ? search[0] : search;

  return (
    <>
      <CustomerNavbar />
      <RobotHutBuiSection />
      <ProductCatalogSection searchQuery={searchQuery} />
      <BrandSlideshow />
      <ReadMoreSection slug="robot-hut-bui" />
      <CustomerFooter />
    </>
  );
}
