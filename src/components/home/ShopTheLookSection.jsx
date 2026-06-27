"use client";
import { useState } from "react";

const PRODUCTS = [
  {
    id: "saros-20-sonic",
    name: "Roborock Saros 20 Sonic",
    vendor: "Roborock Vietnam",
    price: "35.990.000₫",
    badge: "Flagship",
    colors: ["#343538", "#fff"],
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/d23384fdf0fad3a50c13cfb2f20506d192ee943b?width=892",
    href: "#",
  },
  {
    id: "saros-20",
    name: "Roborock Saros 20",
    vendor: "Roborock Vietnam",
    price: "32.990.000₫",
    badge: "Flagship",
    colors: ["#343538", "#fff"],
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/9b8a38903988935d8f14f5ba3435b27933496323?width=892",
    href: "#",
  },
];

const HOTSPOTS = [
  {
    id: "saros-20",
    name: "Roborock Saros 20",
    price: "32.990.000₫",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/9b8a38903988935d8f14f5ba3435b27933496323?width=102",
    x: "45.3%",
    y: "81.5%",
  },
  {
    id: "saros-20-sonic",
    name: "Roborock Saros 20 Sonic",
    price: "35.990.000₫",
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/35279ad3149d3594f557b906d912e2deba73a789?width=102",
    x: "65.4%",
    y: "86.5%",
  },
];

export default function ShopTheLookSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);

  const product = PRODUCTS[activeSlide];

  return (
    <section className="shop-look-section">
      <div className="shop-look-grid">
        {/* Left: lifestyle image with hotspots */}
        <div className="shop-look-image-wrap">
          <img
            className="shop-look-image"
            src="https://api.builder.io/api/v1/image/assets/TEMP/28d610df83f72d1e870baec468b4cb8daef63b11?width=2352"
            alt="Roborock lifestyle"
          />
          {HOTSPOTS.map((spot) => (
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
                    <img
                      className="hotspot-thumb"
                      src={spot.image}
                      alt={spot.name}
                    />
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
              <img
                className="shop-look-card-img"
                src={product.image}
                alt={product.name}
              />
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
            {PRODUCTS.map((_, i) => (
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
