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
  cashReceived,
  setCashReceived,
  promoCode,
  setPromoCode,
  promoInput,
  setPromoInput,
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
  const { posCartSubtotal, posInventoryRows, posCategories, filteredPosInventory, posTotalPages, safePosPage, pagedPosInventory, pendingPosPickOrders, completedPosPickOrders, selectedCustomer, selectedProductRow, appliedPromotion, promoDiscount, posCartTotal, cashChange, cashShortage, myPosOrders, filteredMyPosOrders, selectedOrder, posSaleHistoryRows, unreadNotificationsCount } = usePosWorkbenchViewModel({ branches, cashReceived, customers, inventory, notifications, orderSearch, posCart, posCategory, posOrders, posPage, posSaleForm, posSearch, promoCode, selectedCustomerId, selectedOrderId, selectedProductId, setSelectedProductId, user });
  const { printInvoice, exportInvoice } = usePosInvoice({ branches, setError });
  const { addProductToCart, applyPromoCode, updateCartQuantity, updateCashReceived } = usePosCartActions({ posInventoryRows, promoInput, setCashReceived, setError, setMessage, setPosCart, setPromoCode });
  const { getPosBranchId, submitPosSale } = usePosCheckout({ branches, can, cashChange, cashReceived, cashShortage, posCart, posCartSubtotal, posCartTotal, posSaleForm, promoCode, promoDiscount, selectedCustomer, setCashReceived, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setPromoCode, setPromoInput, setTicketForm });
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
    appliedPromotion,
    promoDiscount,
    posCartTotal,
    cashChange,
    cashShortage,
    myPosOrders,
    filteredMyPosOrders,
    selectedOrder,
    posSaleHistoryRows,
    unreadNotificationsCount,
    updateCashReceived,
    addProductToCart,
    updateCartQuantity,
    applyPromoCode,
    submitPosSale,
    requestWarehouseForPosProduct,
    cancelPosOrder,
    printInvoice,
    exportInvoice,
  };
}
