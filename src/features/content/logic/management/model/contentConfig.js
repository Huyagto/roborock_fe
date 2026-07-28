// Backoffice content-management form options.
export const PRODUCT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE", "OUT_OF_STOCK"];
export const CATEGORY_STATUS_OPTIONS = ["PUBLISHED", "DRAFT", "ARCHIVED"];
export const CONTENT_STATUS_OPTIONS = ["ACTIVE", "INACTIVE"];
export const CMS_TABLE_PAGE_SIZE = 6;

export const PAGE_OPTIONS = [
  { value: "home", label: "Trang chủ" },
  { value: "product", label: "Trang sản phẩm" },
  { value: "introduce", label: "Trang giới thiệu" },
  { value: "promotion", label: "Trang khuyến mãi" },
  { value: "store", label: "Trang cửa hàng" },
];

export const VIDEO_SECTION_OPTIONS = [
  { value: "home.hero", label: "Hero trang chủ" },
  { value: "home.brand_video", label: "Video thương hiệu trang chủ" },
  { value: "hero", label: "Hero chung" },
  { value: "product-intro", label: "Giới thiệu sản phẩm" },
  { value: "brand-story", label: "Câu chuyện thương hiệu" },
];

export const SECTION_OPTIONS = [
  { value: "home.hero", page: "Trang chủ", label: "Hero đầu trang", note: "Tiêu đề, CTA và media hero." },
  { value: "home.cta", page: "Trang chủ", label: "Khám phá Roborock", note: "Nội dung giới thiệu và CTA trên trang chủ." },
  { value: "home.shop-the-look", page: "Trang chủ", label: "Không gian sản phẩm", note: "Ảnh không gian, tiêu đề và các sản phẩm nổi bật." },
  { value: "home.roborock-app", page: "Trang chủ", label: "Roborock App", note: "Nội dung và bộ ảnh giới thiệu ứng dụng." },
  { value: "introduce.hero", page: "Giới thiệu", label: "Hero giới thiệu", note: "Nội dung mở đầu trang giới thiệu." },
  { value: "introduce.story", page: "Giới thiệu", label: "Câu chuyện thương hiệu", note: "Text và media cho story section." },
  { value: "introduce.core-values", page: "Giới thiệu", label: "Giá trị cốt lõi", note: "Nội dung và hình ảnh giá trị thương hiệu." },
  { value: "introduce.timeline", page: "Giới thiệu", label: "Hành trình phát triển", note: "Nội dung các cột mốc phát triển." },
  { value: "introduce.award-logos", page: "Giới thiệu", label: "Giải thưởng", note: "Logo và nội dung giải thưởng." },
  { value: "product.brand-slideshow", page: "Sản phẩm", label: "Slideshow thương hiệu", note: "Ảnh slideshow trên trang danh sách sản phẩm." },
  { value: "products.read-more", page: "Sản phẩm", label: "Nội dung đọc thêm", note: "Nội dung và ảnh giới thiệu cuối trang sản phẩm." },
];

export const PRODUCT_EMPTY = {
  name: "", brand: "", badge: "", shortDescription: "", description: "", categoryId: "",
  featuresText: "", specificationsText: "", priceOnline: "", pricePos: "", warrantyMonths: "24",
  metaTitle: "", metaDescription: "", displayStatus: "ACTIVE", isFeatured: false, sortOrder: 0,
};
export const CATEGORY_EMPTY = { name: "", description: "", heroAlt: "", parentId: "", sortOrder: 0, status: "PUBLISHED", image: null, heroImage: null };
export const BANNER_EMPTY = { pageKey: "home", title: "", subtitle: "", ctaText: "", ctaLink: "", alt: "", desktopImage: null, mobileImage: null, startAt: "", endAt: "", sortOrder: 0, status: "ACTIVE" };
export const VIDEO_EMPTY = { sectionKey: "home.hero", title: "", description: "", videoUrl: "", video: null, poster: null, autoplay: false, muted: true, loop: false, sortOrder: 0, status: "ACTIVE" };
export const SECTION_EMPTY = { eyebrow: "", title: "", subtitle: "", description: "", ctaLabel: "", ctaHref: "", imageUrl: "", imageAlt: "", sortOrder: 0, status: "ACTIVE" };
