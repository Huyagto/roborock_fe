const CATEGORY_ROUTE_SLUGS = {
  "may-hut-bui": "may-hut-bui-lau-nha",
};

const KNOWN_FAMILIES = [
  { token: "qrevo", label: "Qrevo", type: "robot" },
  { token: "saros", label: "Saros", type: "robot" },
  { token: "s8", label: "S8", type: "robot" },
  { token: "q8", label: "Q8", type: "robot" },
  { token: "q7", label: "Q7", type: "robot" },
  { token: "q5", label: "Q5", type: "robot" },
  { token: "dyad", label: "Dyad", type: "vacuum" },
  { token: "flexi", label: "Flexi", type: "vacuum" },
  { token: "f25", label: "F25", type: "vacuum" },
  { token: "h60", label: "H60", type: "vacuum" },
  { token: "h5", label: "H5", type: "vacuum" },
];

const ACCESSORY_KEYWORDS = [
  "phu kien",
  "phụ kiện",
  "thay the",
  "thay thế",
  "loi loc",
  "lõi lọc",
  "choi",
  "chổi",
  "gie",
  "giẻ",
  "nuoc lau",
  "nước lau",
  "binh dung",
  "bình đựng",
  "combo",
];

const MENU_DATA = {
  robot: {
    id: "robot-mega-menu",
    label: "Danh mục Robot Hút Bụi",
    href: "/products/robot-hut-bui",
    categorySlug: "robot-hut-bui",
    allLabel: "Robot Hút Bụi",
    accessoryLabel: "Phụ kiện",
  },
  vacuum: {
    id: "vacuum-mega-menu",
    label: "Danh mục Máy Hút Bụi",
    href: "/products/may-hut-bui-lau-nha",
    categorySlug: "may-hut-bui",
    allLabel: "Máy Hút Bụi",
    accessoryLabel: "Phụ kiện",
  },
};

export { ACCESSORY_KEYWORDS, CATEGORY_ROUTE_SLUGS, KNOWN_FAMILIES, MENU_DATA };
