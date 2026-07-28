import usePosWorkbenchViewModel from "./usePosWorkbenchViewModel";
import usePosInvoice from "./usePosInvoice";
import usePosCartActions from "./usePosCartActions";
import usePosOrderActions from "./usePosOrderActions";
import usePosCheckout from "./usePosCheckout";

export default function usePosWorkbench({
  can,
  user,
  branches,
  inventory,
  setInventory,
  customers,
  notifications,
  posOrders,
  posSaleForm,
  setPosSaleForm,
  posCart,
  setPosCart,
  posSearch,
  posCategory,
  posPage,
  selectedCustomerId,
  selectedProductId,
  selectedOrderId,
  orderSearch,
  setSelectedProductId,
  setTicketForm,
  setPosOrders,
  setLastInvoiceOrderId,
  setLoading,
  setMessage,
  setError,
}) {
  const { posCartSubtotal, posInventoryRows, posCategories, filteredPosInventory, posTotalPages, safePosPage, pagedPosInventory, pendingPosPickOrders, completedPosPickOrders, selectedCustomer, selectedProductRow, posCartTotal, myPosOrders, filteredMyPosOrders, selectedOrder, posSaleHistoryRows, unreadNotificationsCount } = usePosWorkbenchViewModel({ branches, customers, inventory, notifications, orderSearch, posCart, posCategory, posOrders, posPage, posSaleForm, posSearch, selectedCustomerId, selectedOrderId, selectedProductId, setSelectedProductId, user });
  const { printInvoice, exportInvoice } = usePosInvoice({ branches, setError });
  const { addProductToCart, updateCartQuantity } = usePosCartActions({ posInventoryRows, setError, setPosCart });
  const { getPosBranchId, submitPosSale } = usePosCheckout({ branches, can, posCart, posCartSubtotal, posCartTotal, posSaleForm, selectedCustomer, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setTicketForm });
  const { cancelPosOrder, requestWarehouseForPosProduct } = usePosOrderActions({ can, getPosBranchId, setError, setInventory, setLoading, setMessage, setPosOrders });

  return {
    posCartSubtotal,
    posInventoryRows,
    posCategories,
    filteredPosInventory,
    posTotalPages,
    safePosPage,
    pagedPosInventory,
    pendingPosPickOrders,
    completedPosPickOrders,
    selectedCustomer,
    selectedProductRow,
    posCartTotal,
    myPosOrders,
    filteredMyPosOrders,
    selectedOrder,
    posSaleHistoryRows,
    unreadNotificationsCount,
    addProductToCart,
    updateCartQuantity,
    submitPosSale,
    requestWarehouseForPosProduct,
    cancelPosOrder,
    printInvoice,
    exportInvoice,
  };
}
