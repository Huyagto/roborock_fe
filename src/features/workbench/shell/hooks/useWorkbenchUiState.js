import useAdminUiState from "@/features/workbench/sections/admin/hooks/useAdminUiState";
import useOperationsUiState from "@/features/workbench/sections/operations/hooks/useOperationsUiState";
import usePosUiState from "@/features/workbench/sections/pos/hooks/usePosUiState";
import useServiceUiState from "@/features/workbench/sections/service/hooks/useServiceUiState";
import useTechUiState from "@/features/workbench/sections/tech/hooks/useTechUiState";
import useWorkbenchFeedback from "./useWorkbenchFeedback";

export default function useWorkbenchUiState({ canCreatePosSale, user }) {
  return {
    ...useWorkbenchFeedback(),
    ...useAdminUiState(),
    ...usePosUiState({ canCreatePosSale, user }),
    ...useServiceUiState(),
    ...useTechUiState(),
    ...useOperationsUiState(),
  };
}
