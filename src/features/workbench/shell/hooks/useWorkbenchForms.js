import useInventoryForms from "@/features/workbench/sections/inventory/hooks/useInventoryForms";
import useOperationsForms from "@/features/workbench/sections/operations/hooks/useOperationsForms";
import usePosForms from "@/features/workbench/sections/pos/hooks/usePosForms";
import useServiceForms from "@/features/workbench/sections/service/hooks/useServiceForms";
import useTechForms from "@/features/workbench/sections/tech/hooks/useTechForms";

export default function useWorkbenchForms() {
  return {
    ...useInventoryForms(),
    ...useOperationsForms(),
    ...usePosForms(),
    ...useServiceForms(),
    ...useTechForms(),
  };
}
