import { getCustomerPublicLayoutData } from "@/features/customer/layout/logic/shell/customerLayoutServerData";
import CustomerPublicPageShell from "@/features/customer/layout/components/shell/CustomerPublicPageShell";
import WarrantyCheckPage from "@/features/support/components/warranty-check-page/WarrantyCheckPage";

export const metadata = {
  title: "Tra cứu bảo hành của tôi | RoboPremium",
  description: "Xem thời hạn đổi mới và bảo hành của từng sản phẩm đã mua.",
};

export default async function Page() {
  const layoutData = await getCustomerPublicLayoutData();

  return (
    <CustomerPublicPageShell layoutData={layoutData} navbarAlwaysVisible>
      <WarrantyCheckPage />
    </CustomerPublicPageShell>
  );
}
