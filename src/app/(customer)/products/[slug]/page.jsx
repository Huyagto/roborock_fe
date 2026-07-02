import { notFound } from "next/navigation";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import RobotHutBuiSection from "@/features/customer/products/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/BrandSlideshow";
import ReadMoreSection from "@/features/customer/products/ReadMoreSection";

const COLLECTION_SLUGS = new Set(["robot-hut-bui", "may-hut-bui-lau-nha"]);

export function generateStaticParams() {
  return Array.from(COLLECTION_SLUGS).map((slug) => ({ slug }));
}

function formatCollectionTitle(slug) {
  return String(slug || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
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

  return (
    <>
      <CustomerNavbar />
      <RobotHutBuiSection collection={{ slug }} />
      <ProductCatalogSection categorySlug={slug} productSlug={slug} />
      <BrandSlideshow slug={slug} />
      <ReadMoreSection slug={slug} />
      <CustomerFooter />
    </>
  );
}
