import "server-only";

import { getServerSection } from "@/features/content/logic/api/contentServerGateway";

export async function getCustomerPublicLayoutData() {
  const [navbarSection, footerSection] = await Promise.all([
    getServerSection("layout.customer-navbar"),
    getServerSection("layout.customer-footer"),
  ]);

  return { navbarSection, footerSection, menuProducts: null };
}
