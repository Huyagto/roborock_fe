import { useCallback } from "react";
import { hasPermission } from "@/shared/lib/access";
import ContentCategoriesSection from "@/features/content/components/management/ContentCategoriesSection";
import ContentOverviewSection from "@/features/content/components/management/ContentOverviewSection";
import ContentProductsSection from "@/features/content/components/management/ContentProductsSection";
import ContentHiddenProductsSection from "@/features/content/components/management/ContentHiddenProductsSection";
import ContentPageSectionsSection from "@/features/content/components/management/ContentPageSectionsSection";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const CONTENT_SECTION_BY_ACTIVE_ID = {
  products: "products",
  hiddenProducts: "hiddenProducts",
  catalog: "categories",
  sections: "sections",
};

const ACTIVE_ID_BY_CONTENT_SECTION = {
  products: "products",
  hiddenProducts: "hiddenProducts",
  categories: "catalog",
  sections: "sections",
};

export default function ContentSection({
  activeId,
  user,
  setActiveId,
  refreshToken = 0,
}) {
  const noopPreviewChange = useCallback(() => {}, []);

  const handleSetContentSection = useCallback((sectionKey) => {
    const nextActiveId = ACTIVE_ID_BY_CONTENT_SECTION[sectionKey];
    if (nextActiveId) {
      setActiveId(nextActiveId);
    }
  }, [setActiveId]);

  const contentSection = CONTENT_SECTION_BY_ACTIVE_ID[activeId] || "products";

  return (
    <section className={styles.stack}>
      {contentSection === "products" && hasPermission(user, "product.read") ? (
        <ContentProductsSection user={user} onPreviewChange={noopPreviewChange} setActiveId={setActiveId} />
      ) : null}
      {contentSection === "hiddenProducts" && hasPermission(user, "product.read") ? (
        <ContentHiddenProductsSection user={user} onPreviewChange={noopPreviewChange} />
      ) : null}
      {contentSection === "categories" && hasPermission(user, "category.read") ? (
        <ContentCategoriesSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} />
      ) : null}
      {contentSection === "sections" && hasPermission(user, "page_section.read") ? (
        <ContentPageSectionsSection user={user} onPreviewChange={noopPreviewChange} />
      ) : null}
      {!["products", "hiddenProducts", "categories", "sections"].includes(contentSection) ? (
        <section className={styles.panel}>
          <ContentOverviewSection setActiveSection={handleSetContentSection} user={user} />
        </section>
      ) : null}
    </section>
  );
}

