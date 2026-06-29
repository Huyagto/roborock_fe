"use client";
import { useState } from "react";
import { useProducts, useSection } from "@/features/customer/api/customerData";

export default function ShopTheLookSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const { data: products = [] } = useProducts({ limit: 4 });
  const { data: section } = useSection("home.shop-the-look");
  const visibleProducts = products;
  const hotspots = visibleProducts.slice(0, 2).map((item, index) => ({
    ...item,
    x: index === 0 ? "45.3%" : "65.4%",
    y: index === 0 ? "81.5%" : "86.5%",
  }));
  const lifestyleImage =
    section?.imageUrl ||
    section?.desktopImageUrl ||
    section?.heroImageUrl ||
    "";

  const product = visibleProducts[activeSlide] || visibleProducts[0];

  if (!lifestyleImage || !product) return null;

  return (
    <section className="shop-look-section">
      <div className="shop-look-grid">
        <div className="shop-look-image-wrap">
          {lifestyleImage ? <img className="shop-look-image" src={lifestyleImage} alt={section?.title || "Roborock lifestyle"} /> : null}
          {hotspots.map((spot) => (
            <div
              key={spot.id}
              className="shop-look-hotspot"
              style={{ left: spot.x, top: spot.y }}
              onMouseEnter={() => setActiveHotspot(spot.id)}
              onMouseLeave={() => setActiveHotspot(null)}
            >
              <div className="hotspot-ring" />
              <div className="hotspot-dot" />
              {activeHotspot === spot.id && (
                <div className="hotspot-tooltip">
                  <div className="hotspot-thumb-wrap">
                    {spot.image ? <img className="hotspot-thumb" src={spot.image} alt={spot.name} /> : null}
                  </div>
                  <div className="hotspot-info">
                    <p className="hotspot-name">{spot.name}</p>
                    <p className="hotspot-price">{spot.price}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Right: heading */}
        <div className="shop-look-heading-wrap">
          <div className="shop-look-heading-inner">
            <p className="shop-look-eyebrow">Đồng Hành Cùng Bạn</p>
            <h2 className="shop-look-title">
              <span>Kiến Tạo Cuộc Sống&nbsp;</span>
              <span className="shop-look-title-highlight">
                <svg
                  className="shop-look-underline"
                  viewBox="0 0 259 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M4.47827 28.0101C4.47827 28.0101 65.6829 -9.25028 57.0993 9.0472C48.5157 27.3447 45.8586 34.5146 82.1036 13.7047C104.122 1.06284 78.3716 26.6793 117.184 24.0179C141.233 22.3688 184.415 0.295016 254.521 10.7106"
                    stroke="#EA0029"
                    strokeWidth="6.92544"
                    strokeLinecap="round"
                  />
                </svg>
                Trọn Vẹn
              </span>
            </h2>
          </div>
        </div>

        {/* Right: product card */}
        <div className="shop-look-carousel-wrap">
          <a href={product.href} className="shop-look-card">
            <div className="shop-look-card-media">
              {product.image ? <img className="shop-look-card-img" src={product.image} alt={product.name} /> : null}
              {product.badge && (
                <span className="shop-look-badge">{product.badge}</span>
              )}
            </div>
            <div className="shop-look-card-content">
              <p className="shop-look-card-vendor">{product.vendor}</p>
              <div className="shop-look-card-details">
                <p className="shop-look-card-name">{product.name}</p>
                <p className="shop-look-card-price">{product.price}</p>
              </div>
              <div className="shop-look-card-colors">
                {product.colors.map((color, i) => (
                  <span
                    key={i}
                    className="shop-look-color-swatch"
                    style={{
                      background: color,
                      border: color === "#fff" ? "1px solid #EEE" : "none",
                    }}
                  />
                ))}
              </div>
            </div>
          </a>

          {/* Carousel dots */}
          <div className="shop-look-dots">
            {visibleProducts.map((_, i) => (
              <button
                key={i}
                className={`shop-look-dot${activeSlide === i ? " shop-look-dot--active" : ""}`}
                onClick={() => setActiveSlide(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
