import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShellClient from "@/features/customer/layout/CustomerPublicPageShellClient";

export default async function CustomerPublicPageShell({ children, layoutData: providedLayoutData = null, navbarAlwaysVisible = false }) {
  const layoutData = providedLayoutData || (await getCustomerPublicLayoutData());

  return <CustomerPublicPageShellClient layoutData={layoutData} navbarAlwaysVisible={navbarAlwaysVisible}>{children}</CustomerPublicPageShellClient>;
}
