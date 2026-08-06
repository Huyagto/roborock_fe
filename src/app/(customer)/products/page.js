import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import RobotHutBuiSection from "@/features/catalog/components/catalog/RobotHutBuiSection";
import ProductCatalogSection from "@/features/catalog/components/catalog/ProductCatalogSection";
import BrandSlideshow from "@/features/catalog/components/catalog/BrandSlideshow";
import ReadMoreSection from "@/features/catalog/components/catalog/ReadMoreSection";
import { getServerSections } from "@/features/content/logic/api/contentServerGateway";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import { getServerCategories, getServerRawProducts } from "@/features/catalog/logic/api/catalogServerGateway";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export const metadata = {
  title: "Robot hút bụi Roborock | RoboPremium",
  description:
    "Khám phá danh mục robot hút bụi Roborock, so sánh các dòng Saros, Qrevo và Q Series.",
};

export default async function ProductPage({ searchParams }) {
  const { search = "" } = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const searchQuery = Array.isArray(search) ? search[0] : search;
  const [layoutData, categories, productSections] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerCategories({}, {}, false),
    getServerSections({ pageKey: "product" }),
  ]);
  const readMoreSection = productSections.find((section) => section.key === "product.read-more") || null;
  const allProducts = await getServerRawProducts({
    limit: 100,
    status: "ACTIVE",
    search: searchQuery.trim() || undefined,
  });

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <RobotHutBuiSection initialCategories={categories} />
      <ProductCatalogSection searchQuery={searchQuery} initialProducts={allProducts} />
      <BrandSlideshow initialSections={productSections} />
      <ReadMoreSection initialSection={readMoreSection} initialSectionResolved />
    </CustomerPublicPageShell>
  );
}
