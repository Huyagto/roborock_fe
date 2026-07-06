import { useCallback } from "react";
import { hasPermission } from "@/shared/lib/access";
import ContentCategoriesSection from "@/features/workbench/sections/content/ContentCategoriesSection";
import ContentMediaSection from "@/features/workbench/sections/content/ContentMediaSection";
import ContentOverviewSection from "@/features/workbench/sections/content/ContentOverviewSection";
import ContentProductsSection from "@/features/workbench/sections/content/ContentProductsSection";
import ContentHiddenProductsSection from "@/features/workbench/sections/content/ContentHiddenProductsSection";
import ContentPageSectionsSection from "@/features/workbench/sections/content/ContentPageSectionsSection";
import styles from "../../views/RoleWorkbenchPage.module.css";

const CONTENT_SECTION_BY_ACTIVE_ID = {
  products: "products",
  hiddenProducts: "hiddenProducts",
  catalog: "categories",
  media: "media",
  sections: "sections",
};

const ACTIVE_ID_BY_CONTENT_SECTION = {
  products: "products",
  hiddenProducts: "hiddenProducts",
  categories: "catalog",
  media: "media",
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
        <ContentProductsSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} setActiveId={setActiveId} />
      ) : null}
      {contentSection === "hiddenProducts" && hasPermission(user, "product.read") ? (
        <ContentHiddenProductsSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} />
      ) : null}
      {contentSection === "categories" && hasPermission(user, "category.read") ? (
        <ContentCategoriesSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} />
      ) : null}
      {contentSection === "media" && (hasPermission(user, "banner.read") || hasPermission(user, "video.read")) ? (
        <ContentMediaSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} />
      ) : null}
      {contentSection === "sections" && hasPermission(user, "page_section.read") ? (
        <ContentPageSectionsSection user={user} onPreviewChange={noopPreviewChange} refreshToken={refreshToken} />
      ) : null}
      {!["products", "hiddenProducts", "categories", "media", "sections"].includes(contentSection) ? (
        <section className={styles.panel}>
          <ContentOverviewSection setActiveSection={handleSetContentSection} user={user} />
        </section>
      ) : null}
    </section>
  );
}

