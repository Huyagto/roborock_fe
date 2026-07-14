import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import RobotHutBuiSection from "@/features/customer/products/RobotHutBuiSection/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/ProductCatalogSection/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/BrandSlideshow/BrandSlideshow";
import ReadMoreSection from "@/features/customer/products/ReadMoreSection/ReadMoreSection";
import {
  getCustomerPublicLayoutData,
  getServerCategories,
  getServerRawProducts,
  getServerSection,
  getServerSections,
} from "@/features/customer/api/customerServerData";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Robot hút bụi Roborock | RoboPremium",
  description:
    "Khám phá danh mục robot hút bụi Roborock, so sánh các dòng Saros, Qrevo và Q Series.",
};

export default async function ProductPage({ searchParams }) {
  const { search = "" } = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const searchQuery = Array.isArray(search) ? search[0] : search;
  const [layoutData, categories, productSections, readMoreSection] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerCategories({}, {}, false),
    getServerSections({ pageKey: "product" }, { next: { revalidate: 0 } }),
    getServerSection("products.read-more", { next: { revalidate: 0 } }),
  ]);
  const allProducts = await getServerRawProducts({ limit: 100, status: "ACTIVE" });

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <RobotHutBuiSection initialCategories={categories} />
      <ProductCatalogSection searchQuery={searchQuery} initialProducts={allProducts} />
      <BrandSlideshow initialSections={productSections} />
      <ReadMoreSection initialSection={readMoreSection} />
    </CustomerPublicPageShell>
  );
}
