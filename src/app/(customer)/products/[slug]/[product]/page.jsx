import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import ProductDetailPage from "@/features/customer/products/ProductDetail";
import {
  getCustomerPublicLayoutData,
  getServerProduct,
  getServerProducts,
} from "@/features/customer/api/customerServerData";
import { mapProduct } from "@/features/customer/api/customerMappers";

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
  const [layoutData, initialProduct, relatedProducts] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerProduct(product),
    getServerProducts({ categorySlug: slug === "may-hut-bui-lau-nha" ? "may-hut-bui" : slug, limit: 12 }),
  ]);
  const initialRelatedProducts = (relatedProducts || []).filter((item) => item.slug !== initialProduct?.slug);

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <ProductDetailPage
        categorySlug={slug}
        productSlug={product}
        initialProduct={initialProduct}
        initialRelatedProducts={initialRelatedProducts}
      />
    </CustomerPublicPageShell>
  );
}
