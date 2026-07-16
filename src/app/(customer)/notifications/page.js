import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";

import NotificationsPageClient from "./NotificationsPageClient";

export default async function NotificationsPage() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <NotificationsPageClient />
    </CustomerPublicPageShell>
  );
}
