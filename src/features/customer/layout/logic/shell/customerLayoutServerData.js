import "server-only";

import { getServerSection } from "@/features/content/logic/api/contentServerGateway";
import { getServerMenuProducts } from "@/features/catalog/logic/api/catalogServerGateway";

export async function getCustomerPublicLayoutData() {
  const [navbarSection, footerSection, menuProducts] = await Promise.all([
    getServerSection("layout.customer-navbar"),
    getServerSection("layout.customer-footer"),
    getServerMenuProducts({ limit: 100, status: "ACTIVE" }),
  ]);

  return { navbarSection, footerSection, menuProducts };
}
