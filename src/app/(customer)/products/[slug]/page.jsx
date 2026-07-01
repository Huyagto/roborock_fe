import { notFound } from "next/navigation";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import RobotHutBuiSection from "@/features/customer/products/RobotHutBuiSection";
import ProductCatalogSection from "@/features/customer/products/ProductCatalogSection";
import BrandSlideshow from "@/features/customer/products/BrandSlideshow";
import ReadMoreSection from "@/features/customer/products/ReadMoreSection";

const COLLECTIONS = {
  "robot-hut-bui": {
    slug: "robot-hut-bui",
    title: "Robot Hút Bụi",
    breadcrumbLabel: "Robot Hút Bụi",
    description:
      "Khám phá danh mục robot hút bụi Roborock, so sánh các dòng Saros, Qrevo và Q Series.",
    heroImage:
      "https://cdn.shopify.com/s/files/1/0668/1703/2388/files/robot-hut-bui-roborock-sach-sau-tien-loi-1_2048x2048.jpg?v=1759494913",
    heroAlt: "Robot hút bụi Roborock trong không gian gia đình",
  },
  "may-hut-bui-lau-nha": {
    slug: "may-hut-bui-lau-nha",
    title: "Máy Hút Bụi Lau Nhà",
    breadcrumbLabel: "Máy Hút Bụi Lau Nhà",
    description:
      "Khám phá máy hút bụi lau nhà Roborock cho nhu cầu làm sạch linh hoạt, mạnh mẽ và gọn nhẹ.",
    heroImage:
      "https://cdn.shopify.com/s/files/1/0668/1703/2388/files/top-may-hut-bui-da-nang-sach-bong-moi-ngoc-ngach-1_2048x2048.jpg?v=1759497113",
    heroAlt: "Máy hút bụi lau nhà Roborock trong không gian sống hiện đại",
  },
};

export function generateStaticParams() {
  return Object.keys(COLLECTIONS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = COLLECTIONS[slug];

  if (!collection) {
    return {};
  }

  return {
    title: `${collection.title} Roborock | RoboPremium`,
    description: collection.description,
  };
}

export default async function ProductCollectionPage({ params }) {
  const { slug } = await params;
  const collection = COLLECTIONS[slug];

  if (!collection) {
    notFound();
  }

  return (
    <>
      <CustomerNavbar />
      <RobotHutBuiSection collection={collection} />
      <ProductCatalogSection categorySlug={slug} productSlug={slug} />
      <BrandSlideshow slug={slug} />
      <ReadMoreSection slug={slug} />
      <CustomerFooter />
    </>
  );
}
