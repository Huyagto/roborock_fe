import { getCustomerPublicLayoutData } from "./customerLayoutServerData";
import CustomerPublicPageShellClient from "./CustomerPublicPageShellClient";

export default async function CustomerPublicPageShell({ children, layoutData: providedLayoutData = null, navbarAlwaysVisible = false }) {
  const layoutData = providedLayoutData || (await getCustomerPublicLayoutData());

  return <CustomerPublicPageShellClient layoutData={layoutData} navbarAlwaysVisible={navbarAlwaysVisible}>{children}</CustomerPublicPageShellClient>;
}
