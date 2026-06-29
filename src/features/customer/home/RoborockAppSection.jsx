"use client";

import { useSections } from "@/features/customer/api/customerData";

export default function RoborockAppSection() {
  const { data: sections = [] } = useSections({ pageKey: "home" });
  const appSections = sections.filter((section) => section.sectionKey === "roborock-app");
  const mainSection = appSections[0];
  const images = appSections
    .map((section, index) => ({
      src: section.imageUrl || section.desktopImageUrl || section.heroImageUrl || "",
      alt: section.title || "Roborock App",
      caption: section.subtitle || section.title || "",
      aspectClass: index % 2 === 0 ? "app-collage-img--landscape" : "app-collage-img--portrait",
    }))
    .filter((image) => image.src)
    .slice(0, 4);
  const visibleImages = images;

  if (!mainSection || !visibleImages.length) return null;

  return (
    <section className="roborock-app-section">
      <div className="app-collage-layout">
        {/* Left: text content */}
        <div className="app-text-col">
          <div className="app-heading-block">
            <h2 className="app-heading">
              <span className="app-heading-line">{mainSection.title || "Roborock App"}</span>
              <span className="app-heading-underlined">
                <svg
                  className="app-red-stroke"
                  viewBox="0 0 444 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <clipPath id="app-stroke-clip">
                    <rect width="444" height="32.0003" fill="white" />
                  </clipPath>
                  <path
                    clipPath="url(#app-stroke-clip)"
                    d="M7.67719 28.0098C7.67719 28.0098 112.599 -9.25014 97.8847 9.04715C83.17 27.3444 78.6148 34.5143 140.749 13.7046C178.496 1.06288 134.352 26.6791 200.888 24.0177C242.114 22.3686 316.14 0.295056 436.323 10.7105"
                    stroke="#EA0029"
                    strokeWidth="9.13717"
                    strokeLinecap="round"
                  />
                </svg>
                Tap. Tap. Clean.
              </span>
            </h2>
            <p className="app-description">{mainSection.description || mainSection.subtitle || ""}</p>
          </div>

          <a href={mainSection.ctaHref || "#roborock-app"} className="app-cta-btn">
            <span>{mainSection.ctaLabel || "Xem them"}</span>
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M2.85712 9.99981H17.1428M11.5873 15.5554L17.1428 9.99981L11.5873 4.44434"
                stroke="#343538"
                strokeWidth="1.42857"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        {/* Right: 2-column photo collage */}
        <div className="app-photo-grid">
          <div className="app-photo-col">
            {visibleImages.slice(0, 2).map((img) => (
              <div key={img.alt} className="app-photo-card">
                <div className={`app-photo-media ${img.aspectClass}`}>
                  <img src={img.src} alt={img.alt} />
                  <div className="app-photo-overlay" />
                  <p className="app-photo-caption">{img.caption}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="app-photo-col">
            {visibleImages.slice(2, 4).map((img) => (
              <div key={img.alt} className="app-photo-card">
                <div className={`app-photo-media ${img.aspectClass}`}>
                  <img src={img.src} alt={img.alt} />
                  <div className="app-photo-overlay" />
                  <p className="app-photo-caption">{img.caption}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
