import useAdminData from "@/features/workbench/sections/admin/hooks/useAdminData";
import useBodData from "@/features/workbench/sections/bod/hooks/useBodData";
import useInventoryData from "@/features/workbench/sections/inventory/hooks/useInventoryData";
import usePosData from "@/features/workbench/sections/pos/hooks/usePosData";
import useProcurementData from "@/features/workbench/sections/procurement/hooks/useProcurementData";
import useServiceData from "@/features/workbench/sections/service/hooks/useServiceData";
import useTechData from "@/features/workbench/sections/tech/hooks/useTechData";
import useWorkbenchCoreData from "./useWorkbenchCoreData";

export default function useWorkbenchDataState() {
  return {
    ...useWorkbenchCoreData(),
    ...useInventoryData(),
    ...usePosData(),
    ...useProcurementData(),
    ...useServiceData(),
    ...useAdminData(),
    ...useBodData(),
    ...useTechData(),
  };
}
