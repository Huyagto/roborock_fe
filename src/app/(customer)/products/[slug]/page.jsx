import { notFound } from "next/navigation";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import RobotHutBuiSection from "@/features/customer/products/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/BrandSlideshow";
import ReadMoreSection from "@/features/customer/products/ReadMoreSection";
import {
  getCustomerPublicLayoutData,
  getServerCategories,
  getServerRawProducts,
  getServerSection,
  getServerSections,
} from "@/features/customer/api/customerServerData";

const COLLECTION_SLUGS = new Set(["robot-hut-bui", "may-hut-bui-lau-nha"]);
const COLLECTION_TITLES = {
  "robot-hut-bui": "Robot hút bụi",
  "may-hut-bui-lau-nha": "Máy hút bụi lau nhà",
};

export function generateStaticParams() {
  return Array.from(COLLECTION_SLUGS).map((slug) => ({ slug }));
}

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

export default async function ProductCollectionPage({ params }) {
  const { slug } = await params;

  if (!COLLECTION_SLUGS.has(slug)) {
    notFound();
  }

  const [layoutData, categories, productSections, readMoreSection] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerCategories({}, {}, false),
    getServerSections({ pageKey: "product" }),
    getServerSection("products.read-more"),
  ]);
  const initialProducts = await getServerRawProducts({ limit: 100, status: "ACTIVE" });

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <RobotHutBuiSection collection={{ slug }} initialCategories={categories} />
      <ProductCatalogSection categorySlug={slug} productSlug={slug} initialProducts={initialProducts} />
      <BrandSlideshow slug={slug} initialSections={productSections} />
      <ReadMoreSection slug={slug} initialSection={readMoreSection} />
    </CustomerPublicPageShell>
  );
}
