import { useState } from "react";
import {
  createImportLine,
  createStocktakingLine,
  createTransferLine,
} from "@/features/inventory/logic/model/inventoryFormModel";

export default function useInventoryForms() {
  const [transferForm, setTransferForm] = useState(() => ({
    fromWarehouseId: "", toWarehouseId: "", productId: "", quantity: "1", note: "",
    items: [createTransferLine()],
  }));
  const [importForm, setImportForm] = useState(() => ({
    warehouseId: "", supplierId: "", productId: "", quantity: "1", importPrice: "0", note: "",
    items: [createImportLine()],
  }));
  const [faultyForm, setFaultyForm] = useState({ warehouseId: "", productId: "", quantity: "1", reason: "" });
  const [stocktakingForm, setStocktakingForm] = useState(() => ({
    warehouseId: "", productId: "", systemQuantity: "0", actualQuantity: "0", note: "",
    items: [createStocktakingLine()],
  }));
  const [procurementReceiveForm, setProcurementReceiveForm] = useState({ requestId: "", quantity: "1", importPrice: "0" });
  return {
    transferForm, setTransferForm, importForm, setImportForm, faultyForm, setFaultyForm,
    stocktakingForm, setStocktakingForm, procurementReceiveForm, setProcurementReceiveForm,
  };
}
