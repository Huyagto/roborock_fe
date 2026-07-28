import { getImageUrl, slugify } from "./productMappingPrimitives";

export function mapCategory(category, products = []) {
  const slug = slugify(category.slug || category.name || category.title || category.id);

  return {
    id: category.id,
    slug,
    title: category.name || category.title || "Danh mục",
    subtitle: category.description || "",
    count: products.filter((product) => product.categorySlug === slug).length,
    image: getImageUrl(category),
    href: `/products/${slug}`,
    source: category,
  };
}
