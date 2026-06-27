const HANDHELD_PRODUCTS = [
  {
    id: 1,
    name: "Roborock H13 Pro",
    desc: "Lực hút 26.500 Pa, pin 90 phút, đầu chải điện chống rối tóc.",
    price: "8.990.000 ₫",
    badge: "Bán Chạy",
  },
  {
    id: 2,
    name: "Roborock H12 Flex",
    desc: "Thiết kế linh hoạt, ống cong 270°, sạc nhanh 2.5 giờ.",
    price: "6.490.000 ₫",
    badge: "Mới",
  },
];

export default function MayHutBuiSection() {
  return (
    <section className="mayhutbui-section" id="may-hut-bui">
      <div className="mayhutbui-inner">
        <div className="mayhutbui-text">
          <span className="section-eyebrow">Máy Hút Bụi Cầm Tay</span>
          <h2 className="section-title">Mạnh Mẽ.<br />Linh Hoạt. Không Dây.</h2>
          <p className="mayhutbui-desc">
            Dòng máy hút bụi cầm tay không dây Roborock — công suất vượt trội,
            thiết kế gọn nhẹ, phù hợp mọi bề mặt từ sàn đến trần nhà.
          </p>
          <div className="mayhutbui-cards">
            {HANDHELD_PRODUCTS.map((p) => (
              <div key={p.id} className="mayhutbui-card">
                {p.badge && <span className="product-badge">{p.badge}</span>}
                <h3 className="mayhutbui-card-name">{p.name}</h3>
                <p className="mayhutbui-card-desc">{p.desc}</p>
                <span className="product-card-price">{p.price}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mayhutbui-visual">
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/3888073476082b378493538c0bbc342a3d868bc9?width=600"
            alt="Roborock handheld vacuum"
            className="mayhutbui-img"
          />
        </div>
      </div>
    </section>
  );
}
