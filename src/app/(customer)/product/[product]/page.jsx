import { notFound } from "next/navigation";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import ProductDetailPage from "@/features/customer/products/product-detail/ProductDetailPage";
import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import { getServerProduct, getServerProducts } from "@/features/customer/products/api/productServerApi";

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

export default async function ProductDetailRoute({ params }) {
  const { product: productSlug } = await params;
  let initialProduct;

  try {
    initialProduct = await getServerProduct(productSlug);
  } catch {
    notFound();
  }

  const [layoutData, relatedProducts] = await Promise.all([
    getCustomerPublicLayoutData(),
    getServerProducts({ categorySlug: initialProduct.categorySlug, limit: 12 }),
  ]);
  const initialRelatedProducts = (relatedProducts || []).filter((item) => item.slug !== initialProduct.slug);

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <ProductDetailPage
        categorySlug={initialProduct.categorySlug}
        productSlug={productSlug}
        initialProduct={initialProduct}
        initialRelatedProducts={initialRelatedProducts}
      />
    </CustomerPublicPageShell>
  );
}
