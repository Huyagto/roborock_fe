export const CHECKOUT_SHIPPING = {
  name: "Nguyễn Văn A",
  phone: "(+84) 901 234 567",
  address: "123 Đường Lê Lợi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh",
};

export const CHECKOUT_BRANCH = {
  name: "Showroom RoboPremium - Quận 1",
  address: "88 Đồng Khởi, Quận 1",
  availability: "Sẵn kho: Giao trong 2h",
};

export const CHECKOUT_ITEMS = [
  {
    id: 1,
    name: "RoboUltra Pro X9",
    qty: 1,
    price: 38990000,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/6e4ca1a851f5537c369eccffca049950eee1713a?width=128",
  },
  {
    id: 2,
    name: "Cảm biến Precision Flow",
    qty: 1,
    price: 2249000,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/c95af72117fa20073a3afd87511c9db4afddc10f?width=128",
  },
];

export function getCheckoutTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { subtotal };
}
