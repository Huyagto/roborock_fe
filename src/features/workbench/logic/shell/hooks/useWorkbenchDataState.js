import useAdminData from "@/features/system-admin/logic/hooks/useAdminData";
import useBodData from "@/features/executive/logic/hooks/useBodData";
import useInventoryData from "@/features/inventory/logic/hooks/useInventoryData";
import usePosData from "@/features/pos/logic/hooks/usePosData";
import useProcurementData from "@/features/procurement/logic/hooks/useProcurementData";
import useCustomerCareData from "@/features/customer-care/logic/hooks/useCustomerCareData";
import useTechData from "@/features/after-sales/logic/technical/hooks/useTechData";
import useWorkbenchCoreData from "./useWorkbenchCoreData";

export default function useWorkbenchDataState() {
  return {
    ...useWorkbenchCoreData(),
    ...useInventoryData(),
    ...usePosData(),
    ...useProcurementData(),
    ...useCustomerCareData(),
    ...useAdminData(),
    ...useBodData(),
    ...useTechData(),
  };
}
