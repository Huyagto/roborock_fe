import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import RobotHutBuiSection from "@/features/customer/products/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/BrandSlideshow";
import ReadMoreSection from "@/features/customer/products/ReadMoreSection";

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
