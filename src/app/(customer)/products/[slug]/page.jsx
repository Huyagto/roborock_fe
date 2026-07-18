import { notFound } from "next/navigation";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import RobotHutBuiSection from "@/features/customer/products/robot-hut-bui-section/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/product-catalog-section/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/brand-slideshow/BrandSlideshow";
import { getServerSections } from "@/features/customer/content/api/contentServerApi";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import { getServerCategories, getServerRawProducts } from "@/features/customer/products/api/productServerApi";

const COLLECTION_SLUGS = new Set(["robot-hut-bui", "may-hut-bui-lau-nha"]);
const COLLECTION_TITLES = {
  "robot-hut-bui": "Robot hút bụi",
  "may-hut-bui-lau-nha": "Máy hút bụi lau nhà",
};

function formatCollectionTitle(slug) {
  return COLLECTION_TITLES[slug] || "Sản phẩm";
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  if (!COLLECTION_SLUGS.has(slug)) {
    return {};
  }

  return {
    title: `${formatCollectionTitle(slug)} Roborock | RoboPremium`,
  };
}

export default async function ProductCollectionPage({ params, searchParams }) {
  const { slug } = await params;
  const { group = "all" } = await searchParams;
  const initialGroup = Array.isArray(group) ? group[0] : group;

  if (!COLLECTION_SLUGS.has(slug)) {
    notFound();
  }

  const [layoutData, categories, productSections] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerCategories({}, {}, false),
    getServerSections({ pageKey: "product" }),
  ]);
  const initialProducts = await getServerRawProducts({ limit: 100, status: "ACTIVE" });

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <RobotHutBuiSection collection={{ slug }} initialCategories={categories} />
      <ProductCatalogSection categorySlug={slug} productSlug={slug} initialGroup={initialGroup} initialProducts={initialProducts} />
      <BrandSlideshow initialSections={productSections} />
    </CustomerPublicPageShell>
  );
}
