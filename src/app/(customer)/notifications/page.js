import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";

import NotificationsPageView from "@/features/notifications/components/NotificationsPage";

export default async function NotificationsPage() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <NotificationsPageView />
    </CustomerPublicPageShell>
  );
}
