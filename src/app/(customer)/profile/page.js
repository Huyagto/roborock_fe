import { getCustomerPublicLayoutData } from "@/features/customer/api/customerServerData";
import CustomerPublicPageShell from "@/features/customer/layout/CustomerPublicPageShell";
import ProfilePage from "@/features/customer/profile/ProfilePage/ProfilePage";

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <ProfilePage redirectTo={params?.redirect || ""} />
    </CustomerPublicPageShell>
  );
}
