const COLLAGE_IMAGES = [
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/ed990d575db132bbd6e2b86a1cca3e05a8dc97b1?width=1140",
    alt: "Lập bản đồ 3D thông minh",
    caption: "Lập bản đồ 3D\nthông minh",
    aspectClass: "app-collage-img--landscape",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/27c0a825df0a0e25a31fb44253df1a837bdb34a3?width=1140",
    alt: "Cá nhân hóa các tác vụ làm sạch",
    caption: "Cá nhân hóa các\ntác vụ làm sạch",
    aspectClass: "app-collage-img--portrait",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/e2efe0e188bbdd1ec0320f09db7421ad5fe4b0c6?width=1140",
    alt: "Đề xuất vùng nguy hiểm cần tránh",
    caption: "Đề xuất vùng nguy\nhiểm cần tránh",
    aspectClass: "app-collage-img--portrait",
  },
  {
    src: "https://api.builder.io/api/v1/image/assets/TEMP/f4e452b1e2a9dc5c3a88fc20aaafb9122e8c502d?width=1140",
    alt: "Kiểm tra quá trình dọn dẹp mọi lúc",
    caption: "Kiểm tra quá trình\ndọn dẹp mọi lúc",
    aspectClass: "app-collage-img--landscape",
  },
];

export default function RoborockAppSection() {
  return (
    <section className="roborock-app-section">
      <div className="app-collage-layout">
        {/* Left: text content */}
        <div className="app-text-col">
          <div className="app-heading-block">
            <h2 className="app-heading">
              <span className="app-heading-line">Roborock App</span>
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
            <p className="app-description">
              Chỉ cần chạm vào điện thoại và để robot hút bụi bắt đầu làm việc
              theo ý muốn của bạn. Tận hưởng trải nghiệm dọn dẹp không âu lo
              với Roborock App!
            </p>
          </div>

          <a href="#" className="app-cta-btn">
            <span>Trải nghiệm thử</span>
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
            {[COLLAGE_IMAGES[0], COLLAGE_IMAGES[1]].map((img) => (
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
            {[COLLAGE_IMAGES[2], COLLAGE_IMAGES[3]].map((img) => (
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
