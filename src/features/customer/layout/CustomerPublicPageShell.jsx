import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";

export default async function CustomerPublicPageShell({ children, layoutData: providedLayoutData = null }) {
  const layoutData = providedLayoutData || (await getCustomerPublicLayoutData());

  return (
    <>
      <CustomerNavbar
        initialSection={layoutData.navbarSection}
        initialMenuProducts={layoutData.menuProducts}
      />
      {children}
      <CustomerFooter initialSection={layoutData.footerSection} />
    </>
  );
}
