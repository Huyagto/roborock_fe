import useWarehouseLineActions from "./useWarehouseLineActions";
import useFaultyProductActions from "./useFaultyProductActions";
import useStocktakingActions from "./useStocktakingActions";
import useTransferActions from "@/features/transfers/logic/hooks/useTransferActions";
import useWarehousePickActions from "./useWarehousePickActions";

export default function useWarehouseWorkbenchActions(options) {
  const lineActions = useWarehouseLineActions(options);
  const transferActions = useTransferActions(options);
  const stocktakingActions = useStocktakingActions(options);
  const faultyProductActions = useFaultyProductActions(options);
  const pickActions = useWarehousePickActions(options);

  return {
    ...lineActions,
    ...transferActions,
    ...stocktakingActions,
    ...faultyProductActions,
    ...pickActions,
  };
}
