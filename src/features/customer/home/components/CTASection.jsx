'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useProducts } from '@/features/catalog/logic/hooks/useProductData';

const CTA_THUMB_COLLAPSED_COUNT = 5;

export default function CTASection({ initialProduct = null }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeColor, setActiveColor] = useState(0);
  const [isThumbExpanded, setIsThumbExpanded] = useState(false);
  const { data: productData } = useProducts({ limit: 1 }, initialProduct ? [initialProduct] : null);
  const products = Array.isArray(productData) ? productData : [];

  const product = products[0];
  const gallery = product?.images?.length
    ? product.images
    : product?.image
      ? [{ url: product.image, alt: product.name }]
      : [];
  const colors = product?.colors?.length ? product.colors.map((hex) => ({ label: hex, hex })) : [];
  const activeImage = gallery[activeIndex] || gallery[0];
  const canExpandThumbs = gallery.length > CTA_THUMB_COLLAPSED_COUNT;
  const visibleGallery = isThumbExpanded ? gallery : gallery.slice(0, CTA_THUMB_COLLAPSED_COUNT);

  if (!product || !gallery.length) return null;

  function handleToggleThumbs() {
    if (isThumbExpanded && activeIndex >= CTA_THUMB_COLLAPSED_COUNT) {
      setActiveIndex(0);
    }

    setIsThumbExpanded((prev) => !prev);
  }

  return (
    <section className="featured-product-section" id="bao-hanh">
      <span id="cua-hang" className="anchor-target" aria-hidden="true" />
      <div className="featured-product-grid">
        <div className="gallery-container">
          <div className="gallery-viewer">
            <div className="gallery-sidebar">
              <div className={`gallery-thumbnails${isThumbExpanded ? ' gallery-thumbnails--expanded' : ''}`}>
                {visibleGallery.map((img, i) => (
                  <button
                    key={`${img.url}-${i}`}
                    type="button"
                    className={`gallery-thumb${i === activeIndex ? ' gallery-thumb--active' : ''}`}
                    onClick={() => setActiveIndex(i)}
                    aria-label={img.alt || product.name}
                  >
                    <Image src={img.url} alt={img.alt || product.name} className="gallery-thumb-img" width={96} height={96} sizes="96px" />
                  </button>
                ))}
              </div>

              {canExpandThumbs ? (
                <button
                  type="button"
                  className={`gallery-thumb-toggle${isThumbExpanded ? ' gallery-thumb-toggle--expanded' : ''}`}
                  onClick={handleToggleThumbs}
                  aria-label={isThumbExpanded ? 'Thu gọn danh sách ảnh' : 'Xem thêm ảnh'}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path
                      d="M4.5 7.125L9 11.625L13.5 7.125"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>

            <div className="gallery-main">
              <Image src={activeImage.url} alt={activeImage.alt || product.name} className="gallery-main-img" width={960} height={960} sizes="(max-width: 768px) 100vw, 55vw" />
            </div>
          </div>
        </div>

        <div className="product-info">
          <p className="product-category">{product.categoryName || 'Roborock'}</p>

          <div className="product-name-price-row">
            <h2 className="product-heading">{product.name}</h2>
            <span className="product-price">{product.price}</span>
          </div>

          <div className="color-picker">
            <div className="color-picker-label">
              <span className="color-label-text">Màu sắc:</span>
              <span className="color-selected-name">{colors[activeColor]?.label || ''}</span>
            </div>
            {colors.length ? (
              <div className="color-swatches">
                {colors.map((color, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`color-swatch${i === activeColor ? ' color-swatch--active' : ''}`}
                    style={{ background: color.hex }}
                    onClick={() => setActiveColor(i)}
                    aria-label={color.label}
                    title={color.label}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className="product-description">
            <p>{product.description || 'Thông tin sản phẩm được quản lý từ hệ thống CMS.'}</p>
          </div>

          <Link href={product.href} className="product-detail-link">
            <span>Xem chi tiết</span>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M2.57141 8.99993H15.4286M10.4286 14L15.4286 8.99993L10.4286 4"
                stroke="#343538"
                strokeWidth="1.28571"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <div className="product-share">
            <span className="product-share-label">Share:</span>
            <div className="product-share-icons">
              <a href="#" className="share-icon-link" aria-label="Chia sẻ Facebook">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M6.77365 17.25L6.75 9.75H3.75V6.75H6.75V4.875C6.75 2.09145 8.47373 0.75 10.9568 0.75C12.1463 0.75 13.1686 0.838553 13.4665 0.878138V3.78711L11.7443 3.78789C10.3938 3.78789 10.1323 4.4296 10.1323 5.37128V6.75H14.0625L12.5625 9.75H10.1323V17.25H6.77365Z"
                    fill="#343538"
                  />
                </svg>
              </a>
              <a href="#" className="share-icon-link" aria-label="Chia sẻ X">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M10.4238 7.85093L16.0004 1.5H14.6765L9.83055 7.01416L5.96503 1.5H1.5L7.35137 9.83677L1.5 16.5H2.8239L7.93838 10.6736L12.0225 16.5H16.4875M3.2985 2.47419H5.32806L14.6765 15.5695H12.6469"
                    fill="#343538"
                  />
                </svg>
              </a>
              <a href="#" className="share-icon-link" aria-label="Chia sẻ Pinterest">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <g clipPath="url(#pinterest-clip)">
                    <path
                      d="M9 0.75C4.4625 0.75 0.75 4.4625 0.75 9C0.75 12.5063 2.95 15.4625 5.975 16.7C5.90625 16.0813 5.8375 15.05 5.975 14.3625C6.1125 13.7437 6.9375 10.2375 6.9375 10.2375C6.9375 10.2375 6.73125 9.68752 6.73125 9C6.73125 7.83127 7.41875 7.00625 8.24378 7.00625C8.93122 7.00625 9.27503 7.55625 9.27503 8.175C9.27503 8.86252 8.79375 9.96247 8.5875 10.925C8.38125 11.75 9 12.4375 9.825 12.4375C11.2688 12.4375 12.4375 10.925 12.4375 8.65628C12.4375 6.6625 10.9937 5.2875 9 5.2875C6.6625 5.2875 5.2875 7.075 5.2875 8.86252C5.2875 9.54998 5.5625 10.3063 5.90625 10.7188C5.975 10.7875 5.975 10.8562 5.975 10.925C5.90625 11.2 5.76875 11.75 5.76875 11.8875C5.7 12.025 5.63125 12.0938 5.49375 12.025C4.4625 11.5438 3.84375 10.0312 3.84375 8.86252C3.84375 6.25 5.76875 3.84375 9.27503 3.84375C12.1625 3.84375 14.3625 5.90625 14.3625 8.5875C14.3625 11.4062 12.575 13.7438 10.1 13.7438C9.27502 13.7438 8.45002 13.3313 8.175 12.7813C8.175 12.7813 7.7625 14.3625 7.69372 14.775C7.4875 15.4625 7.00625 16.3562 6.6625 16.9063C7.35 17.1125 8.175 17.25 9 17.25C13.5375 17.25 17.25 13.5375 17.25 9C17.25 4.4625 13.5375 0.75 9 0.75Z"
                      fill="#343538"
                    />
                  </g>
                  <defs>
                    <clipPath id="pinterest-clip">
                      <rect width="18" height="18" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </a>
              <a href="#" className="share-icon-link" aria-label="Chia sẻ Email">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <g clipPath="url(#email-clip)">
                    <path
                      d="M2.0475 1.15875C2.85 0.75 3.9 0.75 6 0.75H12C14.1 0.75 15.15 0.75 15.9525 1.15875C16.6581 1.51827 17.2317 2.09192 17.5912 2.7975C18 3.6 18 4.65 18 6.75V11.0753C18 13.1753 18 14.2253 17.5912 15.0278C17.2319 15.7336 16.6582 16.3075 15.9525 16.6672C15.15 17.0753 14.1 17.0753 12 17.0753H6C3.9 17.0753 2.85 17.0753 2.0475 16.6672C1.34181 16.3075 0.768142 15.7336 0.40875 15.0278C0 14.2253 0 13.1753 0 11.0753V6.75C0 4.65 0 3.6 0.40875 2.7975C0.76827 2.09192 1.34192 1.51827 2.0475 1.15875ZM4.2885 5.09625C3.6645 5.03225 3.11215 5.41667 3.02039 5.67417C2.90501 5.6013 2.9054 5.52619 2.92039 5.45318L4.2885 5.09625ZM4.2885 5.09625L5.12625 5.65425L5.31825 5.78175C6.798 6.76875 7.42275 7.17525 8.08275 7.33425C8.68596 7.47881 9.31479 7.47881 9.918 7.33425C10.5765 7.17525 11.202 6.76875 12.6818 5.78175L12.8738 5.65425L13.7115 5.09625C14.3978 4.99489 14.595 5.52619 14.5796 5.67417C14.5646 5.74703 14.5353 5.81619 14.4934 5.87766C14.4515 5.93913 14.3978 5.99167 14.3355 6.03225L13.4977 6.59025L13.3057 6.7185L13.2023 6.7875C11.8583 7.68375 11.058 8.21775 10.1798 8.42775C9.40423 8.61359 8.59577 8.61359 7.82025 8.42775C6.942 8.217 6.14175 7.68375 4.7985 6.7875L4.69425 6.71775L4.50225 6.59025L3.6645 6.03225C3.60215 5.99167 3.54848 5.93913 3.50658 5.87766C3.46468 5.81619 3.43538 5.74703 3.42039 5.67417C3.4054 5.6013 3.40501 5.52619 3.41925 5.45318C3.43349 5.38016 3.46206 5.3107 3.50333 5.2488C3.54459 5.1869 3.59772 5.13381 3.65964 5.09259C3.72157 5.05136 3.79105 5.02283 3.86407 5.00864C3.9371 4.99446 4.01221 4.99489 4.08506 5.00993C4.15792 5.02497 4.22706 5.05431 4.2885 5.09625Z"
                      fill="#343538"
                    />
                  </g>
                  <defs>
                    <clipPath id="email-clip">
                      <rect width="18" height="18" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
