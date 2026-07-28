import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import ProductDetailPage from "@/features/catalog/components/detail/ProductDetailPage";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import { getServerProduct, getServerProducts } from "@/features/catalog/logic/api/catalogServerGateway";

export const dynamic = "force-dynamic";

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
  console.log("[ProductPage] params", { slug, product });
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
