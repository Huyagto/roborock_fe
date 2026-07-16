import { getCustomerPublicLayoutData } from "@/features/customer/layout/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/shell/CustomerPublicPageShell";
import ProfilePage from "@/features/customer/profile/profile-page/ProfilePage";
import { customerSearchParamsSchema, parseSearchParams } from "@/shared/validation/searchParams";

export default async function Page({ searchParams }) {
  const params = parseSearchParams(customerSearchParamsSchema, await searchParams);
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData}>
      <ProfilePage redirectTo={params?.redirect || ""} />
    </CustomerPublicPageShell>
  );
}
