import { notFound } from "next/navigation";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import ProductDetailPage from "@/features/catalog/components/detail/ProductDetailPage";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import { getServerProduct, getServerProducts } from "@/features/catalog/logic/api/catalogServerGateway";

export const revalidate = 60;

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

export default async function ProductDetailRoute({ params }) {
  const { product: productSlug } = await params;
  const [layoutData, initialProduct] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerProduct(productSlug).catch(() => null),
  ]);
  if (!initialProduct) {
    notFound();
  }
  const relatedProducts = await getServerProducts({ categorySlug: initialProduct.categorySlug, limit: 8 });

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <ProductDetailPage
        categorySlug={initialProduct.categorySlug}
        productSlug={productSlug}
        initialProduct={initialProduct}
        initialRelatedProducts={relatedProducts.filter((item) => item.slug !== initialProduct.slug)}
      />
    </CustomerPublicPageShell>
  );
}
