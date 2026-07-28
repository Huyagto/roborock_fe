import useInventoryForms from "@/features/inventory/logic/hooks/useInventoryForms";
import useOperationsForms from "@/features/operations/logic/hooks/useOperationsForms";
import usePosForms from "@/features/pos/logic/hooks/usePosForms";
import useCustomerCareForms from "@/features/customer-care/logic/hooks/useCustomerCareForms";
import useTechForms from "@/features/after-sales/logic/technical/hooks/useTechForms";

export default function useWorkbenchForms() {
  return {
    ...useInventoryForms(),
    ...useOperationsForms(),
    ...usePosForms(),
    ...useCustomerCareForms(),
    ...useTechForms(),
  };
}
