import { getCustomerPublicLayoutData } from "../../logic/shell/customerLayoutServerData";
import CustomerPublicPageShellClient from "../../ui/shell/CustomerPublicPageShellClient";

export default async function CustomerPublicPageShell({ children, layoutData: providedLayoutData = null, navbarAlwaysVisible = false }) {
  const layoutData = providedLayoutData || (await getCustomerPublicLayoutData());

  return <CustomerPublicPageShellClient layoutData={layoutData} navbarAlwaysVisible={navbarAlwaysVisible}>{children}</CustomerPublicPageShellClient>;
}
