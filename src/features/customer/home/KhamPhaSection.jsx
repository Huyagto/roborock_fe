export default function KhamPhaSection() {
  return (
    <section className="khampha-section">
      <div className="khampha-grid">
        <div className="khampha-title-col">
          <h2 className="khampha-heading">
            <span className="khampha-heading-plain">Khám Phá </span>
            <span className="khampha-heading-accent">
              <svg
                className="khampha-underline"
                width="277"
                height="32"
                viewBox="0 0 277 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4.78967 28.0093C4.78967 28.0093 70.2479 -9.25004 61.0678 9.04694C51.8877 27.3439 49.0458 34.5137 87.8098 13.7044C111.359 1.0628 83.8185 26.6786 125.329 24.0172C151.048 22.3681 197.232 0.294995 272.21 10.7103"
                  stroke="#EA0029"
                  strokeWidth="7.18596"
                  strokeLinecap="round"
                />
              </svg>
              Roborock
            </span>
          </h2>
        </div>

        <div className="khampha-content-col">
          <div className="khampha-body">
            <p className="khampha-paragraph">
              Đón đầu xu hướng làm sạch thông minh và hiệu quả, với hơn 15 triệu sản phẩm được bán
              ra trên 170 quốc gia, Roborock hiện đã được Euromonitor chứng nhận là thương hiệu
              robot hút bụi &ldquo;bán chạy nhất trên toàn cầu&rdquo;.
            </p>
            <p className="khampha-paragraph">
              Với mục tiêu trở thành đơn vị dẫn đầu toàn cầu trong ngành thiết bị gia dụng thông
              minh, Roborock cam kết nâng cao chất lượng cuộc sống cho mọi gia đình.
            </p>
          </div>

          <a href="#" className="khampha-btn">
            <span>Xem thêm</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M2.85715 10.0001H17.1429M11.5873 15.5557L17.1429 10.0001L11.5873 4.44458"
                stroke="white"
                strokeWidth="1.42857"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
