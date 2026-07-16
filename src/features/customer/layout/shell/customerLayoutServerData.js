import "server-only";

import { getServerSection } from "@/features/customer/content/api/contentServerApi";
import { getServerMenuProducts } from "@/features/customer/products/api/productServerApi";

export async function getCustomerPublicLayoutData() {
  const [navbarSection, footerSection, menuProducts] = await Promise.all([
    getServerSection("layout.customer-navbar"),
    getServerSection("layout.customer-footer"),
    getServerMenuProducts({ limit: 100, status: "ACTIVE" }),
  ]);

  return { navbarSection, footerSection, menuProducts };
}
