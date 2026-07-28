import useAdminUiState from "@/features/system-admin/logic/hooks/useAdminUiState";
import useOperationsUiState from "@/features/operations/logic/hooks/useOperationsUiState";
import usePosUiState from "@/features/pos/logic/hooks/usePosUiState";
import useCustomerCareUiState from "@/features/customer-care/logic/hooks/useCustomerCareUiState";
import useTechUiState from "@/features/after-sales/logic/technical/hooks/useTechUiState";
import useWorkbenchFeedback from "./useWorkbenchFeedback";

export default function useWorkbenchUiState({ canCreatePosSale, user }) {
  return {
    ...useWorkbenchFeedback(),
    ...useAdminUiState(),
    ...usePosUiState({ canCreatePosSale, user }),
    ...useCustomerCareUiState(),
    ...useTechUiState(),
    ...useOperationsUiState(),
  };
}
