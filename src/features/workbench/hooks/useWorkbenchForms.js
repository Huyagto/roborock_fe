import { useState } from "react";
import {
  createImportLine,
  createStocktakingLine,
  createTransferLine,
} from "@/features/workbench/utils/workbenchShared";

export default function useWorkbenchForms() {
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
  const [opsFaultyEscalation, setOpsFaultyEscalation] = useState({ faultyProductId: "", note: "" });
  const [posSaleForm, setPosSaleForm] = useState({ branchId: "", paymentMethod: "CASH", note: "" });
  const [customerForm, setCustomerForm] = useState({ id: "", fullName: "", phone: "", email: "", loyaltyTier: "", note: "" });
  const [ticketForm, setTicketForm] = useState({
    orderId: "", posOrderId: "", orderItemId: "", productId: "", customerId: "",
    type: "RETURN", componentType: "MAIN_DEVICE", requestedQuantity: "1", serialNumber: "",
    originalBoxIntact: false, sealIntact: true, unauthorizedRepair: false, reason: "", note: "",
  });
  const [serviceOrderForm, setServiceOrderForm] = useState({
    customerName: "", customerPhone: "", customerEmail: "", shippingAddressLine: "", note: "",
    branchId: "", trackingNumber: "",
  });
  const [techForm, setTechForm] = useState({
    diagnosticId: "", faultyProductId: "", issue: "", inspectionResult: "",
    classification: "TECHNICAL_ERROR", recommendation: "REPAIR", evidenceUrls: "",
    inspectionFormCode: "", status: "IN_PROGRESS", faultyStatus: "REPAIRING",
    escalationTarget: "STORE_SUPERVISOR", escalationNote: "",
  });

  return {
    transferForm, setTransferForm, importForm, setImportForm, faultyForm, setFaultyForm,
    stocktakingForm, setStocktakingForm, procurementReceiveForm, setProcurementReceiveForm,
    opsFaultyEscalation, setOpsFaultyEscalation, posSaleForm, setPosSaleForm,
    customerForm, setCustomerForm, ticketForm, setTicketForm,
    serviceOrderForm, setServiceOrderForm, techForm, setTechForm,
  };
}
