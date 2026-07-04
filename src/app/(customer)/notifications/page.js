import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";

import NotificationsPageClient from "./NotificationsPageClient";

export default async function NotificationsPage() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <NotificationsPageClient />
    </CustomerPublicPageShell>
  );
}
