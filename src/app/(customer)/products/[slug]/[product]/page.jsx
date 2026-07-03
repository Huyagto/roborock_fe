import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import ProductDetailPage from "@/features/customer/products/ProductDetail";

export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const { product } = await params;
  const title = String(product || "")
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return {
    title: title ? `${title} | Roborock Vietnam` : "Sản phẩm | Roborock Vietnam",
  };
}

export default async function ProductPage({ params }) {
  const { slug, product } = await params;

  return (
    <>
      <CustomerNavbar />
      <ProductDetailPage categorySlug={slug} productSlug={product} />
      <CustomerFooter />
    </>
  );
}
